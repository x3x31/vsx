#!/usr/bin/env node
/**
 * Ponte do vsx: roda o OpenCode e mantém a cópia git dos repositórios.
 *
 * A interface fica no GitHub Pages; a ponte roda no Codespace do aluno ou no
 * computador dele e só responde à API. Cada requisição traz o token do
 * GitHub do aluno (cabeçalho `x-vsx-token`) e a ponte só atende o dono:
 *   - no Codespace, o dono é quem criou o Codespace (GITHUB_USER);
 *   - no computador, a primeira conta que se conectar (ou VSX_OWNER).
 * Isso importa porque o OpenCode executa comandos: ninguém mais pode usá-lo.
 */
import http from "node:http";
import { createHash } from "node:crypto";
import {
  ALLOWED_ORIGINS,
  APP_URL,
  codespaceInfo,
  GITHUB_API,
  publicUrlFor,
  WORKSPACE_DIR,
} from "./config.js";
import { OpenCode } from "./opencode.js";
import * as ws from "./workspace.js";

const PORT = Number(process.env.PORT || 4173);
const CODESPACE = codespaceInfo();
const HOST = process.env.HOST || (CODESPACE.detected ? "0.0.0.0" : "127.0.0.1");
const PUBLIC_URL = publicUrlFor(PORT);
const VERSION = "2.0.0";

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
  const token = req.headers["x-vsx-token"];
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

/** Encaminha os eventos do OpenCode para o navegador. */
async function pumpOpenCodeEvents() {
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
  // não insiste se o opencode não estiver instalado
  if (!opencode.unavailableReason) setTimeout(pumpOpenCodeEvents, 4000);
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
    let error = null;
    try {
      await opencode.start();
    } catch (err) {
      error = err.message;
    }
    return {
      name: "vsx-bridge",
      version: VERSION,
      user: login,
      codespace: CODESPACE.detected,
      opencode: { running: opencode.running, error },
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
    };
  },

  "GET /api/workspace/files": async () => ({ files: await ws.listFiles(requireRepo().path) }),

  "GET /api/workspace/file": async (req, url) =>
    ws.readFile(requireRepo().path, requireParam(url.searchParams.get("path"), "Informe o arquivo")),

  "PUT /api/workspace/file": async (req) => {
    const { path: file, content } = await readBody(req);
    const result = await ws.writeFile(requireRepo().path, requireParam(file, "Informe o arquivo"), content);
    scheduleStatus(state.repo.path);
    return result;
  },

  "POST /api/workspace/new": async (req) => {
    const { path: file, content = "" } = await readBody(req);
    const result = await ws.createFile(requireRepo().path, requireParam(file, "Informe o arquivo"), content);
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
    // quem abre o endereço da ponte no navegador cai na interface certa
    res.writeHead(302, { location: APP_URL }).end();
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
    if (status >= 500) console.error(`[vsx] ${key}:`, err);
    if (!res.headersSent) sendJson(res, status, { error: err.message || "Erro inesperado" });
  }
});

server.listen(PORT, HOST, () => {
  console.log("\n  vsx — ponte do OpenCode");
  console.log(`  ouvindo em http://${HOST === "0.0.0.0" ? "127.0.0.1" : HOST}:${PORT}`);
  if (PUBLIC_URL) console.log(`  endereço público: ${PUBLIC_URL}`);
  console.log(`  cópias dos repositórios em ${WORKSPACE_DIR}`);
  if (owner) console.log(`  dono: ${owner}`);
  console.log(`\n  Abra ${APP_URL}, clique em “OpenCode” e escolha`);
  console.log(`  ${CODESPACE.detected ? "“No meu Codespace”" : "“Neste computador”"}. Deixe esta janela aberta.\n`);
  pumpOpenCodeEvents();
});

function shutdown() {
  state.watcher?.close();
  opencode.stop();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
