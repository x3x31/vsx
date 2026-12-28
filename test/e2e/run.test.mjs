/**
 * Executar: a página HTML (com o CSS, o JS e as imagens do repositório) e o
 * JavaScript sozinho rodam no navegador, sem o Codespace, em tela cheia. A
 * logo no canto de baixo à direita fecha. Também confere que, depois do
 * login, a janela de ligar o Codespace não abre sozinha e o menu da conta abre.
 *
 *   node --test test/e2e/run.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, skipSteps, startStaticServer, openFloat, visibleFloat } from "../helpers.mjs";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "*",
};

// PNG de 1x1 pixel
const PIXEL = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

const FILES = {
  "README.md": "# Site\n",
  "index.html": `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>Meu site</title>
  <link rel="stylesheet" href="css/style.css" />
</head>
<body>
  <h1>Olá</h1>
  <img id="foto" src="img/foto.png" alt="" />
  <ul id="lista"></ul>
  <a id="sobre" href="sobre.html">Sobre</a>
  <a id="fora" href="https://example.com/">Fora</a>
  <iframe id="moldura" src="paginas/moldura.html"></iframe>
  <script src="js/app.js"></script>
</body>
</html>
`,
  "css/style.css": "h1 { color: rgb(255, 0, 0); }\nbody { background: url('../img/foto.png'); }\n",
  "js/app.js": `for (const nome of ["a", "b", "c"]) {
  const item = document.createElement("li");
  item.textContent = nome;
  document.getElementById("lista").append(item);
}
localStorage.setItem("visitas", "1");
document.body.dataset.visitas = localStorage.getItem("visitas");
// o endereço do próprio script, como um projeto que acha a pasta api/ a partir dele
document.body.dataset.api = new URL("../api/", document.currentScript.src).href;
// "</script>" dentro de uma string não pode fechar a tag antes da hora
document.body.dataset.tag = "</script>";
`,
  "sobre.html": `<!DOCTYPE html><html><head><script src="js/sobre.js" defer></script></head><body><h1 id="titulo">Sobre mim</h1><a id="painel" href="painel/#/entrar">Entrar</a></body></html>`,
  // uma página de aplicativo que lê a rota do #
  "painel/index.html": `<!DOCTYPE html><html><body><p id="rota"></p><script>document.getElementById("rota").textContent = location.hash;</script></body></html>`,
  "js/sobre.js": `document.getElementById("titulo").dataset.ok = "1";\n\nnaoExiste();\n`,
  "paginas/moldura.html": `<!DOCTYPE html><html><head><link rel="stylesheet" href="../css/style.css" /></head><body><h1 id="titulo">Moldura</h1></body></html>`,
  "falta.html": `<!DOCTYPE html><html><body><script src="js/nome-errado.js"></script></body></html>`,
  "calc.js": `const soma = (a, b) => a + b;
console.log("2 + 3 =", soma(2, 3));
console.warn("cuidado");
console.log({ nome: "Ana" });
falhou();
`,
  // import e export entre arquivos, com um módulo que importa outro
  "modulos/main.js": `import dobro, { NOME } from "./lib/conta.js";
import * as conta from "./lib/conta.js";
console.log(NOME, dobro(21), conta.NOME === NOME);
conta.quebra();
`,
  "modulos/lib/conta.js": `import { vezes } from "../util.js";
export const NOME = "conta";
export default (n) => vezes(n, 2);
export function quebra() {
  naoTem();
}
`,
  "modulos/util.js": "export const vezes = (a, b) => a * b;\n",
  "modulos/pagina.html": `<!DOCTYPE html><html><body><p id="v"></p>
<script type="module">import { vezes } from "./util.js"; document.getElementById("v").textContent = vezes(6, 7);</script>
<script type="module" src="lib/conta.js"></script></body></html>`,
};

/** Abre um arquivo mesmo com a lista dobrada na sanfona (no celular, ela se dobra). */
// fora de painel/: lá há outro index.html
const openFile = (page, name) => page.locator('#file-tree .tree-file:not([data-path*="painel/"]) .tree-name', { hasText: name }).first().evaluate((el) => el.click());

