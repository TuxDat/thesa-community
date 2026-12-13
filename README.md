# Thesa Community

Open pieces of [Thesa](https://trythesa.com), the portfolio tracker that knows why you own each holding and what could hit it.

This repository holds three things anyone can read, use and improve:

1. **Community scenarios** for Thesa's Macro Simulator: "what if" settings for rates, oil, copper, gold, the US dollar and the stock market. Approved scenarios appear on [trythesa.com/community](https://trythesa.com/community), where anyone can run them on a portfolio.
2. **The maths behind Thesa's free calculators:** the [dividend calculator](https://trythesa.com/dividend-calculator), the [dividend income planner](https://trythesa.com/dividend-income) and the [withholding tax calculator](https://trythesa.com/withholding-tax-calculator), in plain JavaScript with tests.
3. **Dashboard cards:** small React components that draw something from a portfolio. Build one in the [card playground](cards/README.md) on made-up sample data; approved cards can be switched on in Thesa's dashboard. No investing knowledge needed.

The Thesa app itself is not in this repository.

## What a scenario looks like

```json
{
  "id": "soft-landing",
  "title": "Soft landing",
  "author": "Thesa team",
  "story": "Inflation cools, rates ease, growth holds up. The calm scenario most forecasts hope for.",
  "dials": {
    "ten_year_yield_pct": 3.5,
    "oil_usd": 70,
    "copper_change_pct": 0,
    "gold_change_pct": 0,
    "usd_cad": 1.38,
    "market_return_pct": 9
  }
}
```

| Dial | Meaning | Allowed range |
|---|---|---|
| `ten_year_yield_pct` | US 10-year Treasury yield, % | 1 to 8 |
| `oil_usd` | WTI crude, US$ per barrel | 30 to 160 |
| `copper_change_pct` | Copper, % change from today's price | −50 to 60 |
| `gold_change_pct` | Gold, % change from today's price | −50 to 80 |
| `usd_cad` | US dollar in Canadian dollars | 1.15 to 1.60 |
| `market_return_pct` | Broad stock market, % per year | −10 to 15 |

Copper and gold are stored as a change from today's price, so a scenario stays meaningful as metals move.

## Suggest a design

Have an idea for how a screen in Thesa could look or work better? [Open a design issue](../../issues/new?template=design.yml) with a sketch, an annotated screenshot, a Figma link or just words. No coding needed. Please use the sample portfolio at [trythesa.com/demo](https://trythesa.com/demo) for screenshots, never your real holdings.

Small feature ideas are best posted on [trythesa.com/community](https://trythesa.com/community), where others can vote on them.

## Add a scenario

- **No coding:** build it in the Macro Simulator at trythesa.com and press **Share this scenario with the community**, or [open a scenario issue](../../issues/new/choose).
- **With Git:** see [CONTRIBUTING.md](CONTRIBUTING.md).

Every scenario is reviewed before it goes live. Describe a world, not a trade: no tickers, links or buy/sell calls.

## Use the calculators

```js
import { dividendSnowball, monthlyNeeded } from "./calculators/dividend.mjs";
import { canadaByAccount } from "./calculators/withholding.mjs";

dividendSnowball({ amount: 100000, yieldPct: 4, monthly: 500, growthPct: 5, years: 20 }).finalIncome;
monthlyNeeded(24000, 50000, 15);   // monthly saving needed for $24k/yr in 15 years
canadaByAccount(20000, 3).tfsaLostPerYear;   // 90
```

There are no dependencies. Node 18 or newer is all you need:

```bash
node scripts/validate.mjs      # check every scenario
node scripts/check-cards.mjs   # check every dashboard card
node --test                    # run the tests
```

## Build a dashboard card

```bash
cd playground
npm install
npm run dev     # http://localhost:5173
```

Start with [cards/README.md](cards/README.md).

## Licences

- Code, including dashboard cards: [MIT](LICENSE)
- Scenarios: [CC BY 4.0](scenarios/LICENSE.md)

## Not advice

Scenarios are hypothetical settings for a simulator, not forecasts. The calculators are illustrative and educational. Nothing here is financial, investment or tax advice.
