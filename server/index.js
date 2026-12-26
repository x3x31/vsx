#!/usr/bin/env node
/**
 * Ponte do vsx: roda o OpenCode e mantém a cópia git dos repositórios.
 *
 * No Codespace a interface é a do GitHub Pages e a ponte só responde à API.
 * No computador do aluno (`npx -y github:x3x31/vsx`) a ponte também serve a
 * interface: página e ponte na mesma origem, sem o bloqueio que o navegador
 * impõe a páginas públicas que tentam falar com 127.0.0.1. Cada requisição traz o token do
 * GitHub do aluno (cabeçalho `x-vsx-token`) e a ponte só atende o dono:
 *   - no Codespace, o dono é quem criou o Codespace (GITHUB_USER);
 *   - no computador, a primeira conta que se conectar (ou VSX_OWNER).
 * Isso importa porque o OpenCode executa comandos: ninguém mais pode usá-lo.
 */
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  ALLOWED_ORIGINS,
  APP_URL,
  codespaceInfo,
  GITHUB_API,
  publicUrlFor,
  WORKSPACE_DIR,
} from "./config.js";
import { INSTALL_COMMAND, OPENCODE_HOME_BIN, OpenCode } from "./opencode.js";
import { ShellSession } from "./shell.js";
import { acceptWebSocket } from "./websocket.js";
import * as ws from "./workspace.js";

const PORT = Number(process.env.PORT || 4173);
const CODESPACE = codespaceInfo();
const HOST = process.env.HOST || (CODESPACE.detected ? "0.0.0.0" : "127.0.0.1");
const PUBLIC_URL = publicUrlFor(PORT);
const VERSION = "2.1.0";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
/** No computador do aluno a ponte também serve a interface. */
const SERVES_APP = !CODESPACE.detected;

let owner = (process.env.VSX_OWNER || (CODESPACE.detected ? CODESPACE.owner : "")).toLowerCase();

const opencode = new OpenCode();
const state = { repo: null, token: null, watcher: null, watchRoot: null };
const clients = new Set();

/* ------------------------------------------------------------------ utils */

class HttpError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-store",
  });
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError("Corpo da requisição inválido", 400);
  }
}

function broadcast(event, data = {}) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of clients) {
    try {
      client.write(payload);
    } catch {
      clients.delete(client);
    }
  }
}

/* ----------------------------------------------------------------- static */

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".m4a": "audio/mp4",
};
const STATIC_TOP = new Set(["index.html", "manifest.webmanifest", "sw.js", "css", "js", "icons", "vendor", "exemplos", "audio"]);

function serveStatic(res, pathname) {
  const relative = decodeURIComponent(pathname === "/" ? "/index.html" : pathname);
  const target = path.resolve(ROOT, `.${relative}`);
  const top = path.relative(ROOT, target).split(path.sep)[0];
  if (!target.startsWith(ROOT + path.sep) || !STATIC_TOP.has(top)) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("Não encontrado");
    return;
  }
  fs.readFile(target, (err, data) => {
    if (err) {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("Não encontrado");
      return;
    }
    res.writeHead(200, {
      "content-type": MIME[path.extname(target).toLowerCase()] || "application/octet-stream",
      "cache-control": "no-cache",
    });
    res.end(data);
  });
}

/** Abre o vsx no navegador do aluno. */
function openBrowser(url) {
  const [command, args] =
    process.platform === "win32"
      ? ["cmd", ["/c", "start", "", url]]
      : [process.platform === "darwin" ? "open" : "xdg-open", [url]];
  try {
    const child = spawn(command, args, { stdio: "ignore", detached: true });
    child.on("error", () => {});
    child.unref();
  } catch {
    /* sem navegador: o endereço está impresso no terminal */
  }
}

/* ------------------------------------------------------------------- auth */

const logins = new Map(); // sha256(token) -> { login, until }

