// The rules every community scenario must follow.
// These mirror what the Thesa app and its database enforce, so a scenario
// that passes here will also be accepted by trythesa.com.

export const DIALS = {
  ten_year_yield_pct: { min: 1, max: 8, label: "10-year yield (%)", db: "rate" },
  oil_usd: { min: 30, max: 160, label: "Oil, WTI (US$ per barrel)", db: "oil" },
  copper_change_pct: { min: -50, max: 60, label: "Copper (% vs today)", db: "cop_pct" },
  gold_change_pct: { min: -50, max: 80, label: "Gold (% vs today)", db: "gold_pct" },
  usd_cad: { min: 1.15, max: 1.6, label: "USD/CAD exchange rate", db: "fx" },
  market_return_pct: { min: -10, max: 15, label: "Stock market (% per year)", db: "mkt" },
};

export const LIMITS = {
  title: { min: 3, max: 60 },
  story: { min: 0, max: 280 },
  author: { min: 1, max: 30 },
};

export const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Describe a world, not a trade: no links, no $TICKERS, no buy/sell calls,
// no promises, no hype. Plain macro words like "sell-off" or "short-term" are fine.
const BLOCK =
  /(https?:\/\/|www\.|\.(com|net|org|io|ca|ly)\b|\$[a-z]{1,5}\b|\b(buy|sell|short|dump|load up on)\s+(now|it|this|these|that|the|your|all|more|some)\b|\byou should\b|\bguarantee|\bcan.?t lose\b|\bto the moon\b|\bpump\b|financial advice)/i;

export function textProblem(text) {
  if (!text) return null;
  const m = text.match(BLOCK);
  return m ? `contains "${m[0]}" (no links, tickers or buy/sell advice)` : null;
}

/**
 * Check one scenario object. Returns a list of problems (empty = OK).
 * `fileId` is the file name without ".json", which must match the id.
 */
export function checkScenario(s, fileId) {
  const errs = [];
  if (!s || typeof s !== "object" || Array.isArray(s)) return ["the file must contain one JSON object"];

  const allowed = new Set(["id", "title", "author", "story", "dials"]);
  for (const k of Object.keys(s)) if (!allowed.has(k)) errs.push(`unknown field "${k}"`);

  if (typeof s.id !== "string" || !ID_PATTERN.test(s.id)) errs.push('"id" must be lowercase words joined by dashes, e.g. "oil-shock"');
  else if (fileId && s.id !== fileId) errs.push(`"id" is "${s.id}" but the file is named "${fileId}.json" — they must match`);

  for (const [k, { min, max }] of Object.entries(LIMITS)) {
    const v = s[k];
    if (k === "story" && (v === undefined || v === null)) continue;
    if (typeof v !== "string") { errs.push(`"${k}" must be text`); continue; }
    const len = v.trim().length;
    if (len < min || len > max) errs.push(`"${k}" must be ${min}–${max} characters (it is ${len})`);
    const p = textProblem(v);
    if (p) errs.push(`"${k}" ${p}`);
  }

  const d = s.dials;
  if (!d || typeof d !== "object" || Array.isArray(d)) {
    errs.push('"dials" must be an object with the six dial values');
  } else {
    for (const k of Object.keys(d)) if (!(k in DIALS)) errs.push(`unknown dial "${k}"`);
    for (const [k, { min, max, label }] of Object.entries(DIALS)) {
      const v = d[k];
      if (typeof v !== "number" || !Number.isFinite(v)) errs.push(`dial "${k}" (${label}) is missing or not a number`);
      else if (v < min || v > max) errs.push(`dial "${k}" (${label}) is ${v}; allowed range is ${min} to ${max}`);
    }
  }
  return errs;
}
