import "./guard.js"; // o primeiro: confere se a página e o código são da mesma versão
import { bridge, codespaces, github, workspace } from "./api.js";
import { bridgeUrlFor } from "./codespaces.js";
import {
  cancelHandoff,
  clearToken,
  completeHandoff,
  finishLogin,
  getToken,
  handoffKind,
  loginThroughApp,
  pendingHandoff,
  servedByBridge,
  startLogin,
  takeHandoffToken,
} from "./auth.js";
import { el, repoMark, toast } from "./dom.js";
import { CONFIG, isLoginApp } from "./config.js";
import { fromBase64, isPacked, pack, packedBase64, unpack } from "./binary.js";
import { NO_INTERNET, isOffline, stopOffline } from "./net.js";
import { DRAFT_NAME } from "./draft.js";
import { EXAMPLES } from "./examples.js";
import { downloadExample, setupExamples } from "./examples-screen.js";
import { install, isMissing, languageOf, uninstall } from "./languages.js";
import { setupLanguages } from "./languages-screen.js";
import { EditorPanel } from "./editor.js";
import { FileTree } from "./tree.js";
import { GitPanel } from "./git.js";
import { setupLayout } from "./layout.js";
import { setupPwa } from "./pwa.js";
import { VERSION, checkForUpdate, updateApp } from "./version.js";
import { setupPullToRefresh } from "./pull.js";
import { currentIdentity, finishSplash, playSplash, setIdentity } from "./identity.js";
import { RepoPanel } from "./repos.js";
import { releaseBack, setupBack } from "./back.js";
import { Runner } from "./run.js";
import { isDatabasePath, setupDatabase } from "./database-screen.js";
import { setupRepoAdmin } from "./repo-admin.js";
import { Shell } from "./shell.js";
import { Terminal } from "./terminal.js";
import { setupViewport } from "./viewport.js";
import { setupDock } from "./dock.js";
import { setupExpand } from "./expand.js";
import { ask, choose, setupDialog } from "./dialog.js";
import { setupHold } from "./hold.js";
import { zip } from "./zip.js";

const $ = (id) => document.getElementById(id);

/* -------------------------------------------------------------- carregando */

/**
 * Mostra que algo está em andamento: a faixa embaixo da barra superior corre
 * e, se houver, o botão que disparou o processo troca o ícone por um anel.
 */
let running = 0;

async function busy(task, button = null) {
  running += 1;
  $("progress").hidden = false;
  const wasDisabled = button?.disabled;
  if (button) {
    button.classList.add("loading");
    button.disabled = true;
  }
  try {
    return await (typeof task === "function" ? task() : task);
  } finally {
    running -= 1;
    $("progress").hidden = running > 0 ? false : true;
    if (button) {
      button.classList.remove("loading");
      button.disabled = wasDisabled;
    }
  }
}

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
  onSelect: (repo) => {
    if (stopOffline()) return;
    // celular: a lista se dobra e os arquivos do repositório aparecem
    dock?.fold(["panel-repos"], $("panel-files"));
    openRepo(repo.fullName);
  },
});

/*
 * Dois toques no arquivo: abre com o editor expandido e o cursor no código. O
 * primeiro já abre (e, no celular, a árvore sai do lugar e o código ocupa a
 * tela); o segundo, logo depois e no mesmo ponto, expande e segue para o
 * código, que fica com o foco (no celular, o teclado sobe).
 */
let openedAt = null;
for (const type of ["touchstart", "mousedown"]) {
  document.addEventListener(
    type,
    (event) => {
      if (!openedAt) return;
      const point = event.touches?.[0] || event;
      const near = Math.hypot(point.clientX - openedAt.x, point.clientY - openedAt.y) < 40;
      const soon = performance.now() - openedAt.at < 450;
      // tocar logo em outro arquivo da lista é só abrir o outro (os dois toques são no mesmo)
      const row = event.target.closest?.(".tree-row");
      const same = !row || row.dataset.path === openedAt.path;
      openedAt = null;
      if (!near || !soon || !same) return;
      if (!document.documentElement.classList.contains("editor-max")) $("btn-expand").click();
      // o foco vai para o código depois do clique deste toque (no computador ele cai na árvore)
      const focus = () => setTimeout(() => editor.cm.focus(), 0);
      document.addEventListener("click", focus, { once: true, capture: true });
      setTimeout(focus, 350);
    },
    { capture: true, passive: true },
  );
}

const tree = new FileTree({
  container: $("file-tree"),
  emptyNode: $("tree-empty"),
  onOpen: (path, event) => {
    editor.open(path);
    if (isDatabasePath(path)) return; // abre por cima: ao voltar, a árvore continua no lugar
    if (event?.isTrusted) openedAt = { path, at: performance.now(), x: event.clientX, y: event.clientY };
    // celular: Repositórios e Arquivos se dobram e a tela vai para o editor
    dock?.fold(["panel-repos", "panel-files"], $("editor-area"));
  },
  // na raiz de Local só há projetos; os arquivos ficam dentro deles
  onNewFile: (folder) => (state.repo?.local && !folder ? createProject() : createFile(folder)),
});