/** Login do GitHub dono do token (consulta cacheada por 10 minutos). */
async function loginFor(token) {
  const key = createHash("sha256").update(token).digest("hex");
  const hit = logins.get(key);
  if (hit && hit.until > Date.now()) return hit.login;

  let res;
  try {
    res = await fetch(`${GITHUB_API}/user`, {
      headers: {
        authorization: `Bearer ${token}`,
        accept: "application/vnd.github+json",
        "user-agent": "vsx-bridge",
      },
    });
  } catch {
    throw new HttpError("A ponte não conseguiu falar com o GitHub", 502);
  }
  if (!res.ok) return null;
  const { login } = await res.json();
  logins.set(key, { login, until: Date.now() + 10 * 60 * 1000 });
  return login;
}

async function authenticate(req) {
  return authenticateToken(req.headers["x-vsx-token"]);
}

async function authenticateToken(token) {
  if (typeof token !== "string" || !token) {
    throw new HttpError("Conecte-se ao GitHub no vsx para usar a ponte", 401);
  }
  const login = await loginFor(token);
  if (!login) throw new HttpError("O token do GitHub não foi aceito. Conecte-se de novo.", 401);

  if (!owner) {
    owner = login.toLowerCase();
    console.log(`  em uso por ${login}`);
  }
  if (login.toLowerCase() !== owner) {
    throw new HttpError(`Esta ponte pertence a outra conta do GitHub (${owner}).`, 403);
  }
  state.token = token;
  return login;
}

/* ------------------------------------------------------------------ watch */

function watchWorkspace(root) {
  if (state.watchRoot === root && state.watcher) return;
  state.watcher?.close();
  state.watcher = null;
  state.watchRoot = null;
  try {
    state.watcher = ws.watch(root, (rel) => {
      broadcast("fs.changed", { repo: state.repo?.fullName, path: rel });
      scheduleStatus(root);
    });
    state.watchRoot = root;
  } catch {
    /* sem watch recursivo nesta plataforma: o editor recarrega ao reabrir */
  }
}

let statusTimer = null;
function scheduleStatus(root) {
  clearTimeout(statusTimer);
  statusTimer = setTimeout(async () => {
    try {
      const entries = await ws.gitStatus(root);
      const branch = await ws.currentBranch(root);
      broadcast("git.status", { entries, branch, repo: state.repo?.fullName });
    } catch {
      /* ignore */
    }
  }, 250);
}

/* ------------------------------------------------------------------- SSE */

function handleStream(req, res) {
  res.writeHead(200, {
    "content-type": "text/event-stream; charset=utf-8",
    "cache-control": "no-cache, no-transform",
    connection: "keep-alive",
    "x-accel-buffering": "no",
  });
  res.write(`event: hello\ndata: {"ok":true}\n\n`);
  clients.add(res);
  const keepAlive = setInterval(() => res.write(": ping\n\n"), 20000);
  const cleanup = () => {
    clearInterval(keepAlive);
    clients.delete(res);
  };
  req.on("close", cleanup);
  req.on("error", cleanup);
}

let pumping = false;

/** Encaminha os eventos do OpenCode para o navegador. */
async function pumpOpenCodeEvents() {
  pumping = true;
  try {
    const res = await opencode.events();
    if (!res.ok || !res.body) throw new Error(`stream indisponível (${res.status})`);
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let index;
      while ((index = buffer.indexOf("\n\n")) >= 0) {
        const chunk = buffer.slice(0, index);
        buffer = buffer.slice(index + 2);
        const match = chunk.match(/^data:\s*(\{[\s\S]*\})\s*$/m);
        if (!match) continue;
        try {
          broadcast("opencode", JSON.parse(match[1]));
        } catch {
          /* ignore */
        }
      }
    }
  } catch (err) {
    broadcast("opencode.error", { message: err.message });
  }
  // não insiste se o opencode não estiver instalado: ensureOpenCode religa depois
  if (opencode.unavailableReason) pumping = false;
  else setTimeout(pumpOpenCodeEvents, 4000);
}

let openCodeError = null;

