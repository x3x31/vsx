/**
 * Linguagens: a tela do menu, o botão Instalar sobre o código e o Executar.
 * Só as que ficam no próprio vsx: as do jsDelivr dependem da internet.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, skipSteps, startStaticServer, openFloat, visibleFloat } from "../helpers.mjs";

const FILES = {
  "Projeto1/nota.por": `programa {
  funcao inicio() {
    cadeia nome
    escreva("Nome: ")
    leia(nome)
    escreva("Oi, ", nome, "\\n")
    inteiro v[2]
    v[5] = 1
  }
}`,
  "Projeto1/sem-fim.por": "programa {\n  funcao inicio() {\n    enquanto (verdadeiro) { }\n  }\n}",
  "Projeto1/alunos.sql": `CREATE TABLE aluno (nome TEXT, nota REAL);
INSERT INTO aluno VALUES ('Ana', 9.5), ('Bia', NULL);
SELECT * FROM aluno ORDER BY nome;

SELECT * FROM turma;`,
  "Projeto1/app.tsx": `import { useState } from "react";
import { passo } from "./passo";
export default function App() {
  const [n, setN] = useState<number>(0);
  return <button onClick={() => setN(n + passo)}>Cliques: {n}</button>;
}`,
  "Projeto1/passo.ts": "export const passo: number = 2;",
  "Projeto1/erro.ts": "const x: any = undefined;\n\nx.nada();",
  "Projeto1/oi.lua": 'io.write("Nome: ")\nprint("Oi, " .. io.read())\nprint(require("util"))',
  "Projeto1/util.lua": "return 42",
  "Projeto1/desenho.svg": '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><circle cx="40" cy="40" r="30" /></svg>',
  "Projeto1/Main.java": "class Main {}",
};

test("linguagens: lista, instala, executa sem internet e remove", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.addInitScript((files) => {
      if (top === window && !localStorage.getItem("vsx.draft")) localStorage.setItem("vsx.draft", JSON.stringify({ files, folders: [] }));
    }, FILES);
    await page.goto(site.url);
    await skipSteps(page);

    const open = async (name) => {
      await page.locator(`.tree-file[data-path="Projeto1/${name}"]`).evaluate((node) => node.click());
      await page.waitForFunction((n) => document.querySelector(".tab.active")?.textContent.includes(n), name);
    };
    const frame = page.frameLocator("#runner-frame");
    const run = async (name) => {
      await open(name);
      await openFloat(page);
    await page.click("#btn-run");
      await page.waitForSelector("#runner:not([hidden])");
    };
    const answer = async (text) => {
      await frame.locator("#ask:not([hidden])").waitFor();
      await frame.locator("#answer").fill(text);
      await frame.locator("#ask button").click();
    };
    const finished = async () => {
      await frame.locator("#stop[hidden]").waitFor({ state: "attached" });
      await page.waitForTimeout(100);
      return frame.locator("#out").innerText();
    };
    const close = async () => {
      await page.click("#btn-runner-close");
      await page.waitForSelector("#runner", { state: "hidden" });
    };

    // Portugol já vem no vsx: pergunta, resposta e o erro com a linha
    await run("nota.por");
    await answer("Ana");
    assert.match(await finished(), /Nome: Ana\nOi, Ana\nErro na linha 8: A posição 5 não existe em "v"/);
    await close();

    // um laço sem fim não trava o vsx
    await run("sem-fim.por");
    await page.waitForTimeout(300);
    await frame.locator("#stop").click();
    assert.match(await finished(), /interrompido/);
    await close();

    await run("desenho.svg");
    await frame.locator("circle").waitFor();
    await close();

    // só para editar: nenhum botão
    await open("Main.java");
    assert.ok((await page.isHidden("#btn-run")) && (await page.isHidden("#btn-install")));

    // um arquivo adulterado no caminho não é instalado
    await open("oi.lua");
    assert.match(await page.textContent("#btn-install"), /Instalar Lua · \d+ KB/);
    assert.ok(await page.isHidden("#btn-run"));
    await page.route("**/vendor/langs/lua.js", (route) => route.fulfill({ body: "alert(1)" }));
    await openFloat(page);
    await page.click("#btn-install");
    await page.waitForFunction(() => /Não foi possível instalar Lua/.test(document.getElementById("toast").textContent));
    assert.ok(await visibleFloat(page, "#btn-install"));
    await page.unroute("**/vendor/langs/lua.js");
    await openFloat(page);
    await page.click("#btn-install");
    await page.waitForSelector("#btn-run:not([hidden])", { state: "attached" });
    assert.ok(await page.isHidden("#btn-install"));
    // a instalação deixa um exemplo em Local, e o arquivo aberto continua aberto
    await page.waitForSelector('.tree-file[data-path="ProjetoExemploLua/adivinha.lua"]', { state: "attached" });
    assert.match(await page.textContent("#toast"), /ProjetoExemploLua/);
    assert.match(await page.textContent(".tab.active"), /oi\.lua/);
    await run("oi.lua");
    await answer("Bia");
    assert.match(await finished(), /Nome: Bia\nOi, Bia\n42\n/);
    await close();

    // a tela: instala por ela, e a lista muda de grupo
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click("#btn-user");
    await page.click("#btn-languages");
    const groups = () =>
      page.evaluate(() =>
        Object.fromEntries(
          [...document.querySelectorAll("#languages-list h3")].map((title) => [
            title.textContent,
            [...title.nextElementSibling.children].map((item) => item.firstElementChild.dataset.lang),
          ]),
        ),
      );
    let lists = await groups();
    assert.deepEqual(lists["Prontas para executar"], ["html", "javascript", "portugol", "visualg", "svg", "lua"]);
    assert.deepEqual(lists["Para instalar"], ["python", "sql", "typescript", "php", "ruby"]);
    assert.ok(lists["Só para editar"].includes("css"));
    for (const id of ["sql", "typescript"]) {
      await page.click(`button[data-lang="${id}"]`); // o card todo instala
      await page.waitForSelector(`[data-lang="${id}"] .card-state.on`);
    }
    await page.click("#btn-languages-close");

    // instalado uma vez, funciona sem internet
    await context.setOffline(true);
    await run("alunos.sql");
    assert.match(await finished(), /INSERT: 2 linha\(s\)[\s\S]*Erro na linha 5: no such table: turma/);
    assert.deepEqual(await frame.locator("th").allTextContents(), ["nome", "nota"]);
    assert.deepEqual(await frame.locator("td").allTextContents(), ["Ana", "9.5", "Bia", "NULL"]);
    await close();
    await run("app.tsx");
    await frame.locator("button").click();
    await frame.locator("button", { hasText: "Cliques: 2" }).waitFor();
    await close();
    await run("erro.ts");
    await frame.locator(".error", { hasText: "erro.ts, linha 3" }).waitFor();
    await close();
    await context.setOffline(false);

    assert.deepEqual(
      await page.locator(".tree-folder").evaluateAll((rows) => rows.map((row) => row.dataset.path)),
      ["Projeto1", "ProjetoExemploLua", "ProjetoExemploSQLite", "ProjetoExemploTypeScript"],
    );

    // remover devolve o botão Instalar
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click("#btn-user");
    await page.click("#btn-languages");
    // tocar na instalada pergunta antes de remover; depois ela volta a ter a seta de baixar
    await page.click('button[data-lang="sql"]');
    await page.click("#btn-dialog-ok");
    await page.waitForSelector('button[data-lang="sql"] .card-go.is-download');
    lists = await groups();
    assert.ok(lists["Para instalar"].includes("sql"));
    await page.keyboard.press("Escape");
    await page.waitForSelector("#modal-languages", { state: "hidden" });
    await open("alunos.sql");
    assert.ok((await visibleFloat(page, "#btn-install")) && (await page.isHidden("#btn-run")));

    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});
