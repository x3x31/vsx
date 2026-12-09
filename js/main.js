import { bridge, codespaces, github, workspace } from "./api.js";
import { clearToken, finishLogin, getToken, startLogin } from "./auth.js";
import { LOCAL_BRIDGE } from "./config.js";
import { el, toast } from "./dom.js";
import { EditorPanel } from "./editor.js";
import { FileTree } from "./tree.js";
import { GitPanel } from "./git.js";
import { setupLayout } from "./layout.js";
import { RepoPanel } from "./repos.js";
import { Terminal } from "./terminal.js";

const $ = (id) => document.getElementById(id);

const state = {
  user: null,
  repo: null,
  files: [],
};

/* ----------------------------------------------------------------- painéis */

const repos = new RepoPanel({
  listNode: $("repo-list"),
  searchNode: $("repo-search"),
  reloadNode: $("btn-reload-repos"),
  onSelect: (repo) => openRepo(repo.fullName),
});

const tree = new FileTree({
  container: $("file-tree"),
  emptyNode: $("tree-empty"),
  onOpen: (path) => editor.open(path),
});

const editor = new EditorPanel({
  host: $("editor-host"),
  emptyNode: $("editor-empty"),
  tabbar: $("tabbar"),
  tabbarEmpty: $("tabbar-empty"),
  onOpen: (path) => {
    tree.setSelected(path);
    setDirtyMarks();
  },
  onDirty: () => setDirtyMarks(),
  onSaved: () => {
    updateSaveButton();
    refreshStatus();
  },
});

const git = new GitPanel({
  container: $("git-status"),
  listNode: $("changes-list"),
  countNode: $("changes-count"),
  onOpenFile: (path) => editor.open(path),
});

const terminal = new Terminal({
  logNode: $("terminal-log"),
  formNode: $("terminal-form"),
  inputNode: $("terminal-input"),
  targetNode: $("terminal-target"),
  modelSelect: $("terminal-model"),
  agentSelect: $("terminal-agent"),
  interruptButton: $("btn-interrupt"),
  newSessionButton: $("btn-new-session"),
  clearButton: $("btn-clear-terminal"),
  permissionsNode: $("terminal-permissions"),
  getSession: () => state.repo,
});

/* --------------------------------------------------------------- repo open */

async function renderBranches(current) {
  const select = $("branch-select");
  select.replaceChildren();
  try {
    const branches = await workspace.listBranches(state.repo.fullName);
    for (const branch of branches) {
      const option = new Option(branch.name, branch.name);
      if (branch.name === current) option.selected = true;
      select.append(option);
    }
    if (!branches.some((branch) => branch.name === current)) {
      select.append(new Option(current, current));
      select.value = current;
    }
  } catch {
    select.append(new Option(current, current));
    select.value = current;
  }
}

async function openRepo(fullName, branch) {
  repos.setActive(fullName);
  toast(`Abrindo ${fullName}...`);

  try {
    const result = await workspace.open(fullName, branch);
    state.repo = { ...result.repo, branch: result.branch };
    state.files = result.files;

    $("repo-chip").hidden = false;
    $("repo-empty").hidden = true;
    $("repo-owner").textContent = `${fullName.split("/")[0]}/`;
    $("repo-name").textContent = fullName.split("/")[1];
    await renderBranches(result.branch);

    $("btn-sync").disabled = false;
    const canWrite = result.permissions?.push !== false;
    $("btn-commit").disabled = !canWrite;
    $("btn-commit").title = canWrite
      ? "Criar commit e enviar ao GitHub"
      : "Você não tem permissão de escrita neste repositório";

    tree.setFiles(state.files);
    tree.setSelected(null);
    $("files-count").textContent = `${state.files.length} arquivos`;

    git.setStatus({ entries: result.status || [] });
    setDirtyMarks();

    editor.closeAll();
    await terminal.attach();
  } catch (err) {
    toast(err.message || "Não foi possível abrir o repositório", "error");
  }
}

