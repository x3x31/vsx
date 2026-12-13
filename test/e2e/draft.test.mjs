/**
 * Primeiro uso, no celular, sem conta e sem o Codespace: o vsx sugere os passos,
 * não obriga, e já dá para criar, editar e executar HTML, CSS e JavaScript.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, startStaticServer } from "../helpers.mjs";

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
    await page.waitForSelector("#steps:not([hidden])");
    assert.ok(await page.isHidden("#modal-connect"), "a janela de conectar não abre sozinha");
    assert.match(await page.textContent("#steps"), /Passo 1 de 3.*Conecte ao GitHub/s);
    await page.waitForSelector("#splash", { state: "hidden" });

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
    await page.waitForSelector("#steps:not([hidden])");
    await openFile(page, "conta.js");
    await active(page, "conta.js");
    assert.equal(await page.evaluate(() => document.querySelector(".CodeMirror").CodeMirror.getValue()), "console.log(6 * 7);");

    // enviar pede a conta; "Agora não" guarda a escolha
    await page.waitForSelector("#splash", { state: "hidden" });
    await page.click("#btn-commit");
    await page.waitForSelector("#modal-connect:not([hidden])");
    await page.click("#btn-connect-cancel");
    await page.evaluate(() => document.getElementById("btn-step-skip").click());
    await page.reload();
    await page.waitForFunction(() => document.documentElement.dataset.vsxReady);
    await page.waitForTimeout(500);
    assert.ok(await page.isHidden("#steps"));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});