const editor = new EditorPanel({
  onDatabase: (path) => database.open(path),
  host: $("editor-host"),
  emptyNode: $("editor-empty"),
  preview: {
    container: $("markdown-view"),
    body: $("markdown-body"),
  },
  previewToggle: $("btn-markdown-view"),
  runButton: $("btn-run"),
  installButton: $("btn-install"),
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

/* Executar: no navegador, sem precisar do Codespace */
const runner = new Runner({
  overlay: $("runner"),
  frame: $("runner-frame"),
  closeButton: $("btn-runner-close"),
  errorBar: $("runner-error"),
  // o que está no editor vale mais que o salvo: o aluno testa antes de salvar
  readText: async (path) => {
    const tab = editor.tabs.find((item) => item.path === path);
    if (tab) return tab.content;
    const file = await workspace.readFile(path);
    if (file.binary) throw new Error(`${path} não é um arquivo de texto`);
    return file.content ?? "";
  },
  // em Local, cada pasta da raiz é um projeto: "/style.css" é o dele
  rootOf: (path) => (state.repo?.local ? path.split("/")[0] : ""),
  readBase64: async (path) => {
    if (state.repo.local) {
      const content = workspace.draft.get(path);
      if (!isPacked(content)) throw new Error(`${path} não está em Local`);
      return packedBase64(content);
    }
    return github.getBase64(state.repo.fullName, workspace.sourceOf(path), state.repo.branch);
  },
  // os outros arquivos que o programa pode importar ou abrir
  readProject: async (path, ext) => {
    const folder = state.repo?.local ? path.split("/")[0] : path.split("/").slice(0, -1).join("/");
    const data = ["js", "html", "css", "json", "txt", "csv", "dat", "xml", "yml", "yaml", "db", "sqlite", "sqlite3"];
    const wanted = new RegExp(`\\.(${[...ext, ...data].join("|")})$`, "i");
    const paths = workspace
      .localFiles()
      .map((file) => file.path)
      .filter((item) => (!folder || item.startsWith(`${folder}/`)) && (state.repo?.local || wanted.test(item)) && !/(^|\/)node_modules\//.test(item))
      .slice(0, state.repo?.local ? 500 : 40); // no GitHub, cada arquivo é um pedido
    const read = async (item) => {
      try {
        return [item, await runner.readData(item)];
      } catch {
        return null;
      }
    };
    return Object.fromEntries((await Promise.all(paths.map(read))).filter((entry) => entry && entry[1] !== null));
  },
  readData: async (path) => {
    const tab = editor.tabs.find((item) => item.path === path);
    if (tab) return tab.content;
    if (!workspace.localFiles().some((file) => file.path === path)) return null;
    const file = await workspace.readFile(path);
    if (!file.binary) return file.content ?? "";
    return isPacked(file.content) ? unpack(file.content) : fromBase64(await runner.readBase64(path));
  },
  saveFiles: async (files) => {
    const kept = Object.entries(files).filter(([path]) => !editor.isDirty(path)); // o que o aluno está escrevendo vale mais
    workspace.storeFiles(Object.fromEntries(kept.map(([path, data]) => [path, data === null ? null : pack(data)])));
    await refreshFileList();
    for (const [path, data] of kept) {
      if (data === null) editor.close(path);
      else editor.refreshFromDisk(path);
    }
    await refreshStatus();
  },
  onError: (message) => toast(message, "error"),
});

/* Banco de dados: os arquivos .db, .sqlite e .sqlite3 abrem nesta tela */
const database = setupDatabase({
  read: (path) => workspace.readBytes(path),
  save: async (path, bytes) => {
    await workspace.writeBytes(path, bytes);
    await refreshStatus();
  },
  idOf: (path) => `${state.repo?.local ? "Local" : state.repo?.fullName}:${path}`,
});

/* Linguagens: a tela do menu da conta e o botão Instalar sobre o código */
async function installLanguage(lang) {
  try {
    if (!(await install(lang))) return; // cancelou
  } catch (err) {
    toast(err.message, "error");
    return;
  }
  const example = EXAMPLES[lang.id];
  let added = false;
  try {
    added = workspace.addExample(example);
  } catch {
    /* sem espaço para o exemplo: a linguagem foi instalada do mesmo jeito */
  }
  if (added && state.repo?.local) {
    await refreshFileList();
    tree.openFolder(example.folder);
  }
  toast(
    added
      ? `${lang.name} instalado. Há um exemplo em Local, na pasta ${example.folder}.`
      : `${lang.name} instalado. Abra um arquivo .${lang.ext[0]} e toque em Executar.`,
    "success",
  );
}
const languages = setupLanguages({
  onInstall: installLanguage,
  onRemove: async (lang) => {
    try {
      await uninstall(lang);
      toast(`${lang.name} removido deste aparelho`, "success");
    } catch {
      toast(`Não foi possível remover ${lang.name}`, "error");
    }
  },
  // as que já vêm no vsx: o toque leva aos Exemplos dela
  onExamples: (lang) => {
    if (stopOffline()) return;
    $("modal-languages").hidden = true;
    examples.open(lang.id);
  },
  exampleIds: () => examples.ids(),
});

/* Exemplos: os projetos do menu da conta, baixados para Local */
const examples = setupExamples({
  inLocal: (folder) => workspace.inLocal(folder),
  onDownload: async (item) => {
    let folder = item.folder;
    try {
      const files = await busy(downloadExample(item));
      // já existe: pode ter o que o aluno mudou, então o novo ganha um número
      for (let n = 2; workspace.inLocal(folder); n++) folder = `${item.folder}${n}`;
      workspace.addExample({ folder, files });
    } catch (err) {
      toast(err.message || "Não foi possível baixar o exemplo", "error");
      return false;
    }
    if (!state.repo?.local) {
      toast(`Exemplo guardado em Local, na pasta ${folder}. Feche o repositório para abrir.`, "success");
      return true;
    }
    await refreshFileList();
    tree.openFolder(folder);
    dock?.fold(["panel-repos", "panel-files"], $("editor-area"));
    await editor.open(`${folder}/${item.open}`);
    const lang = languageOf(item.open);
    toast(
      isMissing(lang) ? `${folder} está em Local. Para executar, toque em Instalar ${lang.name}.` : `${folder} está em Local. Toque em Executar.`,
      "success",
    );
    return true;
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
  formsNode: $("terminal-forms"),
  questionModal: $("modal-question"),
  questionBody: $("question-body"),
  permissionsNode: $("terminal-permissions"),
  endButton: $("btn-chat-end"),
  // o rascunho fica no aparelho: o OpenCode, no Codespace, não o enxerga
  getSession: () => (state.repo?.local ? null : state.repo),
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
 * Com o Codespace desligado o painel fica recolhido, e tocar nele abre a janela
 * para ligar. A aba OpenCode só existe se ele for a IA escolhida.
 */
const PANEL_KEY = "vsx.panel";

/** Controle dos painéis expansíveis e da tela do celular (montados no boot). */
let layout = null;
let screenView = null;
let dock = null;

/** Abre o painel de baixo se ele estiver recolhido (clicar na aba já basta). */
function expandTerminal() {
  if (layout?.isCollapsed("terminal")) {
    layout.toggle("terminal");
    requestAnimationFrame(() => shell.fit());
  }
}

function showPanel(name, { expand = true } = {}) {
  const chat = name === "chat" && !$("tab-chat").hidden;
  if (expand) expandTerminal();
  $("tab-shell").classList.toggle("active", !chat);
  $("tab-chat").classList.toggle("active", chat);
  $("tab-shell").setAttribute("aria-selected", String(!chat));
  $("tab-chat").setAttribute("aria-selected", String(chat));
  $("shell-view").hidden = chat;
  $("chat-view").hidden = !chat;
  $("shell-actions").hidden = chat;
  $("chat-actions").hidden = !chat;
  if (expand) localStorage.setItem(PANEL_KEY, name);
  if (chat) {
    // o aluno pode ter acabado de instalar o OpenCode no terminal
    if (expand && bridge.online && !terminal.session) terminal.attach();
    requestAnimationFrame(() => terminal.updateEndButton());
  } else {
    shell.fit();
    // no celular, focar o terminal abriria o teclado sem o aluno pedir
    if (expand && !matchMedia("(pointer: coarse)").matches) shell.focus();
  }
  screenView?.refreshKeys();
}

/** Clique numa aba: sem o Codespace ligado, abre a janela para ligar. */
function openPanel(name) {
  if (state.opencode.status !== "on") return openOpenCodeModal();
  showPanel(name);
}

/** Recolhe e prende o painel sem o Codespace, e mostra só as abas que valem. */
function renderPanels() {
  if (!layout) return;
  const on = state.opencode.status === "on";
  const chat = on && (localApp || savedAi() === "opencode");
  const changed = $("tab-chat").hidden === chat;
  $("tab-chat").hidden = !chat;
  layout.lock("terminal", !on);
  // a aba OpenCode apareceu (volta para a última usada) ou sumiu (fica o Terminal)
  if (changed) showPanel(chat ? localStorage.getItem(PANEL_KEY) : "shell", { expand: false });
  screenView?.refreshKeys();
  dock?.render();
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

/** O que muda na tela quando o projeto aberto é o rascunho deste aparelho. */
function renderDraftState() {
  const local = Boolean(state.repo?.local);
  $("btn-draft").classList.toggle("active", local);
  $("repo-empty").textContent = local ? DRAFT_NAME : "Nenhum repositório aberto";
  $("repo-empty").classList.toggle("local", local); // na pílula, como um repositório (sem o x)
  $("btn-new-folder").hidden = !local; // no GitHub não existe pasta vazia
  // o terminal do Codespace não enxerga o rascunho: nele, o Executar fica sempre
  editor.setCanRun(local || state.opencode?.status !== "on");
}

/** Abre o rascunho: criar, editar e executar sem conta e sem o Codespace. */
function openDraft() {
  clearRepo();
  if (repos.active) repos.setActive(null);
  const result = workspace.openDraft();
  state.repo = { ...result.repo };
  state.files = result.files;
  tree.emptyNode.textContent = "Nenhum projeto em Local. Toque em ＋, ao lado de Local, para criar o primeiro.";
  tree.root = DRAFT_NAME;
  tree.rootMark = { local: true };
  tree.rootAdd = "Criar projeto em Local";
  tree.setFiles(state.files, workspace.localFolders());
  const projects = workspace.projects();
  if (projects.length === 1) tree.openFolder(projects[0]); // só um: já aberto
  $("files-count").textContent = `${state.files.length} arquivos`;
  $("btn-commit").disabled = false;
  $("btn-commit").title = "Guardar os arquivos de Local num repositório do GitHub";
  renderDraftState();
  terminal.attach();
}

/** Arquivos do repositório aberto que se perderiam ao fechar (os de Local ficam guardados). */
function unsentFiles() {
  const unsaved = new Set();
  if (!state.repo || state.repo.local) return unsaved;
  for (const tab of editor.tabs) if (tab.dirty) unsaved.add(tab.path);
  if (workspace.pendingDirect) for (const path of workspace.changes.keys()) unsaved.add(path);
  return unsaved;
}

/**
 * Fecha o repositório e volta ao rascunho, com os arquivos como estavam. O que
 * não foi enviado do repositório se perderia: pergunta antes.
 */
async function closeRepo() {
  if (!state.repo || state.repo.local) return;
  const name = state.repo.fullName;
  const unsaved = unsentFiles();
  if (unsaved.size) {
    const ok = await ask({
      title: "Alterações não enviadas",
      text:
        `${unsaved.size} arquivo(s) de ${name} têm alterações que não foram para o GitHub e serão perdidas. ` +
        "Para guardar, cancele, salve e faça Commit & Push antes.",
      confirmLabel: "Fechar sem enviar",
      danger: true,
    });
    if (!ok) return;
  }
  dock?.fold(["panel-repos"], $("panel-files"));
  openDraft();
  toast(`${name} fechado. Os arquivos de Local voltaram.`, "success");
}

/** O rascunho não se perde ao sair da página, conectar a conta ou abrir um repositório. */
async function keepDraft() {
  if (!state.repo?.local) return;
  try {
    await editor.saveAll();
    updateSaveButton();
  } catch (err) {
    toast(err.message, "error");
  }
}

/**
 * O Commit & Push do rascunho: cria um repositório e leva os arquivos de um
 * projeto para lá, sem a pasta dele (o index.html fica na raiz, como o GitHub
 * Pages espera). O projeto continua no aparelho.
 */
let publishingDraft = null;
async function draftToGithub() {
  if (stopOffline()) return;
  if (!(await confirmSave())) return;
  if (!state.user) {
    openConnectModal("Para guardar os arquivos de Local no GitHub, conecte a sua conta. Eles continuam aqui quando você voltar.");
    return;
  }
  const projects = workspace.projects().filter((name) => workspace.filesUnder(name).length);
  if (!projects.length) return toast("Crie um arquivo num projeto de Local antes de enviar.", "error");
  const project =
    projects.length === 1
      ? projects[0]
      : await choose({
          title: "Qual projeto enviar?",
          text: "Cada projeto de Local vira um repositório no GitHub.",
          options: projects.map((name) => ({ id: name, label: name, icon: "i-files" })),
        });
  if (!project) return;
  repoAdmin.openNew();
  publishingDraft = new Map(
    workspace.filesUnder(project).map((path) => [path.slice(project.length + 1), workspace.draft.get(path)]),
  );
}

/* ---------------------------------------------------------- passos ao abrir */

/**
 * Três janelas em sequência: conectar ao GitHub, abrir um repositório e ligar o
 * Codespace. Cada uma mostra o próprio carregamento e tem "Agora não". Desde a
 * 2.39.1 a abertura do vsx não as mostra: começam quando o aluno pede para
 * conectar. `guiding` é o passo atual (0: fora dos passos).
 */
let guiding = 0;
const STEP_TITLES = { 1: "Conectar ao GitHub", 2: "Abrir um repositório", 3: "Ligar o Codespace" };

function showSteps(step, { loading = "", error = "" } = {}) {
  guiding = step;
  $("steps-count").textContent = `Passo ${step} de 3`;
  $("steps-title").textContent = STEP_TITLES[step];
  $("steps-loading").hidden = !loading;
  $("steps-loading-text").textContent = loading;
  $("steps-choose").hidden = Boolean(loading);
  $("btn-step-new").hidden = Boolean(loading);
  $("steps-error").textContent = error;
  $("steps-error").hidden = !error;
  $("modal-steps").hidden = false;
}

function endSteps() {
  guiding = 0;
  $("modal-steps").hidden = true;
}

/** Passo 2: escolher um repositório da conta, ou criar o primeiro. */
function stepRepo(error = "") {
  showSteps(2, { error });
  const list = repos.repos;
  $("steps-text").textContent = list.length
    ? "É a pasta do seu projeto no GitHub. Escolha uma ou crie outra. Em “Agora não”, você continua em Local."
    : "É a pasta do seu projeto no GitHub. Você ainda não tem nenhuma: crie a primeira. Em “Agora não”, você continua em Local.";
  $("steps-repos").replaceChildren(
    ...list.map((repo) =>
      el("button", { class: "step-repo", onclick: () => pickRepo(repo.fullName) }, [
        repoMark({ private: repo.private }),
        el("span", { class: "step-repo-text" }, [
          el("b", { text: repo.name }),
          el("small", { text: [repo.owner, repo.private ? "privado" : "público"].join(" · ") }),
        ]),
      ]),
    ),
  );
}

async function pickRepo(fullName) {
  if (isOffline()) return stepRepo(NO_INTERNET);
  showSteps(2, { loading: `Abrindo ${fullName}…` });
  // a reconexão com o Codespace muda de onde vêm os arquivos: termina antes de abrir
  if (resuming) await resuming;
  dock?.fold(["panel-repos"], $("panel-files"));
  await openRepo(fullName);
  if (!guiding) return;
  if (state.repo?.fullName !== fullName) return stepRepo(`Não foi possível abrir ${fullName}. Tente de novo ou escolha outro.`);
  await stepCodespace();
}

/** Passo 3: a janela de ligar o Codespace, se ele ainda não estiver ligado. */
async function stepCodespace() {
  showSteps(3, { loading: "Verificando o Codespace…" });
  if (resuming) await resuming;
  if (!guiding) return; // fechou enquanto carregava
  endSteps();
  if (state.opencode.status !== "on" && state.opencode.status !== "starting") openOpenCodeModal({ step: true });
}

/** "Agora não": sem conta, os outros passos não existem; no 2, segue para o 3. */
function skipStep() {
  if (guiding === 2 && $("steps-loading").hidden) return stepCodespace();
  endSteps();
}

function openRepo(fullName, branch) {
  return busy(() => loadRepo(fullName, branch));
}

async function loadRepo(fullName, branch) {
  await keepDraft();
  // enquanto o repositório carrega, os arquivos do rascunho não podem ser tocados
  if (state.repo?.local) clearRepo(`Abrindo ${fullName}...`);
  repos.setActive(fullName);
  toast(`Abrindo ${fullName}...`);

  try {
    const result = await workspace.open(fullName, branch);
    state.repo = { ...result.repo, branch: result.branch };
    state.files = result.files;

    renderDraftState();
    $("repo-chip").hidden = false;
    $("repo-empty").hidden = true;
    $("repo-owner").textContent = `${fullName.split("/")[0]}/`;
    $("repo-name").textContent = fullName.split("/")[1];
    const listed = repos.repos.find((repo) => repo.fullName === fullName);
    $("btn-repo-settings").classList.toggle("published", Boolean(listed?.hasPages));
    await renderBranches(result.branch);

    $("btn-sync").disabled = false;
    $("btn-repo-settings").disabled = false;
    const canWrite = result.permissions?.push !== false;
    $("btn-commit").disabled = !canWrite;
    $("btn-commit").title = canWrite
      ? "Criar commit e enviar ao GitHub"
      : "Você não tem permissão de escrita neste repositório";

    // repositório vazio: a árvore explica como começar
    tree.emptyNode.textContent = result.empty
      ? "Repositório vazio. Toque em ＋, ao lado do nome dele, para criar o primeiro arquivo (por exemplo, index.html)."
      : "Nenhum arquivo neste branch";
    tree.root = fullName.split("/")[1];
    tree.rootMark = { private: Boolean(repos.repos.find((repo) => repo.fullName === fullName)?.private) };
    tree.setFiles(state.files);
    tree.setSelected(null);
    $("files-count").textContent = `${state.files.length} arquivos`;

    git.setStatus({ entries: result.status || [] });
    setDirtyMarks();

    editor.closeAll();
    if (result.empty) toast(`${fullName} está vazio: crie o primeiro arquivo com ＋`, "success");
    await terminal.attach();
  } catch (err) {
    // nada do repositório anterior fica na tela: limpa e explica o que houve
    clearRepo(`Não foi possível abrir ${fullName}. ${err.message || ""}`.trim());
    toast(err.message || "Não foi possível abrir o repositório", "error");
  }
}

/** Volta ao estado "nenhum repositório aberto"; `message` vai para a árvore. */
function clearRepo(message = "Selecione um repositório") {
  state.repo = null;
  state.files = [];
  editor.closeAll();
  tree.emptyNode.textContent = message;
  tree.root = null;
  tree.rootAdd = "";
  tree.setFiles([]);
  git.setStatus({ entries: [] });
  setDirtyMarks();
  $("repo-chip").hidden = true;
  $("repo-empty").hidden = false;
  $("files-count").textContent = "";
  $("btn-sync").disabled = true;
  $("btn-commit").disabled = true;
  $("btn-repo-settings").disabled = true;
  $("btn-repo-settings").classList.remove("published");
  renderDraftState();
}

function syncRepo() {
  if (stopOffline()) return;
  return busy(pullRepo, $("btn-sync"));
}

async function pullRepo() {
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
  if (stopOffline()) {
    $("branch-select").value = state.repo.branch;
    return;
  }
  toast(`Trocando para ${branch}...`);
  try {
    const result = await busy(workspace.open(state.repo.fullName, branch));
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

/** Cria um arquivo; `folder` vem do ＋ da pasta (vazia: a raiz do projeto). */
async function createFile(folder = "") {
  const where = folder ? `Na pasta ${folder}.` : `Em ${state.repo.fullName}.`;
  const name = await ask({
    title: "Novo arquivo",
    text: `${where} Termine com o tipo, como .html, .js ou .py (veja todos em Linguagens, no menu da conta).${folder ? "" : " Use / para criar dentro de uma pasta."}`,
    input: { label: "Nome do arquivo", placeholder: "ex.: pagina.html" },
    confirmLabel: "Criar",
  });
  if (!name) return;
  try {
    const typed = folder ? `${folder}/${name.trim()}` : name.trim();
    const { path } = await busy(workspace.createFile(typed, ""));
    toast(`Arquivo criado: ${path}`, "success");
    await refreshFileList();
    await refreshStatus(); // o arquivo novo entra em "Alterações" e no próximo commit
    editor.open(path);
  } catch (err) {
    toast(err.message || "Não foi possível criar o arquivo", "error");
  }
}

/** O ＋ da raiz de Local: um projeto novo, já com o próximo nome. */
async function createProject() {
  const name = await ask({
    title: "Novo projeto",
    text: "Cada projeto é uma pasta em Local, com os arquivos dele dentro.",
    input: { label: "Nome do projeto", value: workspace.nextProject() },
    confirmLabel: "Criar",
  });
  if (name) await addFolder(name);
}

/** Cria uma pasta em Local: um projeto, na raiz, ou uma pasta dentro de um. */
async function createFolder() {
  if (!state.repo?.local) return;
  const answer = await ask({
    title: "Nova pasta",
    text: "Escolha onde ela vai ficar e escreva o nome.",
    folders: { root: DRAFT_NAME, list: tree.allFolders() },
    input: { label: "Nome da pasta", placeholder: "ex.: imagens", rootValue: workspace.nextProject() },
    confirmLabel: "Criar",
  });
  if (answer) await addFolder([answer.folder, answer.value].filter(Boolean).join("/"));
}

async function addFolder(wanted) {
  try {
    const { path } = await workspace.createFolder(wanted);
    await refreshFileList();
    tree.openFolder(path);
    toast(`Pasta criada: ${path}. Toque no ＋ dela para criar um arquivo dentro.`, "success");
  } catch (err) {
    toast(err.message || "Não foi possível criar a pasta", "error");
  }
}

/* ------------------------------------------- segurar: renomear e remover */

/** Pressionar e segurar um arquivo ou uma pasta. */
async function fileMenu({ path, kind }) {
  const share = canShareFiles();
  const zipped = kind === "folder" ? " (.zip)" : "";
  const action = await choose({
    title: path.split("/").pop(),
    text: kind === "folder" ? "Pasta" : "Arquivo",
    options: [
      share
        ? { id: "share", label: `Compartilhar${zipped}`, icon: "i-send" }
        : { id: "share", label: `Baixar${zipped}`, icon: "i-download" },
      kind === "folder" ? { id: "import", label: "Importar arquivos", icon: "i-upload" } : null,
      { id: "rename", label: "Renomear", icon: "i-edit" },
      { id: "remove", label: "Remover", icon: "i-trash", danger: true },
    ].filter(Boolean),
  });
  if (action === "share") await shareFile(path, kind);
  if (action === "import") await importInto(path);
  if (action === "rename") await renamePath(path, kind);
  if (action === "remove") await removePath(path, kind);
}

/** Os arquivos escolhidos no aparelho (nenhum, se desistir). */
function pickFiles() {
  return new Promise((resolve) => {
    const input = el("input", { type: "file", multiple: true, hidden: true });
    const done = (files) => {
      input.remove();
      resolve(files);
    };
    input.addEventListener("change", () => done([...input.files]));
    input.addEventListener("cancel", () => done([]));
    document.body.append(input);
    input.click();
  });
}

/** Texto (UTF-8, sem bytes nulos) entra como texto e abre no editor; o resto, como binário. */
function asText(bytes) {
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return text.includes("\0") ? null : text;
  } catch {
    return null;
  }
}

/** Segurar uma pasta › Importar arquivos: copia do aparelho para dentro dela. */
async function importInto(folder) {
  const files = await pickFiles();
  if (!files.length) return;
  const existing = new Set(workspace.localFiles().map((file) => file.path));
  const repeated = files.filter((file) => existing.has(`${folder}/${file.name}`));
  if (repeated.length) {
    const ok = await ask({
      title: repeated.length === 1 ? "Substituir o arquivo?" : "Substituir os arquivos?",
      text: `Já existe em ${folder}: ${repeated.map((file) => file.name).join(", ")}. O que está lá será trocado pelo arquivo importado.`,
      confirmLabel: "Substituir",
      danger: true,
    });
    if (!ok) return;
  }
  try {
    await busy(
      (async () => {
        for (const file of files) {
          const path = `${folder}/${file.name}`;
          const bytes = new Uint8Array(await file.arrayBuffer());
          const text = asText(bytes);
          if (text === null) await workspace.writeBytes(path, bytes);
          else if (existing.has(path)) await workspace.writeFile(path, text);
          else await workspace.createFile(path, text);
        }
      })(),
    );
    await refreshFileList();
    await refreshStatus(); // no GitHub, entram nas alterações do próximo commit
    toast(files.length === 1 ? `Importado: ${folder}/${files[0].name}` : `${files.length} arquivos importados para ${folder}`, "success");
  } catch (err) {
    toast(err.message || "Não foi possível importar", "error");
  }
}

/** No celular, compartilhar (WhatsApp, Drive, e-mail...); no computador, baixar. */
function canShareFiles() {
  if (!matchMedia("(pointer: coarse)").matches || !navigator.canShare) return false;
  try {
    return navigator.canShare({ files: [new File(["vsx"], "vsx.txt", { type: "text/plain" })] });
  } catch {
    return false;
  }
}

const SHARE_TYPES = {
  html: "text/html",
  htm: "text/html",
  css: "text/css",
  csv: "text/csv",
  txt: "text/plain",
  md: "text/plain",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  pdf: "application/pdf",
  mp3: "audio/mpeg",
  mp4: "video/mp4",
  zip: "application/zip",
};
const typeOf = (name) => SHARE_TYPES[name.split(".").pop().toLowerCase()] || "text/plain";

/** O arquivo, ou a pasta inteira num .zip, para baixar ou compartilhar. */
async function shareFile(path, kind) {
  const name = path.split("/").pop();
  try {
    let file;
    if (kind === "folder") {
      const paths = workspace.filesUnder(path);
      if (!paths.length) return toast("A pasta está vazia: não há o que enviar", "error");
      const entries = await busy(
        Promise.all(paths.map(async (item) => ({ name: `${name}/${item.slice(path.length + 1)}`, bytes: await workspace.readBytes(item) }))),
      );
      file = new File([await zip(entries)], `${name}.zip`, { type: "application/zip" });
    } else {
      file = new File([await busy(workspace.readBytes(path))], name, { type: typeOf(name) });
    }
    if (canShareFiles() && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: file.name });
        return;
      } catch (err) {
        if (err.name === "AbortError") return; // desistiu de compartilhar
        // o navegador não deixou (tipo de arquivo ou demora): baixa
      }
    }
    download(file);
    toast(`Baixado: ${file.name}`, "success");
  } catch (err) {
    toast(err.message || "Não foi possível preparar o arquivo", "error");
  }
}

function download(file) {
  const url = URL.createObjectURL(file);
  const link = el("a", { href: url, download: file.name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function renamePath(path, kind) {
  const old = path.split("/").pop();
  const dot = kind === "file" ? old.lastIndexOf(".") : 0;
  const name = await ask({
    title: kind === "folder" ? "Renomear pasta" : "Renomear arquivo",
    text: "Se uma página usa este nome, como em um link ou uma imagem, troque lá também.",
    input: { label: "Nome novo", value: old, select: dot > 0 ? dot : old.length },
    confirmLabel: "Renomear",
  });
  if (!name || name === old) return;
  try {
    const wasOpen = kind === "folder" && tree.expanded.has(path);
    const to = await busy(workspace.rename(path, name));
    editor.rename(path, to);
    await refreshFileList();
    if (wasOpen) tree.openFolder(to);
    tree.setSelected(editor.activePath);
    await refreshStatus();
    toast(`Agora se chama ${name}`, "success");
  } catch (err) {
    toast(err.message || "Não foi possível renomear", "error");
  }
}

async function removePath(path, kind) {
  const inside = kind === "folder" ? workspace.filesUnder(path).length : 0;
  const what = inside ? `${path}, com ${inside} arquivo(s) dentro,` : path;
  const ok = await ask({
    title: kind === "folder" ? "Remover pasta" : "Remover arquivo",
    text: state.repo.local
      ? `${what} será apagado deste aparelho. Não dá para desfazer.`
      : `${what} sai do projeto agora, e do GitHub no próximo Commit & Push.`,
    confirmLabel: "Remover",
    danger: true,
  });
  if (!ok) return;
  try {
    await busy(workspace.remove(path));
    editor.closeUnder(path);
    toast(`Removido: ${path}`, "success");
  } catch (err) {
    toast(err.message || "Não foi possível remover", "error");
  }
  await refreshFileList();
  tree.setSelected(editor.activePath);
  await refreshStatus();
}

/** Pressionar e segurar um repositório. Só quem administra pode renomear e apagar. */
async function repoMenu(fullName) {
  const repo = repos.repos.find((item) => item.fullName === fullName);
  if (!repo || stopOffline()) return;
  const { admin } = repo.permissions;
  const action = await choose({
    title: fullName,
    text: admin ? "Repositório no GitHub" : `Só ${repo.owner} ou um administrador pode renomear ou apagar este repositório.`,
    options: [
      { id: "rename", label: "Renomear", icon: "i-edit", disabled: !admin },
      { id: "remove", label: "Remover do GitHub", icon: "i-trash", danger: true, disabled: !admin },
    ],
  });
  if (action === "rename") await renameRepo(repo);
  if (action === "remove") await removeRepo(repo);
}

async function renameRepo(repo) {
  const open = state.repo?.fullName === repo.fullName;
  // no Codespace o nome novo é outra cópia: o que não foi enviado ficaria na antiga
  if (open && workspace.online && (git.entries.length || unsentFiles().size)) {
    toast("Este repositório tem alterações não enviadas. Faça Commit & Push antes de renomear.", "error");
    return;
  }
  const renamed = await repoAdmin.rename(repo);
  if (!renamed) return;
  Object.assign(repo, { fullName: renamed.fullName, name: renamed.name, htmlUrl: renamed.htmlUrl });
  repos.render();
  if (open && workspace.online) await openRepo(renamed.fullName, state.repo.branch);
  else if (open) {
    workspace.repo.fullName = renamed.fullName;
    state.repo.fullName = renamed.fullName;
    $("repo-name").textContent = renamed.name;
    tree.root = renamed.name;
    tree.render();
    repos.setActive(renamed.fullName);
  }
  toast(`Agora se chama ${renamed.name}`, "success");
}

async function removeRepo(repo) {
  if (!(await repoAdmin.remove(repo, authorizeDelete))) return;
  repos.repos = repos.repos.filter((item) => item !== repo);
  if (state.repo?.fullName === repo.fullName) openDraft();
  repos.render();
  toast(`${repo.fullName} foi apagado do GitHub`, "success");
}

/** Falta a permissão de apagar: pede ao GitHub, ou leva à página de lá. */
async function authorizeDelete(repo) {
  // o login emprestado (fork ou npx) não pede permissões extras: apaga-se no próprio GitHub
  const here = !localApp && isLoginApp();
  const unsaved = unsentFiles().size;
  const ok = await ask({
    title: "Permissão para apagar",
    text: here
      ? "O vsx ainda não tem permissão para apagar repositórios. O GitHub vai pedir a sua autorização; " +
        `na volta, segure ${repo.name} de novo e escolha Remover.` +
        (unsaved ? ` Atenção: ${unsaved} arquivo(s) com alterações não enviadas serão perdidos.` : "")
      : "Apague este repositório na página dele no GitHub: Settings, no fim da página, em Danger Zone.",
    confirmLabel: here ? "Autorizar no GitHub" : "Abrir o GitHub",
  });
  if (!ok || stopOffline()) return;
  if (!here) {
    window.open(`${repo.htmlUrl}/settings`, "_blank", "noopener");
    return;
  }
  await keepDraft();
  await startLogin("delete_repo");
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
    // no modo direto, reabrir pelo GitHub descartaria o que ainda não foi enviado
    if (!workspace.online) {
      state.files = workspace.localFiles();
      tree.setFiles(state.files, workspace.localFolders());
      $("files-count").textContent = `${state.files.length} arquivos`;
      return;
    }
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
  // o Commit & Push mostra quantos arquivos vão no próximo envio
  const count = git.entries.length;
  $("commit-count").hidden = !count;
  $("commit-count").textContent = count > 99 ? "99+" : String(count);
  updateSaveButton();
}

/**
 * O botão de salvar só fica disponível com alteração não salva na aba ativa,
 * e aí fica laranja para chamar a atenção.
 */
function updateSaveButton() {
  const dirty = editor.activeDirty;
  const button = $("btn-save");
  if (button.classList.contains("loading")) return;
  button.disabled = !dirty;
  button.classList.toggle("dirty", dirty);
  dock?.updateFile(); // o nome do arquivo na faixa também mostra o "não salvo"
  button.title = dirty ? "Há alterações não salvas: clique para salvar (Ctrl+S)" : "Nada para salvar";
}

/** Salvar mostra o carregamento no botão, também pelo Ctrl+S. */
const saveFile = editor.save.bind(editor);
editor.save = async () => {
  if (!editor.activeDirty) return;
  await busy(saveFile, $("btn-save"));
  updateSaveButton();
};

/* ----------------------------------------------------------------- commit */

/**
 * Antes de enviar: com alteração não salva, pergunta se salva. Cancelar não salva
 * nada e não envia.
 */
async function confirmSave() {
  const dirty = editor.tabs.filter((tab) => tab.dirty);
  if (!dirty.length) return true;
  const ok = await ask({
    title: "Salvar antes de enviar?",
    text:
      (dirty.length === 1
        ? `${dirty[0].path} tem alterações não salvas.`
        : `${dirty.length} arquivos têm alterações não salvas.`) +
      " Para enviar, elas precisam ser salvas primeiro.",
    confirmLabel: "Salvar e continuar",
  });
  if (!ok) return false;
  try {
    await editor.saveAll();
  } catch (err) {
    toast(err.message || "Não foi possível salvar", "error");
    return false;
  }
  updateSaveButton();
  if (!state.repo?.local) await refreshStatus();
  return true;
}

async function openCommitModal() {
  if (state.repo?.local) return draftToGithub();
  if (!(await confirmSave())) return;
  const entries = git.entries;
  if (!entries.length) {
    toast("Não há alterações para enviar", "error");
    return;
  }
  if (stopOffline()) return;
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
    const result = await busy(workspace.commit(message), $("btn-commit-send"));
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
  document.documentElement.classList.toggle("github-on", Boolean(login)); // css: o enviar do editor expandido
  $("btn-user").title = login ? `Conectado como ${login}` : "Conectar com o GitHub";
  $("user-menu-head").replaceChildren("Conectado como ", el("b", { text: login || "" }));
  if (!login) closeUserMenu();
  // sem conta não há repositório para criar, atualizar nem filtrar
  for (const id of ["btn-new-repo", "btn-reload-repos", "repo-search-box"]) $(id).hidden = !login;
  // sem conta, os repositórios ficam recolhidos e o toque neles abre a janela para conectar
  layout?.lock("repos", !login);
  dock?.render();
  renderOpenCode();
}

const isInstalledApp = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

/**
 * Fecha o vsx. O navegador pode recusar (só fecha sozinho a janela sem
 * histórico): aí o próximo voltar fecha o aplicativo, e um aviso diz isso.
 * `done` conta o que foi desligado antes.
 */
async function closeApp(done = "") {
  await keepDraft();
  // a tela que sobra não pode manter o Codespace acordado
  if (state.opencode.status === "on") disconnectOpenCode({ forget: false });
  window.close();
  setTimeout(() => {
    if (window.closed) return;
    releaseBack();
    const how = matchMedia("(pointer: coarse)").matches
      ? "Toque em voltar para fechar o vsx"
      : `Já pode fechar ${isInstalledApp() ? "esta janela" : "esta aba"}`;
    toast(`${done}${how}.`, "success", 6000);
  }, 300);
}

/**
 * Sair: fecha direto ou, se algo ficou ligado, pergunta o que desfazer antes.
 * Pelo voltar do celular (`confirm`), pergunta sempre: pode ter sido sem querer.
 */
async function exitApp({ confirm = false } = {}) {
  const on = !localApp && state.opencode.status === "on";
  const unsaved = unsentFiles().size;
  if (!state.user && !on) {
    if (confirm && !(await ask({ title: "Sair do vsx?", text: "O que está em Local continua guardado neste aparelho.", confirmLabel: "Sair" }))) return;
    return closeApp();
  }
  $("exit-codespace").hidden = !on;
  $("exit-codespace-check").checked = on;
  $("exit-github").hidden = !state.user;
  $("exit-github-check").checked = false;
  $("exit-github-text").textContent = `Conta ${state.user?.login}. Marque se este aparelho não é seu`;
  $("exit-error").textContent = unsaved
    ? `${unsaved} arquivo(s) de ${state.repo.fullName} têm alterações que não foram para o GitHub e serão perdidas.`
    : "";
  $("exit-error").hidden = !unsaved;
  $("modal-exit").hidden = false;
  $("btn-exit-ok").focus();
}

async function confirmExit() {
  const leave = $("exit-github-check").checked;
  const done = [];
  if (!$("exit-codespace").hidden && $("exit-codespace-check").checked) {
    try {
      await busy(codespaces.stop(state.opencode.name), $("btn-exit-ok"));
    } catch (err) {
      $("exit-error").textContent = `Não consegui desligar o Codespace: ${err.message}. Desmarque para fechar mesmo assim.`;
      $("exit-error").hidden = false;
      return;
    }
    disconnectOpenCode();
    done.push("O Codespace foi desligado");
  }
  if (leave) {
    await keepDraft();
    dropAccount();
    done.push("A conta do GitHub foi desconectada deste aparelho");
  }
  $("modal-exit").hidden = true;
  await closeApp(done.map((text) => `${text}. `).join(""));
}

/** Sem conta, a lista de repositórios convida a conectar (um toque nela abre a janela). */
function inviteToConnect() {
  if ($("repo-list").querySelector(".repo-item")) return;
  $("repo-list").replaceChildren(
    el("div", { class: "empty-state empty-connect", text: "Toque aqui para conectar ao GitHub" }),
  );
}

// uma janela só para conectar: sempre a do "Passo 1 de 3", venha de onde vier
// (convite em Repositórios, Commit & Push, conexão expirada); conectando, os
// passos seguem (repositório e Codespace)
function openConnectModal(message = "") {
  const step = true;
  endSteps();
  $("connect-step").hidden = !step;
  $("btn-connect-cancel").textContent = step ? "Agora não" : "Cancelar";
  if (!state.user) inviteToConnect();
  const errorNode = $("connect-error");
  errorNode.textContent = message;
  errorNode.hidden = !message;
  if (!localApp && !isLoginApp()) {
    $("connect-text").textContent =
      `Este vsx é um fork de ${new URL(CONFIG.loginApp).host}: o login passa por lá. Você autoriza ` +
      "com a sua conta do GitHub, confirma e volta para cá com os seus repositórios. O acesso fica só neste navegador.";
  }
  $("modal-connect").hidden = false;
  $("btn-oauth").focus();
}

async function login() {
  // sair para o GitHub sem rede deixaria o aluno na página de erro do navegador
  if (isOffline()) {
    $("connect-error").textContent = NO_INTERNET;
    $("connect-error").hidden = false;
    return;
  }
  $("btn-oauth").disabled = true;
  await keepDraft();
  const step = !$("connect-step").hidden;
  if (step) {
    $("modal-connect").hidden = true;
    showSteps(1, { loading: "Abrindo o GitHub…" });
  }
  try {
    // o vsx local e os forks pedem o login ao vsx original (o OAuth App só volta para lá)
    if (localApp) loginThroughApp(true);
    else if (!isLoginApp()) loginThroughApp(false);
    else await startLogin();
  } catch (err) {
    $("btn-oauth").disabled = false;
    openConnectModal(err.message, { step });
  }
}

/** Confere o token, mostra a conta e carrega os repositórios. */
async function connectWithToken(token) {
  github.setToken(token);
  state.user = await github.getUser();
  renderUser();
  $("modal-connect").hidden = true;
  if (guiding) showSteps(2, { loading: "Carregando os seus repositórios…" });
  await busy(repos.load());
}

/** Esquece a conta neste aparelho e volta ao Local, que não precisa dela. */
function dropAccount() {
  disconnectOpenCode({ forget: !localApp });
  clearToken();
  github.setToken(null);
  state.user = null;
  repos.clear();
  renderUser();
  openDraft();
  inviteToConnect();
}

/* --------------------------------------------------------- menu da conta */

/**
 * GitHub e Codespace no menu da conta: o ícone e o nome ficam verdes quando
 * ligados e vermelhos quando desligados (amarelo ligando, laranja parado).
 */
function renderMenuStatus(kind = state.opencode.kind) {
  const logged = Boolean(state.user);
  const connect = $("btn-menu-connect");
  connect.classList.toggle("is-on", logged);
  connect.classList.toggle("is-off", !logged);
  $("menu-connect-title").textContent = logged ? "Desconectar do GitHub" : "Conectar no GitHub";

  const { status } = state.opencode;
  const machine = kind === "local" || localApp ? "Computador" : "Codespace";
  const item = $("btn-menu-codespace");
  item.disabled = status === "starting";
  for (const name of ["off", "starting", "on", "stopped"]) item.classList.toggle(`is-${name}`, status === name);
  const titles = {
    off: `Ligar o ${machine}`,
    starting: `Ligando o ${machine}…`,
    on: localApp ? `${machine}: ligado` : `Desligar o ${machine}`,
    stopped: `Ligar o ${machine}`,
  };
  const texts = {
    off: localApp ? "Desligado · o terminal deste computador" : "",
    starting: "Ligando · pode levar um minuto",
    on: localApp ? "Ligado · o terminal deste computador" : "",
    stopped: `Parado · o ${machine.toLowerCase()} não está respondendo`,
  };
  $("menu-codespace-title").textContent = titles[status];
  $("menu-codespace-text").textContent = texts[status];
}

/** O botão que abriu o menu da conta: o da barra superior ou o da tela do banco. */
let menuOpener = null;

function openUserMenu(opener = $("btn-user")) {
  const logged = Boolean(state.user);
  // o menu vai para junto do botão que o abriu (na tela do banco, fica por cima dela)
  const home = opener.closest(".db-account, .titlebar-account");
  if (home && $("user-menu").parentElement !== home) home.append($("user-menu"));
  menuOpener = opener;
  $("btn-fork-vsx").hidden = !logged;
  renderMenuStatus();
  renderIdentity();
  if (!logged) $("user-menu-head").textContent = "Você não está conectado";
  $("user-menu").hidden = false;
  opener.setAttribute("aria-expanded", "true");
  const first = [...$("user-menu").querySelectorAll(".user-menu-item")].find((item) => !item.hidden);
  first?.focus();
}

function closeUserMenu() {
  $("user-menu").hidden = true;
  for (const button of [$("btn-user"), $("btn-db-user")]) button?.setAttribute("aria-expanded", "false");
  const home = document.querySelector(".titlebar-account");
  if ($("user-menu").parentElement !== home) home.append($("user-menu"));
}

/* ---------------------------------------------------- identidade visual */

function renderIdentity() {
  const escola = currentIdentity() === "escola";
  $("identity-title").textContent = escola ? "Voltar às cores do vsx" : "Testar as cores da escola";
  $("identity-text").textContent = escola
    ? "A identidade original, no tema Dracula"
    : "Prévia no tema escuro; dá para voltar a qualquer momento";
}

function toggleIdentity() {
  const escola = currentIdentity() !== "escola";
  setIdentity(escola ? "escola" : "vsx");
  closeUserMenu();
  renderIdentity();
  playSplash();
  toast(escola ? "Prévia com as cores da escola" : "De volta às cores do vsx");
}

/* ------------------------------------------------------------ atualização */

/** Versão nova publicada (ou null): mostra a marca no botão da conta. */
let newVersion = null;

function renderVersion() {
  $("update-dot").hidden = !newVersion;
  $("btn-update").hidden = !newVersion;
  $("btn-user").classList.toggle("has-update", Boolean(newVersion));
  if (newVersion) $("update-title").textContent = `Atualizar para a versão ${newVersion}`;
  $("user-menu-version").textContent = newVersion
    ? `Versão ${VERSION} · a ${newVersion} já está disponível`
    : `Versão ${VERSION}`;
}

/** Ao abrir e ao voltar para o app: há uma versão nova publicada? */
let lastCheck = 0;
async function lookForUpdate() {
  if (Date.now() - lastCheck < 60_000) return;
  lastCheck = Date.now();
  const latest = await checkForUpdate();
  if (latest && latest !== newVersion) {
    newVersion = latest;
    renderVersion();
  }
}

async function runUpdate() {
  // atualizar apaga a cópia deste aparelho: sem internet, o vsx não abriria mais
  if (stopOffline()) return;
  const button = $("btn-update");
  button.classList.add("loading");
  $("update-title").textContent = "Atualizando…";
  await updateApp();
}

/**
 * Fork do vsx na conta do usuário: uma cópia dele, já publicada no GitHub
 * Pages e pronta para usar. O fork descobre o próprio endereço e pede o login
 * ao vsx original, então não há nada para configurar (veja js/config.js).
 * Se o fork já existe, o GitHub devolve o que existe.
 */
async function forkVsx() {
  closeUserMenu();
  if (stopOffline()) return;
  const source = CONFIG.codespaceRepo;
  const [owner, name] = source.split("/");
  const login = state.user?.login || "";

  if (login.toLowerCase() === owner.toLowerCase()) {
    const open = await ask({
      title: "Fork do vsx",
      text: `Este vsx já é da sua conta (${source}): o GitHub não faz fork de um repositório para a própria conta.`,
      confirmLabel: "Abrir no GitHub",
      cancelLabel: "Fechar",
    });
    if (open) window.open(`https://github.com/${source}`, "_blank", "noopener");
    return;
  }

  const ok = await ask({
    title: "Ter o seu próprio vsx",
    text:
      `O GitHub cria uma cópia de ${source} na sua conta (${login}/${name}) e o vsx a publica no ` +
      `GitHub Pages, em https://${login.toLowerCase()}.github.io/${name}/. Funciona sem configurar nada, ` +
      "e você pode mudar o que quiser. Se você já tem o fork, o vsx só confere a publicação.",
    confirmLabel: "Fazer o fork",
  });
  if (!ok) return;

  let fork;
  try {
    fork = await busy(github.forkRepo(source), $("btn-user"));
  } catch (err) {
    toast(err.message || "Não foi possível fazer o fork do vsx", "error");
    return;
  }

  const site = await busy(publishFork(fork), $("btn-user"));
  await busy(repos.load());
  const fallback = `https://${fork.owner.toLowerCase()}.github.io/${fork.name}/`;

  if (!site) {
    const open = await ask({
      title: "Fork pronto, falta publicar",
      text:
        `O vsx agora está em ${fork.fullName}, mas o GitHub ainda não aceitou publicá-lo. ` +
        "Abra Settings → Pages no fork, escolha “Deploy from a branch”, o branch " +
        `${fork.defaultBranch || "main"} e a pasta “/ (root)”. O endereço será ${fallback}.`,
      confirmLabel: "Abrir Settings → Pages",
      cancelLabel: "Fechar",
    });
    if (open) window.open(`https://github.com/${fork.fullName}/settings/pages`, "_blank", "noopener");
    return;
  }

  const url = site.url || fallback;
  const open = await ask({
    title: "Seu vsx está no ar",
    text:
      `O fork ${fork.fullName} foi publicado em ${url}. Na primeira vez, o GitHub Pages leva um ou dois ` +
      "minutos para mostrar o site. Não precisa configurar nada: é só abrir e entrar com o GitHub.",
    input: { label: "Endereço do seu vsx", value: url, readonly: true },
    confirmLabel: "Abrir o meu vsx",
    cancelLabel: "Fechar",
  });
  if (open !== null && open !== false) window.open(url, "_blank", "noopener");
}

/**
 * Liga o GitHub Pages no fork. O GitHub copia o repositório em segundo plano,
 * então as primeiras tentativas podem dar 404: o vsx tenta por meio minuto.
 */
async function publishFork(fork, tries = 8) {
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    try {
      return await github.enablePages(fork.fullName, fork.defaultBranch || "main");
    } catch (err) {
      if (attempt === tries || ![404, 409, 422].includes(err.status)) return null;
      await new Promise((resolve) => setTimeout(resolve, 4000));
    }
  }
  return null;
}

/** Menu da conta: Desconectar do GitHub. Sem a conta, o Codespace não poderia ser desligado depois. */
async function confirmDisconnect() {
  const on = !localApp && state.opencode.status === "on";
  const unsaved = unsentFiles().size;
  const ok = await ask({
    title: "Desconectar do GitHub",
    text:
      `A conta ${state.user?.login} sai deste aparelho. Os arquivos de Local continuam aqui.` +
      (on ? " O Codespace também será desligado." : "") +
      (unsaved ? ` Atenção: ${unsaved} arquivo(s) com alterações não enviadas serão perdidos.` : ""),
    confirmLabel: "Desconectar",
    danger: true,
  });
  if (!ok) return;
  const stopped = !on || (await busy(codespaces.stop(state.opencode.name)).then(() => true, () => false));
  await keepDraft();
  dropAccount();
  if (stopped) toast("Conta do GitHub desconectada deste aparelho");
  else toast("Conta desconectada, mas o Codespace não respondeu. Ele se desliga sozinho depois de 30 minutos sem uso.", "error");
}

/** No vsx publicado: o vsx local pediu a conta do GitHub. Só com confirmação. */
function askHandoff(target, token) {
  $("handoff-text").textContent =
    handoffKind(target) === "local"
      ? `O vsx que você abriu neste computador (${target}) vai usar a sua conta do GitHub ` +
        `(${state.user?.login}). Continuar?`
      : `O vsx publicado em ${target.replace(/^https:\/\//, "")} vai usar a sua conta do GitHub ` +
        `(${state.user?.login}): ler e gravar os seus repositórios e ligar o seu Codespace. ` +
        "Só continue se foi você que abriu esse endereço e confia em quem o publicou.";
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
  renderMenuStatus(kind);
  $("btn-ai").disabled = status !== "on";
  editor.setCanRun(status !== "on" || Boolean(state.repo?.local));
  renderPanels();

  const busyNow = status === "starting";
  const on = status === "on";
  $("opencode-choices").hidden = localApp;
  $("start-title").textContent = localApp ? "Terminal deste computador" : on ? "Terminal ligado" : "Ligar o terminal na nuvem";
  $("opencode-progress").classList.toggle("idle", !busyNow);
  $("start-text").textContent = localApp
    ? "O terminal roda neste computador, pela ponte que você abriu com o npx."
    : on
    ? "O seu Codespace está ligado. Escolha a IA para abrir no terminal, ou continue sem IA."
    : "O vsx liga o seu Codespace (um computador na nuvem da sua conta do GitHub). " +
      "Escolha se quer uma IA junto com o terminal; dá para mudar depois.";
  const start = $("btn-opencode-codespace");
  start.hidden = localApp;
  start.disabled = busyNow;
  start.classList.toggle("loading", busyNow);
  start.textContent = busyNow ? "Ligando…" : on ? "Abrir no terminal" : "Ligar";
  $("btn-opencode-close").textContent = busyNow ? "Continuar usando" : on ? "Fechar" : "Agora não";
  $("btn-opencode-off").hidden = localApp || !kind || busyNow;
  $("btn-opencode-off").textContent = kind === "codespace" ? "Desligar o Codespace" : "Desconectar";
  $("opencode-tips").hidden = on || localApp;
}

function setOpenCodeStatus(text, error = false) {
  $("opencode-progress").hidden = !text || error;
  $("opencode-status").textContent = error ? "" : text;
  $("opencode-error").textContent = error ? text : "";
  $("opencode-error").hidden = !error;
}

/* ----------------------------------------------------- IA do terminal */

/**
 * A IA que o vsx prepara no terminal. O comando é digitado no terminal à vista
 * do aluno: instala só se ainda não estiver instalada e depois abre a IA.
 * O OpenCode conversa na aba própria; as outras rodam no próprio terminal.
 */
const AI_KEY = "vsx.ai";
/** A IA escolhida da última vez (o OpenCode é a que já vem marcada). */
const savedAi = () => localStorage.getItem(AI_KEY) || "opencode";
const READY = "vsx-pronto-$((40+2))"; // o eco do comando não contém o resultado (42)
const AI_TOOLS = {
  opencode: {
    name: "OpenCode",
    command: `command -v opencode >/dev/null 2>&1 || curl -fsSL https://opencode.ai/v2/install | bash; echo ${READY}`,
  },
  claude: { name: "Claude Code", bin: "claude", pkg: "@anthropic-ai/claude-code" },
  gemini: { name: "Gemini CLI", bin: "gemini", pkg: "@google/gemini-cli" },
  codex: { name: "Codex", bin: "codex", pkg: "@openai/codex" },
  copilot: { name: "GitHub Copilot CLI", bin: "copilot", pkg: "@github/copilot" },
  none: { name: "Terminal" },
};

function chosenAi() {
  return document.querySelector('input[name="ai-tool"]:checked')?.value || "opencode";
}

function selectAi(id) {
  const tool = AI_TOOLS[id] ? id : "opencode";
  const input = document.querySelector(`input[name="ai-tool"][value="${tool}"]`);
  if (input) input.checked = true;
  $("ai-more").open = !["opencode", "none"].includes(tool);
}

/** Digita no terminal o que for preciso para usar a IA escolhida. */
async function prepareAi(id) {
  const tool = AI_TOOLS[id];
  renderPanels();
  showPanel("shell");
  $("terminal").scrollIntoView({ block: "start" });
  if (id === "none") return;

  if (tool.pkg) {
    shell.run(`command -v ${tool.bin} >/dev/null 2>&1 || npm install -g ${tool.pkg}; ${tool.bin}`);
    toast(`Abrindo o ${tool.name} no terminal…`);
    return;
  }

  // OpenCode: instala se preciso e passa para a aba da conversa
  shell.run(tool.command);
  $("tab-chat").classList.add("working");
  try {
    await busy(shell.waitFor(/vsx-pronto-42/, 5 * 60 * 1000));
    await busy(terminal.attach());
    showPanel("chat");
    toast("OpenCode pronto: escreva o que precisa na aba OpenCode", "success");
  } catch (err) {
    toast(err.message, "error");
  } finally {
    $("tab-chat").classList.toggle("working", terminal.busy);
  }
}

function openOpenCodeModal({ step } = {}) {
  $("start-step").hidden = step !== true; // como resposta a um toque, vem o evento, sem `step`
  if (!state.user) {
    openConnectModal("Conecte-se ao GitHub antes de ligar o terminal.");
    return;
  }
  const { status, kind } = state.opencode;
  if (!localApp && status !== "on" && stopOffline()) return;
  if (localApp) {
    setOpenCodeStatus(
      status === "on"
        ? "Ligado neste computador. Deixe aberto o terminal onde você rodou o npx."
        : "A ponte deste computador não respondeu. Confira o terminal onde você rodou o npx.",
      status !== "on",
    );
  } else if (status === "on") {
    setOpenCodeStatus(kind === "local" ? "Ligado neste computador." : "");
  } else if (status !== "starting") {
    setOpenCodeStatus("");
  }
  selectAi(savedAi());
  renderOpenCode();
  $("modal-opencode").hidden = false;
}

/** Botão principal da janela: liga o Codespace (se preciso) e prepara a IA. */
async function startOrPrepare() {
  if (stopOffline()) return;
  const id = chosenAi();
  // já: se a página recarregar enquanto o Codespace liga, a escolha (e a aba OpenCode) continua
  localStorage.setItem(AI_KEY, id);
  // a reconexão automática pode estar em andamento: espera por ela antes de ligar
  if (resuming) {
    const button = $("btn-opencode-codespace");
    await busy(resuming, button);
  }
  if (state.opencode.status === "on") {
    $("modal-opencode").hidden = true;
    await prepareAi(id);
    return;
  }
  if (await startCodespace()) await prepareAi(id);
}

/** Ao trocar de modo, as alterações pendentes do modo direto se perderiam. */
function confirmDropPending() {
  const pending = workspace.pendingDirect;
  if (!pending) return true;
  return ask({
    title: "Alterações não enviadas",
    text:
      `Você tem ${pending} alteração(ões) ainda não enviada(s). Elas serão descartadas ao ligar o ` +
      "Codespace. Para guardar, cancele e faça Commit & Push antes.",
    confirmLabel: "Descartar e ligar",
    danger: true,
  });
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
  if (state.repo && !state.repo.local) await openRepo(state.repo.fullName, state.repo.branch);
  else await terminal.attach();
  toast(saved.kind === "local" ? "Terminal pronto neste computador" : "Codespace ligado: o terminal está pronto", "success");
}

/** A reconexão ao Codespace que já está ligado (na abertura da página). */
let resuming = null;

/** Liga o Codespace e passa a usar a ponte dele. Devolve se deu certo. */
async function startCodespace() {
  if (!(await confirmDropPending())) return false;
  return busy(bootCodespace);
}

async function bootCodespace() {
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
    $("modal-opencode").hidden = true;
    setOpenCodeStatus("");
    await useBridge(info, { kind: "codespace", name: cs.name, url: cs.url });
    return true;
  } catch (err) {
    bridge.use(null);
    state.opencode = { ...state.opencode, status: state.opencode.kind ? "stopped" : "off" };
    renderOpenCode();
    setOpenCodeStatus(err.message, true);
    // o aluno pode ter fechado a janela enquanto esperava: ela volta com o erro
    $("modal-opencode").hidden = false;
    return false;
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
  if (state.repo && !state.repo.local) await openRepo(state.repo.fullName, state.repo.branch);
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
      if (!state.repo || state.repo.local || payload.repo !== state.repo.fullName) return;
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

const MODALS = [
  "modal-manual",
  "modal-steps",
  "modal-connect",
  "modal-commit",
  "modal-opencode",
  "modal-ai",
  "modal-handoff",
  "modal-new-repo",
  "modal-repo",
  "modal-guide",
  "modal-exit",
];

/* ------------------------------------------------- criar, publicar, visibilidade */

const repoAdmin = setupRepoAdmin({
  getRepo: () => state.repo,
  getLogin: () => state.user?.login,
  findRepo: (fullName) => repos.repos.find((repo) => repo.fullName === fullName),
  hasIndex: () => state.files.some((file) => /^index\.html?$/i.test(file.path)),
  busy,
  onCreated: async (repo) => {
    const files = publishingDraft;
    publishingDraft = null;
    if (guiding) showSteps(2, { loading: `Abrindo ${repo.fullName}…` });
    if (resuming) await resuming;
    await busy(repos.load());
    // o GitHub leva um instante para criar o primeiro commit (README)
    for (let attempt = 0; attempt < 5; attempt++) {
      await openRepo(repo.fullName);
      if (state.repo?.fullName === repo.fullName) break;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    if (guiding) return stepCodespace();
    if (!files || state.repo?.fullName !== repo.fullName) return;
    // veio do rascunho: os arquivos entram como alterações e vão num commit
    try {
      for (const [path, content] of files) {
        // a ponte do Codespace só recebe textos; o programa cria o banco de novo lá
        if (workspace.online && isPacked(content)) continue;
        if (workspace.files.has(path)) await workspace.writeFile(path, content);
        else await workspace.createFile(path, content);
      }
      await busy(workspace.commit("Primeira versão, feita no vsx"));
      toast(`Arquivos guardados em ${repo.fullName}`, "success");
    } catch (err) {
      toast(`O repositório foi criado, mas o envio falhou: ${err.message} Toque em Commit & Push para tentar de novo.`, "error");
    }
    await refreshFileList();
    await refreshStatus();
  },
  onChanged: (changed) => {
    const item = repos.repos.find((repo) => repo.fullName === changed.fullName);
    if (item) Object.assign(item, { private: changed.private, hasPages: changed.hasPages });
    repos.render();
    // o aberto ficou público ou privado: o cadeado da raiz acompanha
    if (state.repo?.fullName === changed.fullName) {
      tree.rootMark = { private: Boolean(changed.private) };
      tree.render();
    }
  },
});

function setupShortcuts() {
  window.addEventListener("keydown", (event) => {
    const inTerminal = event.target === $("terminal-input");

    if (event.key === "Escape") {
      const open = MODALS.filter((id) => !$(id).hidden);
      if (open.length) {
        for (const id of open) $(id).hidden = true;
        guiding = 0;
        stopAiPoll();
        repoAdmin.stopPolling();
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

/**
 * Com uma janela aberta, a página de trás não rola (`html.modal-open`).
 * Observa todas as janelas: quem abre ou fecha não precisa lembrar disso.
 */
/** Linguagens, Exemplos e Manual: abrir uma fecha a outra (ficam no mesmo lugar). */
function oneScreenUnderBar() {
  const screens = [...document.querySelectorAll(".modal-backdrop.under-bar")];
  // a aula de um exemplo abre por cima dos Exemplos, sem fechá-los
  const stacked = $("modal-aula");
  const observer = new MutationObserver((records) => {
    for (const { target } of records) {
      if (target.hidden || target === stacked) continue;
      for (const other of screens) if (other !== target) other.hidden = true;
    }
    // no celular, a segunda linha da barra sai enquanto uma delas está aberta
    document.documentElement.classList.toggle("under-bar-open", screens.some((node) => !node.hidden));
  });
  for (const node of screens) observer.observe(node, { attributes: true, attributeFilter: ["hidden"] });
  // com o foco fora da tela (na barra, por exemplo), o Esc também a fecha; dentro dela, ela decide
  window.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !$("user-menu").hidden) return; // o menu aberto fecha primeiro
      if (!stacked.hidden) return; // a aula se fecha sozinha
      // a janela por cima da tela (Ver a aula ou Baixar o código) fecha só ela
      if (event.target.closest?.(".modal-dialog")) return;
      const open = screens.find((node) => !node.hidden);
      if (open && !open.contains(event.target)) {
        open.hidden = true;
        event.preventDefault(); // o Esc foi usado: a tela do banco, atrás, continua aberta
      }
    },
    true,
  );
}

function lockScrollBehindModals() {
  const backdrops = [...document.querySelectorAll(".modal-backdrop")];
  const update = () =>
    document.documentElement.classList.toggle(
      "modal-open",
      backdrops.some((node) => !node.hidden),
    );
  const observer = new MutationObserver(update);
  for (const node of backdrops) observer.observe(node, { attributes: true, attributeFilter: ["hidden"] });
  update();
}

/* ------------------------------------------------------------------ boot */

async function boot() {
  setupPwa();
  finishSplash();
  setupPullToRefresh({ bar: $("titlebar"), indicator: $("pull-indicator"), glow: $("pull-glow") });
  layout = setupLayout({
    // sem o GitHub, os repositórios abrem a janela para conectar; sem o Codespace, o terminal a de ligar
    onLocked: (name) => (name === "repos" ? openConnectModal() : openOpenCodeModal()),
    // o CodeMirror e o terminal precisam se reajustar quando o espaço muda
    onResize: () => {
      editor.refresh();
      shell.fit();
      screenView?.refreshKeys();
    },
  });
  screenView = setupViewport({
    titlebar: $("titlebar"),
    terminal: $("terminal"),
    keysBar: $("shell-keys"),
    // as teclas especiais só aparecem com a aba Terminal à vista e ligada
    wantKeys: () =>
      !$("shell-view").hidden && !layout?.isCollapsed("terminal") && $("shell-offline").hidden,
    caretRect: () => (editor.cm.hasFocus() ? editor.cm.cursorCoords(false, "window") : null),
  });
  shell.onState = () => screenView.refreshKeys();
  dock = setupDock({
    layout,
    titlebar: $("titlebar"),
    dock: $("dock"),
    bottomDock: $("dock-bottom"),
    measureTop: screenView.measureTop,
    toggleButton: $("btn-toggle-sidebar"),
    getFile: () => (editor.currentPath ? { path: editor.currentPath, dirty: editor.activeDirty } : null),
  });
  setupExpand({
    button: $("btn-expand"),
    area: $("editor-area"),
    editor,
    layout,
    saveButton: $("btn-save"),
    commitButton: $("btn-commit"),
    floatSave: $("btn-float-save"),
    floatCommit: $("btn-float-commit"),
    floatUndo: $("btn-float-undo"),
    toggle: $("btn-float-toggle"),
    stack: $("float-stack"),
  });
  lockScrollBehindModals();
  oneScreenUnderBar();
  setupShortcuts();
  setupDialog();
  // na tela principal: sem conta nem Codespace, fecha; senão, a janela Sair do vsx
  setupBack({ onExit: () => exitApp() });

  $("btn-oauth").addEventListener("click", login);
  $("btn-connect-cancel").addEventListener("click", () => ($("modal-connect").hidden = true));
  $("btn-exit-cancel").addEventListener("click", () => ($("modal-exit").hidden = true));
  $("btn-exit-ok").addEventListener("click", confirmExit);
  setupHold($("file-tree"), ".tree-row[data-path]", (row) => fileMenu(row.dataset));
  setupHold($("repo-list"), ".repo-item", (item) => repoMenu(item.dataset.repo));
  for (const button of [$("btn-user"), $("btn-db-user")]) {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      if ($("user-menu").hidden) openUserMenu(button);
      else closeUserMenu();
    });
  }
  // o manual abre dentro do vsx, abaixo da barra superior (o link fica para abrir em outra aba)
  $("btn-manual").addEventListener("click", (event) => {
    closeUserMenu();
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (stopOffline()) return;
    const frame = $("manual-frame");
    if (!frame.src) frame.src = $("btn-manual").href;
    $("modal-manual").hidden = false;
    document.querySelector(".manual-modal").focus();
  });
  // o x fica na barra do próprio manual; o voltar do celular, o Esc e um toque fora também fecham
  $("modal-manual").addEventListener("click", (event) => {
    if (event.target === $("modal-manual")) $("modal-manual").hidden = true;
  });
  window.addEventListener("message", (event) => {
    if (event.origin === location.origin && event.data?.vsx === "close-manual") $("modal-manual").hidden = true;
  });
  // páginas de fora do vsx: sem internet, avisa em vez de abrir uma aba com erro
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.('a[target="_blank"]');
    if (link && new URL(link.href).origin !== location.origin && stopOffline()) event.preventDefault();
  });
  $("btn-draft").addEventListener("click", () => {
    if (state.repo && !state.repo.local) return closeRepo();
    dock?.fold(["panel-repos"], $("panel-files"));
    if (!state.repo) openDraft();
  });
  $("btn-close-repo").addEventListener("click", closeRepo);
  $("btn-step-skip").addEventListener("click", skipStep);
  $("btn-step-new").addEventListener("click", () => {
    $("modal-steps").hidden = true;
    publishingDraft = null;
    repoAdmin.openNew();
  });
  // desistiu de criar no meio dos passos: volta para a escolha
  $("btn-new-repo-cancel").addEventListener("click", () => guiding === 2 && stepRepo());
  // voltou do GitHub pelo botão do celular, sem autorizar: a página volta como estava
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    $("btn-oauth").disabled = false;
    if (guiding === 1) {
      endSteps();
      openConnectModal("", { step: true });
    }
  });
  $("btn-run").addEventListener("click", () => runner.run(editor.activePath));
  $("btn-install").addEventListener("click", () => installLanguage(languageOf(editor.activePath)));
  $("btn-languages").addEventListener("click", () => {
    closeUserMenu();
    languages.open();
  });
  $("btn-examples").addEventListener("click", () => {
    closeUserMenu();
    if (!stopOffline()) examples.open();
  });
  $("runner-error").addEventListener("click", () => ($("runner-error").hidden = true));
  $("btn-fork-vsx").addEventListener("click", forkVsx);
  $("btn-update").addEventListener("click", runUpdate);
  $("btn-identity").addEventListener("click", toggleIdentity);
  // sem repositórios na lista, tocar no painel conecta (ou abre o menu da conta)
  $("repo-list").addEventListener("click", (event) => {
    if ($("repo-list").querySelector(".repo-item")) return;
    event.stopPropagation();
    if (!state.user && stopOffline()) return;
    if (!state.user) openConnectModal();
    else if ($("user-menu").hidden) openUserMenu();
  });
  $("btn-menu-connect").addEventListener("click", () => {
    closeUserMenu();
    if (state.user) confirmDisconnect();
    else if (!stopOffline()) openConnectModal();
  });
  $("btn-menu-codespace").addEventListener("click", () => {
    closeUserMenu();
    // no npx o terminal é o do próprio computador: só mostra como está
    if (state.opencode.status === "on" && !localApp) turnOffOpenCode();
    else openOpenCodeModal();
  });
  renderVersion();
  // os botões respondem: o index.html confere esta marca depois de carregar
  document.documentElement.dataset.vsxReady = VERSION;
  lookForUpdate();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") lookForUpdate();
    else keepDraft();
  });
  window.addEventListener("pagehide", keepDraft);
  $("btn-logout").addEventListener("click", () => {
    closeUserMenu();
    exitApp();
  });
  // clicar fora ou Esc fecha o menu da conta
  document.addEventListener("click", (event) => {
    if (!$("user-menu").hidden && !$("user-menu").contains(event.target)) closeUserMenu();
  });
  // com o menu aberto, a tela atrás não responde nem rola: a camada recebe o toque
  // (e o clique nela fecha o menu, pela regra acima), feche-se o menu como for
  new MutationObserver(() => ($("menu-shade").hidden = $("user-menu").hidden)).observe($("user-menu"), {
    attributes: true,
    attributeFilter: ["hidden"],
  });
  $("menu-shade").addEventListener("touchmove", (event) => event.preventDefault(), { passive: false });
  $("menu-shade").addEventListener("wheel", (event) => event.preventDefault(), { passive: false });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !$("user-menu").hidden) {
      // fecha só o menu: a tela aberta atrás dele (Manual, Linguagens...) continua
      event.stopPropagation();
      const opener = menuOpener || $("btn-user");
      closeUserMenu();
      opener.focus();
    }
  });
  $("btn-save").addEventListener("click", () => editor.save());
  $("btn-sync").addEventListener("click", syncRepo);
  $("btn-new-folder").addEventListener("click", createFolder);
  $("btn-new-repo").addEventListener("click", () => {
    if (stopOffline()) return;
    if (!state.user) return openConnectModal();
    publishingDraft = null;
    repoAdmin.openNew();
  });
  $("btn-repo-settings").addEventListener("click", () => stopOffline() || repoAdmin.open());
  $("branch-select").addEventListener("change", (event) => switchBranch(event.target.value));
  $("btn-commit").addEventListener("click", openCommitModal);
  $("btn-commit-send").addEventListener("click", sendCommit);
  $("btn-commit-cancel").addEventListener("click", () => ($("modal-commit").hidden = true));
  $("tab-shell").addEventListener("click", () => openPanel("shell"));
  $("tab-chat").addEventListener("click", () => openPanel("chat"));
  $("btn-shell-restart").addEventListener("click", () => shell.restart());
  $("btn-toggle-terminal").addEventListener("click", () => requestAnimationFrame(() => shell.fit()));
  renderPanels();
  // a barra lateral recolhida deixa os atalhos: um toque abre e mostra o painel
  for (const button of document.querySelectorAll(".rail-btn")) {
    button.addEventListener("click", () => {
      // repositórios sem o GitHub: só a janela para conectar
      if ($(button.dataset.open).classList.contains("locked")) return layout?.toggle("repos");
      if (layout?.isCollapsed("sidebar")) layout.toggle("sidebar");
      requestAnimationFrame(() => $(button.dataset.open).scrollIntoView({ block: "start" }));
    });
  }
  $("btn-opencode-codespace").addEventListener("click", startOrPrepare);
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
  // sem token guardado, a conta que aparecer agora acabou de ser conectada
  const hadToken = Boolean(getToken());
  const borrowsLogin = localApp || !isLoginApp();
  if (borrowsLogin) takeHandoffToken();
  // no vsx original: um vsx local ou um fork pode ter pedido a conta (?vsx_local=...)
  const handoff = borrowsLogin ? null : pendingHandoff();
  openDraft();
  renderUser();
  renderOpenCode();

  // a abertura não mostra o passo a passo: sem conta, a lista de repositórios convida
  // a conectar; com conta, abre direto. Na volta da autorização do GitHub (?code=...),
  // quem pediu para conectar segue nos passos
  const guided = !localApp && !handoff;
  if (guided && new URLSearchParams(location.search).has("code")) {
    showSteps(1, { loading: "Conectando ao GitHub…" });
  } else endSteps(); // o index.html pode ter mostrado o passo 1
  try {
    await finishLogin();
  } catch (err) {
    openConnectModal(err.message);
    return;
  }

  const token = getToken();
  if (!token) {
    inviteToConnect();
    if (guided) return;
    openConnectModal(
      !handoff
        ? ""
        : handoffKind(handoff) === "local"
          ? "Entre com o GitHub para usar o vsx deste computador."
          : `Entre com o GitHub para usar o vsx de ${new URL(handoff).host}.`,
    );
    return;
  }

  try {
    await connectWithToken(token);
    // acabou de conectar (pelos Repositórios ou pelo Perfil): os repositórios se abrem
    if (!hadToken) layout?.open("repos");
  } catch (err) {
    if (err.status === 401) {
      clearToken();
      openConnectModal("Sua conexão com o GitHub expirou. Conecte de novo.");
    } else {
      endSteps();
      toast(err.message || "Não foi possível falar com o GitHub", "error");
    }
    return;
  }

  if (handoff) {
    askHandoff(handoff, token);
    return;
  }
  if (localApp) await startLocalApp();
  else {
    // enquanto o aluno escolhe o repositório, o vsx procura um Codespace já ligado
    resuming = resumeOpenCode();
    if (guiding) stepRepo();
    await resuming;
    resuming = null;
  }
}

boot();
