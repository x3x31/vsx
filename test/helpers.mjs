/**
 * Servidores de apoio dos testes: o GitHub simulado, o broker (worker real
 * rodando em Node), o site estático (o que o GitHub Pages publica) e a ponte.
 * Nada aqui fala com a rede externa.
 */
import http from "node:http";
import os from "node:os";
import fsp from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import net from "node:net";

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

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
};

export function json(res, status, body, headers = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
    ...headers,
  });
  res.end(payload);
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

function listen(server) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}

/** Porta livre (evita colidir com o PORT do ambiente). */
export function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

/**
 * GitHub simulado: troca de código por token e /user.
 * `users` mapeia token -> login; tokens desconhecidos recebem 401.
 */
export async function startMockGithub({
  validCode = "TESTCODE",
  token = "gho_broker_token",
  users = { gho_broker_token: "alice" },
} = {}) {
  const state = { tokenRequests: [], userRequests: 0 };

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");

    if (req.method === "POST" && url.pathname === "/login/oauth/access_token") {
      const body = Object.fromEntries(new URLSearchParams(await readBody(req)));
      state.tokenRequests.push(body);
      if (body.code !== validCode) {
        json(res, 200, { error: "bad_verification_code", error_description: "código inválido" });
        return;
      }
      json(res, 200, { access_token: token, scope: "repo,codespace", token_type: "bearer" });
      return;
    }

    if (url.pathname === "/user") {
      state.userRequests += 1;
      const bearer = /^Bearer (.+)$/.exec(req.headers.authorization || "")?.[1];
      const login = users[bearer];
      if (!login) {
        json(res, 401, { message: "Bad credentials" });
        return;
      }
      json(res, 200, { login, name: login, avatar_url: "https://example.com/a.png" });
      return;
    }

    json(res, 404, { message: "Not Found" });
  });

  const port = await listen(server);
  return {
    state,
    server,
    port,
    url: `http://127.0.0.1:${port}`,
    tokenUrl: `http://127.0.0.1:${port}/login/oauth/access_token`,
    userUrl: `http://127.0.0.1:${port}/user`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

/**
 * Serve os arquivos do repositório (index.html, js/, css/, vendor/) — é o
 * que o GitHub Pages publica, em uma origem diferente da ponte e do broker.
 */
export async function startStaticServer(root = ROOT) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let relative = decodeURIComponent(url.pathname);
    if (relative === "/" || relative === "") relative = "/index.html";

    const target = path.join(root, path.normalize(relative).replace(/^(\.\.[/\\])+/, ""));
    if (!target.startsWith(root)) {
      res.writeHead(403).end("Proibido");
      return;
    }
    try {
      const data = await fsp.readFile(target);
      res.writeHead(200, { "content-type": MIME[path.extname(target)] || "application/octet-stream" });
      res.end(data);
    } catch {
      res.writeHead(404).end("Nao encontrado");
    }
  });

  const port = await listen(server);
  return { server, port, url: `http://127.0.0.1:${port}`, close: () => new Promise((r) => server.close(r)) };
}

/**
 * O broker de verdade (broker/worker.js) servido por Node: mesmo código que
 * vai para o Cloudflare, mesmas rotas, mesmo CORS.
 */
export async function startBroker({ github, clientId = "Iv1.teste", allowedOrigins = "http://127.0.0.1:5173" }) {
  const worker = (await import(path.join(ROOT, "broker", "worker.js"))).default;
  const env = {
    VSX_CLIENT_ID: clientId,
    VSX_ALLOWED_ORIGINS: allowedOrigins,
    VSX_GITHUB_TOKEN_URL: github.tokenUrl,
    VSX_GITHUB_USER_URL: github.userUrl,
  };

  const server = http.createServer(async (req, res) => {
    try {
      const headers = {};
      if (req.headers.origin) headers.origin = req.headers.origin;
      if (req.headers["content-type"]) headers["content-type"] = req.headers["content-type"];

      const request = new Request(`http://127.0.0.1${req.url}`, {
        method: req.method,
        headers,
        body: req.method === "GET" || req.method === "HEAD" ? undefined : await readBody(req),
      });

      const response = await worker.fetch(request, env);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (err) {
      json(res, 500, { error: err.message });
    }
  });

  const port = await listen(server);
  return {
    server,
    port,
    clientId,
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise((r) => server.close(r)),
  };
}

/** A ponte (server/index.js) de verdade, com HOME isolado e GitHub simulado. */
export async function startBridge({ github, env = {} } = {}) {
  const port = await freePort();
  const home = await fsp.mkdtemp(path.join(os.tmpdir(), "vsx-home-"));

  const child = spawn(process.execPath, [path.join(ROOT, "server", "index.js")], {
    cwd: ROOT,
    env: {
      ...process.env,
      HOME: home,
      USERPROFILE: home,
      PORT: String(port),
      HOST: "127.0.0.1",
      VSX_GITHUB_API: github.url,
      VSX_WORKSPACE_DIR: path.join(home, "workspaces"),
      // o teste não depende do OpenCode instalado
      VSX_OPENCODE_BIN: path.join(home, "sem-opencode"),
      VSX_OWNER: "",
      VSX_OPEN_BROWSER: "0",
      // o runner pode estar dentro de um Codespace; cada teste decide o ambiente
      CODESPACES: "",
      CODESPACE_NAME: "",
      GITHUB_USER: "",
      CORS_ORIGINS: "",
      ...env,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let output = "";
  const append = (chunk) => {
    output += chunk.toString();
  };
  child.stdout.on("data", append);
  child.stderr.on("data", append);

  const url = `http://127.0.0.1:${port}`;
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`ponte não subiu:
${output}`)), 8000);
    const poll = setInterval(() => {
      if (!output.includes("ouvindo em")) return;
      clearInterval(poll);
      clearTimeout(timer);
      resolve();
    }, 100);
    child.once("exit", (code) => {
      clearInterval(poll);
      clearTimeout(timer);
      reject(new Error(`ponte saiu com ${code}:
${output}`));
    });
  });

  return {
    child,
    url,
    home,
    port,
    output: () => output,
    stop: () =>
      new Promise((resolve) => {
        child.once("exit", resolve);
        child.kill("SIGTERM");
        setTimeout(() => {
          child.kill("SIGKILL");
          resolve();
        }, 2000).unref();
      }),
  };
}