function fakeGithub() {
  const repo = {
    full_name: "alice/site",
    name: "site",
    owner: { login: "alice" },
    description: "",
    private: false,
    default_branch: "main",
    html_url: "https://github.com/alice/site",
    has_pages: false,
    updated_at: new Date().toISOString(),
    permissions: { admin: true, push: true, pull: true },
  };
  return (method, path) => {
    if (path === "/user") return [200, { login: "alice" }];
    if (path === "/user/codespaces") return [200, { total_count: 0, codespaces: [] }];
    if (path === "/user/repos") return [200, [repo]];
    if (path === "/repos/alice/site") return [200, repo];
    if (path.startsWith("/repos/alice/site/branches")) return [200, [{ name: "main", commit: { sha: "c1" } }]];
    if (path.startsWith("/repos/alice/site/git/trees/")) {
      const tree = [...Object.keys(FILES), "img/foto.png"].map((p) => ({ path: p, type: "blob", sha: `s-${p}`, size: 10 }));
      return [200, { sha: "t1", truncated: false, tree }];
    }
    if (path.startsWith("/repos/alice/site/contents/")) {
      const file = decodeURIComponent(path.slice("/repos/alice/site/contents/".length));
      if (file === "img/foto.png") return [200, { path: file, sha: "s-img", encoding: "base64", content: PIXEL }];
      if (!(file in FILES)) return [404, { message: "Not Found" }];
      return [200, { path: file, sha: `s-${file}`, encoding: "base64", content: Buffer.from(FILES[file]).toString("base64") }];
    }
    return [200, {}];
  };
}

