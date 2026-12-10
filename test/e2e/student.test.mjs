/**
 * O caminho do aluno, no navegador.
 *
 * 1. No vsx publicado: conectar com o GitHub e ver os repositórios; o botão
 *    "Neste computador" só explica o npx (o navegador bloqueia uma página
 *    pública de falar com 127.0.0.1).
 * 2. No vsx aberto pelo npx (servido pela ponte): o login passa pelo vsx
 *    publicado, volta com o token, o OpenCode liga sozinho e o arquivo abre
 *    pela cópia git da ponte.
 *
 * O GitHub, a API, o broker e o próprio GitHub Pages são simulados com
 * page.route; a ponte é a de verdade (server/index.js).
 *
 *   npm run test:e2e
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { launchBrowser, ROOT, startBridge, startMockGithub, startStaticServer } from "../helpers.mjs";

const TOKEN = "gho_alice";
const BROKER = "https://vsx.x3x31.workers.dev";
const PAGES = "https://x3x31.github.io/vsx/";

const REPO = {
  full_name: "alice/projeto",
  name: "projeto",
  owner: { login: "alice" },
  description: "projeto da aula",
  private: false,
  default_branch: "main",
  updated_at: new Date().toISOString(),
  permissions: { admin: true, push: true, pull: true },
};

let site;
let github;
let bridge;

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

before(async () => {
  const base = await fsp.mkdtemp(path.join(os.tmpdir(), "vsx-e2e-"));
  const bare = path.join(base, "alice", "projeto.git");
  await fsp.mkdir(bare, { recursive: true });
  git(bare, "init", "--bare", "-q", "-b", "main");
  const work = path.join(base, "work");
  git(base, "clone", "-q", bare, work);
  await fsp.writeFile(path.join(work, "README.md"), "# Projeto da aula\n");
  git(work, "add", "-A");
  git(work, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "inicio");
  git(work, "push", "-q", "origin", "HEAD:main");

  site = await startStaticServer();
  github = await startMockGithub({ users: { [TOKEN]: "alice" } });
  bridge = await startBridge({ github, env: { VSX_GIT_BASE: base.split(path.sep).join("/") } });
});

after(async () => {
  await bridge?.stop();
  await github?.close();
  await site?.close();
});

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, content-type, accept, x-github-api-version",
  "access-control-allow-methods": "GET, POST, OPTIONS",
};

const reply = (route, status, body) =>
  route.fulfill({ status, headers: { ...CORS, "content-type": "application/json" }, body: JSON.stringify(body) });

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff": "font/woff", ".ttf": "font/ttf" };

/** GitHub (autorização e API), broker e GitHub Pages simulados dentro do navegador. */
async function mockInternet(context, exchanges) {
  await context.route("https://github.com/login/oauth/authorize**", (route) => {
    const url = new URL(route.request().url());
    const back = new URL(url.searchParams.get("redirect_uri"));
    back.searchParams.set("code", "TESTCODE");
    back.searchParams.set("state", url.searchParams.get("state"));
    // redireciona por script: um 302 não passaria de novo pelo page.route
    return route.fulfill({
      status: 200,
      headers: { "content-type": "text/html" },
      body: `<script>location.replace(${JSON.stringify(back.toString())})</script>`,
    });
  });

  await context.route(`${BROKER}/**`, async (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    exchanges.push(JSON.parse(route.request().postData() || "{}"));
    return reply(route, 200, { token: TOKEN, scope: "repo,codespace", login: "alice" });
  });

  await context.route("https://api.github.com/**", (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    const { pathname } = new URL(route.request().url());
    if (pathname === "/user") return reply(route, 200, { login: "alice", name: "Alice" });
    if (pathname === "/user/repos") return reply(route, 200, [REPO]);
    if (pathname === "/repos/alice/projeto") return reply(route, 200, REPO);
    if (pathname === "/repos/alice/projeto/branches") {
      return reply(route, 200, [{ name: "main", commit: { sha: "abc" } }]);
    }
    return reply(route, 404, { message: "Not Found" });
  });

  // o vsx publicado no GitHub Pages: os arquivos deste repositório
  await context.route(`${PAGES}**`, async (route) => {
    const { pathname } = new URL(route.request().url());
    const relative = pathname.replace(/^\/vsx\/?/, "") || "index.html";
    try {
      const body = await fsp.readFile(path.join(ROOT, relative));
      return route.fulfill({ status: 200, headers: { "content-type": MIME[path.extname(relative)] || "text/plain" }, body });
    } catch {
      return route.fulfill({ status: 404, body: "" });
    }
  });
}

