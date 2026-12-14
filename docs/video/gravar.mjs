/**
 * Grava o vídeo de demonstração do vsx, quadro a quadro, com a mão por cima.
 * O vsx e a ponte são os de verdade; GitHub, Codespace, OpenCode e o bash do
 * terminal são simulados. Cada cena dura pelo menos o tempo da sua fala.
 *
 *   node docs/video/narrar.mjs <pasta do modelo>   (a voz; ver o arquivo)
 *   node docs/video/gravar.mjs [cenas]             (passos,local,paineis,exemplos,banco)
 *   node docs/video/montar.mjs                     (gera docs/vsx-demonstracao.mp4)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser, ROOT, startBridge, startMockGithub } from "../../test/helpers.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "frames");
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
const FPS = 30;
const VOICE = JSON.parse(fs.readFileSync(path.join(HERE, "voz", "duracao.json"), "utf8"));

/* ------------------------------------------------- GitHub e Codespace falsos */

const TOKEN = "gho_alice";
const PAGES = "https://x3x31.github.io/vsx/";
const CS = "alice-vsx-g4x9";
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const FILES = {
  "README.md": "# Meu site\n",
  "index.html": `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <title>Meu site</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Olá, eu sou a Alice</h1>
  <button id="tema">Mudar o tema</button>
  <script src="script.js"></script>
</body>
</html>
`,
  "style.css": "body {\n  background: #282a36;\n  color: #f8f8f2;\n}\n",
  "script.js": `const botao = document.getElementById("tema");
botao.onclick = () => {
  document.body.classList.toggle("claro");
};
`,
};
const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
const base = await fsp.mkdtemp(path.join(os.tmpdir(), "vsx-video-"));
const bare = path.join(base, "alice", "meu-site.git");
await fsp.mkdir(bare, { recursive: true });
git(bare, "init", "--bare", "-q", "-b", "main");
const work = path.join(base, "work");
git(base, "clone", "-q", bare, work);
for (const [name, content] of Object.entries(FILES)) await fsp.writeFile(path.join(work, name), content);
git(work, "add", "-A");
git(work, "-c", "user.name=Alice", "-c", "user.email=a@a", "commit", "-q", "-m", "Primeira versão");
git(work, "push", "-q", "origin", "HEAD:main");
const mock = await startMockGithub({ users: { [TOKEN]: "alice" } });
const bridge = await startBridge({ github: mock, env: { VSX_GIT_BASE: base.split(path.sep).join("/") } });

const repo = (name, extra = {}) => ({ id: name.length, full_name: `alice/${name}`, name, owner: { login: "alice" }, description: "", private: false, default_branch: "main", html_url: `https://github.com/alice/${name}`, has_pages: false, language: "HTML", updated_at: new Date().toISOString(), permissions: { admin: true, push: true, pull: true }, ...extra });
const REPOS = [repo("meu-site"), repo("calculadora", { language: "JavaScript" }), repo("exercicios-python", { language: "Python" })];
let site = null;
let codespaceOn = false;
/** Segura a criação do Codespace enquanto a narração explica. */
let releaseCodespace = () => {};
const machine = () => ({ name: CS, state: "Available", repository: { full_name: "x3x31/vsx" }, last_used_at: new Date().toISOString(), web_url: `https://${CS}.github.dev` });

