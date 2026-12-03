#!/usr/bin/env node
// Checks every file in scenarios/ against the community rules.
// Run: node scripts/validate.mjs        (exit code 1 if anything is wrong)

import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { checkScenario } from "./rules.mjs";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "scenarios");
const files = readdirSync(dir).filter((f) => !f.startsWith("."));
let bad = 0;
const titles = new Map();

for (const f of files) {
  if (f === "LICENSE.md" || f === "README.md") continue;
  if (!f.endsWith(".json")) { console.log(`✗ ${f}: only .json files belong in scenarios/`); bad++; continue; }
  let s;
  try { s = JSON.parse(readFileSync(join(dir, f), "utf8")); }
  catch (e) { console.log(`✗ ${f}: not valid JSON — ${e.message}`); bad++; continue; }

  const errs = checkScenario(s, f.slice(0, -5));
  const t = typeof s?.title === "string" ? s.title.trim().toLowerCase() : null;
  if (t) {
    if (titles.has(t)) errs.push(`same title as ${titles.get(t)}`);
    else titles.set(t, f);
  }
  if (errs.length) { bad++; console.log(`✗ ${f}`); for (const e of errs) console.log(`    - ${e}`); }
  else console.log(`✓ ${f}`);
}

console.log(bad ? `\n${bad} file(s) need fixing.` : `\nAll ${titles.size} scenarios look good.`);
process.exit(bad ? 1 : 0);
