import { bridge, codespaces, github, workspace } from "./api.js";
import { bridgeUrlFor } from "./codespaces.js";
import {
  cancelHandoff,
  clearToken,
  completeHandoff,
  finishLogin,
  getToken,
  loginThroughApp,
  pendingHandoff,
  servedByBridge,
  startLogin,
  takeHandoffToken,
} from "./auth.js";
import { el, toast } from "./dom.js";
import { EditorPanel } from "./editor.js";
import { FileTree } from "./tree.js";
import { GitPanel } from "./git.js";
import { setupLayout } from "./layout.js";
import { RepoPanel } from "./repos.js";
import { Shell } from "./shell.js";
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

const shell = new Shell({
  screen: $("shell-screen"),
  offline: $("shell-offline"),
  keys: $("shell-keys"),
  getToken,
});

/**
 * Painel de baixo, como no VS Code: a aba "Terminal" (shell de verdade no
 * Codespace) e a aba "OpenCode" (conversa com o OpenCode instalado lá).
 */
const PANEL_KEY = "vsx.panel";

function showPanel(name) {
  const chat = name === "chat";
  $("tab-shell").classList.toggle("active", !chat);
  $("tab-chat").classList.toggle("active", chat);
  $("tab-shell").setAttribute("aria-selected", String(!chat));
  $("tab-chat").setAttribute("aria-selected", String(chat));
  $("shell-view").hidden = chat;
  $("chat-view").hidden = !chat;
  $("shell-actions").hidden = chat;
  $("chat-actions").hidden = !chat;
  localStorage.setItem(PANEL_KEY, name);
  if (chat) {
    // o aluno pode ter acabado de instalar o OpenCode no terminal
    if (bridge.online && !terminal.session) terminal.attach();
  } else {
    shell.fit();
    shell.focus();
  }
}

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

/** O vsx foi aberto pelo `npx` no computador do aluno (página servida pela ponte). */
let localApp = false;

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
    // o vsx local pede o login ao vsx publicado (o OAuth App só volta para lá)
    if (localApp) loginThroughApp();
    else await startLogin();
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

/** No vsx publicado: o vsx local pediu a conta do GitHub. Só com confirmação. */
function askHandoff(target, token) {
  $("handoff-text").textContent =
    `O vsx que você abriu neste computador (${target}) vai usar a sua conta do GitHub ` +
    `(${state.user?.login}). Continuar?`;
  $("btn-handoff-ok").onclick = () => completeHandoff(target, token);
  $("btn-handoff-cancel").onclick = () => {
    cancelHandoff();
    $("modal-handoff").hidden = true;
  };
  $("modal-handoff").hidden = false;
}

/* ----------------------------------------------------------- opencode */

/**
 * O OpenCode roda na ponte: no Codespace do aluno ou no computador dele.
 * A escolha do Codespace fica guardada neste navegador para a próxima visita.
 */
const OPENCODE_KEY = "vsx.opencode";

function savedOpenCode() {
  try {
    const saved = JSON.parse(localStorage.getItem(OPENCODE_KEY) || "null");
    return saved?.kind === "codespace" ? saved : null;
  } catch {
    return null;
  }
}

/** off · starting · on · stopped */
state.opencode = { status: "off", ...(savedOpenCode() || {}) };

function renderOpenCode() {
  const { status, kind } = state.opencode;
  const chip = $("btn-opencode");
  const machine = kind === "local" || localApp ? "Computador" : "Codespace";
  const labels = {
    off: [`${machine}: desligado`, "Ligar o Codespace (terminal e OpenCode)"],
    starting: [`${machine}: ligando…`, `${machine}: ligando`],
    on: [`${machine}: ligado`, `${machine} ligado: terminal e OpenCode prontos`],
    stopped: [`${machine}: parado`, `O ${machine.toLowerCase()} não está respondendo. Clique para ligar.`],
  };
  [chip.textContent, chip.title] = labels[status];
  chip.classList.toggle("online", status === "on");
  chip.classList.toggle("stale", status === "stopped");
  $("btn-ai").disabled = status !== "on";

  const busy = status === "starting";
  $("opencode-choices").hidden = localApp;
  $("btn-opencode-codespace").disabled = busy;
  $("btn-opencode-off").hidden = localApp || !kind || busy;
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
    openConnectModal("Conecte-se ao GitHub antes de ligar o Codespace.");
    return;
  }
  const { status, kind } = state.opencode;
  if (localApp) {
    setOpenCodeStatus(
      status === "on"
        ? "Ligado neste computador. Deixe aberto o terminal onde você rodou o npx."
        : "A ponte deste computador não respondeu. Confira o terminal onde você rodou o npx.",
      status !== "on",
    );
  } else if (status === "on") {
    setOpenCodeStatus(kind === "local" ? "Ligado neste computador." : "Ligado no seu Codespace.");
  } else if (status !== "starting") {
    setOpenCodeStatus("");
  }
  renderOpenCode();
  $("modal-opencode").hidden = false;
}

