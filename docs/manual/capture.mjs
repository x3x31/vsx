/**
 * Telas do vsx num celular (390x844) para o manual do aluno.
 * A ponte é a de verdade; GitHub, Codespace, OpenCode e o bash do terminal
 * são simulados no navegador.
 *
 *   node docs/manual/capture.mjs        (grava em docs/manual/img/)
 *   node docs/manual/build.mjs          (gera docs/manual-do-aluno.pdf)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser, ROOT, skipSteps, startBridge, startMockGithub } from "../../test/helpers.mjs";

const OUT = process.argv[2] || fileURLToPath(new URL("./img/", import.meta.url));
const ONLY = process.argv[3] ? process.argv[3].split(",") : null;
fs.mkdirSync(OUT, { recursive: true });

const TOKEN = "gho_alice";
const PAGES = "https://x3x31.github.io/vsx/";
const CS = "alice-vsx-g4x9";
const BRIDGE_HOST = `https://${CS}-4173.app.github.dev`;
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "*",
};

const FILES = {
  "README.md": "# Meu site\n\nMinha primeira página, feita no celular com o vsx.\n",
  "index.html": `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Meu site</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header>
    <h1>Olá, eu sou a Alice</h1>
    <p>Estou aprendendo a programar.</p>
  </header>

  <main>
    <h2>Meus projetos</h2>
    <ul id="projetos"></ul>
    <button id="tema">Mudar o tema</button>
  </main>

  <script src="script.js"></script>
</body>
</html>
`,
  "style.css": `body {
  font-family: system-ui, sans-serif;
  margin: 0;
  padding: 24px;
  background: #282a36;
  color: #f8f8f2;
}

h1 {
  color: #bd93f9;
}
`,
  "script.js": `const projetos = ["Calculadora", "Lista de tarefas", "Jogo da velha"];

const lista = document.getElementById("projetos");
for (const nome of projetos) {
  const item = document.createElement("li");
  item.textContent = nome;
  lista.append(item);
}

document.getElementById("tema").addEventListener("click", () => {
  document.body.classList.toggle("claro");
});
`,
};

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

// repositório git de verdade, para a ponte clonar
const base = await fsp.mkdtemp(path.join(os.tmpdir(), "vsx-manual-"));
const bare = path.join(base, "alice", "meu-site.git");
await fsp.mkdir(bare, { recursive: true });
git(bare, "init", "--bare", "-q", "-b", "main");
const work = path.join(base, "work");
git(base, "clone", "-q", bare, work);
for (const [name, content] of Object.entries(FILES)) await fsp.writeFile(path.join(work, name), content);
git(work, "add", "-A");
git(work, "-c", "user.name=Alice", "-c", "user.email=a@a", "commit", "-q", "-m", "Primeira versão do site");
git(work, "push", "-q", "origin", "HEAD:main");

const github = await startMockGithub({ users: { [TOKEN]: "alice" } });
const bridge = await startBridge({ github, env: { VSX_GIT_BASE: base.split(path.sep).join("/") } });

/* ------------------------------------------------------------ GitHub falso */

const repo = (name, extra = {}) => ({
  id: name.length,
  full_name: `alice/${name}`,
  name,
  owner: { login: "alice" },
  description: "",
  private: false,
  default_branch: "main",
  html_url: `https://github.com/alice/${name}`,
  has_pages: false,
  language: "HTML",
  updated_at: new Date().toISOString(),
  permissions: { admin: true, push: true, pull: true },
  ...extra,
});
const REPOS = [
  repo("meu-site", { language: "HTML", description: "Minha primeira página" }),
  repo("calculadora", { language: "JavaScript", updated_at: "2026-12-01T10:00:00Z" }),
  repo("exercicios-python", { language: "Python", updated_at: "2026-11-20T10:00:00Z" }),
  repo("lista-de-tarefas", { language: "JavaScript", private: true, updated_at: "2026-11-02T10:00:00Z" }),
];
const pages = new Map();
let codespaceOn = false;

function github404() {
  return [404, { message: "Not Found" }];
}

