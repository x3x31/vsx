// Grava o vsx com a mão por cima: node docs/video/gravar.mjs [cenas]
// Cenas: codigo,arrastar,exemplos,banco,publicar (sem nada, todas). Os quadros ficam em
// docs/video/frames (fora do git) e viram vídeo com o montar.mjs. O GitHub é simulado.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser, startStaticServer } from "../../test/helpers.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VSX = path.join(HERE, "..", "..");
const OUT = path.join(HERE, "frames");
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
const FPS = 30;

/* GitHub de mentira: a conta alice, com o repositório meu-site */
const FILES = {
  "README.md": "# Meu site\n",
  "index.html": "<!DOCTYPE html>\n<html lang=\"pt-BR\">\n<body>\n  <h1>Olá, eu sou a Alice</h1>\n</body>\n</html>\n",
  "style.css": "h1 {\n  color: #bd93f9;\n}\n",
};
const repo = (name, extra = {}) => ({ id: name.length, full_name: `alice/${name}`, name, owner: { login: "alice" }, description: "", private: false, default_branch: "main", html_url: `https://github.com/alice/${name}`, has_pages: false, language: "HTML", updated_at: new Date().toISOString(), permissions: { admin: true, push: true, pull: true }, ...extra });
const REPOS = [repo("meu-site", { description: "Minha primeira página" }), repo("calculadora", { language: "JavaScript" }), repo("exercicios-python", { language: "Python" })];
let site = null;
function github(method, p) {
  if (p === "/user") return [200, { login: "alice", name: "Alice" }];
  if (p === "/user/repos") return [200, REPOS];
  if (p === "/repos/x3x31/vsx") return [200, { id: 999, full_name: "x3x31/vsx" }];
  if (p === "/user/codespaces") return [200, { total_count: 0, codespaces: [] }];
  const m = p.match(/^\/repos\/alice\/([^/]+)(\/.*)?$/);
  const found = m && REPOS.find((r) => r.name === m[1]);
  if (!found) return [404, { message: "Not Found" }];
  const rest = m[2] || "";
  if (!rest) return [200, found];
  if (rest.startsWith("/branches")) return [200, [{ name: "main", commit: { sha: "a1b2c3" } }]];
  if (rest.startsWith("/git/trees/")) return [200, { sha: "t1", truncated: false, tree: Object.entries(FILES).map(([f, c]) => ({ path: f, type: "blob", sha: `s-${f}`, size: c.length })) }];
  if (rest.startsWith("/contents/")) {
    const f = decodeURIComponent(rest.slice(10));
    return f in FILES ? [200, { path: f, sha: `s-${f}`, encoding: "base64", content: Buffer.from(FILES[f]).toString("base64") }] : [404, { message: "Not Found" }];
  }
  if (rest === "/pages" && method === "GET") return site ? [200, site] : [404, { message: "Not Found" }];
  if (rest === "/pages" && method === "POST") return (site = { html_url: "https://alice.github.io/meu-site/", status: "built", source: { branch: "main", path: "/" } }), (found.has_pages = true), [201, site];
  if (rest === "/pages/builds/latest") return [200, { status: "built" }];
  return [200, {}];
}

const server = await startStaticServer();
const base = server.url.replace(/\/$/, "");
const browser = await launchBrowser({ args: ["--disable-features=IsolateSandboxedIframes", "--disable-site-isolation-trials"] });
const context = await browser.newContext({ serviceWorkers: "block", viewport: { width: 450, height: 800 }, deviceScaleFactor: 2.4, isMobile: true, hasTouch: true, locale: "pt-BR", permissions: ["clipboard-read", "clipboard-write"] });
await context.route("**/__stage.html", (r) => r.fulfill({ contentType: "text/html", body: fs.readFileSync(path.join(HERE, "stage.html"), "utf8") }));
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
await context.route("https://api.github.com/**", (r) => {
  if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: CORS });
  const [status, body] = github(r.request().method(), new URL(r.request().url()).pathname);
  return r.fulfill({ status, headers: { ...CORS, "content-type": "application/json" }, body: JSON.stringify(body) });
});
const page = await context.newPage();
page.on("pageerror", (e) => console.log("pageerror", e.message));
const cdp = await context.newCDPSession(page);
await page.goto(`${base}/__stage.html`);
const app = page.frameLocator("#app");
const frame = () => page.frames().find((f) => f.parentFrame() === page.mainFrame());