/** Ao trocar de modo, as alterações pendentes do modo direto se perderiam. */
function confirmDropPending() {
  const pending = workspace.pendingDirect;
  if (!pending) return true;
  return window.confirm(
    `Você tem ${pending} alteração(ões) ainda não enviada(s). Elas serão descartadas ao ligar o ` +
      "Codespace. Continuar mesmo assim? (Para guardar, cancele e faça Commit & Push antes.)",
  );
}

/**
 * Espera a ponte responder e passa a usá-la. No Codespace ela pode levar
 * alguns minutos para subir (criação do Codespace na primeira vez).
 * `onWait(segundos)` informa quanto tempo já passou.
 */
async function attachBridge(url, wait, onWait = () => {}) {
  bridge.use(url);
  const started = Date.now();
  const deadline = started + wait;
  for (;;) {
    onWait(Math.round((Date.now() - started) / 1000));
    const result = await bridge.check(url);
    if (result.ok) return result.info;
    if (result.status === 401 || result.status === 403) {
      throw new Error(result.error || "A ponte recusou a sua conta do GitHub.");
    }
    if (Date.now() > deadline) return null;
    await new Promise((resolve) => setTimeout(resolve, 4000));
  }
}

async function useBridge(info, saved, { persist = true } = {}) {
  if (persist) localStorage.setItem(OPENCODE_KEY, JSON.stringify(saved));
  state.opencode = { ...saved, status: "on" };
  bridge.online = true;
  workspace.setMode("bridge");
  renderOpenCode();
  startStream();
  shell.connect(bridge.url);
  if (state.repo) await openRepo(state.repo.fullName, state.repo.branch);
  else await terminal.attach();
  toast(saved.kind === "local" ? "Terminal pronto neste computador" : "Codespace ligado: o terminal está pronto", "success");
}

async function startCodespace() {
  if (!confirmDropPending()) return;
  state.opencode = { ...state.opencode, status: "starting" };
  renderOpenCode();
  setOpenCodeStatus("Procurando o seu Codespace…");
  try {
    const cs = await codespaces.ensure((text) => setOpenCodeStatus(text));
    const info = await attachBridge(cs.url, 6 * 60 * 1000, (seconds) =>
      setOpenCodeStatus(`Codespace ligado. Esperando o terminal ficar pronto… (${seconds} s)`),
    );
    if (!info) {
      throw new Error(
        "O Codespace ligou, mas a ponte do vsx não respondeu. Clique em “Desligar o Codespace”, " +
          "espere um minuto e ligue de novo.",
      );
    }
    await useBridge(info, { kind: "codespace", name: cs.name, url: cs.url });
    $("modal-opencode").hidden = true;
  } catch (err) {
    bridge.use(null);
    state.opencode = { ...state.opencode, status: state.opencode.kind ? "stopped" : "off" };
    renderOpenCode();
    setOpenCodeStatus(err.message, true);
  }
}

/** No vsx aberto pelo npx, a ponte é a própria página: liga sozinho. */
async function startLocalApp() {
  state.opencode = { kind: "local", status: "starting" };
  renderOpenCode();
  try {
    const info = await attachBridge(location.origin, 20 * 1000);
    if (!info) throw new Error("A ponte deste computador não respondeu.");
    await useBridge(info, { kind: "local", url: location.origin }, { persist: false });
  } catch (err) {
    bridge.use(null);
    state.opencode = { kind: "local", status: "stopped" };
    renderOpenCode();
    toast(err.message, "error");
  }
}

/** Volta para o modo direto. `forget` apaga a escolha guardada. */
function disconnectOpenCode({ forget = true } = {}) {
  stopStream();
  shell.disconnect();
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
    toast("Desconectado");
  }
  $("modal-opencode").hidden = true;
  if (state.repo) await openRepo(state.repo.fullName, state.repo.branch);
  else await terminal.attach();
}

/**
 * Na volta ao vsx, reconecta sem gastar cota: só usa o que já está ligado.
 * Num aparelho novo (do computador para o celular, por exemplo) não há nada
 * guardado: usa o Codespace do aluno que já estiver ligado.
 */