async function github(method, p) {
  const missing = [404, { message: "Not Found" }];
  if (p === "/user") return [200, { login: "alice", name: "Alice" }];
  if (p === "/user/repos") return [200, REPOS];
  if (p === "/repos/x3x31/vsx") return [200, { id: 999, full_name: "x3x31/vsx", default_branch: "main" }];
  if (p === "/user/codespaces" && method === "POST") {
    await new Promise((resolve) => (releaseCodespace = resolve));
    codespaceOn = true;
    return [201, machine()];
  }
  if (p === "/user/codespaces") return [200, { total_count: codespaceOn ? 1 : 0, codespaces: codespaceOn ? [machine()] : [] }];
  if (p.startsWith("/user/codespaces/")) return codespaceOn ? [200, machine()] : missing;
  const m = p.match(/^\/repos\/alice\/([^/]+)(\/.*)?$/);
  const found = m && REPOS.find((r) => r.name === m[1]);
  if (!found) return missing;
  const rest = m[2] || "";
  if (!rest) return [200, found];
  if (rest.startsWith("/branches")) return [200, [{ name: "main", commit: { sha: "a1b2c3" } }]];
  if (rest.startsWith("/git/trees/")) return [200, { sha: "t1", truncated: false, tree: Object.entries(FILES).map(([f, c]) => ({ path: f, type: "blob", sha: `s-${f}`, size: c.length })) }];
  if (rest.startsWith("/contents/")) {
    const f = decodeURIComponent(rest.slice(10));
    return f in FILES ? [200, { path: f, sha: `s-${f}`, encoding: "base64", content: Buffer.from(FILES[f]).toString("base64") }] : missing;
  }
  if (rest === "/pages" && method === "GET") return site ? [200, site] : missing;
  if (rest === "/pages" && method === "POST") {
    site = { html_url: "https://alice.github.io/meu-site/", status: "built", source: { branch: "main", path: "/" } };
    found.has_pages = true;
    return [201, site];
  }
  if (rest === "/pages/builds/latest") return [200, { status: "built" }];
  return [200, {}];
}

