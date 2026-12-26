/**
 * Segurar um arquivo ou uma pasta: Baixar (no computador) ou Compartilhar
 * (no celular); a pasta vai num .zip. Os avisos aparecem embaixo da barra
 * superior. O Manual tem o × e o zoom das páginas. O texto digitado com o
 * teclado do celular não some quando o teclado desce.
 *
 *   node --test test/e2e/share.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import pw from "playwright";
import { launchBrowser, skipSteps, startStaticServer } from "../helpers.mjs";

const hold = async (page, selector) => {
  const row = page.locator(selector).first();
  await row.scrollIntoViewIfNeeded();
  const box = await row.boundingBox();
  await page.mouse.move(box.x + 60, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForSelector("#modal-menu:not([hidden])");
  await page.mouse.up();
};

test("segurar um arquivo ou uma pasta: Baixar, a pasta em .zip; aviso no topo", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 1280, height: 800 }, acceptDownloads: true });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto(site.url);
    await skipSteps(page);

    const file = await page.locator('.tree-row[data-kind="file"]').first().getAttribute("data-path");
    await hold(page, `.tree-row[data-path="${file}"]`);
    // nenhum texto fica selecionado por segurar
    assert.equal(await page.evaluate(() => String(window.getSelection())), "");
    assert.equal(await page.textContent('.menu-option[data-id="share"]'), "Baixar");
    let wait = page.waitForEvent("download");
    await page.click('.menu-option[data-id="share"]');
    let got = await wait;
    assert.equal(got.suggestedFilename(), file.split("/").pop());

    // o aviso fica logo abaixo da barra superior
    await page.waitForSelector("#toast:not([hidden])");
    const bar = await page.locator("#titlebar").boundingBox();
    const note = await page.locator("#toast").boundingBox();
    assert.ok(note.y >= bar.y + bar.height && note.y <= bar.y + bar.height + 20, `aviso em ${note.y}`);
    assert.match(await page.textContent("#toast"), /Baixado/);

    // a pasta vira um .zip com tudo o que tem dentro
    const folder = await page.locator('.tree-row[data-kind="folder"]').first().getAttribute("data-path");
    await hold(page, `.tree-row[data-path="${folder}"]`);
    assert.equal(await page.textContent('.menu-option[data-id="share"]'), "Baixar (.zip)");
    wait = page.waitForEvent("download");
    await page.click('.menu-option[data-id="share"]');
    got = await wait;
    const name = folder.split("/").pop();
    assert.equal(got.suggestedFilename(), `${name}.zip`);
    const bytes = await readFile(await got.path());
    assert.equal(bytes.subarray(0, 4).toString("latin1"), "PK\x03\x04");
    assert.ok(bytes.includes(Buffer.from(`${name}/`)), "os arquivos vão dentro da pasta");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("Manual: × depois do Baixar PDF fecha, e as páginas aumentam com Ctrl+roda", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 1280, height: 800 } });
    await page.goto(site.url);
    await skipSteps(page);
    await page.click("#btn-user");
    await page.click("#btn-manual");
    await page.waitForSelector("#modal-manual:not([hidden])");
    const manual = page.frameLocator("#manual-frame");
    await manual.locator("#bar-close").waitFor();
    // o × fica à direita do Baixar PDF
    const pdf = await manual.locator("a[download]").boundingBox();
    const close = await manual.locator("#bar-close").boundingBox();
    assert.ok(close.x >= pdf.x + pdf.width, "× depois do Baixar PDF");

    const frame = page.frame({ url: /manual\.html/ });
    const zoom = () => frame.evaluate(() => Number(document.documentElement.style.getPropertyValue("--zoom") || 1));
    await page.mouse.move(640, 500);
    await page.keyboard.down("Control");
    await page.mouse.wheel(0, -100);
    await page.keyboard.up("Control");
    await frame.waitForFunction(() => Number(document.documentElement.style.getPropertyValue("--zoom")) > 1);
    // a tela do vsx não muda
    assert.equal(await page.evaluate(() => window.visualViewport.scale), 1);
    assert.ok((await zoom()) > 1);

    await manual.locator("#bar-close").click();
    await page.waitForSelector("#modal-manual", { state: "hidden" });

    // fora do vsx o manual não mostra o ×
    const alone = await browser.newPage({ serviceWorkers: "block" });
    await alone.goto(new URL("docs/manual/manual.html", site.url + "/").href);
    assert.ok(await alone.isHidden("#bar-close"));
  } finally {
    await browser.close();
    await site.close();
  }
});

test("celular: o que foi digitado com o teclado não some quando ele desce", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ ...pw.devices["Pixel 5"], serviceWorkers: "block" });
    const page = await context.newPage();
    await page.goto(site.url);
    await skipSteps(page);
    await page.locator("#file-tree .tree-name", { hasText: "index.html" }).first().evaluate((el) => el.click());
    await page.waitForSelector(".tab.active");
    const cm = () => page.evaluate(() => document.querySelector("#editor-host .CodeMirror").CodeMirror.getLine(0));
    const before = await cm();
    await page.evaluate(() => {
      const editor = document.querySelector("#editor-host .CodeMirror").CodeMirror;
      editor.focus();
      editor.setCursor({ line: 0, ch: 0 });
    });
    const cdp = await context.newCDPSession(page);
    // o teclado sublinha a palavra enquanto ela é escrita
    await cdp.send("Input.imeSetComposition", { text: "ola", selectionStart: 3, selectionEnd: 3 });
    await page.waitForTimeout(200);
    // o teclado desce: a tela cresce
    const size = page.viewportSize();
    await page.setViewportSize({ width: size.width, height: size.height + 200 });
    await page.waitForTimeout(500);
    assert.equal(await cm(), `ola${before}`);
    await context.close();
  } finally {
    await browser.close();
    await site.close();
  }
});

test("voltar: menu da conta, Manual, editor expandido, menu de segurar e, por fim, fecha o vsx", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto(site.url);
    await skipSteps(page);
    const back = async () => {
      await page.evaluate(() => history.back());
      await page.waitForFunction(() => history.state?.vsxGuard);
      await page.waitForTimeout(100);
    };
    const max = () => page.evaluate(() => document.documentElement.classList.contains("editor-max"));

    await page.locator("#file-tree .tree-name", { hasText: "index.html" }).first().evaluate((el) => el.click());
    await page.waitForSelector("#btn-float-toggle");
    await page.tap("#btn-float-toggle");
    await page.tap("#btn-expand");
    assert.ok(await max());
    await page.click("#btn-user");
    await page.click("#btn-manual");
    await page.waitForSelector("#modal-manual:not([hidden])");
    await page.click("#btn-user");
    await page.waitForSelector("#user-menu:not([hidden])");

    await back();
    await page.waitForSelector("#user-menu", { state: "hidden" });
    assert.ok(await page.isVisible("#modal-manual"));
    await back();
    await page.waitForSelector("#modal-manual", { state: "hidden" });
    assert.ok(await max(), "o editor continua expandido atrás");
    await back();
    await page.waitForFunction(() => !document.documentElement.classList.contains("editor-max"));

    // o menu de segurar um arquivo
    await page.evaluate(() => document.querySelector('#dock [data-open="panel-files"]:not([hidden])')?.click());
    await hold(page, '.tree-row[data-kind="file"]');
    await back();
    await page.waitForSelector("#modal-menu", { state: "hidden" });

    // nada aberto e nada conectado: fecha o vsx
    await page.evaluate(() => (window.close = () => {}));
    await page.evaluate(() => history.back());
    await page.waitForFunction((re) => new RegExp(re, "s").test(document.getElementById("toast").textContent), "Toque em voltar para fechar o vsx");
    await page.waitForFunction(() => !history.state?.vsxGuard);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});
