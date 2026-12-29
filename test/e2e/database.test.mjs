/** Banco de dados: o arquivo .db abre numa tela com a árvore das tabelas, o editor de SQL e o resultado. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, skipSteps, startStaticServer } from "../helpers.mjs";

const DB = "Aula/banco/escola.db";

async function start(browser, site, phone) {
  const context = await browser.newContext({ serviceWorkers: "block", viewport: phone ? { width: 390, height: 844 } : { width: 1200, height: 760 }, isMobile: phone, hasTouch: phone });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.addInitScript((path) => {
    if (top !== window) return; // o iframe do Executar não tem localStorage
    if (!localStorage.getItem("vsx.draft")) localStorage.setItem("vsx.draft", JSON.stringify({ files: { [path]: "", "Aula/ruim.sqlite": "isto não é um banco" }, folders: [] }));
  }, DB);
  await page.goto(site.url);
  await skipSteps(page);
  const open = async (path) => {
    for (const folder of ["Aula", "Aula/banco"]) {
      const row = page.locator(`.tree-folder[data-path="${folder}"]`);
      if ((await row.getAttribute("aria-expanded")) === "false") await row.evaluate((node) => node.click());
    }
    await page.locator(`.tree-file[data-path="${path}"]`).evaluate((node) => node.click());
    await page.waitForSelector("#database:not([hidden])");
  };
  const ready = () => page.waitForSelector("#btn-db-run:not([disabled])");
  const write = (sql) => page.evaluate((text) => document.querySelector("#db-editor .CodeMirror").CodeMirror.setValue(text), sql);
  const run = async (sql) => {
    await write(sql);
    await page.evaluate(() => (document.getElementById("db-output").textContent = ""));
    await page.click("#btn-db-run");
    // com tabela, as mensagens vão para o pop-up de baixo; sem tabela, ficam no Resultado
    await page.waitForSelector("#db-output .db-summary, #db-output .db-records");
    await ready();
    const toast = (await page.isVisible("#db-toast")) ? await page.innerText("#db-toast") : "";
    return `${toast}\n${await page.innerText("#db-output")}`;
  };
  const saved = () => page.evaluate((path) => JSON.parse(localStorage.getItem("vsx.draft")).files[path], DB);
  return { page, errors, open, ready, write, run, saved };
}

test("banco no celular: cria, consulta, erros, últimos 10 scripts e voltar", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const { page, errors, open, ready, write, run, saved } = await start(browser, site, true);
    await open(DB);
    await ready(); // a linguagem SQL é baixada sozinha
    // o Executar do SQL é redondo, só com o ícone
    const runBox = await page.locator("#btn-db-run").boundingBox();
    assert.equal(Math.round(runBox.width), Math.round(runBox.height));
    assert.equal((await page.innerText("#btn-db-run")).trim(), "");
    assert.equal(await page.getAttribute("#btn-db-run", "aria-label"), "Executar o script");
    assert.match(await page.innerText("#db-output"), /Banco vazio/);

    const out = await run(`CREATE TABLE turmas (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE alunos (id INTEGER PRIMARY KEY, nome TEXT, nota REAL, turma INTEGER REFERENCES turmas(id));
INSERT INTO turmas (nome) VALUES ('1A');
INSERT INTO alunos (nome, nota, turma) VALUES ('Ana', 9, 1), ('Bia', NULL, 1);
SELECT nome, nota FROM alunos;`);
    assert.match(out, /Executado com sucesso/);
    const under = (id) => page.evaluate((panel) => Math.round(document.getElementById(panel).getBoundingClientRect().top - document.querySelector(".db-layout").getBoundingClientRect().top), id);
    // o Executar sempre mostra o Resultado: o título dele fica logo abaixo da barra
    assert.ok(Math.abs(await under("db-result")) < 4, "Executar mostra o Resultado");
    assert.match(out, /5 comandos executados · 3 linhas afetadas/);
    assert.match(out, /Ana\s+9\.0\s+Bia\s+NULL/);
    // em Resultado, só a tabela; as mensagens estão no pop-up
    assert.equal(await page.locator("#db-output .db-summary, #db-output .db-result-head").count(), 0);
    assert.match(await page.innerText("#db-toast"), /Executado com sucesso[\s\S]*SELECT\s+2 linhas\s+linha 5 do script/);
    // muitas linhas: o cabeçalho fica preso embaixo da barra Resultado enquanto as linhas rolam
    await run("WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 60) SELECT x FROM c;");
    await page.locator("#db-output .db-records").evaluate((node) => (node.scrollTop = 400));
    const pinned = await page.evaluate(() => [document.querySelector("#db-output th").getBoundingClientRect().top, document.querySelector("#db-result .panel-head").getBoundingClientRect().bottom]);
    assert.ok(Math.abs(pinned[0] - pinned[1]) < 2, `cabeçalho preso: ${pinned}`);
    // o registro não quebra na largura do título da coluna: a tabela rola para o lado
    await run("SELECT 'um texto bem comprido que passa muito da largura do título' AS t, 1 AS n;");
    const cells = await page.evaluate(() => [...document.querySelectorAll("#db-output th, #db-output td")].map((cell) => cell.getBoundingClientRect().height));
    assert.ok(cells[2] <= cells[0] + 1, `linha sem quebra: ${cells}`);
    await page.click("#db-toast .db-toast-close");
    assert.ok(await page.isHidden("#db-toast"));
    // sem tabela, a mensagem fica no Resultado e não há pop-up
    assert.match(await run("UPDATE alunos SET nota = 9 WHERE nome = 'Ana';"), /Executado com sucesso/);
    assert.ok(await page.isHidden("#db-toast"));
    assert.equal(await page.locator("#db-output .db-summary").count(), 1);

    // zoom no SQL: Ctrl+roda aumenta a letra, Ctrl 0 volta ao normal
    const font = () => page.locator("#db-editor .CodeMirror").evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
    assert.equal(await font(), 13);
    await page.click('#db-dock [data-db-open="sql"]'); // o Executar levou ao Resultado: volta ao SQL pela faixa
    await page.waitForFunction(() => document.querySelector("#db-sql.full"));
    await page.waitForTimeout(100);
    const box = await page.locator("#db-editor .CodeMirror").boundingBox();
    await page.mouse.move(box.x + 40, box.y + 20);
    await page.keyboard.down("Control");
    await page.mouse.wheel(0, -100);
    await page.keyboard.up("Control");
    assert.ok((await font()) > 13);
    await page.click("#db-editor .CodeMirror");
    await page.keyboard.press("Control+0");
    assert.equal(await font(), 13);
    // e a pinça, no celular
    const cdp = await page.context().newCDPSession(page);
    const points = (d) => [{ x: box.x + 150 - d, y: box.y + 40, id: 0 }, { x: box.x + 150 + d, y: box.y + 40, id: 1 }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: points(30) });
    for (let i = 1; i <= 8; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: points(30 + i * 10) });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    assert.ok((await font()) > 13, "pinça");
    assert.equal(await page.evaluate(() => window.visualViewport.scale), 1); // a página não deu zoom
    await page.click("#db-editor .CodeMirror");
    await page.keyboard.press("Control+0");
    assert.ok((await saved()).startsWith("\u0000vsx-base64,")); // já está no projeto

    // a árvore se dobrou para dar lugar: saiu da página e ficou como botão na faixa da barra
    assert.ok(await page.locator("#db-tables.docked").count());
    assert.ok(await page.isVisible('#db-dock [data-db-open="tables"]'));
    // sanfona: rolando, o título que passa por baixo da barra entra na faixa; no topo, a árvore volta
    const layout = page.locator(".db-layout");
    const chips = () => page.locator("#db-dock .dock-btn:not([hidden])").allInnerTexts();
    await layout.evaluate((node) => (node.scrollTop = 0));
    // a árvore se desdobra acima do SQL, sem a tela pular: o título dela fica na faixa até aparecer
    await page.waitForFunction(() => !document.querySelector("#db-tables.docked"));
    assert.deepEqual((await chips()).map((text) => text.toUpperCase()), ["TABELAS"]);
    await layout.evaluate((node) => (node.scrollTop = 0));
    await page.waitForFunction(() => document.querySelector('#db-dock [data-db-open="tables"]').hidden);
    assert.deepEqual(await chips(), []);
    // sanfona de baixo: o Resultado, com o título ainda abaixo da tela, fica como botão no rodapé
    const lows = () => page.locator("#db-dock-bottom .dock-btn:not([hidden])").allInnerTexts();
    assert.deepEqual((await lows()).map((text) => text.toUpperCase()), ["RESULTADO"]);
    await page.click('#db-dock-bottom [data-db-goto="result"]');
    await page.waitForFunction(() => document.querySelector("#db-result.full"));
    assert.ok(Math.abs(await under("db-result")) < 4, "resultado embaixo da barra");
    await page.waitForFunction(() => document.getElementById("db-dock-bottom").hidden);
    await page.click("#db-result .panel-name"); // volta ao tamanho de antes
    for (const y of [60, 200, 500, 900]) await layout.evaluate((node, top) => node.scrollTo(0, top), y), await page.waitForTimeout(80);
    await page.waitForFunction(() => document.querySelector("#db-tables.docked"));
    assert.deepEqual((await chips()).map((text) => text.toUpperCase()), ["TABELAS", "SQL"]);
    // o botão da faixa amplia o painel e rola até ele, com o título logo abaixo da barra
    await page.click('#db-dock [data-db-open="sql"]');

    await page.waitForFunction(() => document.querySelector("#db-sql.full"));
    assert.ok(Math.abs(await under("db-sql")) < 4, "SQL embaixo da barra");
    // ocupa a área até a faixa de baixo, onde fica o Resultado
    await page.waitForSelector("#db-dock-bottom:not([hidden])");
    const space = await page.evaluate(() => document.querySelector(".db-layout").clientHeight - document.getElementById("db-dock-bottom").offsetHeight);
    assert.ok(Math.abs((await page.locator("#db-sql").boundingBox()).height - space) < 2, "SQL ocupa a área");
    assert.deepEqual((await page.locator("#db-dock-bottom .dock-btn:not([hidden])").allInnerTexts()).map((text) => text.toUpperCase()), ["RESULTADO"]);
    await page.click("#db-sql .panel-name"); // de novo: volta ao tamanho de antes
    assert.equal(await page.locator("#db-sql.full").count(), 0);
    // o nome amplia, e tabelas e campos se expandem
    await page.click('#db-dock [data-db-open="tables"]');
    await page.waitForFunction(() => document.querySelector("#db-tables.full:not(.docked)"));
    assert.ok(Math.abs(await under("db-tables")) < 4, "tabelas embaixo da barra");
    await page.click('[data-table="alunos"]');
    assert.equal(await page.locator('[data-column="alunos.id"] .db-marks [title="Chave primária"]').count(), 1);
    assert.equal(await page.locator('[data-column="alunos.turma"] .db-marks [title="Chave estrangeira: turmas"]').count(), 1);
    assert.equal(await page.locator('[data-column="alunos.nome"] .db-marks [title="Aceita NULL"]').count(), 1);
    assert.equal(await page.locator('[data-column="alunos.nota"] .codicon-symbol-ruler').count(), 1);
    const color = (icon) => page.locator(`#db-tree .codicon-${icon}`).first().evaluate((node) => getComputedStyle(node).color);
    assert.deepEqual([await color("key"), await color("key-foreign")], ["rgb(255, 197, 61)", "rgb(189, 147, 249)"]); // dourada e roxa
    await page.click('[data-column="alunos.turma"]');
    assert.match(await page.innerText("#db-tree"), /Chave estrangeira\s+→ turmas\.id/);
    // INTEGER PRIMARY KEY: numeração automática; com AUTOINCREMENT, autoincremento
    assert.equal(await page.locator('[data-column="alunos.id"] .db-marks [title="Numeração automática"]').count(), 1);
    assert.equal(await page.locator('[data-column="alunos.nome"] .db-marks .db-i-list-ordered').count(), 0);
    await page.click("#db-tables .panel-name"); // volta ao normal
    await run("CREATE TABLE senha (id INTEGER PRIMARY KEY AUTOINCREMENT, valor TEXT);");
    await page.click('#db-dock [data-db-open="tables"]');
    await page.click('[data-table="senha"]');
    assert.equal(await page.locator('[data-column="senha.id"] .db-marks [title="Autoincremento"]').count(), 1);
    await page.click('[data-column="senha.id"]');
    assert.match(await page.innerText("#db-tree"), /Autoincremento\s+AUTOINCREMENT: o banco numera sozinho e nunca reusa um número/);

    // ver os registros não mexe no editor nem na lista de scripts
    await page.click('[data-table="turmas"] .tree-add');
    await page.waitForFunction(() => /Registros de turmas/.test(document.getElementById("db-toast").textContent));
    assert.match(await page.evaluate(() => document.querySelector("#db-editor .CodeMirror").CodeMirror.getValue()), /^CREATE TABLE senha/);

    const wrong = await run("SELECT 1;\nSELECT * FROM nada;");
    assert.match(wrong, /Erro na linha 2: A tabela nada não existe neste banco/);
    assert.equal(await page.locator("#db-editor .db-error-line").count(), 1);

    // guarda os 10 últimos, do mais novo para o mais antigo, sem repetir
    for (let i = 1; i <= 11; i++) await run(`SELECT ${i};`);
    await run("SELECT 5;");
    await write("SELECT 'rascunho';");
    await page.click("#btn-db-history");
    const list = () => page.locator("#db-history .db-script code").allInnerTexts();
    assert.deepEqual(await list(), [5, 11, 10, 9, 8, 7, 6, 4, 3, 2].map((n) => `SELECT ${n};`));
    await page.locator("#db-history .db-script").nth(1).click();
    assert.equal(await page.evaluate(() => document.querySelector("#db-editor .CodeMirror").CodeMirror.getValue()), "SELECT 11;");
    await page.click("#btn-db-history");
    assert.equal((await list())[0], "SELECT 'rascunho';"); // o que não foi executado não se perde
    await page.click("#btn-db-history");

    // a logo não tapa o Executar nem os títulos, em nenhum arranjo
    const tap = async (panel) => {
      if (await page.isVisible(`#db-${panel} .panel-name`)) await page.click(`#db-${panel} .panel-name`);
      else await page.click(`#db-dock [data-db-open="${panel}"]`);
      await page.waitForTimeout(80);
    };
    for (const panel of ["tables", "sql", "result"]) {
      await tap(panel);
      const hit = await page.evaluate(() => {
        const box = (node) => node.getBoundingClientRect();
        const logo = box(document.getElementById("btn-db-close"));
        const over = (other) => other.width && logo.left < other.right && other.left < logo.right && logo.top < other.bottom && other.top < logo.bottom;
        return [...document.querySelectorAll("#btn-db-run, #database .panel-head")].filter((node) => over(box(node))).map((node) => node.id || node.textContent.trim());
      });
      assert.deepEqual(hit, [], panel);
      await tap(panel);
    }

    // com o teclado aberto, nada muda de tamanho (como o editor da tela principal): a coluna
    // rola até o cursor, e o Executar fica à vista acima do teclado
    await page.click('#db-dock [data-db-open="sql"], #db-sql .panel-name >> visible=true');
    if (await page.locator("#db-sql.full").count()) await page.click("#db-sql .panel-name");
    const sqlHeight = () => page.locator("#db-sql").evaluate((node) => Math.round(node.getBoundingClientRect().height));
    // recolher o Resultado: ele sai da página e fica preso na faixa de baixo
    await page.click("#btn-toggle-db-result");
    assert.ok(await page.isHidden("#db-result"), "Resultado fora da página");
    assert.ok(await page.isVisible('#db-dock-bottom [data-db-goto="result"]'), "Resultado na faixa de baixo");
    const before = await sqlHeight();
    await page.evaluate(() => document.querySelector("#db-editor .CodeMirror").CodeMirror.setValue(Array.from({ length: 30 }, (_, i) => `SELECT ${i};`).join("\n")));
    await page.click("#db-editor .CodeMirror");
    await page.setViewportSize({ width: 390, height: 430 });
    await page.waitForSelector("#database.keyboard");
    await page.keyboard.press("Control+End");
    await page.waitForTimeout(200);
    assert.equal(await sqlHeight(), before, "o SQL não cresce com o teclado");
    assert.ok(await page.isVisible(".db-bar"), "a barra continua");
    assert.ok((await page.isHidden("#db-result")) && (await page.isHidden("#db-dock-bottom")), "o Resultado recolhido não sobe com o teclado");
    const caret = await page.evaluate(() => document.querySelector("#db-editor .CodeMirror").CodeMirror.cursorCoords(null, "window"));
    assert.ok(caret.top >= 0 && caret.bottom <= 430, `cursor à vista: ${JSON.stringify(caret)}`);
    const button = await page.locator("#btn-db-run").boundingBox();
    assert.ok(button.y + button.height <= 430, "Executar à vista");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForSelector("#database:not(.keyboard)");
    assert.equal(await sqlHeight(), before, "nem encolhe ao fechar o teclado");
    // o botão da faixa de baixo traz o Resultado de volta
    await page.click('#db-dock-bottom [data-db-goto="result"]');
    await page.waitForSelector("#db-result:not(.collapsed):not(.docked)");
    await page.evaluate(() => document.querySelector("#db-editor .CodeMirror").CodeMirror.setValue("SELECT 11;"));

    // o voltar do celular fecha; ao abrir de novo, texto, scripts e dados continuam
    await page.goBack();
    await page.waitForSelector("#database", { state: "hidden" });
    await page.reload();
    await skipSteps(page).catch(() => {});
    await open(DB);
    await ready();
    assert.equal(await page.textContent("#db-count"), "3 tabelas");
    assert.equal(await page.evaluate(() => document.querySelector("#db-editor .CodeMirror").CodeMirror.getValue()), "SELECT 11;");
    await page.click("#btn-db-history");
    assert.equal((await list()).length, 11);
    await page.click("#btn-db-close");
    await page.waitForSelector("#database", { state: "hidden" });

    // um arquivo que não é um banco
    await open("Aula/ruim.sqlite");
    await page.waitForFunction(() => /não é um banco SQLite/.test(document.getElementById("db-output").textContent));
    await page.click("#btn-db-close");
    await page.waitForSelector("#database", { state: "hidden" });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("banco no computador: painéis, consulta sem fim e transação aberta", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const { page, errors, open, ready, write, run, saved } = await start(browser, site, false);
    await open(DB);
    await ready();
    await run("CREATE TABLE a (x INTEGER);");
    const before = await saved();

    // Ctrl+Enter executa; Parar interrompe e o banco volta ao que estava guardado
    await write("INSERT INTO a VALUES (1);\nWITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n) SELECT count(*) FROM n;");
    await page.click("#db-editor .CodeMirror");
    await page.keyboard.press("Control+Enter");
    await page.click("#btn-db-stop");
    await page.waitForFunction(() => /Execução interrompida/.test(document.getElementById("db-output").textContent));
    await ready();
    assert.equal(await saved(), before);
    assert.match(await run("SELECT count(*) FROM a;"), /\n0/);

    // abas de SQL: cada uma com o seu texto e o seu Resultado
    const value = () => page.evaluate(() => document.querySelector("#db-editor .CodeMirror").CodeMirror.getValue());
    const resultTitle = () => page.innerText("#db-result .panel-name");
    await page.click("#btn-db-new-tab");
    assert.equal(await page.getAttribute("#db-sql .db-tab.active", "data-tab"), "SQL1");
    assert.equal(await value(), "");
    assert.equal((await resultTitle()).toLowerCase(), "resultado sql1");
    assert.match(await page.innerText("#db-output"), /O Resultado de SQL1 aparece aqui/);
    assert.match(await run("SELECT 7 AS sete;"), /sete\s+7/);
    await page.click("#db-tab-0");
    assert.equal(await value(), "SELECT count(*) FROM a;");
    assert.equal((await resultTitle()).toLowerCase(), "resultado");
    assert.match(await page.innerText("#db-output"), /count\(\*\)/);
    assert.doesNotMatch(await page.innerText("#db-output"), /sete/);
    await page.click('[data-tab="SQL1"]');
    assert.match(await page.innerText("#db-output"), /sete\s+7/);
    assert.equal(await value(), "SELECT 7 AS sete;");
    // a próxima é SQL2; vazia, fecha sem perguntar e volta para a anterior
    await page.click("#btn-db-new-tab");
    assert.equal(await page.getAttribute("#db-sql .db-tab.active", "data-tab"), "SQL2");
    await page.click('[data-tab="SQL2"] .db-tab-close');
    assert.equal(await page.locator('[data-tab="SQL2"]').count(), 0);
    assert.equal(await page.getAttribute("#db-sql .db-tab.active", "data-tab"), "SQL1");
    // as abas ficam guardadas com o banco
    await page.waitForTimeout(500);
    const kept = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem("vsx.sql-scripts"))).pop().tabs);
    assert.deepEqual(kept, [{ name: "SQL1", text: "SELECT 7 AS sete;" }]);
    // limpar a aba: pergunta, apaga o SQL e o Desfazer traz de volta
    await page.click("#btn-db-clear");
    await page.waitForSelector("#modal-dialog:not([hidden])");
    await page.click("#btn-dialog-ok");
    assert.equal(await value(), "");
    assert.ok(await page.isDisabled("#btn-db-clear"));
    assert.match(await page.innerText("#db-output"), /sete\s+7/); // o Resultado fica
    await page.click("#db-editor .CodeMirror");
    await page.keyboard.press("Control+z");
    assert.equal(await value(), "SELECT 7 AS sete;");
    await page.click("#db-tab-0");

    // transação aberta: avisa, não guarda e confirma antes de fechar
    assert.match(await run("BEGIN; INSERT INTO a VALUES (2);"), /Há uma transação aberta/);
    assert.equal(await saved(), before);
    await page.keyboard.press("Escape");
    await page.waitForSelector("#modal-dialog:not([hidden])");
    await page.click("#btn-dialog-cancel");
    assert.ok(await page.isVisible("#database"));
    await run("COMMIT;");
    assert.notEqual(await saved(), before);

    // recolher e arrastar, como nos outros painéis
    await page.click("#btn-toggle-db-tables");
    assert.ok((await page.locator("#db-tables").boundingBox()).width < 60);
    await page.click("#btn-toggle-db-tables");
    const height = (await page.locator("#db-sql").boundingBox()).height;
    const bar = await page.locator("#db-splitter-result").boundingBox();
    await page.mouse.move(bar.x + 100, bar.y + 2);
    await page.mouse.down();
    await page.mouse.move(bar.x + 100, bar.y + 92, { steps: 4 });
    await page.mouse.up();
    assert.ok(Math.abs((await page.locator("#db-sql").boundingBox()).height - height - 90) < 6);

    await page.keyboard.press("Escape");
    await page.waitForSelector("#database", { state: "hidden" });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});
