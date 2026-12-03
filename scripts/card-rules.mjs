// The rules every community dashboard card must follow.
// Cards run inside Thesa next to people's real portfolios, so a card may only
// draw what it's given: no network, no storage, no outside code.

import { textProblem } from "./rules.mjs";

export const CARD_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const MAX_BYTES = 30 * 1024;
export const ALLOWED_FILES = new Set(["card.jsx", "README.md"]);

// What a card is not allowed to touch, and why (shown to the contributor).
const BANNED = [
  [/\bfetch\s*\(/, "network calls (fetch)"],
  [/\bXMLHttpRequest\b/, "network calls (XMLHttpRequest)"],
  [/\bWebSocket\b|\bEventSource\b/, "network connections"],
  [/\bnavigator\.sendBeacon\b/, "network calls (sendBeacon)"],
  [/\b(localStorage|sessionStorage|indexedDB)\b/, "browser storage"],
  [/document\.cookie/, "cookies"],
  [/\beval\s*\(|\bnew\s+Function\b/, "running code from text (eval / new Function)"],
  [/\bimport\s*\(/, "loading code at runtime (dynamic import)"],
  [/dangerouslySetInnerHTML|\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML/, "raw HTML injection"],
  [/<script\b|<iframe\b|<object\b|<embed\b/i, "script, iframe or embed tags"],
  [/\bwindow\.(open|location|top|parent)\b|\blocation\.href\s*=/, "navigating or opening windows"],
  [/\bdocument\.(querySelector|getElementById|getElementsBy|body|head|write)\b/, "reaching outside the card (document access)"],
  [/\bpostMessage\b/, "messaging other windows"],
  [/https?:\/\//i, "web addresses (cards can't load anything from the internet)"],
  [/\brequire\s*\(/, "require() (use import from \"react\" only)"],
];

function field(src, name) {
  const m = src.match(new RegExp(`\\b${name}\\s*:\\s*"([^"\\\\]*(?:\\\\.[^"\\\\]*)*)"`));
  return m ? m[1] : null;
}

/** Check one card's source. Returns a list of problems (empty = OK). */
export function checkCardSource(src, folder, bytes = Buffer.byteLength(src)) {
  const errs = [];
  if (!CARD_ID.test(folder)) errs.push(`folder name "${folder}" must be lowercase words joined by dashes, e.g. "sector-donut"`);
  if (folder.length > 40) errs.push("folder name must be 40 characters or fewer");
  if (bytes > MAX_BYTES) errs.push(`card.jsx is ${Math.round(bytes / 1024)} KB; keep it under ${MAX_BYTES / 1024} KB`);

  for (const m of src.matchAll(/^\s*import\s+(?:[^"';]+?\s+from\s+)?["']([^"']+)["']/gm)) {
    if (m[1] !== "react") errs.push(`imports "${m[1]}" — cards may only import from "react"`);
  }
  // strip comments before scanning for banned things, so explaining a rule in a comment is fine
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  for (const [re, why] of BANNED) if (re.test(code)) errs.push(`uses ${why}, which cards aren't allowed to do`);

  if (!/export\s+default\s*\{/.test(src)) errs.push("must `export default { id, title, description, author, size, Component }`");
  const id = field(src, "id"), title = field(src, "title"), description = field(src, "description"), author = field(src, "author"), size = field(src, "size");
  if (id !== folder) errs.push(`id is "${id ?? "missing"}" but the folder is "${folder}" — they must match`);
  if (!title || title.length < 3 || title.length > 40) errs.push("title must be 3–40 characters");
  if (!description || description.length > 160) errs.push("description is required, up to 160 characters");
  if (!author || author.length > 40) errs.push("author is required (a name or handle, up to 40 characters)");
  if (size !== "half" && size !== "full") errs.push('size must be "half" or "full"');
  if (!/\bComponent\s*:/.test(src)) errs.push("must include Component: YourCardFunction");
  for (const [k, v] of [["title", title], ["description", description], ["author", author]]) {
    const p = textProblem(v);
    if (p) errs.push(`${k} ${p}`);
  }
  return errs;
}