test("vsx publicado: conecta com o GitHub e explica o modo neste computador", async () => {
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext();
    const exchanges = [];
    await mockInternet(context, exchanges);
    const page = await context.newPage();

    await page.goto(site.url);
    await page.waitForSelector("#modal-connect:not([hidden])");
    await page.click("#btn-oauth");
    await page.waitForFunction(() => document.getElementById("user-label").textContent === "alice");
    assert.equal(exchanges.length, 1);
    assert.equal(exchanges[0].redirectUri, `${site.url}/`);
    assert.ok(exchanges[0].verifier, "o verifier do PKCE vai para o broker");
    assert.equal(new URL(page.url()).search, "", "o código sai da URL");

    await page.waitForSelector(".repo-item");
    assert.match(await page.textContent("#repo-list"), /alice\/projeto/);

    // "Neste computador" mostra o passo a passo, sem tentar falar com 127.0.0.1
    await page.click("#btn-opencode");
    assert.ok(await page.isHidden("#opencode-local-steps"));
    await page.click("#btn-opencode-local");
    assert.ok(await page.isVisible("#opencode-local-steps"));
    assert.match(await page.textContent("#opencode-local-steps"), /npx -y github:x3x31\/vsx/);
    assert.ok(await page.isDisabled("#btn-ai"), "o botão IA só funciona com o OpenCode ligado");
  } finally {
    await browser.close();
  }
});

test("vsx aberto pelo npx: login pelo vsx publicado, OpenCode liga sozinho e o arquivo abre", async () => {
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext();
    await mockInternet(context, []);
    const page = await context.newPage();

    await page.goto(`${bridge.url}/`);
    await page.waitForSelector("#modal-connect:not([hidden])");
    assert.ok(await page.isHidden("#opencode-choices"), "no modo local não há o que escolher");

    // vai ao vsx publicado, que faz o login e pede confirmação para devolver a conta
    await page.click("#btn-oauth");
    await page.waitForURL(`${PAGES}**`);
    await page.waitForSelector("#modal-connect:not([hidden])");
    assert.match(await page.textContent("#connect-error"), /vsx deste computador/);
    await page.click("#btn-oauth");
    await page.waitForSelector("#modal-handoff:not([hidden])");
    assert.match(await page.textContent("#handoff-text"), new RegExp(bridge.url.replace(/[.:/]/g, "\\$&")));
    await page.click("#btn-handoff-ok");

    // de volta ao vsx local, com a conta e o OpenCode ligado
    await page.waitForURL(`${bridge.url}/**`);
    await page.waitForFunction(() => document.getElementById("user-label").textContent === "alice");
    assert.equal(new URL(page.url()).hash, "", "o token sai da barra de endereço");
    await page.waitForFunction(() => document.getElementById("btn-opencode").textContent.trim() === "OpenCode: ligado");

    await page.click(".repo-item");
    await page.waitForSelector(".tree-name >> text=README.md");
    await page.click(".tree-name >> text=README.md");
    await page.waitForFunction(() =>
      document.querySelector(".CodeMirror")?.CodeMirror?.getValue().includes("Projeto da aula"),
    );
  } finally {
    await browser.close();
  }
});