/* ---------------------------------------------------------------- quadros */
const list = [];
let n = 0;
const hand = { x: 380, y: 720, a: 0, down: false, rip: 0, trail: [] };
let ripple = -1; // quadros desde o último toque
async function snap(repeat = 1) {
  if (ripple >= 0) {
    hand.rip = ++ripple / 14;
    if (ripple >= 14) (ripple = -1), (hand.rip = 0);
  }
  await page.evaluate((s) => draw(s), hand);
  const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 93, clip: { x: 0, y: 0, width: 450, height: 800, scale: 2.4 } });
  const file = `f${String(++n).padStart(5, "0")}.jpg`;
  fs.writeFileSync(path.join(OUT, file), Buffer.from(data, "base64"));
  list.push([file, repeat]);
}
const wait = (ms) => page.waitForTimeout(ms);
/** Parado por `s` segundos: um quadro só, repetido (menos enquanto o anel some). */
async function hold(s) {
  let left = Math.round(s * FPS);
  while (ripple >= 0 && left > 0) await snap(), left--;
  if (left > 0) await snap(left);
}
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
async function move(x, y) {
  const from = { ...hand };
  const far = Math.hypot(x - from.x, y - from.y);
  const steps = Math.round(Math.min(26, Math.max(10, far / 16)));
  for (let i = 1; i <= steps; i++) {
    const t = ease(i / steps);
    hand.x = from.x + (x - from.x) * t + Math.sin(t * Math.PI) * far * 0.06;
    hand.y = from.y + (y - from.y) * t;
    await snap();
  }
}
const spot = async (target, dx = 0.5, dy = 0.5) => {
  const loc = typeof target === "string" ? app.locator(target).first() : target;
  const b = await loc.boundingBox();
  if (!b) throw new Error("sem lugar: " + target);
  return [b.x + b.width * dx, b.y + b.height * dy];
};
/** Leva a mão, aperta e toca de verdade. */
async function tap(target, { dx, dy, after = 350, pause = 0.12 } = {}) {
  const [x, y] = await spot(target, dx, dy);
  await move(x, y);
  await hold(pause);
  hand.down = true;
  ripple = 0;
  for (let i = 0; i < 4; i++) await snap();
  await page.touchscreen.tap(x, y);
  await wait(after);
  for (let i = 0; i < 2; i++) await snap();
  hand.down = false;
  for (let i = 0; i < 4; i++) await snap();
}
/** Segura e arrasta com o dedo: toque de verdade, com o rastro desenhado. */
async function drag(x1, y1, x2, y2, seconds = 1.1) {
  await move(x1, y1);
  hand.down = true;
  ripple = 0;
  const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  await touch("touchStart", x1, y1);
  for (let i = 0; i < 6; i++) await snap();
  const steps = Math.round(seconds * FPS);
  for (let i = 1; i <= steps; i++) {
    const t = ease(i / steps);
    hand.x = x1 + (x2 - x1) * t;
    hand.y = y1 + (y2 - y1) * t;
    hand.trail = [...hand.trail, [hand.x, hand.y]].slice(-16);
    await touch("touchMove", hand.x, hand.y);
    await snap();
  }
  for (let i = 0; i < 5; i++) (hand.trail = hand.trail.slice(3)), await snap();
  await touch("touchEnd");
  hand.trail = [];
  hand.down = false;
  for (let i = 0; i < 4; i++) await snap();
}
const cap = (a, b) => page.evaluate(([x, y]) => window.cap(x, y), [a, b]);
async function fade(to) {
  const from = hand.a;
  for (let i = 1; i <= 7; i++) (hand.a = from + ((to - from) * i) / 7), await snap();
}
async function card(html, seconds, { out = true } = {}) {
  await page.evaluate((h) => { const c = document.getElementById("card"); c.innerHTML = h; c.style.display = "flex"; c.style.opacity = 1; }, html);
  await wait(250);
  await snap(Math.round(seconds * FPS));
  if (out) await uncard();
}
async function uncard() {
  for (let i = 9; i >= 0; i--) {
    await page.evaluate((o) => (document.getElementById("card").style.opacity = o), i / 10);
    await snap();
  }
  await page.evaluate(() => (document.getElementById("card").style.display = "none"));
}
/** Escreve no editor `sel`, letra por letra. */
async function type(sel, text, line, ch, each = 1) {
  for (const c of text) {
    await frame().evaluate(([s, t, l, k]) => {
      const cm = document.querySelector(s).CodeMirror;
      const at = l === null ? cm.getDoc().posFromIndex(1e9) : { line: l, ch: k };
      cm.replaceRange(t, at);
      cm.scrollIntoView(at);
    }, [sel, c, line, ch]);
    if (line !== null) ch++;
    if (c !== " ") await snap(each);
  }
}
const load = async (setup) => {
  await page.evaluate(() => (document.getElementById("app").src = "about:blank"));
  await wait(200);
  await page.evaluate(setup);
  await page.evaluate((u) => (document.getElementById("app").src = u), `${base}/index.html`);
  await app.locator("#splash").waitFor({ state: "hidden", timeout: 20000 });
};
const LOGO = '<svg class="logo" viewBox="118 136 280 240"><path d="M150 168l104 88-104 88" fill="none" stroke="#ffe600" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><rect x="282" y="312" width="104" height="44" rx="12" fill="#e8202a"/></svg>';

