import { CONFIG } from "./config.js";
import { netFetch } from "./net.js";

const API = "https://api.github.com";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Endereço público da porta da ponte num Codespace. */
export function bridgeUrlFor(name) {
  return `https://${name}-${CONFIG.bridgePort}.app.github.dev`;
}

/**
 * Codespace do aluno: criado a partir de CONFIG.codespaceRepo, na conta e na
 * cota do próprio aluno. O .devcontainer/ desse repositório instala o
 * OpenCode e sobe a ponte a cada início.
 */
export class CodespacesClient {
  constructor(getToken) {
    this.getToken = getToken;
  }

  async request(method, endpoint, body) {
    const res = await netFetch(`${API}${endpoint}`, {
      method,
      headers: {
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        authorization: `Bearer ${this.getToken()}`,
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const payload = await res.json().catch(() => null);
    if (!res.ok) {
      const scopes = res.headers.get("x-oauth-scopes");
      let message = payload?.message || `O GitHub respondeu ${res.status}`;
      if ((res.status === 403 || res.status === 404) && scopes !== null && !/\bcodespace\b/.test(scopes)) {
        message =
          "Sua conexão com o GitHub ainda não tem permissão para Codespaces. No menu do usuário, " +
          "toque em Desconectar do GitHub, conecte de novo e aceite a permissão “Codespaces”.";
      }
      const error = new Error(message);
      error.status = res.status;
      throw error;
    }
    return payload;
  }

  async repository() {
    if (!this.repo) this.repo = await this.request("GET", `/repos/${CONFIG.codespaceRepo}`);
    return this.repo;
  }

  /** O Codespace do vsx mais recente do aluno, ou `null`. */
  async find() {
    const repo = await this.repository();
    const list = await this.request("GET", `/user/codespaces?repository_id=${repo.id}&per_page=50`);
    const mine = (list?.codespaces || []).filter(
      (item) => item.repository?.full_name?.toLowerCase() === CONFIG.codespaceRepo.toLowerCase(),
    );
    mine.sort((a, b) => String(b.last_used_at).localeCompare(String(a.last_used_at)));
    return mine[0] || null;
  }

  get(name) {
    return this.request("GET", `/user/codespaces/${encodeURIComponent(name)}`);
  }

  stop(name) {
    return this.request("POST", `/user/codespaces/${encodeURIComponent(name)}/stop`);
  }

  /**
   * Garante um Codespace ligado: usa o que já existe, liga se estiver
   * parado ou cria um novo. `onStatus` recebe mensagens para o aluno.
   */
  async ensure(onStatus = () => {}) {
    let codespace = await this.find();

    if (!codespace) {
      onStatus("Criando o seu Codespace. Na primeira vez isso leva alguns minutos…");
      const repo = await this.repository();
      codespace = await this.request("POST", "/user/codespaces", {
        repository_id: repo.id,
        ref: repo.default_branch,
        display_name: "vsx",
        idle_timeout_minutes: 30,
      });
    }

    const deadline = Date.now() + 15 * 60 * 1000;
    let started = false;
    while (codespace.state !== "Available") {
      if (Date.now() > deadline) {
        throw new Error("O Codespace demorou demais para ligar. Tente de novo em instantes.");
      }
      if (["Shutdown", "Stopped"].includes(codespace.state) && !started) {
        onStatus("Ligando o seu Codespace…");
        await this.request("POST", `/user/codespaces/${encodeURIComponent(codespace.name)}/start`);
        started = true;
      } else if (["Failed", "Deleted", "Unavailable"].includes(codespace.state)) {
        throw new Error(
          `O Codespace ${codespace.name} está com problema (${codespace.state}). ` +
            "Apague-o em github.com/codespaces e tente de novo.",
        );
      } else {
        onStatus(`Preparando o Codespace (${codespace.state})…`);
      }
      await sleep(4000);
      codespace = await this.get(codespace.name);
    }

    return { name: codespace.name, url: bridgeUrlFor(codespace.name), webUrl: codespace.web_url };
  }
}
