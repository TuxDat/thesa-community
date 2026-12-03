// Thesa's free dividend-tax-by-account calculator — the maths.
// Used by trythesa.com/withholding-tax-calculator.
// Illustrative and educational only. Not tax advice; rules change and
// personal situations differ.
//
// CANADA: US-source dividends from US stocks / US-listed US ETFs held directly.
//   RRSP / RRIF / LIRA   → 0% withheld (Canada–US tax treaty; broker files W-8BEN)
//   TFSA / RESP / FHSA   → 15% withheld and NOT recoverable
//   Non-registered       → 15% withheld, normally recoverable via the foreign tax credit
//   Caveat: a Canadian-listed ETF that holds US stocks loses 15% inside the fund,
//   even in an RRSP.
//   Source: finiki.org/wiki/Foreign_withholding_taxes
//
// UNITED STATES: no cross-border withholding on US stocks; the question is which
// account shelters the dividend. One effective dividend-tax rate is applied to a
// taxable account; tax-advantaged accounts keep 100% now.
//   Source: IRS Topic No. 404 (Dividends)

export const US_TREATY_WITHHOLDING = 0.15;

/**
 * Canada: yearly US dividend kept in each account type.
 * @param {number} value     market value of the US holdings
 * @param {number} yieldPct  dividend yield, e.g. 3 for 3%
 * @param {number} [years=20] horizon for the "lost over time" figure (no growth assumed)
 */
export function canadaByAccount(value, yieldPct, years = 20) {
  const annual = value * (yieldPct / 100);
  const lost = annual * US_TREATY_WITHHOLDING;
  return {
    annualDividend: annual,
    accounts: [
      { account: "RRSP / RRIF / LIRA", withheldPct: 0, keptPerYear: annual, recoverable: true, note: "Exempt under the Canada–US treaty" },
      { account: "TFSA", withheldPct: 15, keptPerYear: annual - lost, recoverable: false, note: "Withheld and unrecoverable" },
      { account: "RESP / FHSA", withheldPct: 15, keptPerYear: annual - lost, recoverable: false, note: "Withheld and unrecoverable" },
      { account: "Non-registered", withheldPct: 15, keptPerYear: annual, recoverable: true, note: "Withheld, but recoverable via the foreign tax credit" },
    ],
    tfsaLostPerYear: lost,
    tfsaLostOverYears: lost * years,
    years,
  };
}

/**
 * United States: yearly dividend kept, taxable account vs tax-advantaged.
 * @param {number} value
 * @param {number} yieldPct
 * @param {number} [taxRatePct=15] effective dividend tax rate in a taxable account (qualified ≈ 15%)
 * @param {number} [years=20]
 */
export function usByAccount(value, yieldPct, taxRatePct = 15, years = 20) {
  const annual = value * (yieldPct / 100);
  const rate = Math.min(Math.max(taxRatePct, 0), 100) / 100;
  const taxableLost = annual * rate;
  return {
    annualDividend: annual,
    accounts: [
      { account: "Taxable / brokerage", taxedNowPct: rate * 100, keptPerYear: annual - taxableLost, note: "Taxed now at your rate" },
      { account: "Traditional IRA / 401(k)", taxedNowPct: 0, keptPerYear: annual, note: "Tax-deferred: taxed as income when withdrawn" },
      { account: "Roth IRA / 401(k) · HSA", taxedNowPct: 0, keptPerYear: annual, note: "Tax-free" },
    ],
    taxableLostPerYear: taxableLost,
    taxableLostOverYears: taxableLost * years,
    years,
  };
}
