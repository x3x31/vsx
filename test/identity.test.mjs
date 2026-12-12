/**
 * Prévia com as cores da escola: é opcional e não troca a identidade padrão.
 * O vsx continua abrindo no Dracula; a escola só entra quando o aluno escolhe.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fsp from "node:fs/promises";
import path from "node:path";
import { ROOT } from "./helpers.mjs";

const read = (file) => fsp.readFile(path.join(ROOT, file), "utf8");

test("o padrão continua o Dracula; a escola é uma prévia escolhida no menu", async () => {
  const html = await read("index.html");
  assert.match(html, /<html lang="pt-BR">/, "a página não abre marcada com a escola");
  assert.match(html, /localStorage\.getItem\("vsx\.identity"\) === "escola"/);
  assert.match(html, /id="btn-identity"/);
  assert.match(html, /id="splash"/);
  assert.match(html, /<symbol id="logo-escola"/);

  const css = await read("css/app.css");
  assert.match(css, /--bg: #282a36;/, "o Dracula segue no :root");
  assert.match(css, /html\[data-identity="escola"\] \{/);
  // a splash só aparece na prévia da escola
  assert.match(css, /\.splash \{\s*display: none;/);

  const main = await read("js/main.js");
  assert.match(main, /\$\("btn-identity"\)\.addEventListener\("click", toggleIdentity\)/);
});

test("lista vazia e aba OpenCode levam às janelas de conexão", async () => {
  const main = await read("js/main.js");
  assert.match(main, /\$\("repo-list"\)\.addEventListener\("click"/);
  assert.match(main, /if \(!state\.user\) openConnectModal\(\);\s*else if \(\$\("user-menu"\)\.hidden\) openUserMenu\(\);/);
  assert.match(main, /state\.opencode\.status !== "on" && state\.opencode\.status !== "starting"\) openOpenCodeModal\(\)/);
});
