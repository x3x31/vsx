/**
 * Logo depois de uma publicação, o celular pode misturar arquivos de duas
 * versões. O vsx precisa perceber e se recuperar sozinho, e os botões, responder.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fsp from "node:fs/promises";
import path from "node:path";
import { launchBrowser, ROOT, startStaticServer } from "../helpers.mjs";

const html = await fsp.readFile(path.join(ROOT, "index.html"), "utf8");
// como era a 2.9.1: sem a tela do Executar, sem o botão e sem a conferência
const oldHtml = html
  .replace(/<div class="runner"[\s\S]*?<div class="splash"/, '<div class="splash"')
  .replace(/<button[^>]*id="btn-run"[\s\S]*?<\/button>/, "")
  .replace(/<meta name="vsx-version"[^>]*>/, "")
  .replace(/<script>\s*\/\/ O vsx não iniciou[\s\S]*?<\/script>/, "");

async function open(mix) {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
  await mix(page, site.url);
  return { page, site, close: async () => { await browser.close(); await site.close(); } };
}

const worksAgain = async (page) => {
  await page.waitForFunction(() => document.documentElement.dataset.vsxReady);
  await page.waitForSelector("#modal-connect:not([hidden])");
  await page.click("#btn-connect-cancel");
  await page.waitForSelector("#splash", { state: "hidden" });
  await page.click("#btn-opencode");
  await page.waitForSelector("#modal-connect:not([hidden])");
};

test("página antiga com código novo: recarrega sozinho e os botões respondem", async () => {
  assert.ok(!oldHtml.includes('id="runner"') && !oldHtml.includes("vsx-version") && !oldHtml.includes("btn-recover"));
  let loads = 0;
  const { page, site, close } = await open((p, url) =>
    p.route(`${url}/`, (route) => {
      if (!route.request().isNavigationRequest() || ++loads > 1) return route.continue();
      return route.fulfill({ contentType: "text/html; charset=utf-8", body: oldHtml });
    }),
  );
  try {
    await page.goto(site.url);
    await worksAgain(page);
    assert.equal(loads, 2, "recarrega uma vez só");
  } finally {
    await close();
  }
});

test("código que não inicia: tenta uma vez e, se continuar, mostra o botão de recuperar", async () => {
  let broken = true;
  const { page, site, close } = await open((p, url) =>
    p.route(`${url}/js/main.js`, (route) =>
      broken ? route.fulfill({ contentType: "text/javascript", body: 'import { nada } from "./version.js";' }) : route.continue(),
    ),
  );
  try {
    await page.goto(site.url);
    await page.waitForSelector("#btn-recover");
    broken = false;
    await page.click("#btn-recover");
    await worksAgain(page);
  } finally {
    await close();
  }
});