/**
 * Liga o OpenCode se ele estiver instalado. É chamado sempre que alguém
 * precisa dele: o aluno pode tê-lo instalado agora há pouco, no terminal.
 */
async function ensureOpenCode() {
  if (opencode.running) return;
  opencode.retry();
  try {
    await opencode.start();
    openCodeError = null;
    if (!pumping) pumpOpenCodeEvents();
  } catch (err) {
    openCodeError = err.message;
    throw err;
  }
}

/* --------------------------------------------------------------- terminal */

let shellSession = null;

/** Variáveis do shell: o OpenCode instalado pelo `curl` já fica no PATH. */
function shellEnv() {
  return { ...process.env, PATH: `${OPENCODE_HOME_BIN}${path.delimiter}${process.env.PATH || ""}` };
}

function newShell(cols, rows) {
  shellSession?.stop();
  const cwd = state.repo?.path || WORKSPACE_DIR;
  fs.mkdirSync(cwd, { recursive: true });
  shellSession = new ShellSession({ cwd, env: shellEnv(), cols, rows });
  shellSession.start();
  return shellSession;
}

/** A página do vsx pode abrir o terminal: a publicada ou, no computador, a própria ponte. */
function originAllowed(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  return SERVES_APP && origin === `http://${req.headers.host}`;
}

/**
 * /api/terminal (WebSocket). O navegador não manda cabeçalhos num WebSocket:
 * a primeira mensagem traz o token, `{"type":"auth","token","cols","rows"}`.
 * Depois: `input`, `resize` e `restart`; a ponte manda `ready` (com o
 * scrollback), `output`, `exit` e `error`.
 */
function handleTerminal(req, socket) {
  if (!originAllowed(req)) {
    socket.end("HTTP/1.1 403 Forbidden\r\n\r\n");
    return;
  }
  const conn = acceptWebSocket(req, socket);
  if (!conn) return;
  const send = (payload) => conn.send(JSON.stringify(payload));
  let session = null;
  let detach = () => {};
  const authTimer = setTimeout(() => conn.close(4401), 15000);

  const attach = (target) => {
    detach();
    session = target;
    const onData = (data) => send({ type: "output", data });
    const onExit = (code) => send({ type: "exit", code });
    target.on("data", onData);
    target.on("exit", onExit);
    detach = () => {
      target.off("data", onData);
      target.off("exit", onExit);
    };
    send({ type: "ready", replay: target.scrollback, pty: target.pty, running: target.running });
  };

  conn.on("message", async (text) => {
    let message;
    try {
      message = JSON.parse(text);
    } catch {
      return;
    }
    if (!session) {
      if (message.type !== "auth") return;
      try {
        await authenticateToken(message.token);
      } catch (err) {
        send({ type: "error", message: err.message });
        conn.close(4403);
        return;
      }
      clearTimeout(authTimer);
      const current = shellSession?.running ? shellSession : newShell(message.cols, message.rows);
      current.resize(message.cols, message.rows);
      attach(current);
      return;
    }
    if (message.type === "input" && typeof message.data === "string") session.write(message.data);
    else if (message.type === "resize") session.resize(message.cols, message.rows);
    else if (message.type === "restart") attach(newShell(session.cols, session.rows));
  });
  conn.on("close", () => {
    clearTimeout(authTimer);
    detach();
  });
}

/* ------------------------------------------------------------------ routes */

function requireRepo() {
  if (!state.repo) throw new HttpError("Nenhum repositório aberto", 400);
  return state.repo;
}

function requireParam(value, message) {
  if (!value) throw new HttpError(message, 400);
  return value;
}

