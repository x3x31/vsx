/** O voltar do celular: fecha a janela, depois a tela, depois oferece sair; só então volta à página anterior. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, skipSteps, startStaticServer, openFloat, visibleFloat } from "../helpers.mjs";

test("voltar: janela, menu, banco, execução, sair e página anterior", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.addInitScript(() => {
      if (top === window && location.protocol.startsWith("http") && !localStorage.getItem("vsx.draft"))
        localStorage.setItem("vsx.draft", JSON.stringify({ files: { "P/a.js": "console.log(1)", "P/x.db": "" }, folders: [] }));
    });
    const before = `${site.url.replace(/\/$/, "")}/version.json`; // a página de antes do vsx
    await page.goto(before);
    await page.goto(site.url);
    await skipSteps(page);
    const back = async () => {
      await page.evaluate(() => history.back());
      await page.waitForFunction(() => history.state?.vsxGuard);
      await page.waitForTimeout(100);
    };
    const open = async (path) => {
      const folder = page.locator('.tree-folder[data-path="P"]');
      if ((await folder.getAttribute("aria-expanded")) === "false") await folder.evaluate((node) => node.click());
      await page.locator(`.tree-file[data-path="${path}"]`).evaluate((node) => node.click());
    };
    const gone = (id) => page.waitForSelector(id, { state: "hidden" });

    // menu da conta e janela, inclusive a que tem dois níveis
    await page.click("#btn-user");
    await back();
    await gone("#user-menu");
    await page.click("#btn-user");
    await page.click("#btn-examples");
    await page.click('#examples-list [data-lang="python"]');
    await back();
    assert.ok((await page.locator("#examples-list button.card[data-lang]").count()) >= 11);
    await back();
    await gone("#modal-examples");

    // aula: a aula, a escolha, a lista de aulas, as linguagens e então fecha
    await page.click("#btn-user");
    await page.click("#btn-examples");
    await page.click('#examples-list [data-lang="javascript"]');
    await page.locator("#examples-list button.card").first().click();
    await page.click('#menu-options [data-id="aula"]');
    await page.waitForSelector("#modal-aula:not([hidden])");
    await back();
    await gone("#modal-aula");
    assert.ok(await page.isVisible("#modal-menu"));
    await back();
    await gone("#modal-menu");
    assert.ok(await page.isVisible("#modal-examples"));
    assert.equal(await page.locator("#examples-list button.card[data-lang]").count(), 0);
    await back();
    assert.ok((await page.locator("#examples-list button.card[data-lang]").count()) >= 11);
    await back();
    await gone("#modal-examples");

    // a execução
    await open("P/a.js");
    await openFloat(page);
    await page.click("#btn-run");
    await page.waitForSelector("#runner:not([hidden])");
    await back();
    await gone("#runner");

    // o banco: primeiro a lista de scripts, depois a pergunta da transação, depois a tela
    await open("P/x.db");
    await page.waitForSelector("#btn-db-run:not([disabled])");
    await page.click("#btn-db-history");
    await back();
    await gone("#db-history");
    assert.ok(await page.isVisible("#database"));
    await page.evaluate(() => document.querySelector("#db-editor .CodeMirror").CodeMirror.setValue("CREATE TABLE a (x); BEGIN; INSERT INTO a VALUES (1);"));
    await page.click("#btn-db-run");
    await page.waitForSelector("#db-output .db-summary.warn");
    await back();
    await page.waitForSelector("#modal-dialog:not([hidden])");
    await back();
    await gone("#modal-dialog");
    assert.ok(await page.isVisible("#database"));
    await back();
    await page.click("#btn-dialog-ok");
    await gone("#database");

    // depois de recarregar continua valendo, sem acumular passos
    const steps = await page.evaluate(() => history.length);
    await page.reload();
    await page.waitForFunction(() => history.state?.vsxGuard);
    await skipSteps(page).catch(() => {});

    assert.equal(await page.evaluate(() => history.length), steps);

    // nada aberto e nada conectado: o voltar fecha o vsx, sem perguntar
    await page.evaluate(() => (window.close = () => {}));
    await page.evaluate(() => history.back());
    await page.waitForFunction((re) => new RegExp(re, "s").test(document.getElementById("toast").textContent), "Toque em voltar para fechar o vsx");
    await page.waitForFunction(() => !history.state?.vsxGuard);
    assert.ok(await page.isHidden("#modal-dialog"));
    assert.ok(await page.isHidden("#modal-exit"));
    // saiu: agora o voltar leva à página anterior
    await page.evaluate(() => history.back());
    await page.waitForURL(before);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});
