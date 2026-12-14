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
    // o PWA também é servido pela ponte
    const manifest = await call(bridge, "/manifest.webmanifest");
    assert.equal(manifest.status, 200);
    assert.match(manifest.headers.get("content-type") || "", /application\/manifest\+json/);
    assert.equal((await call(bridge, "/sw.js")).status, 200);
    assert.equal((await call(bridge, "/icons/icon-192.png")).status, 200);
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
    // o OpenCode não está instalado no teste: a ponte responde na hora e,
    // na consulta seguinte, avisa como instalar (em vez de cair)
    let later = info;
    for (let i = 0; i < 20 && !later.opencode.error; i++) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      later = await (await call(bridge, "/api/bridge/whoami", { token: ALICE })).json();
    }
    assert.match(later.opencode.error, /Na aba Terminal, digite: (curl|npm)/);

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

    // renomear: o arquivo (com espaço no nome) e a pasta; nunca dentro do .git
    const rename = (from, to) => call(bridge, "/api/workspace/rename", { token: ALICE, method: "POST", body: { from, to } });
    await call(bridge, "/api/workspace/new", { token: ALICE, method: "POST", body: { path: "a/um.txt", content: "1" } });
    assert.equal((await rename("a/um.txt", "a/meu texto.txt")).status, 200);
    assert.equal((await rename("a", "b")).status, 200);
    assert.equal((await rename("b", "README.md")).status, 409);
    assert.equal((await rename(".git", "c")).status, 403);
    assert.equal((await rename("b", "../fora")).status, 403);
    const moved = await (await call(bridge, "/api/workspace/status", { token: ALICE })).json();
    assert.ok(moved.entries.some((entry) => entry.path === "b/meu texto.txt"));
    await call(bridge, "/api/workspace/file", { token: ALICE, method: "DELETE", body: { path: "b/meu texto.txt" } });

    // banco de dados: os bytes vão e voltam como estão
    const raw = Buffer.from([83, 0, 255, 254, 1]).toString("base64");
    await call(bridge, "/api/workspace/file", { token: ALICE, method: "PUT", body: { path: "x.db", content: raw, encoding: "base64" } });
    const back = await (await call(bridge, "/api/workspace/file?encoding=base64&path=x.db", { token: ALICE })).json();
    assert.deepEqual([back.encoding, back.content, back.size], ["base64", raw, 5]);
    assert.equal((await (await call(bridge, "/api/workspace/file?path=x.db", { token: ALICE })).json()).binary, true);
    await call(bridge, "/api/workspace/file", { token: ALICE, method: "DELETE", body: { path: "x.db" } });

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

test("repositório vazio: abre sem arquivos e o primeiro commit cria o branch", async () => {
  const bare = path.join(gitBase.base, "alice", "vazio.git");
  await fsp.mkdir(bare, { recursive: true });
  git(bare, "init", "--bare", "-q", "-b", "main");
  const bridge = await startBridge({ github, env: { VSX_GIT_BASE: gitBase.base } });
  try {
    const opened = await call(bridge, "/api/workspace/open", {
      token: ALICE,
      method: "POST",
      body: { repo: "alice/vazio", branch: "main" },
    });
    assert.equal(opened.status, 200, await opened.clone().text());
    const data = await opened.json();
    assert.equal(data.empty, true, "a ponte avisa que está vazio");
    assert.equal(data.repo.branch, "main");
    assert.deepEqual(data.files, []);

    const created = await call(bridge, "/api/workspace/new", {
      token: ALICE,
      method: "POST",
      body: { path: "index.html", content: "<h1>Primeiro</h1>\n" },
    });
    assert.equal(created.status, 200, await created.clone().text());

    const commit = await call(bridge, "/api/workspace/commit", {
      token: ALICE,
      method: "POST",
      body: { message: "primeiro commit", branch: "main" },
    });
    assert.equal(commit.status, 200, await commit.clone().text());
    assert.equal(git(bare, "log", "-1", "--format=%s", "main"), "primeiro commit");

    // reabrir depois do primeiro commit funciona normalmente
    const again = await call(bridge, "/api/workspace/open", {
      token: ALICE,
      method: "POST",
      body: { repo: "alice/vazio", branch: "main" },
    });
    const reopened = await again.json();
    assert.equal(reopened.empty, false);
    assert.deepEqual(reopened.files.map((file) => file.path), ["index.html"]);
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

/**
 * Abre o terminal (WebSocket /api/terminal) e devolve um leitor simples:
 * `until(regex)` espera aparecer um texto na saída acumulada.
 */
function openTerminal(bridge, { token = ALICE, origin = PAGES } = {}) {
  const socket = new WebSocket(`${bridge.url.replace(/^http/, "ws")}/api/terminal`, {
    headers: origin ? { origin } : {},
  });
  const messages = [];
  let output = "";
  const waiters = new Set();
  const check = () => {
    for (const waiter of waiters) waiter();
  };
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    messages.push(message);
    if (message.type === "ready") output += message.replay || "";
    if (message.type === "output") output += message.data;
    check();
  });
  socket.addEventListener("close", check);
  const opened = new Promise((resolve, reject) => {
    socket.addEventListener("open", () => {
      socket.send(JSON.stringify({ type: "auth", token, cols: 100, rows: 30 }));
      resolve();
    });
    socket.addEventListener("error", () => reject(new Error("handshake recusado")));
  });
  const until = (test, timeout = 20000) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        waiters.delete(waiter);
        reject(new Error(`tempo esgotado; saída até aqui:\n${output}`));
      }, timeout);
      const waiter = () => {
        const hit = test({ output, messages, closed: socket.readyState === WebSocket.CLOSED });
        if (!hit) return;
        clearTimeout(timer);
        waiters.delete(waiter);
        resolve(hit);
      };
      waiters.add(waiter);
      waiter();
    });
  const type = (text) => socket.send(JSON.stringify({ type: "input", data: text }));
  return { socket, opened, until, type, get output() { return output; } };
}