const routes = {
  "GET /api/bridge/whoami": async (req, url, login) => {
    // responde na hora: o OpenCode liga em segundo plano (pode levar segundos)
    ensureOpenCode().catch(() => {});
    const error = opencode.running ? null : openCodeError;
    return {
      name: "vsx-bridge",
      version: VERSION,
      user: login,
      codespace: CODESPACE.detected,
      opencode: { running: opencode.running, error, install: INSTALL_COMMAND },
    };
  },

  "POST /api/workspace/open": async (req) => {
    const { repo, branch } = await readBody(req);
    requireParam(repo, "Informe o repositório");
    const result = await ws.openWorkspace({ fullName: repo, branch, token: state.token });
    state.repo = { fullName: repo, branch: await ws.currentBranch(result.path), path: result.path };
    watchWorkspace(result.path);
    return {
      repo: state.repo,
      files: await ws.listFiles(result.path),
      status: await ws.gitStatus(result.path),
      pullMessage: result.pullMessage,
      empty: Boolean(result.empty),
    };
  },

  "GET /api/workspace/files": async () => ({ files: await ws.listFiles(requireRepo().path) }),

  "GET /api/workspace/file": async (req, url) =>
    ws.readFile(requireRepo().path, requireParam(url.searchParams.get("path"), "Informe o arquivo"), url.searchParams.get("encoding")),

  "PUT /api/workspace/file": async (req) => {
    const { path: file, content, encoding } = await readBody(req);
    const result = await ws.writeFile(requireRepo().path, requireParam(file, "Informe o arquivo"), content, encoding);
    scheduleStatus(state.repo.path);
    return result;
  },

  "POST /api/workspace/new": async (req) => {
    const { path: file, content = "" } = await readBody(req);
    const result = await ws.createFile(requireRepo().path, requireParam(file, "Informe o arquivo"), content);
    scheduleStatus(state.repo.path);
    return result;
  },

  "POST /api/workspace/rename": async (req) => {
    const { from, to } = await readBody(req);
    const result = await ws.renamePath(
      requireRepo().path,
      requireParam(from, "Informe o arquivo"),
      requireParam(to, "Informe o nome novo"),
    );
    scheduleStatus(state.repo.path);
    return result;
  },

  "DELETE /api/workspace/file": async (req) => {
    const { path: file } = await readBody(req);
    const result = await ws.removeFile(requireRepo().path, requireParam(file, "Informe o arquivo"));
    scheduleStatus(state.repo.path);
    return result;
  },

  "GET /api/workspace/status": async () => {
    const { path } = requireRepo();
    return {
      entries: await ws.gitStatus(path),
      branch: await ws.currentBranch(path),
      branches: await ws.localBranches(path),
    };
  },

  "GET /api/workspace/diff": async (req, url) =>
    ws.diffFile(requireRepo().path, requireParam(url.searchParams.get("path"), "Informe o arquivo")),

  "POST /api/workspace/commit": async (req, url, login) => {
    const { message, branch } = await readBody(req);
    const result = await ws.commitAndPush(requireRepo().path, { message, branch, token: state.token, login });
    scheduleStatus(state.repo.path);
    return result;
  },

  "POST /api/workspace/discard": async (req) => {
    const { path: file } = await readBody(req);
    const result = await ws.discardChanges(requireRepo().path, file);
    scheduleStatus(state.repo.path);
    return result;
  },

  "GET /api/opencode/session": async () => {
    const { path, fullName } = requireRepo();
    try {
      await ensureOpenCode();
    } catch (err) {
      throw new HttpError(err.message, 503);
    }
    const session = await opencode.sessionFor(path, { title: `vsx: ${fullName}` });
    return { session, models: await opencode.models(path), agents: await opencode.agents(path) };
  },

  "POST /api/opencode/session/new": async (req) => {
    const { path, fullName } = requireRepo();
    const { agent, model } = await readBody(req);
    for (const session of await opencode.listSessions(path)) {
      if (!session.parentID) await opencode.deleteSession(session.id).catch(() => {});
    }
    opencode.forgetSession(path);
    return { session: await opencode.sessionFor(path, { title: `vsx: ${fullName}`, agent, model }) };
  },

  "POST /api/opencode/prompt": async (req) => {
    const { path, fullName } = requireRepo();
    const { text, files } = await readBody(req);
    if (!text?.trim()) throw new HttpError("Mensagem vazia", 400);
    const session = await opencode.sessionFor(path, { title: `vsx: ${fullName}` });
    return { session, message: await opencode.prompt(session.id, { text, files }) };
  },

  "POST /api/opencode/interrupt": async () => {
    const session = await opencode.sessionFor(requireRepo().path);
    return opencode.interrupt(session.id);
  },

  "GET /api/opencode/permission": async () => {
    const session = await opencode.sessionFor(requireRepo().path);
    return { permissions: await opencode.permissions(session.id) };
  },

  "POST /api/opencode/permission": async (req) => {
    const { requestID, decision, message } = await readBody(req);
    if (!requestID || !decision) throw new HttpError("Informe requestID e decision", 400);
    const session = await opencode.sessionFor(requireRepo().path);
    await opencode.replyPermission(session.id, requestID, decision, message);
    return { ok: true };
  },

  "GET /api/opencode/form": async () => {
    const session = await opencode.sessionFor(requireRepo().path);
    return { forms: await opencode.forms(session.id) };
  },

  "POST /api/opencode/form": async (req) => {
    const { formID, answer, message } = await readBody(req);
    if (!formID) throw new HttpError("Informe a pergunta", 400);
    const session = await opencode.sessionFor(requireRepo().path);
    if (answer === undefined || answer === null) {
      await opencode.cancelForm(session.id, formID, message);
      return { ok: true, cancelled: true };
    }
    await opencode.replyForm(session.id, formID, answer);
    return { ok: true };
  },

  "POST /api/opencode/model": async (req) => {
    const { model } = await readBody(req);
    const session = await opencode.sessionFor(requireRepo().path);
    await opencode.setModel(session.id, requireParam(model, "Informe o modelo"));
    return { ok: true, model };
  },

  "POST /api/opencode/agent": async (req) => {
    const { agent } = await readBody(req);
    const session = await opencode.sessionFor(requireRepo().path);
    await opencode.setAgent(session.id, requireParam(agent, "Informe o agente"));
    return { ok: true, agent };
  },

  "GET /api/opencode/messages": async () => {
    const session = await opencode.sessionFor(requireRepo().path);
    return { messages: await opencode.messages(session.id) };
  },

  /* ---------------------------------------------- contas de IA (OpenCode) */

  "GET /api/ai": async () => {
    const list = await opencode.integrations(state.repo?.path);
    const providers = list
      .map((item) => ({
        id: item.id,
        name: item.name,
        connected: (item.connections || []).length > 0,
        oauth: (item.methods || []).filter((m) => m.type === "oauth").map((m) => ({ id: m.id, label: m.label })),
        key: (item.methods || []).some((m) => m.type === "key"),
      }))
      .filter((item) => item.oauth.length || item.key)
      .sort((a, b) =>
        a.id === "github-copilot" ? -1 : b.id === "github-copilot" ? 1 : a.name.localeCompare(b.name),
      );
    return { providers };
  },

  "POST /api/ai/key": async (req) => {
    const { id, key } = await readBody(req);
    requireParam(id, "Escolha o provedor");
    requireParam(key?.trim(), "Cole a chave de API");
    await opencode.connectKey(id, key.trim(), state.repo?.path);
    await opencode.reload();
    return { ok: true };
  },

  "POST /api/ai/oauth": async (req) => {
    const { id, methodID } = await readBody(req);
    requireParam(id, "Escolha o provedor");
    const integration = (await opencode.integrations(state.repo?.path)).find((item) => item.id === id);
    const method = integration?.methods?.find((m) => m.type === "oauth" && (!methodID || m.id === methodID));
    if (!method) throw new HttpError("Este provedor não tem login por conta", 400);
    // perguntas do formulário (ex.: GitHub.com ou Enterprise): a primeira opção
    const answer = {};
    for (const field of method.form || []) {
      if (field.when || !field.options?.length) continue;
      answer[field.key] = field.options[0].value;
    }
    const attempt = await opencode.startOAuth(id, method.id, answer, state.repo?.path);
    const code = /code:\s*(\S+)/i.exec(attempt.instructions || "")?.[1] || null;
    return { ...attempt, code };
  },

  "GET /api/ai/oauth": async (req, url) => {
    const id = requireParam(url.searchParams.get("id"), "Informe o provedor");
    const attempt = requireParam(url.searchParams.get("attempt"), "Informe a tentativa");
    const status = await opencode.oauthStatus(id, attempt, state.repo?.path);
    if (status?.status === "complete") await opencode.reload();
    return status;
  },

  "POST /api/ai/oauth/complete": async (req) => {
    const { id, attempt, code } = await readBody(req);
    await opencode.completeOAuth(id, attempt, code, state.repo?.path);
    await opencode.reload();
    return { ok: true };
  },
};

