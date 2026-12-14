/**
 * Primeiro uso, no celular, sem conta e sem o Codespace: o vsx sugere os passos,
 * não obriga, e já dá para criar, editar e executar HTML, CSS e JavaScript.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, skipSteps, startStaticServer } from "../helpers.mjs";

const openFile = (page, name) => page.locator("#file-tree .tree-name", { hasText: name }).first().evaluate((el) => el.click());
const write = (page, find, put) =>
  page.evaluate(([a, b]) => {
    const cm = document.querySelector(".CodeMirror").CodeMirror;
    cm.setValue(a ? cm.getValue().replace(a, b) : b);
  }, [find, put]);
const active = (page, name) => page.waitForFunction((n) => document.querySelector(".tab.active")?.textContent.includes(n), name);

test("sem conta: edita, cria e executa; nada se perde ao reabrir; conectar é só uma sugestão", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto(site.url);
    await page.waitForSelector("#modal-connect:not([hidden])");
    assert.ok(await page.isVisible("#connect-step"), "passo 1 numa janela");
    assert.equal(await page.textContent("#btn-connect-cancel"), "Agora não");
    await skipSteps(page);

    // o menu da conta abre mesmo sem conta, com o manual
    await page.click("#btn-user");
    await page.waitForSelector("#btn-manual");
    assert.ok(await page.isVisible("#btn-menu-connect"));
    await page.keyboard.press("Escape");

    // edita o exemplo e executa sem salvar
    await openFile(page, "index.html");
    await active(page, "index.html");
    await write(page, "Olá, mundo!", "Oi, turma!");
    await page.click("#btn-run");
    const frame = page.frameLocator("#runner-frame");
    await frame.locator("h1", { hasText: "Oi, turma!" }).waitFor();
    await frame.locator("#botao").click();
    assert.equal(await frame.locator("#botao").textContent(), "Funcionou!");
    await page.click("#btn-runner-close");

    // cria um arquivo JavaScript e vê o Console
    await page.evaluate(() => document.getElementById("btn-new-file").click());
    await page.fill("#dialog-input", "conta.js");
    await page.keyboard.press("Enter");
    await active(page, "conta.js");
    await write(page, "", "console.log(6 * 7);");
    await page.click("#btn-run");
    await page.frameLocator("#runner-frame").locator(".line", { hasText: "42" }).waitFor();
    await page.click("#btn-runner-close");

    // sem tocar em Salvar, o rascunho continua aqui depois de reabrir
    await page.reload();
    await skipSteps(page); // os passos aparecem de novo a cada abertura
    await openFile(page, "conta.js");
    await active(page, "conta.js");
    assert.equal(await page.evaluate(() => document.querySelector(".CodeMirror").CodeMirror.getValue()), "console.log(6 * 7);");

    // pastas em Local: cria, cria um arquivo dentro dela e tudo continua depois de reabrir
    assert.equal(await page.textContent("#repo-empty"), "Local");
    await page.evaluate(() => document.getElementById("btn-new-folder").click());
    await page.fill("#dialog-input", "paginas");
    await page.keyboard.press("Enter");
    await page.waitForSelector('.tree-folder[title="paginas"]', { state: "attached" });
    await page.reload();
    await skipSteps(page);
    await page.locator('.tree-folder[title="paginas"] .tree-add').evaluate((el) => el.click());
    await page.fill("#dialog-input", "sobre.html");
    await page.keyboard.press("Enter");
    await active(page, "sobre.html");
    assert.equal(await page.locator('.tree-file[title="paginas/sobre.html"]').count(), 1);

    // enviar pede a conta, fora dos passos
    await page.click("#btn-commit");
    await page.waitForSelector("#modal-connect:not([hidden])");
    assert.ok(await page.isHidden("#connect-step"));
    assert.equal(await page.textContent("#btn-connect-cancel"), "Cancelar");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});
