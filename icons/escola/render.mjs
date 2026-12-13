/**
 * Gera os PNG do ícone do vsx nas cores da escola (prévia de identidade) a
 * partir dos SVG desta pasta. O fundo é o mesmo da splash (background_color do
 * manifesto) e sem cantos: com outra cor, a logo parecia estar num botão. Rode da raiz do projeto: node icons/escola/render.mjs
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import fsp from "node:fs/promises";
import { launchBrowser } from "../../test/helpers.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const svg = (name) => fsp.readFile(path.join(here, name), "utf8");
const jobs = [
  ["icon.svg", "logo-192.png", 192, true],
  ["icon.svg", "logo-512.png", 512, true],
  ["icon-maskable.svg", "logo-maskable-512.png", 512, false],
  ["icon-maskable.svg", "apple-touch-icon.png", 180, false],
];

const browser = await launchBrowser();
for (const [source, target, size, transparent] of jobs) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  const markup = (await svg(source)).replace("<svg ", `<svg width="${size}" height="${size}" `);
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block}</style>${markup}`);
  await page.screenshot({ path: path.join(here, target), omitBackground: transparent });
  await page.close();
}
await browser.close();
console.log("ícones da escola gerados em icons/escola/");
