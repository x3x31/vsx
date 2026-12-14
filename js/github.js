import { isPacked, packedBase64 } from "./binary.js";
import { netFetch } from "./net.js";

const API = "https://api.github.com";
const VERSION = "2022-11-28";

/**
 * Mensagens do GitHub em português. As que o vsx explica em outro lugar
 * (criar repositório, GitHub Pages) passam como vieram, em `error.original`.
 */
function translate(status, original) {
  const text = original || "";
  if (/repository is empty/i.test(text)) return "O repositório está vazio: ainda não tem nenhum arquivo.";
  if (/bad credentials/i.test(text)) return "Sua conexão com o GitHub expirou. Desconecte, no menu do usuário, e conecte de novo.";
  if (/must have admin rights|admin access/i.test(text)) {
    return "Só o dono (ou um administrador) do repositório pode fazer isso.";
  }
  if (/resource not accessible|access blocked/i.test(text)) {
    return "O GitHub não deu acesso a este repositório para a sua conta.";
  }
  if (/name already exists|current plan|does not support github pages/i.test(text)) return null;
  if (status === 404) return "Não encontrado no GitHub: o repositório ou arquivo pode ter sido apagado, ou a sua conta perdeu o acesso.";
  if (status === 409) return "O GitHub recusou por conflito: alguém mudou o repositório ao mesmo tempo. Sincronize e tente de novo.";
  if (status === 422 && /validation failed|creation failed/i.test(text)) return null;
  if (status >= 500) return "O GitHub está com instabilidade agora. Tente de novo em instantes.";
  return null;
}

/** Converte um repositório da API para o formato usado pelo vsx. */
function mapRepo(repo) {
  return {
    fullName: repo.full_name,
    name: repo.name,
    owner: repo.owner.login,
    description: repo.description || "",
    private: Boolean(repo.private),
    defaultBranch: repo.default_branch,
    language: repo.language,
    stars: repo.stargazers_count,
    updatedAt: repo.updated_at,
    htmlUrl: repo.html_url,
    hasPages: Boolean(repo.has_pages),
    permissions: {
      admin: repo.permissions?.admin ?? false,
      push: repo.permissions?.push ?? false,
      pull: repo.permissions?.pull ?? false,
    },
  };
}

/** Cliente da API do GitHub rodando direto no navegador (usado no GitHub Pages). */
export class GithubClient {
  constructor(token = null) {
    this.token = token;
    this.scopes = null;
  }

  setToken(token) {
    this.token = token;
    this.scopes = null;
  }

  get connected() {
    return Boolean(this.token);
  }