// o iframe isolado do Executar sai pela metade na simulação de tela com densidade alta
const browser = await launchBrowser({ args: ["--disable-features=IsolateSandboxedIframes", "--disable-site-isolation-trials"] });
const context = await browser.newContext({ serviceWorkers: "block", viewport: { width: 450, height: 800 }, deviceScaleFactor: 2.4, isMobile: true, hasTouch: true, locale: "pt-BR", permissions: ["clipboard-read", "clipboard-write"] });
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".wasm": "application/wasm" };
await context.route(`${PAGES}**`, async (route) => {
  const name = decodeURIComponent(new URL(route.request().url()).pathname.replace(/^\/vsx\//, "")) || "index.html";
  const file = path.join(ROOT, name === "__stage.html" ? "docs/video/stage.html" : name);
  try {
    return await route.fulfill({ headers: { "content-type": TYPES[path.extname(file)] || "application/octet-stream" }, body: await fsp.readFile(file) });
  } catch {
    return route.fulfill({ status: 404, body: "" }).catch(() => {});
  }
});
const json = (route, status, body) => route.fulfill({ status, headers: { ...CORS, "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => {});
await context.route("https://api.github.com/**", async (route) => {
  if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
  return json(route, ...(await github(route.request().method(), new URL(route.request().url()).pathname)));
});
// a autorização: uma ilustração, sem nenhum campo para preencher
await context.route("https://github.com/login/oauth/authorize**", (route) => {
  const to = new URL(route.request().url()).searchParams;
  const back = `${to.get("redirect_uri")}?code=abc&state=${encodeURIComponent(to.get("state"))}`;
  return route.fulfill({
    contentType: "text/html",
    body: `<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>
      body{margin:0;background:#f6f8fa;color:#1f2328;font:15px/1.45 "Segoe UI",system-ui,sans-serif;text-align:center;padding:70px 28px}
      h1{font-size:23px;margin:0 0 22px}div{background:#fff;border:1px solid #d1d9e0;border-radius:10px;padding:20px;text-align:left}
      p{margin:0 0 10px}a{display:block;margin-top:18px;padding:12px;border-radius:7px;background:#1f883d;color:#fff;font-weight:600;text-align:center;text-decoration:none}small{display:block;margin-top:22px;color:#59636e}</style>
      <h1>Autorizar o vsx</h1><div><p><b>vsx</b> pede para usar a conta <b>alice</b>:</p><p>✓ Repositórios</p><p>✓ Codespaces</p><a id="ok" href="${back}">Autorizar</a></div>
      <small>Ilustração da página do GitHub</small>`,
  });
});
await context.route("**/oauth/exchange", (route) =>
  route.request().method() === "OPTIONS" ? route.fulfill({ status: 204, headers: CORS }) : json(route, 200, { token: TOKEN }));

/* A ponte do Codespace é a de verdade, menos o OpenCode e o terminal */
const SESSION = {
  session: { id: "s1", title: "Site", model: { id: "big-pickle", providerID: "opencode" }, agent: "build" },
  models: [{ id: "big-pickle", name: "Big Pickle", providerID: "opencode" }],
  agents: [{ id: "build", name: "build" }, { id: "plan", name: "plan" }],
};
let clone = null; // a pasta do repositório na ponte
await context.route(`https://${CS}-4173.app.github.dev/**`, async (route) => {
  const url = new URL(route.request().url());
  if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
  const fake = {
    "/api/opencode/session": SESSION,
    "/api/opencode/messages": { messages: [] },
    "/api/opencode/permission": { permissions: [] },
    "/api/opencode/form": { forms: [] },
    "/api/opencode/prompt": { session: SESSION.session, message: {} },
    "/api/ai": { providers: [], connected: [] },
  }[url.pathname];
  if (fake) return json(route, 200, fake);
  const response = await route.fetch({ url: bridge.url + url.pathname + url.search });
  if (url.pathname === "/api/workspace/open" && response.ok()) clone = (await response.json()).repo.path;
  return route.fulfill({ response });
});
const PROMPT = "\x1b[32malice\x1b[0m ➜ \x1b[1;34mmeu-site\x1b[0m \x1b[36m(main)\x1b[0m $ ";
const COMMANDS = {
  ls: "README.md  index.html  script.js  style.css",
  "git status": "No ramo main\r\nAlterações não enviadas:\r\n        \x1b[31mmodificado:   style.css\x1b[0m",
};
await context.routeWebSocket(/app\.github\.dev\/api\/terminal/, (ws) => {
  let line = "";
  const out = (data) => ws.send(JSON.stringify({ type: "output", data }));
  ws.onMessage((message) => {
    const data = JSON.parse(String(message));
    if (data.type === "auth") ws.send(JSON.stringify({ type: "ready", replay: PROMPT }));
    if (data.type !== "input") return;
    if (data.data.includes("vsx-pronto")) return void setTimeout(() => out(`\r\nvsx-pronto-42\r\n\x1b[2J\x1b[H${PROMPT}`), 300);
    for (const c of data.data) {
      if (c === "\r") {
        out(`\r\n${COMMANDS[line.trim()] ?? ""}\r\n${PROMPT}`);
        line = "";
      } else {
        line += c;
        out(c);
      }
    }
  });
});
// os eventos da ponte chegam por um canal que a gravação controla (window.__emit)
await context.addInitScript(() => {
  const real = window.fetch;
  window.fetch = (input, init) => {
    if (!String(input?.url || input).endsWith("/api/stream")) return real(input, init);
    return Promise.resolve(new Response(new ReadableStream({
      start(c) {
        window.__emit = (name, data) => c.enqueue(new TextEncoder().encode(`event: ${name}\ndata: ${JSON.stringify(data)}\n\n`));
      },
    }), { headers: { "content-type": "text/event-stream" } }));
  };
});
const emit = (name, data) => frame().evaluate(([a, b]) => window.__emit?.(a, b), [name, data]);
const ai = (type, data = {}) => emit("opencode", { type, data: { sessionID: "s1", ...data } });
/** Repassa o estado do git e os arquivos mudados da ponte de verdade. */
async function followBridge() {
  const res = await fetch(`${bridge.url}/api/stream`, { headers: { "x-vsx-token": TOKEN, accept: "text/event-stream" } });
  if (!res.ok) throw new Error(`stream da ponte: ${res.status}`);
  let text = "";
  const decoder = new TextDecoder();
  for await (const chunk of res.body) {
    text += decoder.decode(chunk, { stream: true });
    let i;
    while ((i = text.indexOf("\n\n")) >= 0) {
      const name = /^event:\s*(.+)$/m.exec(text.slice(0, i))?.[1];
      const data = /^data:\s*(.+)$/m.exec(text.slice(0, i))?.[1];
      text = text.slice(i + 2);
      if (/^(fs\.changed|git\.status)$/.test(name || "")) await emit(name, JSON.parse(data)).catch(() => {});
    }
  }
}

const page = await context.newPage();
page.on("pageerror", (e) => console.log("pageerror", e.message));
const cdp = await context.newCDPSession(page);
await page.goto(`${PAGES}__stage.html`);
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
async function card(html, seconds, { out = true, under = null } = {}) {
  await page.evaluate((h) => { const c = document.getElementById("card"); c.innerHTML = h; c.style.display = "flex"; c.style.opacity = 1; }, html);
  await wait(250);
  await snap();
  if (under) await under(); // a tela seguinte carrega atrás do cartão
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
/* ------------------------------------------------------------------ falas */
const total = () => list.reduce((s, [, r]) => s + r, 0);
const speech = []; // [fala, quadro em que começa]
let until = 0;
/** Começa uma fala (depois de a anterior terminar). */
async function say(id) {
  await spoken(0.3);
  speech.push([id, total()]);
  until = total() + Math.ceil(VOICE[id] * FPS);
}
/** Espera a fala atual terminar, com um respiro depois. */
async function spoken(gap = 0.45) {
  const left = until + Math.round(gap * FPS) - total();
  if (left > 0 && speech.length) await hold(left / FPS);
}
/** Espera até faltarem `s` segundos para a fala terminar (o toque cai na hora certa). */
async function lead(s) {
  const left = until - Math.round(s * FPS) - total();
  if (left > 0) await hold(left / FPS);
}
/** Parado, mas com a tela viva (a bolinha do carregamento girando). */
async function live(s) {
  for (let i = 0; i < (s * FPS) / 4; i++) await snap(4);
}
const fresh = async (extra) => {
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("vsx.tourDone", "1");
  });
  if (extra) await page.evaluate(([k, v]) => localStorage.setItem(k, v), extra);
};
const open = async () => {
  await page.evaluate(() => (document.getElementById("app").src = "about:blank"));
  await wait(200);
  await page.evaluate((u) => (document.getElementById("app").src = u), PAGES);
  await app.locator("#splash").waitFor({ state: "hidden", timeout: 20000 });
};
const noToast = () => frame().evaluate(() => (document.getElementById("toast").hidden = true));
const LOGO = '<svg class="logo" viewBox="118 136 280 240"><path d="M150 168l104 88-104 88" fill="none" stroke="#ffe600" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><rect x="282" y="312" width="104" height="44" rx="12" fill="#e8202a"/></svg>';
/** Cartão de tela cheia enquanto a fala dura. */
async function talkCard(html, id, options) {
  await spoken(0.3);
  speech.push([id, total() + 9]);
  until = total() + 9 + Math.ceil(VOICE[id] * FPS);
  await card(html, VOICE[id] + 0.75, options);
}
const EDITOR = "#editor-host .CodeMirror";
/** Abre uma linha nova depois do <h1> e devolve o número dela. */
const lineAfterTitle = () => frame().evaluate((s) => {
  const cm = document.querySelector(s).CodeMirror;
  let at = 0;
  cm.eachLine((l) => { if (/<h1>/.test(l.text)) at = cm.getLineNumber(l); });
  cm.replaceRange("\n", { line: at, ch: 1e4 });
  return at + 1;
}, EDITOR);

const SCENE = process.argv[2] || "all";
const on = (name) => SCENE === "all" || SCENE.split(",").includes(name);
const t0 = Date.now();
const mark = (name) => console.log(name, `${n} quadros`, `${(total() / FPS).toFixed(1)} s de vídeo`, `${Math.round((Date.now() - t0) / 1000)} s`);

try {
  if (on("passos")) {
    /* ------------------------------------------ 1. os três passos, com conta */
    await fresh();
    await open();
    await app.locator("#modal-connect:not([hidden])").waitFor();
    await cap("Passo 1: conecte o GitHub", "Toque em “Conectar com GitHub”");
    await talkCard(`${LOGO}<h1>vsx</h1><p>Programe de verdade<br>no celular</p>`, "abre");
    await fade(1);
    await say("p1");
    await lead(1.3);
    await tap("#btn-oauth", { after: 100 });
    await app.locator("#ok").waitFor();
    await wait(300);
    await cap("Passo 1: conecte o GitHub", "Confirme a autorização");
    await say("p1b");
    await lead(3);
    await tap("#ok", { after: 0 });
    await app.locator("#steps-choose:not([hidden])").waitFor({ timeout: 20000 });
    await wait(300);
    await cap("Passo 2: escolha o projeto", "Ou toque em “Criar um repositório”");
    await say("p2");
    await lead(3);
    await move(...(await spot("#btn-step-new", 0.5, 1)));
    await spoken(0.2);
    await tap(app.locator(".step-repo", { hasText: "meu-site" }), { dx: 0.4, after: 300 });
    await app.locator("#modal-opencode:not([hidden])").waitFor({ timeout: 20000 });
    await wait(300);
    await noToast();
    await cap("Passo 3: ligue o terminal", "O OpenCode é a IA gratuita, já marcada");
    await say("p3");
    await lead(2.6);
    await move(...(await spot(".ai-choice", 0.5, 0.6)));
    await spoken(0.2);
    await tap("#btn-opencode-codespace", { after: 700 });
    await cap("Passo 3: ligue o terminal", "Só na primeira vez demora alguns minutos");
    await say("p3b");
    await live(VOICE.p3b + 0.4);
    releaseCodespace();
    await app.locator("#tab-chat[aria-selected=true]").waitFor({ timeout: 40000 });
    await wait(900);
    followBridge().catch((e) => console.log("ponte:", e.message));
    mark("passos");

    /* -------------------------------------------------- 2. a IA e o terminal */
    await cap("Peça ajuda para a IA", "Na aba OpenCode");
    await say("ia");
    await hold(0.8);
    await noToast();
    await tap("#terminal-input", { dx: 0.4, after: 300 });
    const ask = "O botão Mudar o tema não funciona. Pode arrumar?";
    for (let i = 2; i <= ask.length + 1; i += 2) {
      await app.locator("#terminal-input").evaluate((el, t) => {
        el.value = t;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }, ask.slice(0, i));
      await snap(2);
    }
    await spoken(0.2);
    await tap("#btn-send", { after: 300 });
    await cap("A IA trabalha no seu projeto", "Lê, muda os arquivos e explica");
    await say("ia2");
    await ai("session.execution.started");
    await live(0.5);
    for (const [id, name, file] of [["t1", "read", "script.js"], ["t2", "edit", "style.css"]]) {
      await ai("session.tool.input.started", { id, name });
      await ai("session.tool.input.ended", { id, text: JSON.stringify({ path: file }) });
      await live(0.5);
      if (name === "edit") await fsp.appendFile(path.join(clone, file), "\n.claro {\n  background: #f8f8f2;\n  color: #282a36;\n}\n");
      await ai("session.tool.success", { id });
      await live(0.3);
    }
    for (const word of "Pronto! Faltava a classe .claro no style.css. Criei com fundo claro e texto escuro: agora o botão muda o tema.".split(" ")) {
      await ai("session.text.delta", { assistantMessageID: "m1", delta: `${word} ` });
      await wait(25);
      await snap(3);
    }
    await ai("session.text.ended");
    await ai("session.execution.succeeded");
    await wait(300);
    await spoken();
    await hold(1);

    await cap("Use o terminal", "Comandos de verdade, na nuvem");
    await say("term");
    await tap("#tab-shell", { after: 500 });
    for (const command of ["ls", "git status"]) {
      await frame().evaluate(() => document.querySelector("#terminal .xterm-helper-textarea")?.focus({ preventScroll: true }));
      for (const c of command) {
        await page.keyboard.type(c);
        await wait(40);
        await snap(4);
      }
      await hold(0.3);
      await page.keyboard.press("Enter");
      await wait(200);
      await hold(0.7);
    }
    await spoken();
    mark("ia");

    /* -------------------------------------------- 3. editar, enviar, publicar */
    await cap("Mude você mesmo", "Abra o arquivo e escreva");
    await say("edit");
    await tap("#dock [data-open=panel-files]", { after: 700 });
    await tap('.tree-file[data-path="index.html"]', { dx: 0.35, after: 1000 });
    const line = await lineAfterTitle();
    await move(330, 640);
    await type(EDITOR, "  <p>Bem-vindo ao meu site!</p>", line, 0, 2);
    await spoken();

    await cap("Salve e envie", "É o Commit & Push");
    await say("commit");
    await tap("#btn-save", { after: 900 });
    await noToast();
    await hold(0.4);
    await tap("#btn-commit", { after: 500 });
    await app.locator("#modal-commit:not([hidden])").waitFor();
    const note = "Tema claro e boas-vindas";
    for (let i = 2; i <= note.length; i += 2) {
      await app.locator("#commit-message").fill(note.slice(0, i));
      await snap(2);
    }
    await tap("#btn-commit-send", { after: 300 });
    await app.locator("#modal-commit").waitFor({ state: "hidden", timeout: 20000 });
    await wait(500);
    await hold(0.8);
    await spoken();

    await cap("Publique o seu site", "Toque no globo, no topo");
    await say("pub");
    await tap("#btn-repo-settings", { after: 700 });
    await noToast();
    await lead(0.9);
    await tap("#btn-pages-publish", { after: 500 });
    await app.locator("#pages-link:not([hidden])").waitFor({ timeout: 20000 });
    await wait(600);
    await cap("No ar em cerca de um minuto", "Copie o link e mande para quem quiser");
    await say("pub2");
    await lead(2.4);
    await tap(app.locator("#btn-pages-copy"), { dy: 0.8, after: 500 });
    await move(390, 720);
    await spoken(0.6);
    mark("publicar");
  }

  if (on("local")) {
    /* ------------------------------------------------------- 4. sem conectar */
    await spoken();
    await fresh();
    hand.a = 0;
    await talkCard(`<p><b>E sem conta?</b></p><p>Também funciona.</p>`, "sem", {
      under: async () => {
        await open();
        await app.locator("#modal-connect:not([hidden])").waitFor();
        await cap("Sem conta: comece no Local", "Toque em “Agora não”");
      },
    });
    await fade(1);
    await say("s1");
    await hold(0.4);
    await tap("#btn-connect-cancel", { after: 500 });
    await spoken();

    await cap("Abra, escreva e execute", "O vsx colore o código enquanto você digita");
    await say("s2");
    const folder = app.locator('.tree-folder[data-path="Projeto1"]');
    if ((await folder.getAttribute("aria-expanded")) === "false") await tap(folder, { dx: 0.3 });
    await tap('.tree-file[data-path="Projeto1/index.html"]', { dx: 0.3, after: 700 });
    const at = await lineAfterTitle();
    await move(300, 600);
    await type(EDITOR, "  <p>Meu primeiro site!</p>", at, 0, 2);
    await spoken(0.2);
    await tap("#btn-run", { after: 900 });
    await cap("Veja a página na hora", "Para voltar, toque na logo");
    await say("s3");
    await hold(0.6);
    await tap(app.frameLocator("#runner-frame").locator("#botao"), { after: 300 });
    await lead(0.9);
    await tap("#btn-runner-close", { after: 400 });
    await spoken();
    mark("local");
  }

  if (on("paineis")) {
    /* ------------------------------------------------ 5. deslizar e arrastar */
    if (!on("local")) {
      await fresh();
      await open();
      await app.locator("#btn-connect-cancel").click();
      await wait(400);
      await app.locator('.tree-file[data-path="Projeto1/index.html"]').click();
      await wait(800);
      hand.a = 1;
    }
    await cap("Deslize para ver os painéis", "Os que saem da tela viram botões no topo");
    await say("d1");
    await drag(215, 330, 225, 640, 0.7);
    await wait(350);
    await spoken();
    await cap("Arraste para mudar o tamanho", "Segure os tracinhos entre dois painéis");
    await say("d2");
    const grip = app.locator(".splitter .grip:visible").first();
    const [sx, sy] = await spot(grip);
    await drag(sx, sy, sx, sy - 110, 1.1);
    await hold(0.3);
    const [, sy2] = await spot(grip);
    await drag(sx, sy2, sx, sy2 + 150, 1.2);
    await spoken();
    await cap("Segure o dedo num arquivo", "Para renomear ou remover");
    await say("d3");
    const [fx, fy] = await spot('.tree-file[data-path="Projeto1/style.css"]', 0.4);
    await move(fx, fy);
    await hold(0.3);
    hand.down = true;
    ripple = 0;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: fx, y: fy }] });
    for (let i = 0; i < 20; i++) await snap();
    await wait(500);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    hand.down = false;
    await spoken(0.5);
    await tap("#btn-menu-cancel", { after: 400 });
    mark("paineis");
  }

  if (on("exemplos")) {
    /* ------------------------------------------------------------ 6. exemplos */
    await fresh();
    await open();
    await app.locator("#btn-connect-cancel").click();
    await wait(500);
    hand.a = 1;
    await cap("Baixe exemplos prontos", "Em HTML, Portugol, Python, SQL e mais");
    await say("e1");
    await tap("#btn-user");
    await hold(0.3);
    await tap("#btn-examples", { after: 700, dx: 0.4 });
    await lead(1.6);
    await tap('#examples-list [data-lang="portugol"]', { after: 400, dx: 0.4 });
    await spoken(0.2);
    await tap('[data-example="ProjetoExemploPortugolCondicionais"] .btn', { after: 1100 });
    await noToast();
    await hold(0.6);
    await cap("Execute e responda", "O programa conversa com você");
    await say("e2");
    await tap("#btn-run", { after: 1200 });
    const run = app.frameLocator("#runner-frame");
    for (const answer of ["8", "3", "4"]) {
      await run.locator("#ask:not([hidden])").waitFor();
      await tap(run.locator("#answer"), { after: 150, dx: 0.3 });
      await run.locator("#answer").fill(answer);
      await hold(0.25);
      await tap(run.locator("#ask button"), { after: 400 });
    }
    await spoken();
    await hold(1);
    await tap("#btn-runner-close", { after: 400 });
    mark("exemplos");
  }

  if (on("banco")) {
    /* ------------------------------------------------------ 7. banco de dados */
    await fresh(["vsx.draft", JSON.stringify({ files: { "Escola/banco/escola.db": "" }, folders: [] })]);
    await open();
    await app.locator("#btn-connect-cancel").click();
    await wait(400);
    hand.a = 1;
    const DB = "#db-editor .CodeMirror";
    for (const p of ["Escola", "Escola/banco"]) {
      const row = app.locator(`.tree-folder[data-path="${p}"]`);
      if ((await row.getAttribute("aria-expanded")) === "false") await row.evaluate((el) => el.click());
      await wait(120);
    }
    await cap("Abra um banco de dados", "Toque num arquivo .db");
    await say("b1");
    await lead(1.5);
    await tap('.tree-file[data-path="Escola/banco/escola.db"]', { dx: 0.35, after: 400 });
    await app.locator("#btn-db-run:not([disabled])").waitFor({ timeout: 20000 });
    await spoken();
    await cap("Escreva em SQL e execute", "O resultado aparece logo abaixo");
    await say("b2");
    await tap("#db-editor", { dy: 0.3, after: 100 });
    await frame().evaluate((s) => document.querySelector(s).CodeMirror.setValue(""), DB);
    await type(DB, "CREATE TABLE alunos (\n  id INTEGER PRIMARY KEY,\n  nome TEXT NOT NULL,\n  nota REAL\n);\nINSERT INTO alunos (nome, nota)\nVALUES ('Ana', 9.5), ('Bruno', 7);\nSELECT * FROM alunos;", null, null, 1);
    await hold(0.3);
    await tap("#btn-db-run", { after: 900 });
    await hold(0.8);
    await spoken();
    const [gx, gy] = await spot("#db-splitter-result .grip");
    await cap("Arraste para ver melhor", "Os painéis do banco também mudam de tamanho");
    await say("b3");
    await drag(gx, gy, gx, gy - 130, 1.2);
    await spoken(0.6);
    await cap("Veja as tabelas e os campos", "Chave dourada é a primária");
    await say("b4");
    await tap("#db-tables .panel-name", { dx: 0.15, after: 350 });
    await tap('[data-table="alunos"]', { dx: 0.35, after: 250 });
    await hold(0.4);
    await tap('[data-column="alunos.id"]', { dx: 0.35, after: 250 });
    await move(300, 600);
    await spoken(0.6);
    mark("banco");
  }

  await fade(0);
  const qr = `data:image/svg+xml;base64,${fs.readFileSync(path.join(ROOT, "docs/manual/img/qr-vsx.svg")).toString("base64")}`;
  await talkCard(`<p><b>Comece agora, de graça</b></p><img class="qr" src="${qr}"><span class="url">x3x31.github.io/vsx</span><small>vsx · criado por Michel Alves</small>`, "fim", { out: false });
  await hold(1.5);
  mark("fim");
} catch (e) {
  console.log("ERRO", e.message);
  await page.screenshot({ path: path.join(HERE, "erro.png") });
}
fs.writeFileSync(path.join(OUT, "list.json"), JSON.stringify(list));
fs.writeFileSync(path.join(OUT, "falas.json"), JSON.stringify(speech));
await browser.close();
await bridge.stop();
await mock.close();
process.exit(0);