/* ------------------------------------------------------------------ server */

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const key = `${req.method} ${url.pathname}`;
  const origin = req.headers.origin;

  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("access-control-allow-origin", origin);
    res.setHeader("vary", "Origin");
    res.setHeader("access-control-allow-headers", "content-type, x-vsx-token");
    res.setHeader("access-control-allow-methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("access-control-max-age", "86400");
    // o Chrome pede esta permissão para uma página pública falar com 127.0.0.1
    if (req.headers["access-control-request-private-network"]) {
      res.setHeader("access-control-allow-private-network", "true");
    }
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }

  if (!url.pathname.startsWith("/api/")) {
    if (SERVES_APP && req.method === "GET") serveStatic(res, url.pathname);
    // no Codespace a interface é a do GitHub Pages
    else res.writeHead(302, { location: APP_URL }).end();
    return;
  }

  // sem login: só diz que aqui é uma ponte do vsx (a página servida por ela usa isso)
  if (key === "GET /api/bridge/ping") {
    sendJson(res, 200, { name: "vsx-bridge", version: VERSION, codespace: CODESPACE.detected });
    return;
  }

  try {
    const login = await authenticate(req);
    if (url.pathname === "/api/stream") {
      handleStream(req, res);
      return;
    }
    const handler = routes[key];
    if (!handler) throw new HttpError("Rota não encontrada", 404);
    sendJson(res, 200, (await handler(req, url, login)) ?? {});
  } catch (err) {
    const status = err.status || (err instanceof ws.WorkspaceError ? 400 : 500);
    // 503 é esperado (o OpenCode ainda não foi instalado): não polui o log
    if (status >= 500 && status !== 503) console.error(`[vsx] ${key}:`, err);
    if (!res.headersSent) sendJson(res, status, { error: err.message || "Erro inesperado" });
  }
});

