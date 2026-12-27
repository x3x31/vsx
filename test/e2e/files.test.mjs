/**
 * Aba Arquivos e abas do Editor.
 *
 * A pasta do primeiro nível onde está o item aberto ou tocado fica com o ícone
 * amarelo. Dentro de uma pasta, subpasta e arquivo têm a mesma altura de linha.
 * Com muitas abas, a barra rola até o nome do arquivo aberto; a linha azul da
 * aba ativa fica embaixo. As barras de rolagem têm 7px.
 *
 *   node --test test/e2e/files.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, skipSteps, startStaticServer } from "../helpers.mjs";

const LONG = Array.from({ length: 8 }, (_, i) => `A/arquivo-com-nome-comprido-${i + 1}.txt`);
const FILES = Object.fromEntries(
  [...LONG, "A/sub/dois.txt", "A/sub/fundo/tres.txt", "B/quatro.txt", "Projeto1/index.html"].map((path) => [path, `${path}\n`]),
);

test("arquivos: pasta amarela, linhas iguais, aba à vista com a linha embaixo", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.addInitScript((files) => {
      if (top === window && !localStorage.getItem("vsx.draft")) localStorage.setItem("vsx.draft", JSON.stringify({ files, folders: [] }));
    }, FILES);
    await page.goto(site.url);
    await skipSteps(page);

    const row = (path) => page.locator(`#file-tree .tree-row[data-path="${path}"]`);
    const tap = (path) => row(path).evaluate((node) => node.click());
    const current = () => page.locator("#file-tree .tree-row.current").evaluateAll((nodes) => nodes.map((node) => node.dataset.path));
    const yellow = (path) => row(path).locator(".tree-icon").evaluate((node) => getComputedStyle(node).color);

    // tocar numa pasta do primeiro nível: ela fica amarela; tocar em outra, passa para ela
    await tap("A");
    assert.deepEqual(await current(), ["A"]);
    const gold = await yellow("A");
    assert.notEqual(gold, await yellow("B"));
    await tap("B");
    assert.deepEqual(await current(), ["B"]);

    // uma subpasta mais funda: a amarela é a do primeiro nível
    await tap("A/sub");
    assert.deepEqual(await current(), ["A"]);

    // dentro da pasta, subpasta e arquivo têm a mesma altura; a do primeiro nível é maior
    const height = (path) => row(path).evaluate((node) => node.getBoundingClientRect().height);
    assert.equal(await height("A/sub"), await height(LONG[0]));
    assert.ok((await height("A")) > (await height("A/sub")));

    // abrir arquivo: a pasta dele fica amarela
    await tap("B/quatro.txt");
    assert.deepEqual(await current(), ["B"]);
    for (const path of LONG) await tap(path);
    assert.deepEqual(await current(), ["A"]);

    // muitas abas: a do arquivo aberto está à vista
    const visible = () =>
      page.evaluate(() => {
        const bar = document.getElementById("tabbar").getBoundingClientRect();
        const tab = document.querySelector("#tabbar .tab.active").getBoundingClientRect();
        return tab.left >= bar.left - 1 && tab.right <= bar.right + 1;
      });
    await page.waitForSelector("#tabbar .tab.active");
    assert.ok(await page.evaluate(() => document.getElementById("tabbar").scrollWidth > document.getElementById("tabbar").clientWidth));
    assert.ok(await visible(), "a última aberta");
    await tap("B/quatro.txt"); // a primeira aba, lá no começo
    assert.ok(await visible(), "a primeira, de novo");
    assert.deepEqual(await current(), ["B"]);

    // a linha azul da aba ativa fica embaixo
    const line = await page.locator("#tabbar .tab.active").evaluate((node) => {
      const style = getComputedStyle(node, "::before");
      return { gap: node.getBoundingClientRect().height - parseFloat(style.top) - parseFloat(style.height), bottom: style.bottom };
    });
    assert.deepEqual(line, { gap: 0, bottom: "0px" });

    assert.deepEqual(errors, []);
    await context.close();

    // as barras de rolagem: 7px (30% menos que os 10px de antes)
    const desk = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await desk.goto(site.url);
    // o navegador de teste usa barras sobrepostas: confere a regra do css
    const bar = await desk.evaluate(() => {
      for (const sheet of document.styleSheets) {
        for (const rule of sheet.cssRules) if (rule.selectorText === "::-webkit-scrollbar") return [rule.style.width, rule.style.height];
      }
      return null;
    });
    assert.deepEqual(bar, ["7px", "7px"]);
  } finally {
    await browser.close();
    await site.close();
  }
});