async function syncRepo() {
  if (!state.repo) return;
  toast("Sincronizando com o GitHub...");
  try {
    const result = await workspace.open(state.repo.fullName, state.repo.branch);
    state.repo = { ...result.repo, branch: result.branch };
    state.files = result.files;
    tree.setFiles(state.files);
    git.setStatus({ entries: result.status || [] });
    await renderBranches(result.branch);
    toast("Repositório sincronizado com o GitHub", "success");
  } catch (err) {
    toast(err.message || "Falha ao sincronizar", "error");
  }
}

async function switchBranch(branch) {
  if (!state.repo || !branch || branch === state.repo.branch) return;
  toast(`Trocando para ${branch}...`);
  try {
    const result = await workspace.open(state.repo.fullName, branch);
    state.repo = { ...result.repo, branch: result.branch };
    state.files = result.files;
    tree.setFiles(state.files);
    git.setStatus({ entries: result.status || [] });
    editor.closeAll();
    await terminal.attach();
    toast(`Branch ${result.branch} ativa`, "success");
  } catch (err) {
    toast(err.message || "Não foi possível trocar de branch", "error");
    await renderBranches(state.repo.branch);
  }
}

async function createFile() {
  if (!state.repo) {
    toast("Abra um repositório primeiro", "error");
    return;
  }
  const path = window.prompt("Caminho do novo arquivo (ex.: src/novo.js):");
  if (!path) return;
  try {
    await workspace.createFile(path.trim(), "");
    toast(`Arquivo criado: ${path}`, "success");
    await refreshFileList();
    editor.open(path.trim());
  } catch (err) {
    toast(err.message || "Não foi possível criar o arquivo", "error");
  }
}

async function refreshStatus() {
  if (!state.repo) return;
  try {
    git.setStatus({ entries: await workspace.listChanges() });
    setDirtyMarks();
  } catch {
    /* ignore */
  }
}

async function refreshFileList() {
  if (!state.repo) return;
  try {
    const result = await workspace.open(state.repo.fullName, state.repo.branch);
    state.files = result.files;
    tree.setFiles(state.files);
    $("files-count").textContent = `${state.files.length} arquivos`;
  } catch {
    /* ignore */
  }
}

function setDirtyMarks() {
  const dirty = git.entries.filter((entry) => entry.status !== "deleted").map((entry) => entry.path);
  tree.setDirty(dirty);
  updateSaveButton();
}

/** O botão de salvar só fica disponível com alteração não salva na aba ativa. */
function updateSaveButton() {
  $("btn-save").disabled = !editor.activeDirty;
}

/* ----------------------------------------------------------------- commit */

function openCommitModal() {
  const entries = git.entries;
  if (!entries.length) {
    toast("Não há alterações para enviar", "error");
    return;
  }
  $("commit-summary").textContent = `${entries.length} arquivo(s) alterado(s) serão enviados para ${
    state.repo?.fullName || "o repositório"
  } (branch ${state.repo?.branch || "?"}).`;
  $("commit-message").value = "";
  $("commit-error").hidden = true;
  $("modal-commit").hidden = false;
  $("commit-message").focus();
}

async function sendCommit() {
  const message = $("commit-message").value.trim() || "Atualizações via vsx";
  const errorNode = $("commit-error");
  errorNode.hidden = true;
  try {
    const result = await workspace.commit(message);
    $("modal-commit").hidden = true;
    toast(`Commit ${result.sha} enviado para ${result.branch}`, "success");
    await refreshStatus();
    await refreshFileList();
  } catch (err) {
    errorNode.textContent = err.message;
    errorNode.hidden = false;
  }
}

/* ------------------------------------------------------------- github */

function renderUser() {
  const login = state.user?.login || null;
  $("user-label").textContent = login || "Conectar";
  $("btn-user").title = login ? `Conectado como ${login}` : "Conectar com o GitHub";
  $("btn-logout").hidden = !login;
}

function openConnectModal(message = "") {
  const errorNode = $("connect-error");
  errorNode.textContent = message;
  errorNode.hidden = !message;
  $("modal-connect").hidden = false;
  $("btn-oauth").focus();
}

async function login() {
  $("btn-oauth").disabled = true;
  try {
    await startLogin();
  } catch (err) {
    $("btn-oauth").disabled = false;
    openConnectModal(err.message);
  }
}