/**
 * Abre o Chromium do Playwright; sem ele baixado (`npx playwright install
 * chromium`), usa o Chrome instalado na máquina.
 */
/**
 * Abre o Chromium dos testes. As páginas usam `serviceWorkers: "block"`:
 * com page.route simulando a rede, o cache do PWA esconderia as respostas.
 */
/**
 * Uma conta com o Codespace já ligado e uma ponte simulada, para os testes da
 * tela que precisam do painel do terminal aberto. Chame antes do `goto`.
 */
export async function fakeCodespace(page, { ai = "opencode", on = true } = {}) {
  const codespaces = { on };
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
  const reply = (route, body) =>
    route.fulfill({ status: 200, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify(body) });
  const preflight = (route) => route.request().method() === "OPTIONS" && route.fulfill({ status: 204, headers: cors });
  const machine = () => ({
    name: "cs-teste", state: codespaces.on ? "Available" : "Shutdown", last_used_at: "2026-12-01",
    repository: { full_name: "x3x31/vsx" },
  });
  await page.route("https://api.github.com/**", (route) => {
    if (preflight(route)) return undefined;
    const { pathname } = new URL(route.request().url());
    if (pathname.endsWith("/start")) codespaces.on = true;
    if (pathname.endsWith("/stop")) codespaces.on = false;
    if (pathname === "/user") return reply(route, { login: "alice" });
    if (pathname === "/user/repos") return reply(route, []);
    if (pathname === "/user/codespaces") return reply(route, { total_count: 1, codespaces: [machine()] });
    if (pathname.startsWith("/user/codespaces/")) return reply(route, machine());
    return reply(route, { id: 1, default_branch: "main" });
  });
  await page.route("https://cs-teste-4173.app.github.dev/**", (route) => {
    if (preflight(route)) return undefined;
    const { pathname } = new URL(route.request().url());
    if (pathname === "/api/stream") {
      return route.fulfill({ status: 200, headers: { ...cors, "content-type": "text/event-stream" }, body: ": ok\n\n" });
    }
    return reply(route, pathname === "/api/bridge/whoami" ? { name: "vsx-bridge" } : {});
  });
  await page.routeWebSocket(/cs-teste-4173/, (ws) => {
    ws.onMessage((message) => {
      if (JSON.parse(String(message)).type === "auth") ws.send(JSON.stringify({ type: "ready", replay: "$ " }));
    });
  });
  await page.addInitScript((choice) => {
    if (window.top !== window) return; // o quadro isolado do Executar
    localStorage.setItem("vsx.token", "tok");
    if (choice && !localStorage.getItem("vsx.ai")) localStorage.setItem("vsx.ai", choice);
  }, ai);
  return codespaces;
}

/** Espera o vsx abrir. A abertura não mostra mais os passos (conectar, repositório,
 *  Codespace); se alguma janela ficar aberta, fecha com "Agora não". */
export async function skipSteps(page) {
  const visible = (id) => page.isVisible(`#${id}`);
  await page.waitForSelector("#splash", { state: "hidden" });
  // pronto: sem conta, o convite para conectar; com conta, o nome dela
  await page.waitForFunction(() => document.querySelector("#repo-list .empty-connect") || !["", "Conectar"].includes(document.getElementById("user-label")?.textContent.trim() ?? "") || !document.getElementById("modal-connect").hidden);
  if (await visible("modal-connect")) await page.click("#btn-connect-cancel");
  if (await visible("modal-steps")) await page.click("#btn-step-skip");
  if (await visible("modal-opencode")) await page.click("#btn-opencode-close");
}

export async function launchBrowser(options = {}) {
  const { chromium } = await import("playwright");
  try {
    return await chromium.launch(options);
  } catch {
    return chromium.launch({ ...options, channel: "chrome" });
  }
}

/** Abre a sanfona dos botões do editor (Executar, expandir, desfazer), se estiver fechada. */
export async function openFloat(page) {
  await page.waitForSelector("#btn-float-toggle");
  const open = await page.evaluate(() => document.getElementById("float-stack").classList.contains("open"));
  if (!open) await page.click("#btn-float-toggle");
}

/** Abre a sanfona e diz se `selector` está à vista nela. */
export async function visibleFloat(page, selector) {
  await openFloat(page);
  return page.isVisible(selector);
}
