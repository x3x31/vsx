import { DRAFT_NAME, loadDraft, loadDraftFolders, saveDraft } from "./draft.js";

/**
 * Camada de acesso aos arquivos do repositório, em dois modos:
 *  - "github": a API do GitHub direto pelo navegador, sem servidor. É o modo
 *    de quem só edita; as alterações ficam pendentes até o commit.
 *  - "bridge": com o OpenCode ligado, os arquivos vêm da cópia git que a
 *    ponte mantém (no Codespace ou no computador do aluno) — é nela que o
 *    OpenCode trabalha, então o editor vê o que ele altera.
 * E há o rascunho (js/draft.js): um projeto guardado no aparelho, sem conta.
 * A lista de repositórios e de branches vem sempre da API do GitHub.
 */
/** Caminho limpo de um arquivo (ou pasta) do rascunho, ou erro explicando o que houve. */
function draftPath(path, example = "um nome de arquivo, como pagina.html") {
  const clean = String(path).trim().replace(/^\/+/, "");
  if (!clean || clean.endsWith("/") || clean.split("/").some((part) => !part || part === "." || part === "..")) {
    throw new Error(`Escreva ${example}.`);
  }
  return clean;
}

export class Workspace {
  constructor({ github, bridge }) {
    this.github = github;
    this.bridge = bridge;
    this.mode = "github";
    this.draft = null; // Map com os arquivos, enquanto o rascunho está aberto
    this.draftFolders = new Set(); // as pastas criadas nele
    this.repo = null;
    this.branch = null;
    this.files = new Map();
    this.changes = new Map();
  }

  get online() {
    return this.mode === "bridge" && !this.draft;
  }

  setMode(mode) {
    this.mode = mode;
  }

  /** Alterações feitas no modo direto e ainda não enviadas. */
  get pendingDirect() {
    return this.mode === "github" && !this.draft ? this.changes.size : 0;
  }

  /* ------------------------------------------------------------- repos */

  listRepos() {
    return this.github.listRepos();
  }

  listBranches(fullName) {
    return this.github.listBranches(fullName);
  }

  /* ------------------------------------------------------------ arquivos */

  /** Abre o rascunho deste aparelho. */
  openDraft() {
    this.draft = loadDraft();
    this.draftFolders = loadDraftFolders();
    this.changes.clear();
    this.files.clear();
    this.repo = { fullName: DRAFT_NAME, path: null, local: true };
    this.branch = null;
    this.empty = false;
    return { repo: this.repo, files: this.localFiles() };
  }

  async open(fullName, branch) {
    this.draft = null;
    this.changes.clear();
    this.files.clear();

    const info = await this.github.getRepo(fullName);
    const target = branch || info.defaultBranch;

    if (this.online) {
      const result = await this.bridge.openWorkspace(fullName, target);
      this.repo = { ...result.repo, permissions: info.permissions };
      this.branch = result.repo.branch;
      this.empty = Boolean(result.empty);
      for (const file of result.files || []) {
        this.files.set(file.path, { tracked: file.tracked });
      }
      return {
        repo: this.repo,
        files: [...this.files.keys()].map((path) => ({ path })),
        branch: this.branch,
        permissions: info.permissions,
        status: result.status || [],
        empty: this.empty,
      };
    }

    const tree = await this.github.getTree(fullName, target);

    this.repo = { fullName, path: null, permissions: info.permissions };
    this.branch = target;
    this.empty = Boolean(tree.empty);

    const files = tree.files.map((file) => {
      this.files.set(file.path, { sha: file.sha, size: file.size });
      return { path: file.path };
    });

    return { repo: this.repo, files, branch: target, permissions: info.permissions, status: [], empty: this.empty };
  }

  /**
   * Os arquivos que o vsx conhece agora, com os criados e sem os apagados que
   * ainda não foram enviados (no modo direto, só existem aqui até o commit).
   */
  localFiles() {
    if (this.draft) return [...this.draft.keys()].map((path) => ({ path }));
    return [...this.files.keys()]
      .filter((path) => this.changes.get(path)?.status !== "deleted")
      .map((path) => ({ path }));
  }

  /** As pastas do rascunho, inclusive as vazias (no GitHub, pasta vazia não existe). */
  localFolders() {
    return this.draft ? [...this.draftFolders] : [];
  }

  /** Recusa um nome já usado, e arquivo no lugar de pasta. */
  checkDraftPath(path) {
    if (this.draft.has(path)) throw new Error(`Já existe um arquivo chamado ${path}.`);
    const folder = (name) =>
      this.draftFolders.has(name) || [...this.draft.keys(), ...this.draftFolders].some((item) => item.startsWith(`${name}/`));
    if (folder(path)) throw new Error(`Já existe uma pasta chamada ${path}.`);
    const parts = path.split("/");
    for (let i = 1; i < parts.length; i++) {
      const parent = parts.slice(0, i).join("/");
      if (this.draft.has(parent)) throw new Error(`${parent} é um arquivo, não uma pasta.`);
    }
  }