/** Confere o token, mostra a conta e carrega os repositórios. */
async function connectWithToken(token) {
  github.setToken(token);
  state.user = await github.getUser();
  renderUser();
  $("modal-connect").hidden = true;
  await repos.load();
}

async function logout() {
  disconnectOpenCode({ forget: false });
  clearToken();
  github.setToken(null);
  state.user = null;
  state.repo = null;
  renderUser();
  editor.closeAll();
  tree.setFiles([]);
  git.setStatus({ entries: [] });
  $("repo-chip").hidden = true;
  $("repo-empty").hidden = false;
  $("btn-sync").disabled = true;
  $("btn-commit").disabled = true;
  $("files-count").textContent = "";
  $("repo-list").replaceChildren(el("div", { class: "empty-state", text: "Conecte ao GitHub" }));
  toast("Você saiu da sua conta do GitHub");
  openConnectModal();
}

/* ----------------------------------------------------------- opencode */

/**
 * O OpenCode roda na ponte: no Codespace do aluno ou no computador dele.
 * A escolha fica guardada neste navegador para a próxima visita.
 */
const OPENCODE_KEY = "vsx.opencode";

function savedOpenCode() {
  try {
    return JSON.parse(localStorage.getItem(OPENCODE_KEY) || "null");
  } catch {
    return null;
  }
}

/** off · starting · on · stopped */
state.opencode = { status: "off", ...(savedOpenCode() || {}) };

function renderOpenCode() {
  const { status, kind } = state.opencode;
  const chip = $("btn-opencode");
  const where = kind === "local" ? "neste computador" : "no Codespace";
  const labels = {
    off: ["OpenCode: desligado", "Ligar o OpenCode"],
    starting: ["OpenCode: ligando…", "O OpenCode está ligando"],
    on: ["OpenCode: ligado", `OpenCode ligado ${where}`],
    stopped: ["OpenCode: parado", `O OpenCode ${where} não está respondendo. Clique para ligar.`],
  };
  [chip.textContent, chip.title] = labels[status];
  chip.classList.toggle("online", status === "on");
  chip.classList.toggle("stale", status === "stopped");

  const busy = status === "starting";
  $("btn-opencode-codespace").disabled = busy;
  $("btn-opencode-local").disabled = busy;
  $("btn-opencode-off").hidden = !kind || busy;
  $("btn-opencode-off").textContent = kind === "codespace" ? "Desligar o Codespace" : "Desconectar";
}

function setOpenCodeStatus(text, error = false) {
  $("opencode-progress").hidden = !text || error;
  $("opencode-status").textContent = error ? "" : text;
  $("opencode-error").textContent = error ? text : "";
  $("opencode-error").hidden = !error;
}

function openOpenCodeModal() {
  if (!state.user) {
    openConnectModal("Conecte-se ao GitHub antes de ligar o OpenCode.");
    return;
  }
  const { status, kind, webUrl } = state.opencode;
  if (status === "on") {
    setOpenCodeStatus(kind === "local" ? "Ligado neste computador." : "Ligado no seu Codespace.");
  } else if (status !== "starting") {
    setOpenCodeStatus("");
  }
  const link = $("opencode-open-codespace");
  link.hidden = !(kind === "codespace" && webUrl);
  if (webUrl) link.href = webUrl;
  renderOpenCode();
  $("modal-opencode").hidden = false;
}

/** Ao trocar de modo, as alterações pendentes do modo direto se perderiam. */
function confirmDropPending() {
  const pending = workspace.pendingDirect;
  if (!pending) return true;
  return window.confirm(
    `Você tem ${pending} alteração(ões) ainda não enviada(s). Elas serão descartadas ao ligar o ` +
      "OpenCode. Continuar mesmo assim? (Para guardar, cancele e faça Commit & Push antes.)",
  );
}

/**
 * Espera a ponte responder e passa a usá-la. No Codespace ela pode levar
 * alguns minutos para subir (instalação do OpenCode na primeira vez).
 */
