/**
 * A ponte (server/index.js): só atende o dono, identificado pelo token do
 * GitHub, e mantém a cópia git do repositório. O GitHub é simulado e os
 * repositórios são clonados de uma pasta local (VSX_GIT_BASE).
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { startBridge, startMockGithub } from "./helpers.mjs";

const ALICE = "gho_alice";
const BOB = "gho_bob";
const PAGES = "https://x3x31.github.io";

let github;
let gitBase;

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

/** Repositório "remoto" alice/projeto, com um commit na main. */
async function createRemote() {
  const base = await fsp.mkdtemp(path.join(os.tmpdir(), "vsx-remote-"));
  const bare = path.join(base, "alice", "projeto.git");
  await fsp.mkdir(bare, { recursive: true });
  git(bare, "init", "--bare", "-q", "-b", "main");

  const work = path.join(base, "work");
  git(base, "clone", "-q", bare, work);
  await fsp.writeFile(path.join(work, "README.md"), "# Projeto\n");
  git(work, "add", "-A");
  git(work, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "inicio");
  git(work, "push", "-q", "origin", "HEAD:main");
  return { base: base.split(path.sep).join("/"), bare };
}

before(async () => {
  github = await startMockGithub({ users: { [ALICE]: "alice", [BOB]: "bob" } });
  gitBase = await createRemote();
});

after(async () => {
  await github.close();
});