  /** Cria uma pasta no rascunho. */
  async createFolder(path) {
    const clean = draftPath(String(path).trim().replace(/\/+$/, ""), "um nome de pasta, como imagens");
    this.checkDraftPath(clean);
    const folders = new Set(this.draftFolders).add(clean);
    saveDraft(this.draft, folders);
    this.draftFolders = folders;
    return { path: clean };
  }

  async readFile(path) {
    if (this.draft) {
      if (!this.draft.has(path)) throw new Error(`${path} não existe em Local`);
      return { content: this.draft.get(path), sha: null, binary: false, path };
    }
    if (this.online) {
      return this.bridge.request(
        "GET",
        `/api/workspace/file?path=${encodeURIComponent(path)}`,
      );
    }

    const pending = this.changes.get(path);
    if (pending?.status === "deleted") {
      throw new Error("Arquivo removido");
    }
    if (pending?.status === "modified" || pending?.status === "added") {
      return { content: pending.content, sha: pending.sha, binary: false, path };
    }

    const file = await this.github.getContent(this.repo.fullName, path, this.branch);
    return { content: file.content, sha: file.sha, binary: file.binary, path };
  }

  async writeFile(path, content) {
    if (this.draft) {
      const files = new Map(this.draft).set(path, content);
      saveDraft(files, this.draftFolders);
      this.draft = files;
      return { path, sha: null };
    }
    if (this.online) {
      return this.bridge.request("PUT", "/api/workspace/file", { path, content });
    }

    const known = this.files.get(path);
    const current = this.changes.get(path);
    this.changes.set(path, {
      status: current?.status === "added" ? "added" : "modified",
      content,
      sha: known?.sha || null,
      mode: known?.mode || "100644",
    });
    return { path, sha: null };
  }

  async createFile(path, content = "") {
    if (this.draft) {
      const clean = draftPath(path);
      this.checkDraftPath(clean);
      return this.writeFile(clean, content);
    }
    if (this.online) {
      return this.bridge.request("POST", "/api/workspace/new", { path, content });
    }
    this.files.set(path, { sha: null, mode: "100644" });
    this.changes.set(path, { status: "added", content, sha: null, mode: "100644" });
    return { path };
  }

  async removeFile(path) {
    if (this.online) {
      return this.bridge.request("DELETE", "/api/workspace/file", { path });
    }
    const known = this.files.get(path);
    this.changes.set(path, {
      status: "deleted",
      content: null,
      sha: known?.sha || null,
      mode: known?.mode || "100644",
    });
    return { path };
  }

  /* -------------------------------------------------------------- git */

  async listChanges() {
    if (this.draft) return []; // o rascunho não tem commit: salvar já guarda
    if (this.online) {
      const status = await this.bridge.workspaceStatus();
      return status.entries || [];
    }
    return [...this.changes.entries()].map(([path, change]) => ({
      path,
      status: change.status,
      staged: false,
    }));
  }

  async discard(path) {
    if (this.online) {
      return this.bridge.request("POST", "/api/workspace/discard", { path });
    }
    this.changes.delete(path);
    return { ok: true };
  }

  /** Envia as alterações pendentes para o GitHub em um único commit. */
  async commit(message) {
    if (this.online) {
      return this.bridge.request("POST", "/api/workspace/commit", {
        message,
        branch: this.branch,
      });
    }

    if (!this.changes.size) throw new Error("Não há alterações para enviar");

    const fullName = this.repo.fullName;
    const entries = [];

    // repositório vazio: o primeiro arquivo vai pela API de conteúdo, que cria o
    // primeiro commit e o branch; o resto entra num segundo commit, como sempre
    if (this.empty) {
      const first = [...this.changes].find(([, change]) => change.status !== "deleted");
      if (!first) throw new Error("Crie um arquivo antes de enviar.");
      const [path, change] = first;
      const sha = await this.github.putContent(fullName, path, change.content ?? "", message);
      this.changes.delete(path);
      for (const [other, otherChange] of this.changes) {
        if (otherChange.status === "deleted") this.changes.delete(other);
      }
      this.empty = false;
      if (!this.changes.size) return { sha: sha.slice(0, 7), branch: this.branch, pushed: true };
    }

    for (const [path, change] of this.changes) {
      if (change.status === "deleted") {
        entries.push({ path, mode: change.mode, type: "blob", sha: null });
        continue;
      }
      const blobSha = await this.github.createBlob(fullName, change.content ?? "");
      entries.push({ path, mode: change.mode, type: "blob", sha: blobSha });
    }

    const baseTree = await this.github.getTree(fullName, this.branch).then(
      (tree) => tree.baseSha,
    );
    const treeSha = await this.github.createTree(fullName, baseTree, entries);
    const head = await this.github.getRef(fullName, this.branch);
    const commitSha = await this.github.createCommit(fullName, message, treeSha, [head]);
    await this.github.updateRef(fullName, this.branch, commitSha);

    this.changes.clear();
    return { sha: commitSha.slice(0, 7), branch: this.branch, pushed: true };
  }
}