function handleGithub(method, pathname, body) {
  if (pathname === "/user") return [200, { login: "alice", name: "Alice" }];
  if (pathname === "/user/repos" && method === "GET") return [200, REPOS];
  if (pathname === "/user/repos" && method === "POST") return [201, repo(body.name)];
  if (pathname === "/repos/x3x31/vsx") return [200, { id: 999, full_name: "x3x31/vsx" }];
  if (pathname.startsWith("/user/codespaces")) {
    const cs = {
      name: CS,
      state: "Available",
      repository: { full_name: "x3x31/vsx" },
      last_used_at: new Date().toISOString(),
      web_url: `https://${CS}.github.dev`,
    };
    if (pathname === "/user/codespaces") return [200, { total_count: codespaceOn ? 1 : 0, codespaces: codespaceOn ? [cs] : [] }];
    return codespaceOn ? [200, cs] : github404();
  }
  const match = pathname.match(/^\/repos\/alice\/([^/]+)(\/.*)?$/);
  const found = match && REPOS.find((item) => item.name === match[1]);
  if (!found) return github404();
  const rest = match[2] || "";
  if (!rest) return [200, found];
  if (rest.startsWith("/branches")) return [200, [{ name: "main", commit: { sha: "a1b2c3" } }]];
  if (rest.startsWith("/git/trees/")) {
    return [
      200,
      {
        sha: "t1",
        truncated: false,
        tree: Object.entries(FILES).map(([p, c]) => ({ path: p, type: "blob", sha: `s-${p}`, size: c.length })),
      },
    ];
  }
  if (rest.startsWith("/contents/")) {
    const file = decodeURIComponent(rest.slice("/contents/".length));
    if (!(file in FILES)) return github404();
    return [200, { path: file, sha: `s-${file}`, encoding: "base64", content: Buffer.from(FILES[file]).toString("base64") }];
  }
  if (rest === "/pages" && method === "GET") {
    const site = pages.get(found.full_name);
    return site ? [200, site] : github404();
  }
  if (rest === "/pages" && method === "POST") {
    const site = { html_url: `https://alice.github.io/${found.name}/`, status: "built", source: body.source };
    pages.set(found.full_name, site);
    found.has_pages = true;
    return [201, site];
  }
  if (rest === "/pages/builds/latest") return [200, { status: "built" }];
  return [200, {}];
}

/* -------------------------------------------------------- OpenCode falso */

const SESSION = {
  session: { id: "s1", title: "Site", model: { id: "big-pickle", providerID: "opencode" }, agent: "build" },
  models: [{ id: "big-pickle", name: "Big Pickle", providerID: "opencode" }],
  agents: [{ id: "build", name: "build" }, { id: "plan", name: "plan" }],
};
const MESSAGES = [
  {
    type: "assistant",
    content: [
      { type: "tool", name: "read", state: { input: { path: "script.js" }, status: "completed" } },
      { type: "tool", name: "edit", state: { input: { path: "style.css" }, status: "completed" } },
      {
        type: "text",
        text:
          "Pronto! Criei a classe .claro no style.css, com fundo claro e texto escuro. " +
          "O botão \"Mudar o tema\" já usa essa classe no script.js: abra o site e toque nele para testar.",
      },
    ],
    cost: 0,
    model: { id: "big-pickle" },
    tokens: { input: 2140, output: 186 },
  },
  { type: "user", text: "O botão Mudar o tema não faz nada. Pode criar um tema claro no style.css?" },
];

/* ------------------------------------------------------------ terminal falso */

const G = "\x1b[32m", B = "\x1b[1;34m", C = "\x1b[36m", Y = "\x1b[33m", D = "\x1b[2m", R = "\x1b[0m";
/** Banco de dados da página "Banco de dados". */
const SQL = `CREATE TABLE turmas (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE
);
CREATE TABLE alunos (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  nota REAL,
  nascimento DATE,
  turma_id INTEGER REFERENCES turmas(id)
);
INSERT INTO turmas (nome) VALUES ('1A'), ('2B');
INSERT INTO alunos (nome, nota, turma_id) VALUES
  ('Ana', 9.5, 1), ('Bruno', 7, 2), ('Carla', 8, 1);`;
const QUERY = `SELECT nome, nota
FROM alunos
WHERE nota >= 7
ORDER BY nota DESC;`;

const prompt = `${G}alice${R} ➜ ${B}meu-site${R} ${C}(main)${R} $ `;
const REPLAY = [
  `${prompt}ls`,
  `README.md  index.html  script.js  style.css`,
  `${prompt}git log --oneline`,
  `${Y}4f2a9c1${R} Primeira versão do site`,
  `${prompt}node --version`,
  `v22.12.0`,
  `${prompt}git status`,
  `No ramo main`,
  `Changes not staged for commit:`,
  `        ${"\x1b[31m"}modificado:   style.css${R}`,
  ``,
  `${prompt}`,
].join("\r\n");

