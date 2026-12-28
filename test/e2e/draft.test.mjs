/**
 * Primeiro uso, no celular, sem conta e sem o Codespace: o vsx sugere os passos,
 * não obriga, e já dá para criar, editar e executar HTML, CSS e JavaScript.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, skipSteps, startStaticServer, openFloat, visibleFloat } from "../helpers.mjs";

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
    // a abertura não pede conta: só o convite na lista de repositórios
    await page.waitForSelector("#repo-list .empty-connect", { state: "attached" });
    assert.ok(await page.isHidden("#modal-connect"), "sem janela de conectar ao abrir");
    await skipSteps(page);

    // o menu da conta abre mesmo sem conta, com o manual
    await page.click("#btn-user");
    await page.waitForSelector("#btn-manual");
    assert.equal(await page.textContent("#menu-connect-title"), "Conectar no GitHub");
    assert.equal(await page.textContent("#menu-codespace-title"), "Ligar o Codespace");
    await page.keyboard.press("Escape");

    // sem conta, nada de criar, atualizar ou filtrar repositórios
    for (const id of ["btn-new-repo", "btn-reload-repos", "repo-search"]) assert.ok(await page.isHidden(`#${id}`), id);

    // edita o exemplo e executa sem salvar
    await openFile(page, "index.html");
    await active(page, "index.html");
    await write(page, "Olá, mundo!", "Oi, turma!");
    await openFloat(page);
    await page.click("#btn-run");
    const frame = page.frameLocator("#runner-frame");
    await frame.locator("h1", { hasText: "Oi, turma!" }).waitFor();
    await frame.locator("#botao").click();
    assert.equal(await frame.locator("#botao").textContent(), "Funcionou!");
    await page.click("#btn-runner-close");

    // cria um arquivo JavaScript e vê o Console
    await page.evaluate(() => document.querySelector('.tree-folder[data-path="Projeto1"] .tree-add').click());
    await page.fill("#dialog-input", "conta.js");
    await page.keyboard.press("Enter");
    await active(page, "conta.js");
    await write(page, "", "console.log(6 * 7);");
    await openFloat(page);
    await page.click("#btn-run");
    await page.frameLocator("#runner-frame").locator(".line", { hasText: "42" }).waitFor();
    await page.click("#btn-runner-close");

    // sem tocar em Salvar, o rascunho continua aqui depois de reabrir
    await page.reload();
    await skipSteps(page); // os passos aparecem de novo a cada abertura
    await openFile(page, "conta.js");
    await active(page, "conta.js");
    assert.equal(await page.evaluate(() => document.querySelector(".CodeMirror").CodeMirror.getValue()), "console.log(6 * 7);");

    // na raiz de Local só se criam projetos, com o próximo nome já escrito
    await page.evaluate(() => document.querySelector(".tree-root .tree-add").click());
    assert.equal(await page.textContent("#dialog-title"), "Novo projeto");
    assert.equal(await page.inputValue("#dialog-input"), "Projeto2");
    await page.keyboard.press("Enter");
    await page.waitForSelector('.tree-folder[data-path="Projeto2"]', { state: "attached" });

    // pastas em Local: cria, cria um arquivo dentro dela e tudo continua depois de reabrir
    assert.equal(await page.textContent("#repo-empty"), "Local");
    await page.evaluate(() => document.getElementById("btn-new-folder").click());
    assert.equal(await page.inputValue("#dialog-input"), "Projeto3");
    await page.click('.folder-choice[data-folder="Projeto2"]');
    assert.equal(await page.inputValue("#dialog-input"), "", "dentro de um projeto não sugere outro projeto");
    await page.click('.folder-choice[data-folder=""]');
    assert.equal(await page.inputValue("#dialog-input"), "Projeto3");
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

    // a pasta nova fica onde o aluno escolher na árvore
    await page.evaluate(() => document.getElementById("btn-new-folder").click());
    assert.deepEqual(await page.locator(".folder-choice").allTextContents(), ["Local", "paginas", "Projeto1", "Projeto2"]);
    await page.click('.folder-choice[data-folder="paginas"]');
    await page.fill("#dialog-input", "fotos");
    await page.click("#btn-dialog-ok");
    await page.waitForSelector('.tree-folder[data-path="paginas/fotos"]', { state: "attached" });

    // segurar: renomeia a pasta (o arquivo aberto vai junto, com o que foi escrito) e remove
    await write(page, "", "<h1>Sobre</h1>");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.evaluate(() => document.querySelector('#dock [data-open="panel-files"]:not([hidden])')?.click());
    const hold = async (path) => {
      const row = page.locator(`.tree-row[data-path="${path}"]`);
      await row.scrollIntoViewIfNeeded();
      const box = await row.boundingBox();
      await page.mouse.move(box.x + 60, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForSelector("#modal-menu:not([hidden])");
      await page.mouse.up();
    };
    await hold("paginas");
    await page.click('.menu-option[data-id="rename"]');
    await page.fill("#dialog-input", "site");
    await page.click("#btn-dialog-ok");
    await page.waitForSelector('.tree-folder[data-path="site/fotos"]', { state: "attached" });
    assert.equal(await page.getAttribute(".tab.active", "title"), "site/sobre.html");
    await hold("site/sobre.html");
    await page.click('.menu-option[data-id="rename"]');
    assert.equal(await page.evaluate(() => getSelection().toString()), "sobre", "só o nome fica selecionado, sem o tipo");
    await page.fill("#dialog-input", "eu.html");
    await page.click("#btn-dialog-ok");
    await page.waitForSelector('.tree-file[data-path="site/eu.html"]', { state: "attached" });
    assert.equal(await page.evaluate(() => document.querySelector(".CodeMirror").CodeMirror.getValue()), "<h1>Sobre</h1>");
    await hold("site");
    await page.click('.menu-option[data-id="remove"]');
    assert.match(await page.textContent("#dialog-text"), /1 arquivo/);
    await page.click("#btn-dialog-ok");
    await page.waitForSelector('[data-path^="site"]', { state: "detached" });
    assert.equal(await page.locator(".tab", { hasText: "eu.html" }).count(), 0, "a aba do arquivo removido fecha");

    // enviar pede a conta, na mesma janela do passo 1
    await page.locator("#btn-commit").evaluate((b) => b.click()); // no celular sem GitHub a linha dele some
    await page.waitForSelector("#modal-connect:not([hidden])");
    assert.ok(await page.isVisible("#connect-step"));
    assert.equal(await page.textContent("#btn-connect-cancel"), "Agora não");
    await page.click("#btn-connect-cancel");

    // sem conta e sem Codespace, Sair fecha direto
    await page.evaluate(() => (window.close = () => {}));
    await page.click("#btn-user");
    await page.click("#btn-logout");
    await page.waitForFunction((re) => new RegExp(re, "s").test(document.getElementById("toast").textContent), "Já pode fechar");
    await page.waitForFunction(() => !history.state?.vsxGuard);
    assert.ok(await page.isHidden("#modal-exit"));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});