const call = (bridge, route, { token, method = "GET", body, origin } = {}) => {
  const headers = {};
  if (token) headers["x-vsx-token"] = token;
  if (origin) headers.origin = origin;
  if (body !== undefined) headers["content-type"] = "application/json";
  return fetch(`${bridge.url}${route}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "manual",
  });
};

test("no computador, a ponte serve a interface do vsx (e só ela)", async () => {
  const bridge = await startBridge({ github });
  try {
    const page = await call(bridge, "/");
    assert.equal(page.status, 200);
    assert.match(await page.text(), /<title>vsx/);
    assert.equal((await call(bridge, "/js/main.js")).status, 200);
    // nada fora da interface: nem o código da ponte, nem o resto do disco
    assert.equal((await call(bridge, "/server/index.js")).status, 404);
    assert.equal((await call(bridge, "/package.json")).status, 404);
    assert.equal((await call(bridge, "/..%2f..%2fpackage.json")).status, 404);
  } finally {
    await bridge.stop();
  }
});

test("no Codespace, quem abre o endereço da ponte vai para o vsx publicado", async () => {
  const bridge = await startBridge({ github, env: { CODESPACES: "true", CODESPACE_NAME: "x", GITHUB_USER: "alice" } });
  try {
    const res = await call(bridge, "/");
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("location"), "https://x3x31.github.io/vsx/");
  } finally {
    await bridge.stop();
  }
});

test("/api/bridge/ping responde sem login, sem dados da conta", async () => {
  const bridge = await startBridge({ github });
  try {
    const res = await call(bridge, "/api/bridge/ping");
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.name, "vsx-bridge");
    assert.equal(data.user, undefined);
  } finally {
    await bridge.stop();
  }
});

test("sem token ou com token inválido a ponte recusa", async () => {
  const bridge = await startBridge({ github });
  try {
    assert.equal((await call(bridge, "/api/bridge/whoami")).status, 401);
    assert.equal((await call(bridge, "/api/bridge/whoami", { token: "gho_falso" })).status, 401);
  } finally {
    await bridge.stop();
  }
});

test("no computador, a primeira conta vira a dona e as outras são recusadas", async () => {
  const bridge = await startBridge({ github });
  try {
    const res = await call(bridge, "/api/bridge/whoami", { token: ALICE });
    assert.equal(res.status, 200);
    const info = await res.json();
    assert.equal(info.name, "vsx-bridge");
    assert.equal(info.user, "alice");
    assert.equal(info.codespace, false);
    // o OpenCode não está instalado no teste: a ponte avisa em vez de cair
    assert.match(info.opencode.error, /opencode/i);

    const other = await call(bridge, "/api/bridge/whoami", { token: BOB });
    assert.equal(other.status, 403);
    assert.match((await other.json()).error, /alice/);
  } finally {
    await bridge.stop();
  }
});

test("no Codespace, só o dono do Codespace é atendido", async () => {
  const bridge = await startBridge({
    github,
    env: { CODESPACES: "true", CODESPACE_NAME: "bob-vsx-abc", GITHUB_USER: "bob" },
  });
  try {
    assert.equal((await call(bridge, "/api/bridge/whoami", { token: ALICE })).status, 403);
    const res = await call(bridge, "/api/bridge/whoami", { token: BOB });
    assert.equal(res.status, 200);
    assert.equal((await res.json()).codespace, true);
    assert.match(bridge.output(), /https:\/\/bob-vsx-abc-\d+\.app\.github\.dev/);
  } finally {
    await bridge.stop();
  }
});

test("CORS só para a página do vsx", async () => {
  const bridge = await startBridge({ github });
  try {
    const ok = await call(bridge, "/api/bridge/whoami", { method: "OPTIONS", origin: PAGES });
    assert.equal(ok.status, 204);
    assert.equal(ok.headers.get("access-control-allow-origin"), PAGES);
    assert.match(ok.headers.get("access-control-allow-headers"), /x-vsx-token/);

    const other = await call(bridge, "/api/bridge/whoami", { method: "OPTIONS", origin: "https://malicioso.example" });
    assert.equal(other.headers.get("access-control-allow-origin"), null);
  } finally {
    await bridge.stop();
  }
});

test("abre, edita, faz commit e push do repositório", async () => {
  const bridge = await startBridge({ github, env: { VSX_GIT_BASE: gitBase.base } });
  try {
    const opened = await call(bridge, "/api/workspace/open", {
      token: ALICE,
      method: "POST",
      body: { repo: "alice/projeto", branch: "main" },
    });
    assert.equal(opened.status, 200, await opened.clone().text());
    const data = await opened.json();
    assert.equal(data.repo.branch, "main");
    assert.deepEqual(data.files.map((file) => file.path), ["README.md"]);

    const saved = await call(bridge, "/api/workspace/file", {
      token: ALICE,
      method: "PUT",
      body: { path: "README.md", content: "# Projeto\n\nalterado pelo vsx\n" },
    });
    assert.equal(saved.status, 200);

    const status = await (await call(bridge, "/api/workspace/status", { token: ALICE })).json();
    assert.deepEqual(status.entries.map((entry) => [entry.path, entry.status]), [["README.md", "modified"]]);

    const outside = await call(bridge, `/api/workspace/file?path=${encodeURIComponent("../../segredo")}`, {
      token: ALICE,
    });
    assert.equal(outside.status, 403);

    const commit = await call(bridge, "/api/workspace/commit", {
      token: ALICE,
      method: "POST",
      body: { message: "teste do vsx", branch: "main" },
    });
    assert.equal(commit.status, 200, await commit.clone().text());
    assert.equal((await commit.json()).pushed, true);
    assert.equal(git(gitBase.bare, "log", "-1", "--format=%s", "main"), "teste do vsx");
  } finally {
    await bridge.stop();
  }
});

test("o stream de eventos exige o token e responde com hello", async () => {
  const bridge = await startBridge({ github });
  try {
    assert.equal((await call(bridge, "/api/stream")).status, 401);
    const controller = new AbortController();
    const res = await fetch(`${bridge.url}/api/stream`, {
      headers: { "x-vsx-token": ALICE },
      signal: controller.signal,
    });
    assert.equal(res.status, 200);
    const reader = res.body.getReader();
    const { value } = await reader.read();
    assert.match(new TextDecoder().decode(value), /event: hello/);
    controller.abort();
  } finally {
    await bridge.stop();
  }
});

/** Lê a resposta NDJSON de /api/shell: a saída junta e o resultado final. */
async function shell(bridge, command, token = ALICE) {
  const res = await call(bridge, "/api/shell", { token, method: "POST", body: { command } });
  const lines = (await res.text()).split("\n").filter(Boolean).map((line) => JSON.parse(line));
  return {
    status: res.status,
    output: lines.filter((line) => line.out !== undefined).map((line) => line.out).join(""),
    result: lines.find((line) => line.exit !== undefined),
  };
}

test("o terminal roda comandos na ponte e mostra a saída", async () => {
  const bridge = await startBridge({ github });
  try {
    assert.equal((await call(bridge, "/api/shell", { method: "POST", body: { command: "echo oi" } })).status, 401);

    const ok = await shell(bridge, "echo ola-do-vsx");
    assert.equal(ok.status, 200);
    assert.match(ok.output, /ola-do-vsx/);
    assert.equal(ok.result.exit, 0);
    // sem OpenCode, a resposta diz como instalar
    assert.equal(ok.result.opencode.running, false);
    assert.match(ok.result.opencode.error, /Para instalar, digite no terminal do vsx: (curl|npm)/);

    const fail = await shell(bridge, "exit 3");
    assert.equal(fail.result.exit, 3);
  } finally {
    await bridge.stop();
  }
});

test("depois do comando que instala o OpenCode, a ponte o liga sem reiniciar", async () => {
  const { createRequire } = await import("node:module");
  let real;
  try {
    const require = createRequire(import.meta.url);
    const manifest = require.resolve("@opencode/cli/package.json");
    real = path.resolve(path.dirname(manifest), "bin", "opencode.exe");
    await fsp.access(real);
  } catch {
    return; // @opencode/cli não instalado: nada a testar
  }
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "vsx-instala-"));
  const target = path.join(dir, process.platform === "win32" ? "opencode.exe" : "opencode");
  const bridge = await startBridge({ github, env: { VSX_OPENCODE_BIN: target } });
  try {
    const before = await (await call(bridge, "/api/bridge/whoami", { token: ALICE })).json();
    assert.equal(before.opencode.running, false);
    assert.match(before.opencode.install, /opencode/);

    // "instalação": coloca o executável onde a ponte procura
    const copy = `node -e 'require("fs").copyFileSync(process.argv[1], process.argv[2])' ${JSON.stringify(real)} ${JSON.stringify(target)}`;
    const installed = await shell(bridge, copy);
    assert.equal(installed.result.exit, 0, installed.output);
    assert.equal(installed.result.opencode.running, true, installed.result.opencode.error);

    const after = await (await call(bridge, "/api/bridge/whoami", { token: ALICE })).json();
    assert.equal(after.opencode.running, true);
  } finally {
    await bridge.stop();
    await fsp.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
});
