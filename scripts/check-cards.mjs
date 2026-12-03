#!/usr/bin/env node
// Checks every card in cards/ against the card rules (no install needed).
// Run: node scripts/check-cards.mjs
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { checkCardSource, ALLOWED_FILES } from "./card-rules.mjs";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "cards");
let bad = 0, n = 0;
for (const folder of readdirSync(dir).sort()) {
  const p = join(dir, folder);
  if (!statSync(p).isDirectory()) continue;
  n++;
  const errs = [];
  for (const f of readdirSync(p)) if (!ALLOWED_FILES.has(f)) errs.push(`unexpected file "${f}" — a card folder holds card.jsx (and optionally README.md)`);
  const file = join(p, "card.jsx");
  if (!existsSync(file)) errs.push("missing card.jsx");
  else errs.push(...checkCardSource(readFileSync(file, "utf8"), folder, statSync(file).size));
  if (errs.length) { bad++; console.log(`✗ cards/${folder}`); errs.forEach((e) => console.log(`    - ${e}`)); }
  else console.log(`✓ cards/${folder}`);
}
console.log(bad ? `\n${bad} card(s) need fixing.` : `\nAll ${n} cards follow the rules.`);
process.exit(bad ? 1 : 0);
