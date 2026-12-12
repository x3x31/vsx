/**
 * Sanfona do layout: os cinco painéis (repositórios, arquivos, editor,
 * terminal/OpenCode) podem ficar abertos juntos, mas quando só um sobra ele
 * recebe todo o espaço.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { expandedPanels, soloPanel } from "../js/layout.js";

test("todos os painéis abertos: nenhum fica sozinho", () => {
  const collapsed = { sidebar: false, repos: false, files: false, editor: false, terminal: false };
  assert.deepEqual(expandedPanels(collapsed), ["repos", "files", "editor", "terminal"]);
  assert.equal(soloPanel(collapsed), null);
});

test("barra lateral recolhida esconde os dois painéis de cima", () => {
  const collapsed = { sidebar: true, repos: false, files: false, editor: false, terminal: true };
  assert.deepEqual(expandedPanels(collapsed), ["editor"]);
  assert.equal(soloPanel(collapsed), "editor");
});

test("cada painel restante ocupa o espaço quando os outros são recolhidos", () => {
  const only = (name) => ({
    sidebar: false,
    repos: name !== "repos",
    files: name !== "files",
    editor: name !== "editor",
    terminal: name !== "terminal",
  });

  for (const name of ["repos", "files", "editor", "terminal"]) {
    assert.deepEqual(expandedPanels(only(name)), [name]);
    assert.equal(soloPanel(only(name)), name);
  }
});

test("dois painéis abertos dividem o espaço; nenhum ocupa tudo", () => {
  const collapsed = { sidebar: false, repos: true, files: true, editor: false, terminal: false };
  assert.equal(soloPanel(collapsed), null);
});