async function resumeOpenCode() {
  let saved = savedOpenCode();
  if (!saved) {
    try {
      const cs = await codespaces.find();
      if (cs?.state === "Available") saved = { kind: "codespace", name: cs.name, url: bridgeUrlFor(cs.name) };
    } catch {
      /* sem permissão de Codespaces ou sem rede: fica desligado */
    }
    if (!saved) return renderOpenCode();
  }
  state.opencode = { ...saved, status: "stopped" };
  renderOpenCode();

  try {
    const cs = await codespaces.get(saved.name);
    if (cs.state !== "Available") return;
    const info = await attachBridge(saved.url, 0);
    if (info) await useBridge(info, saved);
  } catch {
    // o Codespace foi apagado: esquece a escolha
    localStorage.removeItem(OPENCODE_KEY);
    state.opencode = { status: "off" };
    renderOpenCode();
  } finally {
    if (state.opencode.status !== "on") bridge.use(null);
  }
}

/* ------------------------------------------------------------- conta de IA */

/**
 * Conta de IA do OpenCode, sem sair do vsx: o OpenCode já traz modelos
 * gratuitos; aqui o aluno conecta o GitHub Copilot (login por código) ou
 * cola a chave de API de outro provedor. Quem guarda é o OpenCode da ponte.
 */
const AI_POPULAR = ["github-copilot", "openai", "anthropic", "google", "openrouter", "deepseek", "groq", "mistral", "xai"];
let aiProviders = [];
let aiAttempt = null;
let aiTimer = null;

function setAiError(message) {
  $("ai-error").textContent = message || "";
  $("ai-error").hidden = !message;
}

function stopAiPoll() {
  clearInterval(aiTimer);
  aiTimer = null;
  aiAttempt = null;
}

function currentAi() {
  return aiProviders.find((provider) => provider.id === $("ai-provider").value);
}

async function openAiModal() {
  if (state.opencode.status !== "on") {
    openOpenCodeModal();
    return;
  }
  stopAiPoll();
  setAiError("");
  $("ai-oauth-box").hidden = true;
  $("btn-ai-oauth").hidden = true;
  $("ai-key-box").hidden = true;
  $("ai-provider").replaceChildren();
  $("ai-provider-status").textContent = "carregando os provedores…";
  $("modal-ai").hidden = false;
  try {
    ({ providers: aiProviders } = await bridge.aiProviders());
    // o OpenCode conhece centenas de provedores: os mais usados vêm primeiro
    const option = (provider) =>
      new Option(`${provider.name}${provider.connected ? " · conectado" : ""}`, provider.id);
    const popular = AI_POPULAR.map((id) => aiProviders.find((p) => p.id === id)).filter(Boolean);
    const others = aiProviders.filter((p) => !AI_POPULAR.includes(p.id));
    for (const [label, list] of [
      ["Mais usados", popular],
      ["Outros provedores", others],
    ]) {
      if (!list.length) continue;
      const group = document.createElement("optgroup");
      group.label = label;
      group.append(...list.map(option));
      $("ai-provider").append(group);
    }
    renderAiProvider();
  } catch (err) {
    $("ai-provider-status").textContent = "";
    setAiError(err.message);
  }
}

function renderAiProvider() {
  stopAiPoll();
  setAiError("");
  $("ai-oauth-box").hidden = true;
  const provider = currentAi();
  if (!provider) return;
  $("ai-provider-status").textContent = provider.connected
    ? "Conectado: os modelos deste provedor já aparecem na lista do terminal."
    : "";
  const oauth = provider.oauth[0];
  $("btn-ai-oauth").hidden = !oauth;
  if (oauth) {
    $("btn-ai-oauth").textContent =
      provider.id === "github-copilot" ? "Entrar com o GitHub Copilot" : `Entrar com ${provider.name}`;
  }
  $("ai-key-box").hidden = !provider.key;
  $("ai-key").value = "";
}

async function aiConnected(provider) {
  stopAiPoll();
  $("modal-ai").hidden = true;
  toast(`${provider.name} conectado: escolha o modelo na lista do terminal`, "success");
  await terminal.attach();
}

async function aiConnectKey() {
  const provider = currentAi();
  const key = $("ai-key").value.trim();
  if (!provider || !key) return setAiError("Cole a chave de API do provedor.");
  setAiError("");
  $("btn-ai-key").disabled = true;
  try {
    await bridge.aiKey(provider.id, key);
    await aiConnected(provider);
  } catch (err) {
    setAiError(err.message);
  } finally {
    $("btn-ai-key").disabled = false;
  }
}

