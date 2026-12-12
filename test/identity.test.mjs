/**
 * Identidade visual: o vsx usa as cores da escola (azul-marinho, amarelo e
 * vermelho) no tema escuro, com a mesma marca de antes. O item do menu que
 * alternava para o Dracula está oculto; o Dracula continua no código.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fsp from "node:fs/promises";
import path from "node:path";
import { ROOT } from "./helpers.mjs";

const read = (file) => fsp.readFile(path.join(ROOT, file), "utf8");

test("o vsx abre com as cores da escola, sem a opção de alternar", async () => {
  const html = await read("index.html");
  assert.match(html, /<html lang="pt-BR" data-identity="escola">/, "a página já abre com as cores da escola");
  assert.match(html, /<link rel="icon" href=".\/icons\/escola\/icon.svg"/);
  assert.match(html, /<link rel="manifest" href=".\/manifest.webmanifest"/);
  assert.match(html, /<link rel="apple-touch-icon" href=".\/icons\/escola\/apple-touch-icon.png"/);
  assert.match(html, /<meta name="theme-color" content="#11142e"/);
  assert.match(html, /id="btn-identity" role="menuitem" hidden>/, "a opção de alternar fica oculta");
  assert.match(html, /id="splash"/);

  const css = await read("css/app.css");
  assert.match(css, /html\[data-identity="escola"\] \{/);
  assert.match(css, /--bg: #282a36;/, "o Dracula continua no código");

  // a mesma marca do vsx, só com as cores trocadas; a splash é só a marca
  assert.match(html, /<symbol id="logo-escola"/);
  assert.doesNotMatch(html, /splash-name|splash-stripes/);
  const shape = (svg) => svg.match(/d="([^"]+)"/)[1];
  assert.equal(shape(await read("icons/escola/icon.svg")), shape(await read("icons/icon.svg")), "o desenho é o mesmo");

  // o manifesto principal é o da escola; o do Dracula fica guardado, do mesmo app
  const manifest = JSON.parse(await read("manifest.webmanifest"));
  assert.ok(manifest.icons.every((icon) => icon.src.startsWith("icons/escola/")));
  const dracula = JSON.parse(await read("manifest-vsx.webmanifest"));
  for (const icon of [...manifest.icons, ...dracula.icons]) await fsp.access(path.join(ROOT, icon.src));
  assert.equal(dracula.id, manifest.id, "é o mesmo app");
});

test("lista vazia e aba OpenCode levam às janelas de conexão", async () => {
  const main = await read("js/main.js");
  assert.match(main, /\$\("repo-list"\)\.addEventListener\("click"/);
  assert.match(main, /if \(!state\.user\) openConnectModal\(\);\s*else if \(\$\("user-menu"\)\.hidden\) openUserMenu\(\);/);
  assert.match(main, /state\.opencode\.status !== "on" && state\.opencode\.status !== "starting"\) openOpenCodeModal\(\)/);
});