test("Executar: HTML e JS em tela cheia, sem Codespace; a logo fecha", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  const handle = fakeGithub();
  try {
    const context = await browser.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("https://api.github.com/**", async (route) => {
      const req = route.request();
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
      const [status, body] = handle(req.method(), new URL(req.url()).pathname);
      return route.fulfill({ status, headers: { ...CORS, "content-type": "application/json" }, body: JSON.stringify(body) });
    });
    await page.goto(site.url);
    await page.evaluate(() => {
      localStorage.setItem("vsx.token", "tok");
      localStorage.setItem("vsx.tourDone", "1");
    });
    await page.reload();
    await skipSteps(page);
    await page.waitForSelector(".repo-item");

    // depois dos passos, o menu da conta abre
    await page.click("#btn-user");
    await page.waitForSelector("#user-menu:not([hidden])");
    await page.keyboard.press("Escape");
    await page.waitForSelector("#user-menu", { state: "hidden" });

    // um arquivo criado sem repositório aberto, ainda sem salvar
    await page.evaluate(() => document.querySelector('.tree-folder[data-path="Projeto1"] .tree-add').click());
    await page.fill("#dialog-input", "local.js");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.querySelector(".tab.active")?.textContent.includes("local.js"));
    await page.evaluate(() => document.querySelector(".CodeMirror").CodeMirror.setValue("// só no aparelho"));
    await page.evaluate(() => document.querySelector('#dock [data-open="panel-repos"]').click());

    // ao tocar no repositório, os arquivos do rascunho saem da lista na hora
    await page.click(".repo-item >> text=alice/site");
    await page.waitForFunction(() => !document.querySelector("#btn-draft").classList.contains("active"));
    assert.equal(await page.locator("#file-tree .tree-name", { hasText: /script[.]js|local[.]js/ }).count(), 0);
    await page.waitForSelector(`#file-tree .tree-file[data-path="index.html"]`);

    // Markdown: sem Executar
    await openFile(page, "README.md");
    await page.waitForSelector("#btn-markdown-view:not([hidden])", { state: "attached" });
    assert.ok(await page.isHidden("#btn-run"), "README.md não tem Executar");
    // o Editar/Visualizar flutua no mesmo lugar
    assert.equal(await page.locator(".editor-float #btn-markdown-view").textContent().then((t) => t.trim()), "Editar");
    await openFloat(page);
    await page.click("#btn-markdown-view");
    await page.waitForSelector("#markdown-view", { state: "hidden" });
    assert.equal((await page.textContent("#btn-markdown-view")).trim(), "Visualizar");
    await openFloat(page);
    await page.click("#btn-markdown-view");
    await page.waitForSelector("#markdown-view:not([hidden])");

    // HTML: o que ainda não foi salvo já aparece na execução
    await openFile(page, "index.html");
    await page.waitForSelector("#btn-run:not([hidden])", { state: "attached" });
    await page.evaluate(() => {
      const cm = document.querySelector(".CodeMirror").CodeMirror;
      cm.setValue(cm.getValue().replace("<h1>Olá</h1>", "<h1>Olá, mundo</h1>"));
    });
    await openFloat(page);
    await page.click("#btn-run");
    await page.waitForSelector("#runner:not([hidden])");

    // em tela cheia, com a logo no canto de baixo à direita
    const box = await page.evaluate(() => {
      const r = document.getElementById("runner").getBoundingClientRect();
      const b = document.getElementById("btn-runner-close").getBoundingClientRect();
      return { w: r.width, h: r.height, right: innerWidth - b.right, bottom: innerHeight - b.bottom, vw: innerWidth, vh: innerHeight };
    });
    assert.equal(box.w, box.vw);
    assert.equal(box.h, box.vh);
    assert.ok(box.right < 40 && box.bottom < 60, "o botão de fechar fica no canto de baixo à direita");

    const frame = page.frameLocator("#runner-frame");
    await frame.locator("#lista li").nth(2).waitFor();
    assert.equal(await frame.locator("h1").textContent(), "Olá, mundo");
    assert.equal(await frame.locator("h1").evaluate((el) => getComputedStyle(el).color), "rgb(255, 0, 0)", "o CSS do repositório entrou");
    assert.deepEqual(await frame.locator("#lista li").allTextContents(), ["a", "b", "c"], "o JS do repositório rodou");
    assert.equal(await frame.locator("body").getAttribute("data-visitas"), "1", "localStorage funciona (em memória)");
    assert.equal(await frame.locator("body").getAttribute("data-api"), "https://repo.vsx/api/", "document.currentScript.src diz de que arquivo o script veio");
    assert.equal(await frame.locator("body").getAttribute("data-tag"), "</script>");
    await frame.locator("#foto").evaluate((img) => img.complete || new Promise((r) => (img.onload = r)));
    assert.equal(await frame.locator("#foto").evaluate((img) => img.naturalWidth), 1, "a imagem do repositório carregou");
    assert.match(await frame.locator("body").evaluate((el) => getComputedStyle(el).backgroundImage), /data:image\/png/);
    assert.equal(await frame.locator("#fora").getAttribute("target"), "_blank", "links externos abrem fora");
    assert.deepEqual(await frame.frameLocator("#moldura").locator("#titulo").evaluate((el) => [el.textContent, getComputedStyle(el).color]), ["Moldura", "rgb(255, 0, 0)"], "iframe com outra página do projeto, com o CSS dela");

    // o código do aluno não alcança o vsx
    const isolated = await frame.locator("body").evaluate(() => {
      try {
        return parent.document && false;
      } catch {
        return true;
      }
    });
    assert.ok(isolated, "o iframe não acessa a página do vsx");

    // link interno abre a outra página dentro da execução; o erro do JS aparece
    await frame.locator("#sobre").click();
    await frame.locator("#titulo").waitFor();
    await page.waitForSelector("#runner-error:not([hidden])");
    assert.match(await page.textContent("#runner-error"), /js\/sobre\.js, linha 3.*naoExiste/);
    assert.equal(await frame.locator("#titulo").getAttribute("data-ok"), "1", "o script com defer espera a página");
    // link para uma pasta, com #: abre o index.html dela já com a rota
    await frame.locator("#painel").click();
    await frame.locator("#rota", { hasText: "#/entrar" }).waitFor();

    // a logo fecha e volta ao editor
    await page.click("#btn-runner-close");
    await page.waitForSelector("#runner", { state: "hidden" });
    assert.ok(await page.isVisible(".CodeMirror"));

    // um arquivo que a página pede e não existe é avisado
    await openFile(page, "falta.html");
    await page.waitForFunction(() => document.querySelector(".tab.active")?.textContent.includes("falta.html"));
    await openFloat(page);
    await page.click("#btn-run");
    await page.waitForSelector("#runner-error:not([hidden])");
    assert.match(await page.textContent("#runner-error"), /nome-errado\.js/);
    await page.click("#btn-runner-close");
    await page.waitForSelector("#runner", { state: "hidden" });

    // JavaScript sozinho: o console aparece na tela; o voltar do celular fecha
    await openFile(page, "calc.js");
    await page.waitForSelector("#btn-run:not([hidden])", { state: "attached" });
    await openFloat(page);
    await page.click("#btn-run");
    await page.waitForSelector("#runner:not([hidden])");
    const lines = page.frameLocator("#runner-frame").locator(".line");
    await lines.nth(3).waitFor();
    const printed = await lines.allTextContents();
    assert.match(printed.pop(), /falhou.*linha 5/);
    assert.deepEqual(printed, ["2 + 3 = 5", "cuidado", '{\n  "nome": "Ana"\n}']);
    await page.goBack();
    await page.waitForSelector("#runner", { state: "hidden" });
    assert.ok(page.url().startsWith(site.url), "o voltar fecha a execução sem sair do vsx");

    // import e export: os outros arquivos do projeto entram como módulos; o erro diz de qual arquivo veio
    await openFile(page, "pagina.html");
    await page.waitForFunction(() => document.querySelector(".tab.active")?.textContent.includes("pagina.html"));
    await openFloat(page);
    await page.click("#btn-run");
    await page.waitForSelector("#runner:not([hidden])");
    await page.frameLocator("#runner-frame").locator("#v", { hasText: "42" }).waitFor();
    assert.ok(await page.isHidden("#runner-error"), "a página com módulos roda sem erro");
    await page.click("#btn-runner-close");
    await page.waitForSelector("#runner", { state: "hidden" });

    await openFile(page, "main.js");
    await page.waitForFunction(() => document.querySelector(".tab.active")?.textContent.includes("main.js"));
    await openFloat(page);
    await page.click("#btn-run");
    await page.waitForSelector("#runner:not([hidden])");
    const modLines = page.frameLocator("#runner-frame").locator(".line");
    await modLines.nth(1).waitFor();
    const modPrinted = await modLines.allTextContents();
    assert.equal(modPrinted[0], "conta 42 true", "o import trouxe o default, os nomeados e o * as");
    assert.match(modPrinted[1], /naoTem.*modulos\/lib\/conta\.js, linha 5/);
    await page.goBack();
    await page.waitForSelector("#runner", { state: "hidden" });

    // fechar o repositório pergunta pelo que não foi enviado e traz o rascunho de volta
    await page.click("#btn-close-repo");
    await page.waitForFunction(() => document.getElementById("dialog-title").textContent === "Alterações não enviadas");
    await page.click("#btn-dialog-cancel");
    assert.equal(await page.textContent("#repo-name"), "site", "cancelar mantém o repositório");
    await page.click("#btn-close-repo");
    await page.click("#btn-dialog-ok");
    await page.waitForSelector("#repo-chip", { state: "hidden" });
    assert.deepEqual((await page.locator("#file-tree .tree-name").allTextContents()).sort(), ["Projeto1", "index.html", "local.js", "script.js", "style.css"]);
    await openFile(page, "local.js");
    await page.waitForFunction(() => document.querySelector(".CodeMirror").CodeMirror.getValue() === "// só no aparelho");

    // só os erros de propósito dos arquivos do aluno; nenhum do vsx
    assert.deepEqual(errors, ["naoExiste is not defined", "falhou is not defined", "naoTem is not defined"]);
  } finally {
    await browser.close();
    await site.close();
  }
});