test("o terminal só abre para a página do vsx e para o dono", async () => {
  const bridge = await startBridge({ github });
  try {
    await assert.rejects(openTerminal(bridge, { origin: "https://evil.example" }).opened);

    const stranger = openTerminal(bridge, { token: "gho_invalido" });
    await stranger.opened;
    await stranger.until(({ messages, closed }) => closed && messages.some((m) => m.type === "error"));
  } finally {
    await bridge.stop();
  }
});

test("o terminal roda comandos de verdade e guarda o que passou", async () => {
  const bridge = await startBridge({ github });
  try {
    const first = openTerminal(bridge);
    await first.opened;
    await first.until(({ messages }) => messages.some((m) => m.type === "ready"));
    first.type("echo vsx-$((40 + 2))\r");
    await first.until(({ output }) => /vsx-42/.test(output));

    // no Linux e no Mac (Codespace) o shell roda num PTY de verdade, que muda de tamanho
    if (process.platform !== "win32") {
      first.type("tty\r");
      await first.until(({ output }) => /\/dev\/pts\/\d+/.test(output));
      first.socket.send(JSON.stringify({ type: "resize", cols: 120, rows: 40 }));
      first.type("stty size\r");
      await first.until(({ output }) => /\b40 120\b/.test(output));
    }
    first.socket.close();

    // quem volta encontra o mesmo shell, com o que já passou
    const again = openTerminal(bridge);
    await again.opened;
    await again.until(({ output }) => /vsx-42/.test(output));
    again.socket.close();
  } finally {
    await bridge.stop();
  }
});

