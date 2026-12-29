/** Exemplos: baixar pelo menu, banco de dados numa subpasta do projeto e o aviso de falta de internet. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, skipSteps, startStaticServer, openFloat, visibleFloat } from "../helpers.mjs";

test("exemplos: escolhe a linguagem e o tipo, baixa, executa e guarda o banco", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    const asked = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("request", (request) => /\/exemplos\//.test(request.url()) && asked.push(request.url()));
    await page.goto(site.url);
    await skipSteps(page);
    assert.deepEqual(asked, []); // nada vem ao abrir o vsx

    const menu = async (id) => {
      await page.evaluate(() => scrollTo(0, 0));
      await page.click("#btn-user");
      await page.click(id);
    };
    const get = async (lang, folder) => {
      await menu("#btn-examples");
      await page.click(`#examples-list [data-lang="${lang}"]`);
      await page.click(`[data-example="${folder}"]`);
      if (lang !== "portugol") await page.waitForSelector("#modal-examples", { state: "hidden" });
    };
    const frame = page.frameLocator("#runner-frame");
    const run = async (answers = []) => {
      await openFloat(page);
    await page.click("#btn-run");
      for (const answer of answers) {
        await frame.locator("#ask:not([hidden])").waitFor();
        await frame.locator("#answer").fill(answer);
        await frame.locator("#ask button").click();
      }
      await frame.locator("#stop[hidden]").waitFor({ state: "attached" });
      await page.waitForTimeout(150);
      const text = await frame.locator("#out").innerText();
      await page.click("#btn-runner-close");
      await page.waitForSelector("#runner", { state: "hidden" });
      return text;
    };
    const saved = (path) => page.evaluate((name) => JSON.parse(localStorage.getItem("vsx.draft")).files[name], path);

    // a lista tem dois níveis, e o voltar leva às linguagens
    await menu("#btn-examples");
    await page.click('#examples-list [data-lang="python"]');
    assert.equal(await page.textContent("#examples-title"), "Exemplos de Python");
    await page.click("#btn-examples-back");
    assert.ok((await page.locator("#examples-list button.card[data-lang]").count()) >= 11);
    // as linguagens com aulas vêm num grupo, as só com exemplos noutro
    assert.deepEqual(await page.locator("#examples-list .examples-group").allTextContents(), ["Com aulas", "Só exemplos"]);
    const [withLessons, onlyExamples] = await page.locator("#examples-list > ul").evaluateAll((lists) => lists.map((ul) => ul.innerText));
    assert.match(withLessons, /Portugol[\s\S]*\d+ aulas/);
    assert.doesNotMatch(onlyExamples, /\d+ aulas/);
    assert.match(onlyExamples, /Python/);
    await page.keyboard.press("Escape");
    await page.waitForSelector("#modal-examples", { state: "hidden" });

    // aulas: a pesquisa acha a aula; Baixar pergunta se é para ver a aula ou baixar o código
    await menu("#btn-examples");
    // número acha só o número inteiro: "01" é a Aula 01, e não a 10, 11 ou 19
    await page.click('button[data-lang="html"]');
    await page.fill("#examples-search", "01");
    await page.waitForFunction(() => document.querySelectorAll("#examples-list [data-example]").length === 1);
    assert.match(await page.textContent("#examples-list"), /Estrutura básica de uma página/);
    await page.fill("#examples-search", "");
    await page.click("#btn-examples-back");
    await page.fill("#examples-search", "aula 1 variaveis");
    await page.waitForSelector('#examples-list [data-example="EstruturadaAula01"]');
    assert.match(await page.textContent("#examples-list"), /Portugol · Programação Estruturada/);
    await page.click('[data-example="EstruturadaAula01"]');
    await page.waitForSelector("#modal-menu:not([hidden])");
    await page.click('#menu-options [data-id="aula"]');
    // a aula abre por cima; fechar (pelo x da própria aula) traz a escolha de volta
    const lesson = page.frameLocator("#aula-frame");
    await lesson.locator(".slide.cover").waitFor();
    assert.match(await lesson.locator("h1").first().textContent(), /Variáveis, constantes/);
    assert.ok(await lesson.locator('a[download][href$=".pdf"]').count());
    await lesson.locator("#bar-close").click();
    await page.waitForSelector("#modal-aula", { state: "hidden" });
    await page.waitForSelector("#modal-menu:not([hidden])");
    // de novo, agora fechando com o Esc (o mesmo caminho do voltar do celular)
    await page.click('#menu-options [data-id="aula"]');
    await lesson.locator(".slide.cover").waitFor();
    await page.focus("#modal-aula .manual-modal");
    await page.keyboard.press("Escape");
    await page.waitForSelector("#modal-aula", { state: "hidden" });
    await page.waitForSelector("#modal-menu:not([hidden])");
    assert.ok(await page.isVisible("#modal-examples"));
    await page.click('#menu-options [data-id="codigo"]');
    await page.waitForSelector("#modal-examples", { state: "hidden" });
    assert.match(await page.textContent(".tab.active"), /programa\.por/);
    assert.match(await run(["Ana", "B", "16", "1.62"]), /Ficha de matrícula[\s\S]*17 anos/);

    // baixar de novo não mexe no que o aluno tem
    await get("portugol", "EstruturadaAula01");
    await page.waitForSelector("#modal-menu:not([hidden])");
    await page.click('#menu-options [data-id="codigo"]');
    await page.waitForSelector('.tree-folder[data-path="EstruturadaAula012"]', { state: "attached" });

    // SQL: precisa instalar; o banco é um arquivo binário e continua de uma execução para outra
    await menu("#btn-examples");
    await page.click('#examples-list [data-lang="sql"]');
    await page.click('[data-example="BancoAula02"]');
    await page.waitForSelector("#modal-menu:not([hidden])");
    await page.click('#menu-options [data-id="codigo"]');
    await page.waitForSelector("#modal-examples", { state: "hidden" });
    assert.match(await page.textContent("#toast"), /Instalar SQL/);
    await openFloat(page);
    await page.click("#btn-install");
    await page.waitForSelector("#btn-run:not([hidden])", { state: "attached" });
    await run();
    const db = "BancoAula02/banco/escola.db";
    assert.ok((await saved(db)).startsWith("\u0000vsx-base64,"));
    assert.match(await run(), /INSERT: \d+ linha\(s\)/);
    await page.locator(`.tree-file[data-path="${db}"]`).evaluate((node) => node.click());
    await page.waitForSelector("#btn-db-run:not([disabled])"); // o .db abre na tela do banco
    assert.ok(await page.locator("#db-tree [data-table]").count());
    await page.click("#btn-db-close");
    await page.waitForSelector("#database", { state: "hidden" });

    // sem internet: avisa, e não abre a tela
    await context.setOffline(true);
    for (const id of ["#btn-examples", "#btn-menu-connect", "#btn-manual"]) {
      await page.evaluate(() => (document.getElementById("toast").textContent = ""));
      await menu(id);
      await page.waitForFunction(() => /Sem conexão com a internet/.test(document.getElementById("toast").textContent));
      assert.equal(await page.locator(".modal-backdrop:visible").count(), 0, id);
    }
    assert.equal(context.pages().length, 1);
    assert.match(await run(), /INSERT: \d+ linha\(s\)/); // executar continua funcionando (o SQL da aula)
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("editor: a coluna dos números fica parada na rolagem lateral", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.addInitScript(() => {
      const files = { "P/a.js": `const x = "${"abc ".repeat(60)}";\n`.repeat(40) };
      if (top === window) localStorage.setItem("vsx.draft", JSON.stringify({ files, folders: [] }));
    });
    await page.goto(site.url);
    await skipSteps(page);
    await page.locator('.tree-file[data-path="P/a.js"]').evaluate((node) => node.click());
    await page.waitForSelector(".CodeMirror-code .CodeMirror-linenumber");
    await page.waitForTimeout(400);
    // medido no mesmo instante da rolagem, antes de o CodeMirror poder corrigir
    const places = await page.evaluate(() => {
      const scroller = document.querySelector(".CodeMirror-scroll");
      const number = document.querySelector(".CodeMirror-code .CodeMirror-linenumber");
      return [0, 200, 700].map((x) => {
        scroller.scrollLeft = x;
        return [scroller.scrollLeft, number.getBoundingClientRect().left];
      });
    });
    assert.ok(places[2][0] > 600);
    assert.equal(places[1][1], places[0][1]);
    assert.equal(places[2][1], places[0][1]);
  } finally {
    await browser.close();
    await site.close();
  }
});
