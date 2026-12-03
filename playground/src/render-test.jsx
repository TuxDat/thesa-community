// Renders every card with every sample portfolio, in light and dark, outside the browser.
import { renderToString } from "react-dom/server";
import cards from "./cards.generated.js";
import { CardFrame, THEMES } from "./host.jsx";
import growth from "../data/sample-growth.json";
import income from "../data/sample-income.json";

export function run() {
  const samples = { growth, income, empty: { ...income, name: "Empty", holdings: [], sectors: [], history: [], incomeByMonth: income.incomeByMonth.map((m) => ({ ...m, amount: 0 })), totals: { ...income.totals, value: 0, cost: 0, gain: 0, annualIncome: 0 } } };
  let bad = 0;
  for (const card of cards) {
    const errs = [];
    if (typeof card.Component !== "function") errs.push("Component must be a function");
    for (const [name, p] of Object.entries(samples)) for (const theme of Object.keys(THEMES)) {
      try {
        const C = card.Component;
        renderToString(<C portfolio={p} theme={theme} format={{ money: String, money2: String, pct: String }} />);
        renderToString(<CardFrame card={card} portfolio={p} theme={theme} />);
      } catch (e) { errs.push(`crashed on the ${name} portfolio (${theme}): ${e.message}`); }
    }
    if (errs.length) { bad++; console.log(`✗ ${card.id}`); [...new Set(errs)].forEach((e) => console.log("    - " + e)); }
    else console.log(`✓ ${card.id} renders on every sample, light and dark`);
  }
  console.log(bad ? `\n${bad} card(s) crashed.` : `\nAll ${cards.length} cards render.`);
  return bad === 0;
}
