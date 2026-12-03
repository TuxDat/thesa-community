// Example card: the five biggest holdings as bars.
// Copy this folder to start your own card. See cards/README.md for the rules.

export default {
  id: "top-holdings",
  title: "Top holdings",
  description: "Your five biggest positions and how much of the portfolio each one is.",
  author: "Thesa team",
  size: "half",
  Component: TopHoldings,
};

function TopHoldings({ portfolio }) {
  const top = portfolio.holdings.slice(0, 5);
  const max = Math.max(...top.map((h) => h.weight), 0.0001);
  const share = top.reduce((s, h) => s + h.weight, 0);
  return (
    <div>
      <p style={{ margin: "0 0 12px", color: "var(--muted)", fontSize: 13 }}>
        Your top five are <b style={{ color: "var(--fg)" }}>{Math.round(share * 100)}%</b> of the portfolio.
      </p>
      {top.map((h) => (
        <div key={h.ticker} style={{ display: "grid", gridTemplateColumns: "56px 1fr 48px", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <span style={{ fontFamily: "var(--mono)", fontWeight: 700, fontSize: 13 }}>{h.ticker}</span>
          <div style={{ height: 10, borderRadius: 999, background: "var(--track)" }}>
            <div style={{ width: `${(h.weight / max) * 100}%`, height: "100%", borderRadius: 999, background: "var(--primary)" }} />
          </div>
          <span style={{ fontFamily: "var(--mono)", fontSize: 12, textAlign: "right", color: "var(--muted)" }}>{(h.weight * 100).toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
}
