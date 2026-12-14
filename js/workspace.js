import { fromBase64, isPacked, pack, toBase64, unpack } from "./binary.js";
import { DRAFT_NAME, intoProject, loadDraft, loadDraftFolders, nextProject, saveDraft } from "./draft.js";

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
/** Caminho limpo de um arquivo ou pasta, ou erro explicando o que houve. */
function cleanPath(path, example = "um nome de arquivo, como pagina.html") {
  const clean = String(path).trim().replace(/^\/+/, "");
  if (!clean || clean.endsWith("/") || clean.split("/").some((part) => !part || part === "." || part === "..")) {
    throw new Error(`Escreva ${example}.`);
  }
  return clean;
}

/** `path` é `base` ou está dentro dela? */
const under = (path, base) => path === base || path.startsWith(`${base}/`);

/** O git põe aspas em nomes com espaço ("meu site.html"). */
const unquote = (path) => path.replace(/^"(.*)"$/, "$1");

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
    const moved = intoProject(this.draft, this.draftFolders);
    if (moved) {
      this.draft = moved.files;
      this.draftFolders = moved.folders;
      try {
        saveDraft(this.draft, this.draftFolders);
      } catch {
        // sem espaço: o guardado continua como estava, e a mudança é refeita ao abrir
      }
    }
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
      // o git ainda lista o que foi apagado e não entrou num commit
      const gone = new Set((result.status || []).filter((e) => e.status === "deleted").map((e) => unquote(e.path)));
      for (const file of result.files || []) {
        if (gone.has(file.path)) continue;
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
      this.files.set(file.path, { sha: file.sha, size: file.size, mode: file.mode });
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

  /** Os projetos de Local: as pastas da raiz. */
  projects() {
    return [...new Set([...this.draft.keys(), ...this.draftFolders].map((path) => path.split("/")[0]))];
  }

  nextProject() {
    return nextProject(this.projects());
  }

  /**
   * Põe um projeto de exemplo em Local, mesmo com um repositório aberto. Se a
   * pasta já existe, fica como está: pode ter o que o aluno mudou.
   */
  addExample({ folder, files }) {
    let current = this.draft || loadDraft();
    let folders = this.draft ? this.draftFolders : loadDraftFolders();
    const moved = intoProject(current, folders);
    if (moved) ({ files: current, folders } = moved);
    if ([...current.keys(), ...folders].some((path) => under(path, folder))) return false;
    const next = new Map(current);
    for (const [name, content] of Object.entries(files)) next.set(`${folder}/${name}`, content);
    saveDraft(next, folders);
    if (this.draft) this.draft = next;
    return true;
  }

  /** Já existe este projeto em Local? Vale também com um repositório aberto. */
  inLocal(folder) {
    const names = this.draft ? [...this.draft.keys(), ...this.draftFolders] : [...loadDraft().keys(), ...loadDraftFolders()];
    return names.some((path) => under(path, folder));
  }

  /** Recusa um nome já usado, e arquivo no lugar de pasta. */
  checkFree(path) {
    const files = new Set(this.localFiles().map((file) => file.path));
    if (files.has(path)) throw new Error(`Já existe um arquivo chamado ${path}.`);
    if ([...files, ...this.localFolders()].some((item) => under(item, path))) throw new Error(`Já existe uma pasta chamada ${path}.`);
    const parts = path.split("/");
    for (let i = 1; i < parts.length; i++) {
      const parent = parts.slice(0, i).join("/");
      if (files.has(parent)) throw new Error(`${parent} é um arquivo, não uma pasta.`);
    }
  }

  /** Cria uma pasta no rascunho. */
  async createFolder(path) {
    const clean = cleanPath(String(path).trim().replace(/\/+$/, ""), "um nome de pasta, como imagens");
    this.checkFree(clean);
    const folders = new Set(this.draftFolders).add(clean);
    saveDraft(this.draft, folders);
    this.draftFolders = folders;
    return { path: clean };
  }

  async readFile(path) {
    if (this.draft) {
      if (!this.draft.has(path)) throw new Error(`${path} não existe em Local`);
      const content = this.draft.get(path);
      return { content, sha: null, binary: isPacked(content), path };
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
    // só mudou de nome: o conteúdo continua no endereço antigo até o commit
    if (pending?.source) {
      const file = await this.github.getContent(this.repo.fullName, pending.source, this.branch);
      return { content: file.content, sha: file.sha, binary: file.binary, path };
    }
    if (pending?.status === "modified" || pending?.status === "added") {
      return { content: pending.content, sha: pending.sha, binary: isPacked(pending.content), path };
    }

    const file = await this.github.getContent(this.repo.fullName, path, this.branch);
    return { content: file.content, sha: file.sha, binary: file.binary, path };
  }

  /** O arquivo inteiro, byte por byte (banco de dados). */
  async readBytes(path) {
    if (this.online) {
      const file = await this.bridge.request("GET", `/api/workspace/file?encoding=base64&path=${encodeURIComponent(path)}`);
      if (file.encoding === "base64") return fromBase64(file.content);
      throw new Error("O seu Codespace está com uma versão antiga do vsx. Desligue e ligue de novo para abrir o banco de dados.");
    }
    const pending = this.draft ? { content: this.draft.get(path) } : this.changes.get(path);
    const content = pending?.content;
    if (typeof content === "string") return isPacked(content) ? unpack(content) : new TextEncoder().encode(content);
    if (this.draft || pending?.status === "deleted") throw new Error(`${path} não existe mais`);
    return fromBase64(await this.github.getBase64(this.repo.fullName, this.sourceOf(path), this.branch));
  }

  async writeBytes(path, bytes) {
    if (!this.online) return this.storeFiles({ [path]: pack(bytes) });
    return this.bridge.request("PUT", "/api/workspace/file", { path, encoding: "base64", content: toBase64(bytes) });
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

  /**
   * O que um programa criou, mudou ou apagou (`null`) ao executar, tudo de uma
   * vez. No repositório, entra em Alterações e vai no próximo commit.
   */
  storeFiles(files) {
    for (const path of Object.keys(files)) cleanPath(path);
    if (this.draft) {
      const next = new Map(this.draft);
      for (const [path, content] of Object.entries(files)) {
        if (content === null) next.delete(path);
        else next.set(path, content);
      }
      saveDraft(next, this.draftFolders);
      this.draft = next;
      return;
    }
    for (const [path, content] of Object.entries(files)) {
      if (content === null) this.drop(path);
      else this.place(path, { content, mode: this.changes.get(path)?.mode || this.files.get(path)?.mode || "100644" });
    }
  }

  async createFile(path, content = "") {
    const clean = cleanPath(path);
    if (this.draft && !clean.includes("/")) throw new Error("Em Local, os arquivos ficam dentro de um projeto. Use o ＋ da pasta dele.");
    this.checkFree(clean);
    if (this.draft) return this.writeFile(clean, content);
    if (this.online) {
      await this.bridge.request("POST", "/api/workspace/new", { path: clean, content });
      return { path: clean };
    }
    this.place(clean, { content, mode: "100644" });
    return { path: clean };
  }

  /* modo direto: o que muda no próximo commit */

  /** Põe um arquivo em `path`: novo, ou no lugar de um que foi apagado e ainda está no GitHub. */
  place(path, change) {
    const remote = this.files.get(path)?.sha || null;
    if (!remote) this.files.set(path, { sha: null, mode: change.mode });
    // voltou ao nome de antes, sem mudar o conteúdo: não há alteração
    if (remote && change.blob === remote) this.changes.delete(path);
    else this.changes.set(path, { status: remote ? "modified" : "added", content: null, sha: remote, ...change });
  }

  /** Tira um arquivo de `path`; o que nunca foi para o GitHub só some daqui. */
  drop(path) {
    const known = this.files.get(path);
    if (known?.sha) {
      this.changes.set(path, { status: "deleted", content: null, sha: known.sha, mode: known.mode || "100644" });
    } else {
      this.files.delete(path);
      this.changes.delete(path);
    }
  }

  /** Onde está, no GitHub, o conteúdo de um arquivo que só mudou de nome. */
  sourceOf(path) {
    return this.changes.get(path)?.source || path;
  }

  /** Os arquivos em `path`: ele mesmo ou, se for uma pasta, os de dentro. */
  filesUnder(path) {
    return this.localFiles()
      .map((file) => file.path)
      .filter((item) => under(item, path));
  }

  /** Troca o nome de um arquivo ou de uma pasta (no mesmo lugar). Devolve o caminho novo. */
  async rename(path, name) {
    const clean = String(name).trim();
    if (!clean || clean.includes("/") || clean === "." || clean === "..") throw new Error("Escreva só o nome, sem barras.");
    const to = [...path.split("/").slice(0, -1), clean].join("/");
    if (to === path) return to;
    this.checkFree(to);
    const moved = (item) => (under(item, path) ? to + item.slice(path.length) : item);

    if (this.draft) {
      const files = new Map([...this.draft].map(([item, content]) => [moved(item), content]));
      const folders = new Set([...this.draftFolders].map(moved));
      saveDraft(files, folders);
      this.draft = files;
      this.draftFolders = folders;
    } else if (this.online) {
      try {
        await this.bridge.request("POST", "/api/workspace/rename", { from: path, to });
      } catch (err) {
        if (!/^Rota/.test(err.message)) throw err;
        throw new Error("O seu Codespace está com uma versão antiga do vsx. Desligue e ligue de novo para renomear.");
      }
    } else {
      for (const item of this.filesUnder(path)) {
        const known = this.files.get(item);
        const change = this.changes.get(item);
        const mode = change?.mode || known?.mode || "100644";
        const kept = change
          ? { content: change.content, blob: change.blob, source: change.source, mode }
          : { blob: known.sha, source: item, mode };
        this.drop(item);
        this.place(moved(item), kept);
      }
    }
    return to;
  }

  /** Remove um arquivo ou uma pasta com tudo dentro. */
  async remove(path) {
    if (this.draft) {
      const files = new Map([...this.draft].filter(([item]) => !under(item, path)));
      const folders = new Set([...this.draftFolders].filter((item) => !under(item, path)));
      // a pasta de onde saiu o último arquivo continua, vazia
      const parent = path.split("/").slice(0, -1).join("/");
      if (parent) folders.add(parent);
      saveDraft(files, folders);
      this.draft = files;
      this.draftFolders = folders;
      return;
    }
    for (const item of this.filesUnder(path)) {
      if (this.online) await this.bridge.request("DELETE", "/api/workspace/file", { path: item });
      else this.drop(item);
    }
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

    // enviado: o que está aqui passa a ser o que está no GitHub
    const settle = (path, sha, mode) => {
      if (sha) this.files.set(path, { sha, mode });
      else this.files.delete(path);
    };

    // repositório vazio: o primeiro arquivo vai pela API de conteúdo, que cria o
    // primeiro commit e o branch; o resto entra num segundo commit, como sempre
    if (this.empty) {
      const first = [...this.changes].find(([, change]) => change.status !== "deleted");
      if (!first) throw new Error("Crie um arquivo antes de enviar.");
      const [path, change] = first;
      const sha = await this.github.putContent(fullName, path, change.content ?? "", message);
      settle(path, sha, change.mode);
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
      const blobSha = change.blob || (await this.github.createBlob(fullName, change.content ?? ""));
      entries.push({ path, mode: change.mode, type: "blob", sha: blobSha });
    }

    const baseTree = await this.github.getTree(fullName, this.branch).then(
      (tree) => tree.baseSha,
    );
    const treeSha = await this.github.createTree(fullName, baseTree, entries);
    const head = await this.github.getRef(fullName, this.branch);
    const commitSha = await this.github.createCommit(fullName, message, treeSha, [head]);
    await this.github.updateRef(fullName, this.branch, commitSha);

    for (const entry of entries) settle(entry.path, entry.sha, entry.mode);
    this.changes.clear();
    return { sha: commitSha.slice(0, 7), branch: this.branch, pushed: true };
  }
}
