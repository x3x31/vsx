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
    await page.waitForSelector("#db-output .db-summary");
    await ready();
    return page.innerText("#db-output");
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
    assert.match(await page.innerText("#db-output"), /Banco vazio/);

    const out = await run(`CREATE TABLE turmas (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE alunos (id INTEGER PRIMARY KEY, nome TEXT, nota REAL, turma INTEGER REFERENCES turmas(id));
INSERT INTO turmas (nome) VALUES ('1A');
INSERT INTO alunos (nome, nota, turma) VALUES ('Ana', 9, 1), ('Bia', NULL, 1);
SELECT nome, nota FROM alunos;`);
    assert.match(out, /Executado com sucesso/);
    assert.match(out, /5 comandos executados · 3 linhas afetadas/);
    assert.match(out, /Ana\s+9\.0\s+Bia\s+NULL/);
    assert.ok((await saved()).startsWith("\u0000vsx-base64,")); // já está no projeto

    // a árvore se dobrou para dar lugar; o nome amplia, e tabelas e campos se expandem
    assert.ok(await page.locator("#db-tables.collapsed").count());
    await page.click("#db-tables .panel-name");
    assert.ok(await page.locator("#db-sql.collapsed").count());
    await page.click('[data-table="alunos"]');
    assert.equal(await page.locator('[data-column="alunos.id"] .db-marks [title="Chave primária"]').count(), 1);
    assert.equal(await page.locator('[data-column="alunos.turma"] .db-marks [title="Chave estrangeira: turmas"]').count(), 1);
    assert.equal(await page.locator('[data-column="alunos.nome"] .db-marks [title="Aceita NULL"]').count(), 1);
    assert.equal(await page.locator('[data-column="alunos.nota"] .codicon-symbol-ruler').count(), 1);
    const color = (icon) => page.locator(`#db-tree .codicon-${icon}`).first().evaluate((node) => getComputedStyle(node).color);
    assert.deepEqual([await color("key"), await color("key-foreign")], ["rgb(255, 197, 61)", "rgb(189, 147, 249)"]); // dourada e roxa
    await page.click('[data-column="alunos.turma"]');
    assert.match(await page.innerText("#db-tree"), /Chave estrangeira\s+→ turmas\.id/);

    // ver os registros não mexe no editor nem na lista de scripts
    await page.click('[data-table="turmas"] .tree-add');
    await page.waitForFunction(() => /Registros de turmas/.test(document.getElementById("db-output").textContent));
    assert.match(await page.evaluate(() => document.querySelector("#db-editor .CodeMirror").CodeMirror.getValue()), /^CREATE TABLE turmas/);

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
    for (const panel of ["tables", "sql", "result"]) {
      await page.click(`#db-${panel} .panel-name`);
      const hit = await page.evaluate(() => {
        const box = (node) => node.getBoundingClientRect();
        const logo = box(document.getElementById("btn-db-close"));
        const over = (other) => other.width && logo.left < other.right && other.left < logo.right && logo.top < other.bottom && other.top < logo.bottom;
        return [...document.querySelectorAll("#btn-db-run, #database .panel-head")].filter((node) => over(box(node))).map((node) => node.id || node.textContent.trim());
      });
      assert.deepEqual(hit, [], panel);
      await page.click(`#db-${panel} .panel-name`);
    }

    // com o teclado aberto, fica só o editor, com o Executar à vista
    await page.click("#db-editor .CodeMirror");
    await page.setViewportSize({ width: 390, height: 430 });
    await page.waitForSelector("#database.typing");
    const button = await page.locator("#btn-db-run").boundingBox();
    assert.ok(button.y + button.height <= 430 && (await page.isHidden("#db-result")));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForSelector("#database:not(.typing)");

    // o voltar do celular fecha; ao abrir de novo, texto, scripts e dados continuam
    await page.goBack();
    await page.waitForSelector("#database", { state: "hidden" });
    await page.reload();
    await skipSteps(page).catch(() => {});
    await open(DB);
    await ready();
    assert.equal(await page.textContent("#db-count"), "2 tabelas");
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
