/**
 * O PWA do vsx: manifest.webmanifest, ícones e service worker (sw.js).
 * Sem navegador: confere os arquivos que tornam a interface instalável e
 * abrem sem internet. A ponte servindo o PWA é testada em bridge.test.mjs.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fsp from "node:fs/promises";
import path from "node:path";
import { ROOT } from "./helpers.mjs";

const read = (file) => fsp.readFile(path.join(ROOT, file), "utf8");

test("o manifesto descreve o vsx e aponta para ícones que existem", async () => {
  const manifest = JSON.parse(await read("manifest.webmanifest"));

  assert.match(manifest.name, /vsx/);
  assert.equal(manifest.short_name, "vsx");
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.scope, "./");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.theme_color, "#11142e");
  assert.equal(manifest.background_color, "#11142e");
  assert.equal(manifest.lang, "pt-BR");

  const sizes = manifest.icons.map((icon) => icon.sizes);
  assert.ok(sizes.includes("192x192"), "o Chrome pede um ícone de 192px");
  assert.ok(sizes.includes("512x512"), "o Chrome pede um ícone de 512px");
  assert.ok(
    manifest.icons.some((icon) => icon.purpose === "maskable"),
    "o Android recorta o ícone: precisa de uma versão maskable",
  );

  for (const icon of manifest.icons) await fsp.access(path.join(ROOT, icon.src));
});

test("os ícones PNG têm o tamanho anunciado no manifesto", async () => {
  const manifest = JSON.parse(await read("manifest.webmanifest"));
  for (const icon of manifest.icons.filter((item) => item.type === "image/png")) {
    const png = await fsp.readFile(path.join(ROOT, icon.src));
    assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], `${icon.src} não é PNG`);
    const [width, height] = icon.sizes.split("x").map(Number);
    assert.equal(png.readUInt32BE(16), width, `largura de ${icon.src}`);
    assert.equal(png.readUInt32BE(20), height, `altura de ${icon.src}`);
  }
});

test("o index.html liga o manifesto e a instalação no iPhone", async () => {
  const html = await read("index.html");
  assert.match(html, /<link rel="manifest" href="\.\/manifest\.webmanifest" \/>/);
  assert.match(html, /<link rel="apple-touch-icon" href="\.\/icons\/escola\/apple-touch-icon\.png" \/>/);
  assert.match(html, /<meta name="theme-color" content="#11142e" \/>/);
  assert.match(html, /<meta name="apple-mobile-web-app-capable" content="yes" \/>/);
  await fsp.access(path.join(ROOT, "icons", "escola", "apple-touch-icon.png"));
});

test("o app registra o service worker e ele não guarda dados da ponte", async () => {
  const pwa = await read("js/pwa.js");
  assert.match(pwa, /serviceWorker\s*\.register\(new URL\("\.\.\/sw\.js", import\.meta\.url\)/);
  assert.match(await read("js/main.js"), /import \{ setupPwa \} from "\.\/pwa\.js";/);
  assert.match(await read("js/main.js"), /setupPwa\(\);/);

  const sw = await read("sw.js");
  assert.match(sw, /addEventListener\("install"/);
  assert.match(sw, /addEventListener\("activate"/);
  assert.match(sw, /addEventListener\("fetch"/);
  // dados da ponte local, do GitHub e dos Codespaces nunca vão para o cache
  assert.match(sw, /url\.origin !== self\.location\.origin/);
  assert.match(sw, /url\.pathname\.startsWith\("\/api\/"\)/);
});

test("o menu da conta abre o manual do aluno, que existe e tem o PDF para baixar", async () => {
  const html = await read("index.html");
  assert.match(html, /<a class="user-menu-item" id="btn-manual"[^>]*href="\.\/docs\/manual\/manual\.html"/);
  const manual = await read("docs/manual/manual.html");
  assert.match(manual, /<section class="page cover">\s*<svg class="logo"/);
  assert.match(manual, /href="\.\.\/manual-do-aluno\.pdf" download/);
  await fsp.access(path.join(ROOT, "docs", "manual-do-aluno.pdf"));
  // o QR Code do passo 1 aponta para o vsx (qr.mjs só grava depois de ler o código de volta)
  assert.ok(manual.includes('<img src="img/qr-vsx.svg"'));
  assert.ok((await read("docs/manual/img/qr-vsx.svg")).includes("<title>QR Code para https://x3x31.github.io/vsx/</title>"));
});
