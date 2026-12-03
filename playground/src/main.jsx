import { useState } from "react";
import { createRoot } from "react-dom/client";
import cards from "./cards.generated.js";
import { CardFrame } from "./host.jsx";
import growth from "../data/sample-growth.json";
import income from "../data/sample-income.json";

const SAMPLES = { growth, income };

function App() {
  const [sample, setSample] = useState("growth");
  const [theme, setTheme] = useState("light");
  const [width, setWidth] = useState("desktop");
  const portfolio = SAMPLES[sample];
  const dark = theme === "dark";
  const pill = (on) => ({ padding: "7px 13px", borderRadius: 999, border: "1px solid " + (dark ? "#323a4b" : "#e5dfd4"), cursor: "pointer", fontWeight: 600, fontSize: 13,
    background: on ? (dark ? "#3cc3dc" : "#1f2633") : "transparent", color: on ? (dark ? "#111" : "#fff") : "inherit" });
  const Group = ({ label, value, set, opts }) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, marginRight: 14 }}>
      <span style={{ fontSize: 12, opacity: 0.7 }}>{label}</span>
      {opts.map(([k, l]) => <button key={k} style={pill(value === k)} onClick={() => set(k)}>{l}</button>)}
    </span>
  );
  return (
    <div style={{ minHeight: "100vh", background: dark ? "#121621" : "#f4f1ea", color: dark ? "#eef0f4" : "#1f2633", fontFamily: "ui-sans-serif, system-ui, sans-serif", padding: "28px 20px" }}>
      <div style={{ maxWidth: width === "phone" ? 390 : 1100, margin: "0 auto" }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26 }}>Thesa card playground</h1>
        <p style={{ margin: "0 0 16px", opacity: 0.75, fontSize: 14 }}>
          {cards.length} card{cards.length === 1 ? "" : "s"} · {portfolio.name} · made-up data, not advice. Edit a file in <code>cards/</code> and refresh.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", rowGap: 8, marginBottom: 20 }}>
          <Group label="Sample" value={sample} set={setSample} opts={[["growth", "Growth"], ["income", "Income"]]} />
          <Group label="Theme" value={theme} set={setTheme} opts={[["light", "Light"], ["dark", "Dark"]]} />
          <Group label="Width" value={width} set={setWidth} opts={[["desktop", "Desktop"], ["phone", "Phone"]]} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: width === "phone" ? "1fr" : "repeat(2, minmax(0, 1fr))", gap: 16 }}>
          {cards.map((c) => (
            <div key={c.id} style={{ gridColumn: width !== "phone" && c.size === "full" ? "1 / -1" : "auto" }}>
              <CardFrame card={c} portfolio={portfolio} theme={theme} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
