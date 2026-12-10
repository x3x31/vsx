/**
 * Cliente da ponte: o servidor Node do vsx que roda o OpenCode e mantém a
 * cópia git do repositório. Ela roda no Codespace do aluno ou no computador
 * dele; em qualquer caso o navegador se identifica com o próprio token do
 * GitHub (cabeçalho `x-vsx-token`) — não há senha para copiar.
 */
export class BridgeClient {
  constructor(getToken) {
    this.getToken = getToken;
    this.url = null;
    this.online = false;
  }

  use(url) {
    this.url = url ? url.replace(/\/+$/, "") : null;
    this.online = false;
  }

  headers(extra = {}) {
    const headers = { accept: "application/json", ...extra };
    const token = this.getToken();
    if (token) headers["x-vsx-token"] = token;
    return headers;
  }

  /**
   * Confere se a ponte responde e aceita esta conta.
   * Devolve `{ ok, info }`, ou `{ ok: false, status, error }`.
   */
  async check(url = this.url, timeout = 5000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(`${url}/api/bridge/whoami`, {
        headers: this.headers(),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, status: res.status, error: data.error };
      if (data.name !== "vsx-bridge") return { ok: false, status: 0 };
      return { ok: true, info: data };
    } catch {
      return { ok: false, status: 0 };
    } finally {
      clearTimeout(timer);
    }
  }

  async request(method, path, body) {
    if (!this.url) throw new Error("O OpenCode não está ligado.");
    let res;
    try {
      res = await fetch(`${this.url}${path}`, {
        method,
        headers: this.headers(body === undefined ? {} : { "content-type": "application/json" }),
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (cause) {
      this.online = false;
      const error = new Error("A conexão com o OpenCode caiu. O Codespace pode ter parado.");
      error.status = 0;
      error.cause = cause;
      throw error;
    }

    const text = await res.text();
    let payload = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = { error: text };
    }
    if (!res.ok) {
      const error = new Error(payload?.error || `A ponte respondeu ${res.status}`);
      error.status = res.status;
      throw error;
    }
    return payload ?? {};
  }

  /**
   * Roda um comando de terminal na ponte (Codespace ou computador), na pasta
   * do repositório aberto. `onOutput(texto)` recebe a saída aos pedaços;
   * devolve `{ exit, opencode }`. Abortar o `signal` encerra o comando.
   */
  async shell(command, onOutput, signal) {
    if (!this.url) throw new Error("O OpenCode não está ligado.");
    const res = await fetch(`${this.url}/api/shell`, {
      method: "POST",
      headers: this.headers({ "content-type": "application/json" }),
      body: JSON.stringify({ command }),
      signal,
    });
    if (!res.ok || !res.body) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `A ponte respondeu ${res.status}`);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let result = { exit: null, opencode: null };
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let index;
      while ((index = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, index);
        buffer = buffer.slice(index + 1);
        if (!line) continue;
        const item = JSON.parse(line);
        if (item.out !== undefined) onOutput(item.out);
        else result = item;
      }
    }
    return result;
  }

  /* -------------------------------------------------------- conta de IA */

  aiProviders() {
    return this.request("GET", "/api/ai");
  }

  aiKey(id, key) {
    return this.request("POST", "/api/ai/key", { id, key });
  }

  aiOAuth(id, methodID) {
    return this.request("POST", "/api/ai/oauth", { id, methodID });
  }

  aiOAuthStatus(id, attempt) {
    return this.request("GET", `/api/ai/oauth?id=${encodeURIComponent(id)}&attempt=${encodeURIComponent(attempt)}`);
  }

  aiOAuthComplete(id, attempt, code) {
    return this.request("POST", "/api/ai/oauth/complete", { id, attempt, code });
  }

  /* ---------------------------------------------------------- workspace */

  openWorkspace(repo, branch) {
    return this.request("POST", "/api/workspace/open", { repo, branch });
  }

  workspaceStatus() {
    return this.request("GET", "/api/workspace/status");
  }

  /* ----------------------------------------------------------- opencode */

  session() {
    return this.request("GET", "/api/opencode/session");
  }

  newSession(agent, model) {
    return this.request("POST", "/api/opencode/session/new", { agent, model });
  }

  prompt(text, files) {
    return this.request("POST", "/api/opencode/prompt", { text, files });
  }

  interrupt() {
    return this.request("POST", "/api/opencode/interrupt", {});
  }

  permissions() {
    return this.request("GET", "/api/opencode/permission");
  }

  replyPermission(requestID, decision, message) {
    return this.request("POST", "/api/opencode/permission", { requestID, decision, message });
  }

  messages() {
    return this.request("GET", "/api/opencode/messages");
  }

  setModel(model) {
    return this.request("POST", "/api/opencode/model", { model });
  }

  setAgent(agent) {
    return this.request("POST", "/api/opencode/agent", { agent });
  }

  /**
   * Eventos da ponte (SSE) lidos com `fetch`, que — ao contrário do
   * EventSource — envia o cabeçalho com o token. Reconecta sozinho até
   * `close()` ser chamado.
   */
  events(onEvent) {
    const controller = new AbortController();
    const url = this.url;

    const run = async () => {
      while (!controller.signal.aborted) {
        try {
          const res = await fetch(`${url}/api/stream`, {
            headers: this.headers({ accept: "text/event-stream" }),
            signal: controller.signal,
          });
          if (!res.ok || !res.body) throw new Error(`stream ${res.status}`);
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
              const name = /^event:\s*(.+)$/m.exec(chunk)?.[1]?.trim();
              const data = /^data:\s*(.+)$/m.exec(chunk)?.[1];
              if (!name || !data) continue;
              try {
                onEvent(name, JSON.parse(data));
              } catch {
                /* evento inválido */
              }
            }
          }
        } catch {
          /* caiu: tenta de novo abaixo */
        }
        if (!controller.signal.aborted) await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    };

    run();
    return { close: () => controller.abort() };
  }
}
