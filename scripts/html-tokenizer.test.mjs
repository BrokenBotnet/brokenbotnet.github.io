import assert from "node:assert/strict";
import { test } from "node:test";
import { tokenizeHtml, attributeValue } from "./html-tokenizer.mjs";

test("script offsets are stable before and inside Turkish dotted capital I", () => {
  const sample = '<html lang="tr-TR"><title>İçerik</title><SCRIPT type="application/ld+json">{"title":"İşletim","literal":"</scripture>"}</ScRiPt><p>İstanbul</p></html>';
  const result = tokenizeHtml(sample);
  assert.deepEqual(result.errors, []);
  assert.equal(result.scripts.length, 1);
  assert.equal(result.scripts[0].body, '{"title":"İşletim","literal":"</scripture>"}');
  assert.equal(attributeValue(result.scripts[0], "type"), "application/ld+json");
  assert(result.tags.some(tag => tag.name === "p" && !tag.closing));
});

test("truly unterminated scripts still fail the audit", () => {
  assert.deepEqual(tokenizeHtml('<title>İ</title><script>bad').errors, ["unclosed <script> element"]);
});
