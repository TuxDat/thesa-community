// Run: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { dividendSnowball, capitalForIncome, monthlyNeeded } from "../calculators/dividend.mjs";
import { canadaByAccount, usByAccount } from "../calculators/withholding.mjs";
import { checkScenario, textProblem } from "../scripts/rules.mjs";

const close = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≉ ${b}`);

test("snowball: year 1 income is amount × yield", () => {
  const r = dividendSnowball({ amount: 100000, yieldPct: 4, years: 20 });
  close(r.rows[0].income, 4000);
  close(r.incomeNow, 4000);
  assert.equal(r.rows.length, 20);
});

test("snowball: no growth, no reinvest, no contributions stays flat", () => {
  const r = dividendSnowball({ amount: 50000, yieldPct: 3, growthPct: 0, reinvest: false, years: 10 });
  for (const row of r.rows) close(row.income, 1500);
  close(r.endingBalance, 50000);
});

test("snowball: year 2 = grown income + reinvested dividends at starting yield", () => {
  const r = dividendSnowball({ amount: 100000, yieldPct: 4, growthPct: 5, monthly: 100, years: 2 });
  // 4000 × 1.05 + 4000 × 0.04 + 1200 × 0.04
  close(r.rows[1].income, 4200 + 160 + 48);
  close(r.totalContributed, 100000 + 2400);
});

test("capital for income", () => {
  close(capitalForIncome(12000, 4), 300000);
  assert.equal(capitalForIncome(12000, 0), Infinity);
});

test("monthlyNeeded hits the target when fed back into the same model", () => {
  const m = monthlyNeeded(24000, 50000, 15);
  // fin() in monthlyNeeded counts year 1 as the starting year, same as row index years-1
  const r = dividendSnowball({ amount: 50000, yieldPct: 4, growthPct: 5, monthly: m, years: 15 });
  close(r.finalIncome, 24000, 1e-9);
  assert.equal(monthlyNeeded(100, 1_000_000, 10), 0);
});

test("Canada: TFSA loses 15%, RRSP keeps all", () => {
  const c = canadaByAccount(20000, 3);
  close(c.annualDividend, 600);
  close(c.accounts[0].keptPerYear, 600);
  close(c.accounts[1].keptPerYear, 510);
  close(c.tfsaLostOverYears, 1800);
});

test("US: taxable account loses the tax rate", () => {
  const u = usByAccount(20000, 3, 15);
  close(u.accounts[0].keptPerYear, 510);
  close(u.accounts[2].keptPerYear, 600);
  close(usByAccount(20000, 3, 150).taxableLostPerYear, 600); // capped at 100%
});

const good = {
  id: "oil-shock",
  title: "Oil shock",
  author: "Sam",
  story: "A supply shock pushes oil up while central banks hold. A short-term sell-off in stocks.",
  dials: { ten_year_yield_pct: 4.5, oil_usd: 130, copper_change_pct: 0, gold_change_pct: 10, usd_cad: 1.4, market_return_pct: -3 },
};

test("rules: a good scenario passes", () => {
  assert.deepEqual(checkScenario(good, "oil-shock"), []);
});

test("rules: out-of-range dial, wrong file name, advice and links fail", () => {
  assert.ok(checkScenario({ ...good, dials: { ...good.dials, oil_usd: 300 } }, "oil-shock").some((e) => e.includes("oil_usd")));
  assert.ok(checkScenario(good, "other-name").some((e) => e.includes("must match")));
  assert.ok(textProblem("Buy now before it rips"));
  assert.ok(textProblem("see https://example.com"));
  assert.ok(textProblem("$TSLA to the moon"));
  assert.ok(textProblem("You should hold gold"));
  assert.equal(textProblem("A sell-off in short-term bonds"), null);
});

test("rules: extra fields and missing dials fail", () => {
  assert.ok(checkScenario({ ...good, ticker: "X" }, "oil-shock").some((e) => e.includes("unknown field")));
  const { oil_usd, ...rest } = good.dials;
  assert.ok(checkScenario({ ...good, dials: rest }, "oil-shock").some((e) => e.includes("oil_usd")));
});