test("instalado pelo terminal, o OpenCode liga sem reiniciar a ponte", async () => {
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
  const whoami = async () => (await call(bridge, "/api/bridge/whoami", { token: ALICE })).json();
  try {
    assert.equal((await whoami()).opencode.running, false);

    // a "instalação": o aluno copia o executável para onde a ponte procura
    const term = openTerminal(bridge);
    await term.opened;
    await term.until(({ messages }) => messages.some((m) => m.type === "ready"));
    const toPosix = (file) => file.split(path.sep).join("/");
    term.type(`cp "${toPosix(real)}" "${toPosix(target)}" && echo copiado-ok\r`);
    await term.until(({ output }) => /copiado-ok/.test(output), 60000);
    term.socket.close();

    let info;
    for (let i = 0; i < 30; i++) {
      info = await whoami();
      if (info.opencode.running) break;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    assert.equal(info.opencode.running, true, info.opencode.error);
  } finally {
    await bridge.stop();
    await fsp.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
});

/**
 * OpenCode falso: só o suficiente para a ponte criar a sessão e trocar as
 * perguntas (forms) com a interface. O executável é um script Node com
 * shebang, então o teste roda nos mesmos sistemas do dia a dia.
 */
const FAKE_OPENCODE = `#!/usr/bin/env node
import http from "node:http";
import fs from "node:fs";

const args = process.argv.slice(2);
const port = Number(args[args.indexOf("--port") + 1]);
const record = process.env.FAKE_OPENCODE_RECORD;
const form = {
  id: "frm_test",
  sessionID: "ses_test",
  title: "Questions",
  metadata: { kind: "question" },
  fields: [
    { key: "q0", title: "Escolha", type: "string", options: [{ value: "A", label: "A" }], custom: true },
    { key: "q1", title: "Quais?", type: "multiselect", options: [{ value: "X", label: "X" }], custom: true },
  ],
};
const body = (req) =>
  new Promise((resolve) => {
    let text = "";
    req.on("data", (chunk) => (text += chunk));
    req.on("end", () => resolve(text ? JSON.parse(text) : null));
  });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1:" + port);
  const json = (payload) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(payload));
  };
  if (url.pathname === "/api/event") {
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
    res.write('data: {"type":"server.connected","data":{}}\\n\\n');
    return;
  }
  if (req.method === "GET" && url.pathname === "/api/session") return json({ data: [] });
  if (req.method === "POST" && url.pathname === "/api/session") {
    return json({ data: { id: "ses_test", title: "vsx" } });
  }
  if (req.method === "GET" && url.pathname === "/api/session/ses_test") return json({ data: { id: "ses_test" } });
  if (req.method === "GET" && url.pathname === "/api/session/ses_test/form") return json({ data: [form] });
  if (req.method === "POST" && url.pathname === "/api/session/ses_test/form/frm_test/reply") {
    fs.appendFileSync(record, JSON.stringify({ type: "reply", body: await body(req) }) + "\\n");
    res.writeHead(204).end();
    return;
  }
  if (req.method === "DELETE" && url.pathname === "/api/session/ses_test/form/frm_test") {
    fs.appendFileSync(record, JSON.stringify({ type: "cancel", search: url.search }) + "\\n");
    res.writeHead(204).end();
    return;
  }
  json({ data: [] });
});

server.listen(port, "127.0.0.1", () => console.log("server password senha-falsa"));
`;

test("a ponte lista e responde as perguntas do OpenCode", async (t) => {
  if (process.platform === "win32") {
    t.skip("o OpenCode falso usa shebang");
    return;
  }
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "vsx-pergunta-"));
  const bin = path.join(dir, "opencode");
  const record = path.join(dir, "record.jsonl");
  await fsp.writeFile(bin, FAKE_OPENCODE, { mode: 0o755 });

  const bridge = await startBridge({
    github,
    env: { VSX_GIT_BASE: gitBase.base, VSX_OPENCODE_BIN: bin, FAKE_OPENCODE_RECORD: record },
  });
  try {
    const opened = await call(bridge, "/api/workspace/open", {
      token: ALICE,
      method: "POST",
      body: { repo: "alice/projeto", branch: "main" },
    });
    assert.equal(opened.status, 200, await opened.clone().text());

    const list = await call(bridge, "/api/opencode/form", { token: ALICE });
    assert.equal(list.status, 200, await list.clone().text());
    const forms = (await list.json()).forms;
    assert.equal(forms.length, 1);
    assert.equal(forms[0].metadata.kind, "question");

    const reply = await call(bridge, "/api/opencode/form", {
      token: ALICE,
      method: "POST",
      body: { formID: "frm_test", answer: { q0: "A", q1: ["X"] } },
    });
    assert.equal(reply.status, 200, await reply.clone().text());

    const cancel = await call(bridge, "/api/opencode/form", {
      token: ALICE,
      method: "POST",
      body: { formID: "frm_test", message: "deixa para depois" },
    });
    assert.equal(cancel.status, 200, await cancel.clone().text());

    const entries = (await fsp.readFile(record, "utf8"))
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));
    assert.deepEqual(entries[0], {
      type: "reply",
      body: { answer: { q0: "A", q1: ["X"] } },
    });
    assert.equal(entries[1].type, "cancel");
    assert.equal(new URLSearchParams(entries[1].search).get("message"), "deixa para depois");
  } finally {
    await bridge.stop();
    await fsp.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
});
