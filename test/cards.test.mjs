import { test } from "node:test";
import assert from "node:assert/strict";
import { checkCardSource } from "../scripts/card-rules.mjs";

const ok = `import { useState } from "react";
export default { id: "my-card", title: "My card", description: "Shows something.", author: "Sam", size: "half", Component: C };
function C({ portfolio }) { return <div>{portfolio.holdings.length}</div>; }`;

test("cards: a simple card passes", () => assert.deepEqual(checkCardSource(ok, "my-card"), []));

test("cards: network, storage, outside imports and HTML injection are refused", () => {
  const bad = (extra) => checkCardSource(ok + "\n" + extra, "my-card");
  assert.ok(bad("fetch('/x')").some((e) => e.includes("network")));
  assert.ok(bad("localStorage.getItem('a')").some((e) => e.includes("storage")));
  assert.ok(bad('import x from "lodash";').some((e) => e.includes("lodash")));
  assert.ok(bad("<div dangerouslySetInnerHTML={{__html: x}} />").some((e) => e.includes("HTML")));
  assert.ok(bad("const u = 'https://evil.example';").some((e) => e.includes("web addresses")));
  assert.ok(bad("window.location = '/x'").some((e) => e.includes("navigating")));
});

test("cards: a rule mentioned in a comment is fine", () => {
  assert.deepEqual(checkCardSource(ok + "\n// cards can't use fetch() or localStorage", "my-card"), []);
});

test("cards: id must match the folder, size must be half or full", () => {
  assert.ok(checkCardSource(ok, "other-name").some((e) => e.includes("must match")));
  assert.ok(checkCardSource(ok.replace('"half"', '"huge"'), "my-card").some((e) => e.includes("size")));
});
