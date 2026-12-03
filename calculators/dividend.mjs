// Thesa's free dividend calculators — the maths, in plain JavaScript.
// Used by trythesa.com/dividend-calculator and trythesa.com/dividend-income.
// Illustrative and educational only. Not financial advice.

/**
 * Year-by-year dividend snowball.
 *
 * The honest model: the income you ALREADY have grows at the dividend growth
 * rate, while reinvested dividends and new contributions buy shares at the
 * STARTING yield. (Many calculators instead apply the growth rate to the whole
 * balance, which inflates the result.)
 *
 * @param {object} o
 * @param {number} o.amount       starting amount invested
 * @param {number} o.yieldPct     starting dividend yield, e.g. 4 for 4%
 * @param {number} [o.monthly=0]  amount added every month
 * @param {number} [o.growthPct=5] yearly growth of existing dividend income, e.g. 5 for 5%
 * @param {boolean} [o.reinvest=true] reinvest the dividends (DRIP)
 * @param {number} [o.years=20]   1–50
 * @returns {{rows: {year:number, balance:number, income:number}[], endingBalance:number,
 *            incomeNow:number, finalIncome:number, monthlyIncomeAtEnd:number,
 *            totalIncome:number, totalContributed:number}}
 */
export function dividendSnowball({ amount, yieldPct, monthly = 0, growthPct = 5, reinvest = true, years = 20 }) {
  years = Math.max(1, Math.min(50, Math.round(years)));
  const y0 = yieldPct / 100;
  const g = growthPct / 100;
  const contrib = monthly * 12;
  let income = amount * y0;
  let balance = amount;
  const rows = [];
  for (let y = 1; y <= years; y++) {
    rows.push({ year: y, balance, income });
    const received = income;
    income = income * (1 + g) + (reinvest ? received * y0 : 0) + contrib * y0;
    balance = balance + contrib + (reinvest ? received : 0);
  }
  const finalIncome = rows[rows.length - 1].income;
  return {
    rows,
    endingBalance: balance,
    incomeNow: amount * y0,
    finalIncome,
    monthlyIncomeAtEnd: finalIncome / 12,
    totalIncome: rows.reduce((s, r) => s + r.income, 0),
    totalContributed: amount + contrib * years,
  };
}

/**
 * Capital needed for a yearly dividend income at a given yield.
 * capitalForIncome(12000, 4) → 300000
 */
export function capitalForIncome(targetAnnual, yieldPct) {
  if (!(yieldPct > 0)) return Infinity;
  return targetAnnual / (yieldPct / 100);
}

/**
 * Monthly contribution needed to reach a yearly income target in `years`,
 * using the same snowball model (dividends reinvested). The model is linear in
 * starting capital and monthly contribution, so it can be solved directly.
 *
 * @param {number} targetAnnual  yearly dividend income wanted
 * @param {number} startCapital  amount already invested
 * @param {number} years
 * @param {number} [yieldPct=4]
 * @param {number} [growthPct=5]
 */
export function monthlyNeeded(targetAnnual, startCapital, years, yieldPct = 4, growthPct = 5) {
  const y0 = yieldPct / 100;
  const g = growthPct / 100;
  const fin = (C, m) => {
    const contrib = m * 12;
    let income = C * y0;
    for (let y = 1; y < years; y++) {
      const rec = income;
      income = income * (1 + g) + rec * y0 + contrib * y0;
    }
    return income;
  };
  const perDollarCapital = fin(1, 0);
  const perDollarMonthly = fin(0, 1) || 1;
  return Math.max(0, (targetAnnual - perDollarCapital * startCapital) / perDollarMonthly);
}
