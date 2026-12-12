/**
 * Gera docs/manual-do-aluno.pdf a partir de docs/manual/manual.html.
 * As telas vêm de docs/manual/img/ (veja capture.mjs).
 *
 *   node docs/manual/build.mjs [saída.pdf] [prévia.png]
 */
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "../../test/helpers.mjs";

const html = new URL("./manual.html", import.meta.url);
const out = process.argv[2] || fileURLToPath(new URL("../manual-do-aluno.pdf", import.meta.url));
const preview = process.argv[3];

const browser = await launchBrowser();
try {
  const page = await browser.newPage();
  await page.goto(html.href);
  await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode().catch(() => {}))));
  await page.pdf({ path: out, format: "A5", printBackground: true, preferCSSPageSize: true });
  if (preview) {
    await page.setViewportSize({ width: 560, height: 800 });
    await page.screenshot({ path: preview, fullPage: true });
  }
  console.log(pathToFileURL(out).href);
} finally {
  await browser.close();
}
