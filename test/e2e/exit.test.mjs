/**
 * Menu da conta com o Codespace ligado: Conectar/Desconectar, Ligar/Desligar e
 * Sair, que pergunta o que desligar antes de fechar.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fakeCodespace, launchBrowser, skipSteps, startStaticServer } from "../helpers.mjs";

test("menu da conta: desligar, ligar, desconectar e sair", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    const codespace = await fakeCodespace(page);
    const ready = async () => {
      await page.waitForFunction(() => document.getElementById("menu-codespace-title")?.textContent === "Desligar o Codespace");
      await skipSteps(page);
    };
    await page.goto(site.url);
    await ready();
    assert.ok(await page.isVisible("#btn-new-repo"), "com conta, dá para criar repositório");
    assert.ok(await page.isVisible("#repo-search"));

    // na tela principal, com algo conectado, o voltar abre o Sair do vsx; outro voltar o fecha
    const back = async () => {
      await page.evaluate(() => history.back());
      await page.waitForFunction(() => history.state?.vsxGuard);
      await page.waitForTimeout(100);
    };
    await back();
    await page.waitForSelector("#modal-exit:not([hidden])");
    await back();
    await page.waitForSelector("#modal-exit", { state: "hidden" });

    // desligar pelo menu; depois o item vira Ligar e abre a janela
    const titles = () => page.locator("#menu-connect-title, #menu-codespace-title").allTextContents();
    await page.click("#btn-user");
    assert.deepEqual(await titles(), ["Desconectar do GitHub", "Desligar o Codespace"]);
    await page.click("#btn-menu-codespace");
    await page.waitForFunction(() => document.getElementById("menu-codespace-title").textContent === "Ligar o Codespace");
    await page.click("#btn-user");
    assert.deepEqual(await titles(), ["Desconectar do GitHub", "Ligar o Codespace"]);
    await page.click("#btn-menu-codespace");
    await page.waitForSelector("#modal-opencode:not([hidden])");
    await page.click("#btn-opencode-close");

    // Sair com tudo ligado: pergunta; desliga o Codespace e mantém a conta
    codespace.on = true;
    await page.reload();
    await ready();
    await page.evaluate(() => (window.close = () => {}));
    await page.click("#btn-user");
    await page.click("#btn-logout");
    await page.waitForSelector("#modal-exit:not([hidden])");
    assert.ok(await page.isChecked("#exit-codespace-check"));
    assert.ok(!(await page.isChecked("#exit-github-check")));
    await page.click("#btn-exit-ok");
    await page.waitForFunction((re) => new RegExp(re, "s").test(document.getElementById("toast").textContent), "Codespace foi desligado.*fechar esta aba");
    await page.waitForFunction(() => !history.state?.vsxGuard);
    assert.equal(codespace.on, false, "o pedido chegou ao GitHub");
    assert.ok(await page.evaluate(() => localStorage.getItem("vsx.token")));

    // desconectar desliga o Codespace junto e volta ao Local
    codespace.on = true;
    await page.reload();
    await ready();
    await page.click("#btn-user");
    await page.click("#btn-menu-connect");
    await page.waitForSelector("#modal-dialog:not([hidden])");
    assert.match(await page.textContent("#dialog-text"), /Codespace também será desligado/);
    await page.click("#btn-dialog-ok");
    await page.waitForFunction(() => document.getElementById("user-label").textContent === "Conectar");
    assert.equal(codespace.on, false);
    assert.ok(await page.isHidden("#btn-new-repo"));
    assert.ok(await page.isHidden("#repo-search"));
    assert.ok(await page.isVisible('#file-tree >> text="index.html"'));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});