  async request(method, endpoint, { body, headers = {} } = {}) {
    if (!this.token) throw new Error("Sem token do GitHub");

    const res = await netFetch(`${API}${endpoint}`, {
      method,
      headers: {
        accept: "application/vnd.github+json",
        "x-github-api-version": VERSION,
        authorization: `Bearer ${this.token}`,
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    // o que o aluno autorizou (apagar repositórios é uma permissão à parte)
    this.scopes = res.headers.get("x-oauth-scopes") ?? this.scopes;

    const text = await res.text();
    let payload = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = text;
      }
    }

    if (!res.ok) {
      // a mensagem do GitHub (em inglês) e os detalhes, como "name already exists"
      const details = Array.isArray(payload?.errors)
        ? payload.errors.map((item) => item?.message || item?.code).filter(Boolean)
        : [];
      const original = [payload?.message, ...details].filter(Boolean).join(" — ");
      const error = new Error(translate(res.status, original) || original || `O GitHub respondeu ${res.status}`);
      error.status = res.status;
      error.original = original;
      if (res.status === 403 && res.headers.get("x-ratelimit-remaining") === "0") {
        error.message = "Limite de requisições do GitHub excedido. Tente novamente em instantes.";
      }
      throw error;
    }
    return payload;
  }

  async getUser() {
    const user = await this.request("GET", "/user");
    return {
      login: user.login,
      name: user.name,
      avatar: user.avatar_url,
      email: user.email,
    };
  }

  async listRepos() {
    const repos = [];
    for (let page = 1; page <= 10; page++) {
      const batch = await this.request(
        "GET",
        `/user/repos?per_page=100&page=${page}&affiliation=owner,collaborator,organization_member&sort=updated`,
      );
      repos.push(...batch);
      if (batch.length < 100) break;
    }
    return repos.map(mapRepo);
  }

  /**
   * Cria um repositório na conta do usuário. Já nasce com um README (`auto_init`)
   * para ter um branch e poder ser aberto no editor na hora.
   */
  async createRepo({ name, description = "", isPrivate = false }) {
    const repo = await this.request("POST", "/user/repos", {
      body: { name, description, private: isPrivate, auto_init: true },
    });
    return mapRepo(repo);
  }

  /** Torna o repositório público ou privado (só quem administra o repositório). */
  async setVisibility(fullName, isPrivate) {
    return mapRepo(await this.request("PATCH", `/repos/${fullName}`, { body: { private: isPrivate } }));
  }

  async renameRepo(fullName, name) {
    return mapRepo(await this.request("PATCH", `/repos/${fullName}`, { body: { name } }));
  }

  /** Apaga o repositório de vez. Precisa da permissão `delete_repo`. */
  async deleteRepo(fullName) {
    await this.request("DELETE", `/repos/${fullName}`);
  }

  /**
   * Faz um fork na conta do usuário. Se ele já tem o fork, o GitHub devolve o
   * que já existe (não cria outro). A cópia leva alguns segundos para ficar pronta.
   */
  async forkRepo(fullName) {
    return mapRepo(await this.request("POST", `/repos/${fullName}/forks`, { body: {} }));
  }

  /* ------------------------------------------------------------ GitHub Pages */

  /** O site do repositório no GitHub Pages, ou `null` se não está publicado. */
  async getPages(fullName) {
    try {
      const site = await this.request("GET", `/repos/${fullName}/pages`);
      return { url: site.html_url, status: site.status, branch: site.source?.branch, path: site.source?.path };
    } catch (err) {
      if (err.status === 404) return null;
      throw err;
    }
  }

  /** Publica o branch (pasta raiz) no GitHub Pages. */
  async enablePages(fullName, branch) {
    const source = { branch, path: "/" };
    try {
      await this.request("POST", `/repos/${fullName}/pages`, { body: { source } });
    } catch (err) {
      // já estava publicado: só troca o branch
      if (err.status !== 409) throw err;
      await this.request("PUT", `/repos/${fullName}/pages`, { body: { source } });
    }
    return this.getPages(fullName);
  }

  async disablePages(fullName) {
    await this.request("DELETE", `/repos/${fullName}/pages`);
  }

  /** Situação da última publicação: `built`, `building`, `queued` ou `errored`. */
  async latestPagesBuild(fullName) {
    try {
      const build = await this.request("GET", `/repos/${fullName}/pages/builds/latest`);
      return { status: build.status, error: build.error?.message || null };
    } catch (err) {
      if (err.status === 404) return null;
      throw err;
    }
  }

  async listBranches(fullName) {
    const branches = await this.request("GET", `/repos/${fullName}/branches?per_page=100`);
    return branches.map((branch) => ({ name: branch.name, sha: branch.commit.sha }));
  }

  async getRepo(fullName) {
    const repo = await this.request("GET", `/repos/${fullName}`);
    return {
      fullName: repo.full_name,
      defaultBranch: repo.default_branch,
      permissions: {
        admin: repo.permissions?.admin ?? false,
        push: repo.permissions?.push ?? false,
        pull: repo.permissions?.pull ?? false,
      },
    };
  }

  /**
   * Árvore de arquivos do repositório (respeita o que está no branch).
   * Repositório vazio (sem nenhum commit): devolve `empty` e nenhum arquivo.
   */
  async getTree(fullName, branch) {
    let result;
    try {
      result = await this.request(
        "GET",
        `/repos/${fullName}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
      );
    } catch (err) {
      if (err.status === 409 || /repository is empty/i.test(err.original || "")) {
        return { truncated: false, baseSha: null, files: [], empty: true };
      }
      throw err;
    }
    return {
      truncated: Boolean(result.truncated),
      baseSha: result.sha,
      files: (result.tree || [])
        .filter((entry) => entry.type === "blob")
        .map((entry) => ({ path: entry.path, sha: entry.sha, size: entry.size, mode: entry.mode })),
    };
  }

  /** O arquivo em base64, sem decodificar (imagens e fontes para o Executar). */
  async getBase64(fullName, path, branch) {
    const query = branch ? `?ref=${encodeURIComponent(branch)}` : "";
    const file = await this.request(
      "GET",
      `/repos/${fullName}/contents/${path.split("/").map(encodeURIComponent).join("/")}${query}`,
    );
    if (Array.isArray(file) || typeof file?.content !== "string") throw new Error(`${path} não é um arquivo`);
    // acima de 1 MB o conteúdo vem vazio: quem tem é o blob
    const full = !file.content && file.size > 0 ? await this.request("GET", `/repos/${fullName}/git/blobs/${file.sha}`) : file;
    return full.content.replace(/\s/g, "");
  }

  async getContent(fullName, path, branch) {
    const query = branch ? `?ref=${encodeURIComponent(branch)}` : "";
    const file = await this.request(
      "GET",
      `/repos/${fullName}/contents/${path.split("/").map(encodeURIComponent).join("/")}${query}`,
    );

    if (Array.isArray(file)) return { directory: true, entries: file };

    const encoding = file.encoding || "base64";
    const content =
      encoding === "base64"
        ? decodeBase64(file.content || "")
        : decodeURIComponent(file.content || "");

    return {
      directory: false,
      path: file.path,
      content,
      sha: file.sha,
      size: file.size,
      // acima de 1 MB o GitHub não manda o conteúdo: não pode parecer um arquivo vazio
      binary: isBinary(content) || (!content && file.size > 0),
    };
  }

  /**
   * Cria um arquivo pela API de conteúdo. É o único jeito de fazer o primeiro
   * commit de um repositório vazio (a API de blobs e árvores recusa). Sem
   * branch, o GitHub cria o branch padrão. Devolve o SHA do commit.
   */
  async putContent(fullName, path, content, message) {
    const result = await this.request(
      "PUT",
      `/repos/${fullName}/contents/${path.split("/").map(encodeURIComponent).join("/")}`,
      { body: { message, content: encodeBase64(content) } },
    );
    return result.commit.sha;
  }

  async createBlob(fullName, content) {
    const blob = await this.request("POST", `/repos/${fullName}/git/blobs`, {
      body: { content: encodeBase64(content), encoding: "base64" },
    });
    return blob.sha;
  }

  async createTree(fullName, baseTree, entries) {
    const tree = await this.request("POST", `/repos/${fullName}/git/trees`, {
      body: {
        base_tree: baseTree,
        tree: entries.map((entry) => ({
          path: entry.path,
          mode: entry.mode || "100644",
          type: entry.type || "blob",
          sha: entry.sha,
        })),
      },
    });
    return tree.sha;
  }

  async createCommit(fullName, message, treeSha, parents) {
    const commit = await this.request("POST", `/repos/${fullName}/git/commits`, {
      body: { message, tree: treeSha, parents },
    });
    return commit.sha;
  }

  async updateRef(fullName, branch, sha) {
    await this.request("PATCH", `/repos/${fullName}/git/refs/heads/${encodeURIComponent(branch)}`, {
      body: { sha, force: false },
    });
  }

  async getRef(fullName, branch) {
    const ref = await this.request(
      "GET",
      `/repos/${fullName}/git/ref/heads/${encodeURIComponent(branch)}`,
    );
    return ref.object?.sha;
  }

  async listCommits(fullName, branch) {
    const commits = await this.request(
      "GET",
      `/repos/${fullName}/commits?sha=${encodeURIComponent(branch)}&per_page=20`,
    );
    return commits.map((commit) => ({
      sha: commit.sha.slice(0, 7),
      message: commit.commit.message.split("\n")[0],
      author: commit.commit.author?.name || "desconhecido",
      date: commit.commit.author?.date,
    }));
  }
}

function encodeBase64(text) {
  if (isPacked(text)) return packedBase64(text);
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function decodeBase64(text) {
  const binary = atob(text.replace(/\n/g, ""));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function isBinary(text) {
  return text.includes("\u0000");
}
