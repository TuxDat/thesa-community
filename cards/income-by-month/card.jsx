// Example card: expected dividend income for the next 12 months, as a small SVG chart.
// Shows how to draw with SVG and use the theme colours. See cards/README.md for the rules.

import { useState } from "react";

export default {
  id: "income-by-month",
  title: "Income by month",
  description: "Expected dividend income for each of the next twelve months. Hover a bar for the amount.",
  author: "Thesa team",
  size: "full",
  Component: IncomeByMonth,
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function IncomeByMonth({ portfolio, format }) {
  const [hover, setHover] = useState(null);
  const rows = portfolio.incomeByMonth;
  const total = rows.reduce((s, r) => s + r.amount, 0);
  if (!total) return <p style={{ color: "var(--muted)", fontSize: 13 }}>No dividend payers in this portfolio.</p>;
  const max = Math.max(...rows.map((r) => r.amount));
  const W = 600, H = 150, gap = 8, bw = (W - gap * 11) / 12;
  const shown = hover == null ? null : rows[hover];
  return (
    <div>
      <p style={{ margin: "0 0 10px", color: "var(--muted)", fontSize: 13 }}>
        {shown
          ? <>{MONTHS[Number(shown.month.slice(5)) - 1]}: <b style={{ color: "var(--fg)" }}>{format.money(shown.amount)}</b></>
          : <>About <b style={{ color: "var(--fg)" }}>{format.money(total / 12)}</b> a month on average, {format.money(total)} a year.</>}
      </p>
      <svg viewBox={`0 0 ${W} ${H + 20}`} width="100%" style={{ display: "block", maxWidth: 640 }} role="img" aria-label="Expected dividend income by month">
        {rows.map((r, i) => {
          const h = Math.max(2, (r.amount / max) * H);
          const x = i * (bw + gap);
          return (
            <g key={r.month} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={x} y={H - h} width={bw} height={h} rx={4} fill="var(--primary)" opacity={hover == null || hover === i ? 1 : 0.45} />
              <text x={x + bw / 2} y={H + 15} textAnchor="middle" fontSize="11" fill="var(--muted)">{MONTHS[Number(r.month.slice(5)) - 1]}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
