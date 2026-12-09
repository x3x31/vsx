/**
 * O caminho do aluno, no navegador: conectar com o GitHub, ver os
 * repositórios, ligar o OpenCode "neste computador" e abrir um arquivo pela
 * cópia git da ponte.
 *
 * O GitHub, a API e o broker são simulados com page.route; a ponte é a de
 * verdade (server/index.js), clonando de um repositório local.
 *
 *   npm run test:e2e
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { launchBrowser, startBridge, startMockGithub, startStaticServer } from "../helpers.mjs";

const TOKEN = "gho_alice";
const BROKER = "https://vsx.x3x31.workers.dev";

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
let gitBase;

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
  gitBase = base.split(path.sep).join("/");

  site = await startStaticServer();
  github = await startMockGithub({ users: { [TOKEN]: "alice" } });
  bridge = await startBridge({ github, env: { CORS_ORIGINS: site.url, VSX_GIT_BASE: gitBase } });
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

/** GitHub (autorização e API) e broker simulados dentro do navegador. */
async function mockGithub(page, exchanges) {
  await page.route("https://github.com/login/oauth/authorize**", (route) => {
    const url = new URL(route.request().url());
    const back = new URL(url.searchParams.get("redirect_uri"));
    back.searchParams.set("code", "TESTCODE");
    back.searchParams.set("state", url.searchParams.get("state"));
    return route.fulfill({ status: 302, headers: { location: back.toString() } });
  });

  await page.route(`${BROKER}/**`, async (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    exchanges.push(JSON.parse(route.request().postData() || "{}"));
    return reply(route, 200, { token: TOKEN, scope: "repo,codespace", login: "alice" });
  });

  await page.route("https://api.github.com/**", (route) => {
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

  // a ponte "neste computador" (127.0.0.1:4173) é a ponte do teste
  await page.route("http://127.0.0.1:4173/**", async (route) => {
    const url = route.request().url().replace("http://127.0.0.1:4173", bridge.url);
    if (url.endsWith("/api/stream")) {
      // o stream real nunca termina e o route.fetch espera o corpo inteiro
      return route.fulfill({
        status: 200,
        headers: { "access-control-allow-origin": site.url, "content-type": "text/event-stream" },
        body: 'event: hello\ndata: {"ok":true}\n\n',
      });
    }
    const response = await route.fetch({ url });
    return route.fulfill({ response });
  });
}

test("aluno conecta, liga o OpenCode no computador e abre um arquivo", async () => {
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    const exchanges = [];
    await mockGithub(page, exchanges);

    await page.goto(site.url);
    await page.waitForSelector("#modal-connect:not([hidden])");

    // 1. conectar com o GitHub: vai, autoriza e volta com o token
    await page.click("#btn-oauth");
    await page.waitForFunction(() => document.getElementById("user-label").textContent === "alice");
    assert.equal(exchanges.length, 1);
    assert.equal(exchanges[0].redirectUri, `${site.url}/`);
    assert.ok(exchanges[0].verifier, "o verifier do PKCE vai para o broker");
    assert.equal(new URL(page.url()).search, "", "o código sai da URL");
    assert.equal(await page.evaluate(() => localStorage.getItem("vsx.token")), TOKEN);

    // 2. os repositórios aparecem; o terminal explica como ligar o OpenCode
    await page.waitForSelector(".repo-item");
    assert.match(await page.textContent("#repo-list"), /alice\/projeto/);

    // 3. ligar o OpenCode neste computador
    await page.click("#btn-opencode");
    await page.click("#btn-opencode-local");
    await page.waitForFunction(() => document.getElementById("btn-opencode").textContent.trim() === "OpenCode: ligado");
    assert.ok(await page.isHidden("#modal-opencode"));

    // 4. abrir o repositório pela ponte e o arquivo no editor
    await page.click(".repo-item");
    await page.waitForSelector(".tree-name >> text=README.md");
    await page.click(".tree-name >> text=README.md");
    await page.waitForFunction(() =>
      document.querySelector(".CodeMirror")?.CodeMirror?.getValue().includes("Projeto da aula"),
    );

    // 5. a escolha fica guardada para a próxima visita
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("vsx.opencode")));
    assert.equal(saved.kind, "local");
  } finally {
    await browser.close();
  }
});