async function attachBridge(url, wait) {
  bridge.use(url);
  const deadline = Date.now() + wait;
  for (;;) {
    const result = await bridge.check(url);
    if (result.ok) return result.info;
    if (result.status === 401 || result.status === 403) {
      throw new Error(result.error || "A ponte recusou a sua conta do GitHub.");
    }
    if (Date.now() > deadline) return null;
    await new Promise((resolve) => setTimeout(resolve, 4000));
  }
}

async function useBridge(info, saved) {
  localStorage.setItem(OPENCODE_KEY, JSON.stringify(saved));
  state.opencode = { ...saved, status: "on" };
  bridge.online = true;
  workspace.setMode("bridge");
  renderOpenCode();
  startStream();
  if (state.repo) await openRepo(state.repo.fullName, state.repo.branch);
  if (info.opencode?.error) {
    toast(`A ponte respondeu, mas o OpenCode não iniciou: ${info.opencode.error}`, "error");
  } else {
    toast(`OpenCode ligado${info.user ? ` para ${info.user}` : ""}`, "success");
  }
}

async function startCodespace() {
  if (!confirmDropPending()) return;
  state.opencode = { ...state.opencode, status: "starting" };
  renderOpenCode();
  setOpenCodeStatus("Procurando o seu Codespace…");
  try {
    const cs = await codespaces.ensure((text) => setOpenCodeStatus(text));
    const link = $("opencode-open-codespace");
    link.href = cs.webUrl;
    link.hidden = false;
    setOpenCodeStatus("Codespace ligado. Esperando o OpenCode responder (pode levar alguns minutos)…");
    const info = await attachBridge(cs.url, 10 * 60 * 1000);
    if (!info) {
      throw new Error(
        "O Codespace ligou, mas a ponte não respondeu. Abra o Codespace no navegador, confira se " +
          "a porta 4173 está como Public na aba Ports e tente de novo.",
      );
    }
    await useBridge(info, { kind: "codespace", name: cs.name, url: cs.url, webUrl: cs.webUrl });
    $("modal-opencode").hidden = true;
  } catch (err) {
    bridge.use(null);
    state.opencode = { ...state.opencode, status: state.opencode.kind ? "stopped" : "off" };
    renderOpenCode();
    setOpenCodeStatus(err.message, true);
  }
}

async function startLocal() {
  if (!confirmDropPending()) return;
  state.opencode = { ...state.opencode, status: "starting" };
  renderOpenCode();
  setOpenCodeStatus(`Procurando o vsx em ${LOCAL_BRIDGE}…`);
  try {
    const info = await attachBridge(LOCAL_BRIDGE, 0);
    if (!info) {
      throw new Error(
        `Não encontrei o vsx em ${LOCAL_BRIDGE}. Rode “npx -y github:x3x31/vsx” num terminal, ` +
          "deixe-o aberto e tente de novo. Se o navegador perguntar, permita o acesso aos " +
          "dispositivos da rede local.",
      );
    }
    await useBridge(info, { kind: "local", url: LOCAL_BRIDGE });
    $("modal-opencode").hidden = true;
  } catch (err) {
    bridge.use(null);
    state.opencode = { ...state.opencode, status: state.opencode.kind ? "stopped" : "off" };
    renderOpenCode();
    setOpenCodeStatus(err.message, true);
  }
}

/** Volta para o modo direto. `forget` apaga a escolha guardada. */
function disconnectOpenCode({ forget = true } = {}) {
  stopStream();
  bridge.use(null);
  workspace.setMode("github");
  if (forget) {
    localStorage.removeItem(OPENCODE_KEY);
    state.opencode = { status: "off" };
  } else {
    state.opencode = { ...state.opencode, status: state.opencode.kind ? "stopped" : "off" };
  }
  renderOpenCode();
}

async function turnOffOpenCode() {
  const { kind, name } = state.opencode;
  disconnectOpenCode();
  setOpenCodeStatus("");
  if (kind === "codespace" && name) {
    // parar o Codespace economiza a cota do aluno
    codespaces.stop(name).catch(() => {});
    toast("Codespace desligado");
  } else {
    toast("OpenCode desconectado");
  }
  $("modal-opencode").hidden = true;
  if (state.repo) await openRepo(state.repo.fullName, state.repo.branch);
  else await terminal.attach();
}