/* ------------------------------------------------------------ navegador */

// o iframe isolado do Executar sai pela metade na simulação de tela com densidade 2
const browser = await launchBrowser({ args: ["--disable-features=IsolateSandboxedIframes", "--disable-site-isolation-trials"] });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: "pt-BR",
});

await context.route(`${PAGES}**`, async (route) => {
  const { pathname } = new URL(route.request().url());
  const relative = pathname.replace(/^\/vsx\//, "") || "index.html";
  const file = path.join(ROOT, relative === "" ? "index.html" : relative);
  try {
    const body = await fsp.readFile(file);
    const ext = path.extname(file);
    const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ttf": "font/ttf", ".woff": "font/woff" };
    return route.fulfill({ status: 200, headers: { "content-type": types[ext] || "application/octet-stream" }, body });
  } catch {
    return route.fulfill({ status: 404, body: "" });
  }
});

await context.route("https://api.github.com/**", async (route) => {
  const req = route.request();
  if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
  let body = null;
  try {
    body = req.postDataJSON();
  } catch {
    body = null;
  }
  const [status, payload] = handleGithub(req.method(), new URL(req.url()).pathname, body);
  return route.fulfill({ status, headers: { ...CORS, "content-type": "application/json" }, body: JSON.stringify(payload) });
});

// a ponte do Codespace: a de verdade, menos o OpenCode (simulado)
await context.route(`${BRIDGE_HOST}/**`, async (route) => {
  const req = route.request();
  const url = new URL(req.url());
  if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
  if (url.pathname === "/api/stream") {
    return route.fulfill({ status: 200, headers: { ...CORS, "content-type": "text/event-stream" }, body: ": ok\n\n" });
  }
  const fake = {
    "/api/opencode/session": SESSION,
    "/api/opencode/messages": { messages: MESSAGES },
    "/api/opencode/permission": { permissions: [] },
    "/api/ai": { providers: [], connected: [] },
  }[url.pathname];
  if (fake) return route.fulfill({ status: 200, headers: { ...CORS, "content-type": "application/json" }, body: JSON.stringify(fake) });
  return route.fulfill({ response: await route.fetch({ url: bridge.url + url.pathname + url.search }) });
});

await context.routeWebSocket(/app\.github\.dev\/api\/terminal/, (ws) => {
  ws.onMessage((message) => {
    let data;
    try {
      data = JSON.parse(String(message));
    } catch {
      return;
    }
    if (data.type === "auth") ws.send(JSON.stringify({ type: "ready", replay: REPLAY }));
  });
});

const page = await context.newPage();
page.on("pageerror", (err) => console.error("pageerror:", err.message));
const shot = async (name) => {
  if (ONLY && !ONLY.includes(name)) return;
  await page.waitForTimeout(450);
  await page.waitForSelector("#toast", { state: "hidden", timeout: 8000 }).catch(() => {});
  await page.waitForSelector("#progress", { state: "hidden", timeout: 8000 }).catch(() => {});
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
  console.log("ok", name);
};
const waitDialogTitle = (text) =>
  page.waitForFunction((t) => document.getElementById("dialog-title")?.textContent === t, text);

try {
  /* 1. entrar */
  // a abertura não pede conta: a janela de conectar abre pelo convite em Repositórios
  await page.goto(PAGES);
  await page.waitForSelector("#splash", { state: "hidden" });
  await page.waitForSelector("#repo-list .empty-connect", { state: "attached" });
  await page.locator("#repo-list .empty-connect").evaluate((el) => el.click());
  await page.waitForSelector("#modal-connect:not([hidden])");
  await shot("01-entrar");
  await page.click("#btn-connect-cancel");

  /* sem conta: o Local */
  await skipSteps(page);
  const project = page.locator('.tree-folder[data-path="Projeto1"]');
  if ((await project.getAttribute("aria-expanded")) === "false") await project.click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot("15-local");

  /* segurar um arquivo: renomear e remover */
  await page.locator('.tree-file[data-path="Projeto1/script.js"]').dispatchEvent("contextmenu");
  await page.waitForSelector("#modal-menu:not([hidden])");
  await shot("16-segurar");
  await page.click("#btn-menu-cancel");

  /* linguagens */
  const menu = async (id) => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click("#btn-user");
    await page.click(id);
  };
  await menu("#btn-languages");
  await page.waitForSelector("#modal-languages:not([hidden])");
  await shot("17-linguagens");
  await page.click("#btn-languages-close");

  /* exemplos: um de Portugol, aberto e executado */
  await menu("#btn-examples");
  await page.click('#examples-list [data-lang="portugol"]');
  await page.waitForSelector("[data-example]");
  await shot("18-exemplos");
  await page.click('[data-example="ProjetoExemploPortugolCondicionais"] .btn');
  await page.waitForSelector("#modal-examples", { state: "hidden" });
  await page.waitForTimeout(600);
  await shot("19-exemplo-aberto");
  await page.click("#btn-run");
  const frame = page.frameLocator("#runner-frame");
  for (const answer of ["8", "7", "3"]) {
    await frame.locator("#ask:not([hidden])").waitFor({ timeout: 8000 }).catch(() => {});
    if (!(await frame.locator("#ask:not([hidden])").count())) break;
    await frame.locator("#answer").fill(answer);
    await frame.locator("#ask button").click();
    await page.waitForTimeout(300);
  }
  await shot("20-executar");
  await page.click("#btn-runner-close");

  /* banco de dados */
  await page.evaluate(() => {
    localStorage.setItem("vsx.draft", JSON.stringify({ files: { "Escola/banco/escola.db": "" }, folders: [] }));
  });
  await page.reload();
  await page.waitForSelector("#splash", { state: "hidden" });
  await skipSteps(page);
  for (const path of ["Escola", "Escola/banco"]) {
    const row = page.locator(`.tree-folder[data-path="${path}"]`);
    if ((await row.getAttribute("aria-expanded")) === "false") await row.evaluate((node) => node.click());
  }
  await page.locator('.tree-file[data-path="Escola/banco/escola.db"]').evaluate((node) => node.click());
  const runSql = async (sql) => {
    await page.waitForSelector("#btn-db-run:not([disabled])");
    await page.evaluate((text) => document.querySelector("#db-editor .CodeMirror").CodeMirror.setValue(text), sql);
    await page.click("#btn-db-run");
    await page.waitForSelector("#db-output .db-summary.ok");
    await page.waitForTimeout(300);
  };
  await runSql(SQL);
  await page.click("#db-output"); // tira o foco do botão
  await runSql(QUERY);
  await shot("22-banco-resultado");
  await page.click('#db-dock [data-db-open="tables"]'); // a árvore se dobrou ao executar: volta pela faixa
  await page.click('[data-table="alunos"]');
  await page.click('[data-column="alunos.turma_id"]');
  await shot("21-banco-tabelas");
  await page.click("#btn-db-close");

  /* daqui em diante, com a conta */
  await page.evaluate((token) => {
    localStorage.clear();
    localStorage.setItem("vsx.token", token);
    localStorage.setItem("vsx.tourDone", "1");
  }, TOKEN);
  await page.reload();

  /* 2. a oferta de ligar o terminal */
  await page.waitForSelector("#steps-choose:not([hidden])");
  await page.waitForSelector("#splash", { state: "hidden" });
  await page.click("#btn-step-skip");
  await page.waitForSelector("#modal-opencode:not([hidden])");
  await shot("02-ligar");
  await page.click("#btn-opencode-close");

  /* 3. repositórios */
  await page.waitForSelector(".repo-item");
  await shot("03-repositorios");

  /* 4. novo repositório */
  await page.click("#btn-new-repo");
  await page.waitForSelector("#modal-new-repo:not([hidden])");
  await page.fill("#new-repo-name", "meu-portfolio");
  await page.fill("#new-repo-description", "Meus trabalhos do curso");
  await shot("04-novo-repositorio");
  await page.click("#btn-new-repo-cancel");

  /* 5. arquivos */
  await page.click(".repo-item >> text=meu-site");
  await page.waitForSelector("#file-tree .tree-name");
  await page.waitForTimeout(500);
  await shot("05-arquivos");

  /* 6. novo arquivo */
  await page.click(".tree-root .tree-add");
  await page.waitForSelector("#modal-dialog:not([hidden])");
  await page.fill("#dialog-input", "sobre.html");
  await shot("06-novo-arquivo");
  await page.click("#btn-dialog-cancel");

  /* 7. editor com alteração para salvar */
  await page.click("#file-tree >> text=index.html");
  await page.waitForSelector(".CodeMirror");
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    const cm = document.querySelector(".CodeMirror").CodeMirror;
    cm.replaceRange("    <p>Bem-vindo ao meu site!</p>\n", { line: 12, ch: 0 });
    cm.setCursor({ line: 12, ch: 33 });
  });
  await shot("07-editor");

  /* 24. editor expandido, com a letra maior */
  await page.click("#btn-expand");
  for (let i = 0; i < 4; i++) await page.keyboard.press("Control+Equal");
  await shot("24-editor-expandido");
  await page.keyboard.press("Control+Digit0");
  await page.click("#btn-expand");

  /* 8. publicar */
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click("#btn-repo-settings");
  await page.waitForSelector("#modal-repo:not([hidden])");
  await page.click("#btn-pages-publish");
  await page.waitForSelector("#pages-link:not([hidden])");
  await page.waitForFunction(() => !/Publicando/.test(document.getElementById("pages-status-text").textContent), null, { timeout: 20000 }).catch(() => {});
  await shot("08-publicar");
  await page.click("#btn-repo-close");

  /* 9. menu da conta */
  await page.click("#btn-user");
  await page.waitForSelector("#user-menu:not([hidden])");
  await shot("09-conta");
  await page.keyboard.press("Escape");

  /* com o Codespace ligado */
  codespaceOn = true;
  await page.evaluate(() => localStorage.setItem("vsx.lastRepo", "alice/meu-site"));
  await page.reload();
  await page.waitForFunction(() => /ligado/i.test(document.getElementById("btn-opencode").textContent), null, { timeout: 30000 });
  // passo 2: escolher o repositório dobra a lista e deixa a faixa da sanfona à vista
  await page.click(".step-repo >> text=meu-site");
  await page.waitForSelector("#modal-steps", { state: "hidden" });
  await page.waitForSelector("#file-tree >> text=style.css");
  await page.waitForFunction(() => document.querySelector("#panel-repos").classList.contains("docked"));
  await page.waitForTimeout(600);
  await shot("10-codespace-ligado");

  /* 11. terminal */
  await page.click("#file-tree >> text=style.css");
  await page.waitForSelector(".CodeMirror");
  await page.click("#tab-shell");
  await page.evaluate(() => document.getElementById("terminal").scrollIntoView({ block: "end" }));
  await page.waitForTimeout(800);
  await shot("11-terminal");

  /* 12. OpenCode */
  await page.click("#tab-chat");
  await page.waitForSelector("#terminal-log .term-line.assistant");
  await page.evaluate(() => document.getElementById("terminal").scrollIntoView({ block: "end" }));
  await page.fill("#terminal-input", "Agora adicione uma foto minha no topo");
  await shot("12-opencode");

  /* 13. sanfona: editor rolado sob a barra */
  await page.evaluate(() => {
    const cm = document.querySelector(".CodeMirror").CodeMirror;
    cm.replaceRange("\n.claro {\n  background: #f8f8f2;\n  color: #282a36;\n}\n", { line: cm.lastLine() });
    const tabbar = document.querySelector(".editor-area .tabbar") || document.getElementById("tabbar");
    window.scrollTo(0, tabbar.getBoundingClientRect().top + window.scrollY - 40);
  });
  await page.waitForTimeout(500);
  await page.evaluate(() => window.scrollBy(0, 60));
  await page.waitForTimeout(500);
  await shot("13-sanfona");

  /* 14. enviar (commit) */
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click("#btn-save");
  await page.waitForTimeout(800);
  await page.click("#btn-commit");
  await page.waitForSelector("#modal-commit:not([hidden])");
  await page.fill("#commit-message", "Tema claro e mensagem de boas-vindas");
  await shot("14-enviar");
  await page.click("#btn-commit-cancel");

  /* sair, com o Codespace ligado */
  await page.click("#btn-user");
  await page.click("#btn-logout");
  await page.waitForSelector("#modal-exit:not([hidden])");
  await shot("23-sair");
} catch (err) {
  console.error(err);
  await page.screenshot({ path: path.join(OUT, "erro.png") });
} finally {
  await browser.close();
  await bridge.stop();
  await github.close();
}