const SCENE = process.argv[2] || "all";
const on = (name) => SCENE === "all" || SCENE.split(",").includes(name);
const t0 = Date.now();
const mark = (name) => console.log(name, `${n} quadros`, `${(list.reduce((s, [, r]) => s + r, 0) / FPS).toFixed(1)} s de vídeo`, `${Math.round((Date.now() - t0) / 1000)} s`);

try {
  /* abertura */
  await load(() => {
    localStorage.clear();
    localStorage.setItem("vsx.tourDone", "1");
  });
  await app.locator("#modal-connect:not([hidden])").waitFor();
  await cap("Comece sem conta", "Toque em “Agora não” e use o Local");
  await card(`${LOGO}<h1>vsx</h1><p>Programe de verdade<br>no celular</p>`, 2.4);

  if (on("codigo")) {
    /* 1. sem conta */
    await fade(1);
    await hold(0.5);
    await tap("#btn-connect-cancel", { after: 500 });
    await hold(0.5);

    /* 2. abrir um arquivo */
    await cap("Abra um arquivo", "Toque no projeto e depois no arquivo");
    await hold(0.5);
    const folder = app.locator('.tree-folder[data-path="Projeto1"]');
    if ((await folder.getAttribute("aria-expanded")) === "true") {
      await folder.evaluate((el) => el.click());
      await wait(150);
    }
    await tap(folder, { dx: 0.3 });
    await hold(0.3);
    await tap('.tree-file[data-path="Projeto1/index.html"]', { dx: 0.3, after: 700 });
    await hold(0.6);

    /* 3. escrever */
    await cap("Escreva o seu código", "O vsx colore cada parte enquanto você digita");
    const at = await frame().evaluate(() => {
      const cm = document.querySelector("#editor-host .CodeMirror").CodeMirror;
      let line = 0;
      cm.eachLine((l) => { if (/<h1>/.test(l.text)) line = cm.getLineNumber(l); });
      cm.replaceRange("\n", { line, ch: 1e4 });
      return { line: line + 1, y: cm.charCoords({ line: line + 1, ch: 0 }, "window").top };
    });
    const phone = await page.locator("#app").boundingBox();
    await move(phone.x + 130, phone.y + at.y + 10);
    hand.down = true;
    ripple = 0;
    for (let i = 0; i < 6; i++) await snap();
    hand.down = false;
    await move(phone.x + 250, phone.y + at.y + 70);
    await type("#editor-host .CodeMirror", "  <p>Meu primeiro site!</p>", at.line, 0, 2);
    await hold(0.6);

    /* 4. executar */
    await cap("Toque em Executar", "A página abre na hora, sem precisar salvar");
    await tap("#btn-run", { after: 900 });
    await hold(1);
    await cap("Teste de verdade", "Os botões e o JavaScript funcionam");
    await tap(app.frameLocator("#runner-frame").locator("#botao"), { after: 300 });
    await hold(1);
    await cap("Para voltar, toque na logo", "Ou use o voltar do celular");
    await tap("#btn-runner-close", { after: 400 });
    await hold(0.4);
    mark("codigo");
  }

  if (on("arrastar")) {
    if (!on("codigo")) {
      await app.locator("#btn-connect-cancel").click();
      await wait(400);
      await fade(1);
    }
    /* 5. rolar e arrastar a divisória */
    await cap("Deslize para ver os painéis", "Os que saem da tela viram botões no topo");
    await drag(215, 330, 225, 640, 0.7);
    await wait(350);
    await snap();
    await hold(0.9);
    await cap("Arraste para mudar o tamanho", "Segure os tracinhos entre dois painéis");
    const grip = app.locator(".splitter .grip:visible").first();
    const [sx, sy] = await spot(grip);
    await move(sx, sy);
    await hold(0.5);
    await drag(sx, sy, sx, sy - 110, 1.1);
    await hold(0.4);
    const [, sy2] = await spot(grip);
    await drag(sx, sy2, sx, sy2 + 150, 1.2);
    await hold(0.6);
    /* 6. segurar */
    await cap("Segure o dedo num arquivo", "Para renomear ou remover");
    const [fx, fy] = await spot('.tree-file[data-path="Projeto1/style.css"]', 0.4);
    await move(fx, fy);
    await hold(0.5);
    hand.down = true;
    ripple = 0;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: fx, y: fy }] });
    for (let i = 0; i < 26; i++) await snap();
    await wait(500);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    hand.down = false;
    await hold(1.1);
    await tap(app.locator(".modal:visible, [role=dialog]:visible").getByText("Cancelar", { exact: true }).last(), { after: 400 });
    await hold(0.3);
    mark("arrastar");
  }

  if (on("exemplos")) {
    await load(() => {
      localStorage.clear();
      localStorage.setItem("vsx.tourDone", "1");
    });
    await app.locator("#btn-connect-cancel").click();
    await wait(500);
    hand.a = 1;
    /* 6. exemplos */
    await cap("Baixe exemplos prontos", "Em HTML, Portugol, Python, SQL e mais");
    await hold(0.4);
    await tap("#btn-user");
    await hold(0.3);
    await tap("#btn-examples", { after: 700, dx: 0.4 });
    await hold(0.3);
    await tap('#examples-list [data-lang="portugol"]', { after: 400, dx: 0.4 });
    await hold(0.3);
    await tap('[data-example="ProjetoExemploPortugolCondicionais"] .btn', { after: 1100 });
    await frame().evaluate(() => (document.getElementById("toast").hidden = true));
    await hold(0.7);
    await cap("Execute e responda", "O programa conversa com você");
    await tap("#btn-run", { after: 1200 });
    const run = app.frameLocator("#runner-frame");
    for (const [answer, last] of [["8", false], ["3", false], ["4", true]]) {
      await run.locator("#ask:not([hidden])").waitFor();
      await tap(run.locator("#answer"), { after: 150, dx: 0.3 });
      await run.locator("#answer").fill(answer);
      await hold(0.25);
      await tap(run.locator("#ask button"), { after: 400 });
      if (last) await hold(1.3);
    }
    await tap("#btn-runner-close", { after: 400 });
    mark("exemplos");
  }

  if (on("banco")) {
    await load(() => {
      localStorage.clear();
      localStorage.setItem("vsx.tourDone", "1");
      localStorage.setItem("vsx.draft", JSON.stringify({ files: { "Escola/banco/escola.db": "" }, folders: [] }));
    });
    await app.locator("#btn-connect-cancel").click();
    await wait(400);
    hand.a = 1;
    const DB = "#db-editor .CodeMirror";
    const open = async (p) => {
      const row = app.locator(`.tree-folder[data-path="${p}"]`);
      if ((await row.getAttribute("aria-expanded")) === "false") await row.evaluate((el) => el.click());
      await wait(120);
    };
    await open("Escola");
    await open("Escola/banco");
    /* 7. banco de dados */
    await cap("Abra um banco de dados", "Toque num arquivo .db");
    await hold(0.4);
    await tap('.tree-file[data-path="Escola/banco/escola.db"]', { dx: 0.35, after: 400 });
    await app.locator("#btn-db-run:not([disabled])").waitFor({ timeout: 20000 });
    await hold(0.6);
    await cap("Escreva em SQL e execute", "O resultado aparece logo abaixo");
    await tap("#db-editor", { dy: 0.3, after: 100 });
    await frame().evaluate((s) => document.querySelector(s).CodeMirror.setValue(""), DB);
    await type(DB, "CREATE TABLE alunos (\n  id INTEGER PRIMARY KEY,\n  nome TEXT NOT NULL,\n  nota REAL\n);\nINSERT INTO alunos (nome, nota)\nVALUES ('Ana', 9.5), ('Bruno', 7);\nSELECT * FROM alunos;", null, null, 1);
    await hold(0.4);
    await tap("#btn-db-run", { after: 900 });
    await hold(0.6);
    const [gx, gy] = await spot("#db-splitter-result .grip");
    await cap("Arraste para ver melhor", "Os painéis do banco também mudam de tamanho");
    await drag(gx, gy, gx, gy - 130, 1.2);
    await hold(1.1);
    await cap("Veja as tabelas e os campos", "Chave dourada é a primária");
    await tap("#db-tables .panel-name", { dx: 0.15, after: 350 });
    await tap('[data-table="alunos"]', { dx: 0.35, after: 250 });
    await hold(0.5);
    await tap('[data-column="alunos.id"]', { dx: 0.35, after: 250 });
    await hold(1);
    await tap("#btn-db-close", { after: 400 });
    mark("banco");
  }

  if (on("publicar")) {
    await load(() => {
      localStorage.clear();
      localStorage.setItem("vsx.tourDone", "1");
      localStorage.setItem("vsx.token", "gho_alice");
    });
    await app.locator("#steps-choose:not([hidden])").waitFor();
    hand.a = 1;
    /* 8. com a conta do GitHub */
    await cap("Conecte o seu GitHub", "E escolha um dos seus projetos");
    await hold(0.8);
    await tap(app.locator(".step-repo", { hasText: "meu-site" }), { dx: 0.4, after: 900 });
    if (await app.locator("#modal-opencode").isVisible()) {
      await cap("Se quiser, ligue o terminal e a IA", "Nada é obrigatório");
      await hold(1.4);
      await tap("#btn-opencode-close", { after: 400 });
    }
    await cap("Publique o seu site", "Toque no globo, no topo");
    await hold(0.3);
    await tap("#btn-repo-settings", { after: 600 });
    await hold(0.5);
    await tap("#btn-pages-publish", { after: 500 });
    await app.locator("#pages-link:not([hidden])").waitFor({ timeout: 20000 });
    await wait(600);
    await cap("No ar em cerca de um minuto", "Copie o link e mande para quem quiser");
    await hold(0.5);
    await tap(app.locator("#pages-link").getByText("Copiar link"), { dy: 0.8, after: 500 });
    await hold(0.2);
    await move(390, 720);
    await hold(1.8);
    await fade(0);
    mark("publicar");
  }

  const qr = `data:image/svg+xml;base64,${fs.readFileSync(`${VSX}/docs/manual/img/qr-vsx.svg`).toString("base64")}`;
  hand.a = 0;
  await card(`<p><b>Comece agora, de graça</b></p><img class="qr" src="${qr}"><span class="url">x3x31.github.io/vsx</span><small>vsx · criado por Michel Alves</small>`, 4, { out: false });
  mark("fim");
} catch (e) {
  console.log("ERRO", e.message);
  await page.screenshot({ path: path.join(HERE, "erro.png") });
}
fs.writeFileSync(path.join(OUT, "list.json"), JSON.stringify(list));
await browser.close();
await server.close();
process.exit(0);