/** Na volta ao vsx, reconecta sem gastar cota: só liga o que já está ligado. */
async function resumeOpenCode() {
  const saved = savedOpenCode();
  if (!saved) return renderOpenCode();
  state.opencode = { ...saved, status: "stopped" };
  renderOpenCode();

  try {
    if (saved.kind === "codespace") {
      const cs = await codespaces.get(saved.name);
      if (cs.state !== "Available") return;
    }
    const info = await attachBridge(saved.url, 0);
    if (info) await useBridge(info, saved);
  } catch {
    if (saved.kind === "codespace") {
      // o Codespace foi apagado: esquece a escolha
      localStorage.removeItem(OPENCODE_KEY);
      state.opencode = { status: "off" };
      renderOpenCode();
    }
  } finally {
    if (state.opencode.status !== "on") bridge.use(null);
  }
}

/* ----------------------------------------------------------------- stream */

let stream = null;

function startStream() {
  stopStream();
  stream = bridge.events(async (name, payload) => {
    if (name === "opencode") {
      terminal.handleEvent(payload);
    } else if (name === "git.status") {
      if (!state.repo || payload.repo !== state.repo.fullName) return;
      git.setStatus(payload);
      setDirtyMarks();
    } else if (name === "fs.changed") {
      if (payload.path) editor.refreshFromDisk(payload.path);
      await refreshFileList();
    }
  });
}

function stopStream() {
  stream?.close();
  stream = null;
}

/* -------------------------------------------------------------- shortcuts */

const MODALS = ["modal-connect", "modal-commit", "modal-opencode"];

function setupShortcuts() {
  window.addEventListener("keydown", (event) => {
    const inTerminal = event.target === $("terminal-input");

    if (event.key === "Escape") {
      const open = MODALS.filter((id) => !$(id).hidden);
      if (open.length) {
        for (const id of open) $(id).hidden = true;
        return;
      }
      if (inTerminal && terminal.busy) terminal.interrupt();
    }

    if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && inTerminal) {
      event.preventDefault();
      terminal.send();
    }
  });
}

/* ------------------------------------------------------------------ boot */

async function boot() {
  setupLayout({
    // o CodeMirror precisa se reajustar quando o espaço do editor muda
    onResize: () => editor.refresh(),
  });
  setupShortcuts();

  $("btn-oauth").addEventListener("click", login);
  $("btn-connect-cancel").addEventListener("click", () => ($("modal-connect").hidden = true));
  $("btn-user").addEventListener("click", () => {
    if (!state.user) openConnectModal();
  });
  $("btn-logout").addEventListener("click", logout);
  $("btn-save").addEventListener("click", () => editor.save());
  $("btn-sync").addEventListener("click", syncRepo);
  $("btn-new-file").addEventListener("click", createFile);
  $("branch-select").addEventListener("change", (event) => switchBranch(event.target.value));
  $("btn-commit").addEventListener("click", openCommitModal);
  $("btn-commit-send").addEventListener("click", sendCommit);
  $("btn-commit-cancel").addEventListener("click", () => ($("modal-commit").hidden = true));
  $("btn-opencode").addEventListener("click", openOpenCodeModal);
  $("btn-opencode-codespace").addEventListener("click", startCodespace);
  $("btn-opencode-local").addEventListener("click", startLocal);
  $("btn-opencode-off").addEventListener("click", turnOffOpenCode);
  $("btn-opencode-close").addEventListener("click", () => ($("modal-opencode").hidden = true));
  renderUser();
  renderOpenCode();

  // a página pode estar voltando da autorização do GitHub (?code=...)
  try {
    await finishLogin();
  } catch (err) {
    openConnectModal(err.message);
    return;
  }

  const token = getToken();
  if (!token) {
    openConnectModal();
    return;
  }

  try {
    await connectWithToken(token);
  } catch (err) {
    if (err.status === 401) {
      clearToken();
      openConnectModal("Sua conexão com o GitHub expirou. Conecte de novo.");
    } else {
      toast(err.message || "Não foi possível falar com o GitHub", "error");
    }
    return;
  }

  await resumeOpenCode();
}

boot();