async function aiStartOAuth() {
  const provider = currentAi();
  if (!provider?.oauth[0]) return;
  setAiError("");
  $("btn-ai-oauth").disabled = true;
  try {
    const attempt = await bridge.aiOAuth(provider.id, provider.oauth[0].id);
    aiAttempt = { provider, id: attempt.attemptID, url: attempt.url };
    $("ai-oauth-box").hidden = false;
    $("ai-oauth-code").hidden = !attempt.code;
    $("ai-oauth-code").textContent = attempt.code || "";
    $("ai-oauth-code-input").hidden = attempt.mode !== "code";
    if (attempt.code) {
      navigator.clipboard?.writeText(attempt.code).catch(() => {});
      $("ai-oauth-text").textContent =
        "Clique no botão abaixo, cole este código (ele já foi copiado) e autorize. " +
        "A janela fecha e o vsx percebe sozinho.";
    } else {
      $("ai-oauth-text").textContent = attempt.instructions || "Clique no botão abaixo e autorize.";
    }
    if (attempt.mode !== "code") {
      aiTimer = setInterval(async () => {
        if (!aiAttempt) return;
        try {
          const status = await bridge.aiOAuthStatus(aiAttempt.provider.id, aiAttempt.id);
          if (status?.status === "complete") await aiConnected(aiAttempt.provider);
          else if (status?.status === "failed") {
            stopAiPoll();
            setAiError(status.message || "A autorização falhou. Tente de novo.");
          }
        } catch {
          /* tenta de novo no próximo ciclo */
        }
      }, 3000);
    }
  } catch (err) {
    setAiError(err.message);
  } finally {
    $("btn-ai-oauth").disabled = false;
  }
}

function aiOpenAuthorization() {
  if (aiAttempt?.url) window.open(aiAttempt.url, "vsx-ia", "width=720,height=760");
}

async function aiCompleteOAuth() {
  if (!aiAttempt) return;
  try {
    await bridge.aiOAuthComplete(aiAttempt.provider.id, aiAttempt.id, $("ai-oauth-answer").value.trim());
    await aiConnected(aiAttempt.provider);
  } catch (err) {
    setAiError(err.message);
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

const MODALS = ["modal-connect", "modal-commit", "modal-opencode", "modal-ai", "modal-handoff"];

function setupShortcuts() {
  window.addEventListener("keydown", (event) => {
    const inTerminal = event.target === $("terminal-input");

    if (event.key === "Escape") {
      const open = MODALS.filter((id) => !$(id).hidden);
      if (open.length) {
        for (const id of open) $(id).hidden = true;
        stopAiPoll();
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
  $("tab-shell").addEventListener("click", () => showPanel("shell"));
  $("tab-chat").addEventListener("click", () => showPanel("chat"));
  $("btn-shell-restart").addEventListener("click", () => shell.restart());
  $("btn-toggle-terminal").addEventListener("click", () => requestAnimationFrame(() => shell.fit()));
  showPanel(localStorage.getItem(PANEL_KEY) === "chat" ? "chat" : "shell");
  $("btn-opencode-codespace").addEventListener("click", startCodespace);
  $("btn-opencode-off").addEventListener("click", turnOffOpenCode);
  $("btn-opencode-close").addEventListener("click", () => ($("modal-opencode").hidden = true));
  $("btn-ai").addEventListener("click", openAiModal);
  $("ai-provider").addEventListener("change", renderAiProvider);
  $("btn-ai-oauth").addEventListener("click", aiStartOAuth);
  $("btn-ai-oauth-open").addEventListener("click", aiOpenAuthorization);
  $("btn-ai-oauth-complete").addEventListener("click", aiCompleteOAuth);
  $("btn-ai-key").addEventListener("click", aiConnectKey);
  $("btn-ai-close").addEventListener("click", () => {
    stopAiPoll();
    $("modal-ai").hidden = true;
  });

  localApp = await servedByBridge();
  if (localApp) takeHandoffToken();
  // no vsx publicado: um vsx local pode ter pedido a conta (?vsx_local=...)
  const handoff = localApp ? null : pendingHandoff();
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
    openConnectModal(handoff ? "Entre com o GitHub para usar o vsx deste computador." : "");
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

  if (handoff) {
    askHandoff(handoff, token);
    return;
  }
  if (localApp) await startLocalApp();
  else await resumeOpenCode();
}

boot();
