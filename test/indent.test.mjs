/**
 * Indentação do editor: o Enter segue o que o arquivo já usa, para não
 * misturar tabulação num arquivo indentado com espaços (no celular isso
 * fazia o texto digitado sumir).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fsp from "node:fs/promises";
import path from "node:path";
import { ROOT } from "./helpers.mjs";
import { DEFAULT_INDENT, detectIndent, hasTabs } from "../js/indent.js";

test("arquivo sem indentação usa 2 espaços", () => {
  assert.deepEqual(detectIndent(""), DEFAULT_INDENT);
  assert.deepEqual(detectIndent("a\nb\n"), { tabs: false, unit: 2 });
});

test("HTML com 2 espaços", () => {
  const html = "<html>\n  <body>\n    <h1>Oi</h1>\n  </body>\n</html>\n";
  assert.deepEqual(detectIndent(html), { tabs: false, unit: 2 });
});

test("JavaScript com 4 espaços e comentário de bloco", () => {
  const js = "/**\n * doc\n */\nfunction a() {\n    if (x) {\n        y();\n    }\n}\n";
  assert.deepEqual(detectIndent(js), { tabs: false, unit: 4 });
});

test("arquivo indentado com tabulação continua com tabulação", () => {
  const js = "function a() {\n\tif (x) {\n\t\ty();\n\t}\n}\n";
  assert.equal(detectIndent(js).tabs, true);
  assert.equal(hasTabs(js), true);
  assert.equal(hasTabs("a\n  b"), false);
});

test("o editor não força tabulação e o CodeMirror guarda o texto digitado na tabulação", async () => {
  const editor = await fsp.readFile(path.join(ROOT, "js/editor.js"), "utf8");
  assert.match(editor, /indentWithTabs: false/);
  assert.match(editor, /applyIndent\(tab\.content\)/);
  const cm = await fsp.readFile(path.join(ROOT, "vendor/codemirror/lib/codemirror.js"), "utf8");
  assert.match(cm, /vsx: no celular o teclado pode escrever dentro do <span> da/);
});
