# Dashboard cards

A card is one small React component that draws something from a portfolio: a chart, a list, a different way of seeing the same numbers. You don't need to know anything about investing to build one. Every card gets the same sample data, and approved cards can be added to Thesa's **Arrange your dashboard** list, where anyone can switch them on.

## Try it (5 minutes)

```bash
cd playground
npm install
npm run dev
```

Open http://localhost:5173. You'll see every card on two made-up portfolios (growth and income), in light or dark mode, at desktop or phone width.

## Make your own card

1. Copy a folder, e.g. `cards/top-holdings` → `cards/my-card`. The folder name is your card's `id`.
2. Edit `cards/my-card/card.jsx`:

```jsx
import { useState } from "react";   // only "react" can be imported

export default {
  id: "my-card",                     // same as the folder name
  title: "My card",                  // 3–40 characters, shown above the card
  description: "What it shows, in one sentence.",   // up to 160 characters
  author: "Your name or handle",     // shown publicly
  size: "half",                      // "half" or "full" width on desktop
  Component: MyCard,
};

function MyCard({ portfolio, theme, format }) {
  return <p>{portfolio.holdings.length} holdings worth {format.money(portfolio.totals.value)}</p>;
}
```

3. Stop and restart `npm run dev` (new folders are picked up on start), then refresh the page.
4. Check it: `node scripts/check-cards.mjs` (from the repo root) and `npm test` (from `playground/`).
5. Open a pull request. The same checks run automatically.

## What your card receives

| Prop | What it is |
|---|---|
| `portfolio` | The data below (made-up samples here; the real portfolio inside Thesa) |
| `theme` | `"light"` or `"dark"` |
| `format` | `format.money(1234)` → `$1,234` · `format.money2(12.5)` → `$12.50` · `format.pct(2.345)` → `+2.3%` |

`portfolio` looks like this (see `playground/data/` for full examples):

| Field | Meaning |
|---|---|
| `currency` | e.g. `"USD"` |
| `totals` | `value`, `cost`, `gain`, `gainPct`, `dayChange`, `dayChangePct`, `annualIncome` |
| `holdings[]` | `ticker`, `name`, `sector`, `country`, `shares`, `avgCost`, `price`, `value`, `cost`, `gain`, `gainPct`, `weight` (0–1), `dayChangePct`, `dividendYield` (0–1), `annualIncome`, `thesis.status` (`intact` / `watch` / `broken` / `none`), `thesis.summary` |
| `sectors[]` | `sector`, `weight` (0–1), largest first |
| `history[]` | weekly `date` (YYYY-MM-DD) and `value`, oldest first, about a year |
| `incomeByMonth[]` | `month` (YYYY-MM) and `amount`, the next 12 months |

Holdings are sorted largest first. Lists can be empty, so handle a portfolio with no holdings or no dividends gracefully.

## Colours and type

Use the theme's CSS variables so your card looks right in light and dark mode:

`var(--fg)` text · `var(--muted)` quiet text · `var(--card)` background · `var(--border)` lines · `var(--track)` empty bar tracks · `var(--primary)` accent · `var(--gain)` up · `var(--loss)` down · `var(--warn)` caution · `var(--mono)` number font

Style with inline `style={{ ... }}` or SVG attributes. Draw charts with SVG (see `cards/income-by-month`).

## The rules (checked automatically)

Cards run next to people's real portfolios, so they may only draw what they're given:

- Import only from `"react"`. No other packages.
- No network calls, no web addresses, no browser storage or cookies.
- No raw HTML, scripts, iframes, `eval`, or reaching outside the card (`document.…`, `window.location`).
- One folder per card holding `card.jsx` (and optionally a `README.md`), under 30 KB.
- Describe, don't advise: no "buy/sell" language, tickers to promote, or predictions in titles and text.
- Contributions are under the repository's MIT licence (see `CONTRIBUTING.md`).

A maintainer reviews every card. Approved cards may be adapted to fit Thesa's design before they ship.