server.on("upgrade", (req, socket) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (pathname === "/api/terminal") handleTerminal(req, socket);
  else socket.end("HTTP/1.1 404 Not Found\r\n\r\n");
});

server.listen(PORT, HOST, () => {
  console.log("\n  vsx — ponte do OpenCode");
  console.log(`  ouvindo em http://${HOST === "0.0.0.0" ? "127.0.0.1" : HOST}:${PORT}`);
  if (PUBLIC_URL) console.log(`  endereço público: ${PUBLIC_URL}`);
  console.log(`  cópias dos repositórios em ${WORKSPACE_DIR}`);
  if (owner) console.log(`  dono: ${owner}`);
  if (SERVES_APP) {
    const local = `http://127.0.0.1:${PORT}/`;
    console.log(`\n  Abra ${local} no navegador (deve abrir sozinho).`);
    console.log("  Deixe esta janela aberta enquanto usa o vsx.\n");
    if (process.env.VSX_OPEN_BROWSER !== "0") openBrowser(local);
  } else {
    console.log(`\n  Abra ${APP_URL} e clique em “Codespace” → “Ligar o Codespace”.\n`);
  }
  pumpOpenCodeEvents();
});

function shutdown() {
  state.watcher?.close();
  shellSession?.stop();
  opencode.stop();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
