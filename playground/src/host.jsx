// How Thesa hosts a card: a frame with the title, the theme colours as CSS variables,
// and an error boundary so one broken card never breaks the page.
import { Component as ReactComponent } from "react";

export const THEMES = {
  light: { "--card": "#fffdf9", "--fg": "#1f2633", "--muted": "#6f6a62", "--border": "#e5dfd4", "--track": "#efeae1",
    "--primary": "#0e9bb5", "--gain": "#16935a", "--loss": "#d23b5e", "--warn": "#c98a10", "--mono": "ui-monospace, SFMono-Regular, Menlo, monospace" },
  dark: { "--card": "#1d2230", "--fg": "#eef0f4", "--muted": "#9aa1ae", "--border": "#323a4b", "--track": "#2a3141",
    "--primary": "#3cc3dc", "--gain": "#3ccf8e", "--loss": "#ff6b8a", "--warn": "#f0b43c", "--mono": "ui-monospace, SFMono-Regular, Menlo, monospace" },
};

export function makeFormat(currency) {
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 });
  const money2 = new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 });
  return {
    money: (v) => money.format(v),
    money2: (v) => money2.format(v),
    pct: (v, dp = 1) => `${v > 0 ? "+" : ""}${Number(v).toFixed(dp)}%`,
  };
}

class Boundary extends ReactComponent {
  constructor(p) { super(p); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) return <p style={{ color: "var(--loss)", fontSize: 13 }}>This card crashed: {String(this.state.error.message || this.state.error)}</p>;
    return this.props.children;
  }
}

export function CardFrame({ card, portfolio, theme = "light" }) {
  const C = card.Component;
  return (
    <section style={{ ...THEMES[theme], background: "var(--card)", color: "var(--fg)", border: "1px solid var(--border)", borderRadius: 18, padding: 18, minWidth: 0,
      fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif" }}>
      <header style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
        <h3 style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--muted)" }}>{card.title}</h3>
        <span style={{ fontSize: 11, color: "var(--muted)" }}>by {card.author}</span>
      </header>
      <Boundary><C portfolio={portfolio} theme={theme} format={makeFormat(portfolio.currency)} /></Boundary>
    </section>
  );
}
