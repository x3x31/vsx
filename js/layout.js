/**
 * Layout: divisórias e painéis expansíveis.
 *
 * Três divisórias, como no VS Code:
 *
 *   - a **largura da barra lateral** (repositórios em cima, arquivos embaixo);
 *   - a **altura da lista de repositórios** dentro da barra lateral;
 *   - a **altura do terminal** — o editor fica com o resto do espaço.
 *
 * E cinco painéis que podem ser recolhidos: os **repositórios**, os
 * **arquivos**, o **editor** e o **terminal** (com as abas Terminal e
 * OpenCode), além da **barra lateral** inteira. Recolhidos, eles encolhem até
 * o cabeçalho (ou somem, no caso da barra lateral) e abrem de novo pelo mesmo
 * botão. Quando só um deles fica aberto, ele ocupa todo o espaço que sobra.
 *
 * Os tamanhos e o estado dos painéis ficam no `localStorage` (`vsx.layout`),
 * então a página volta do jeito que o usuário deixou. Cada divisória também
 * responde às setas do teclado quando está focada, e o duplo clique devolve o
 * tamanho padrão.
 */

const STORE_KEY = "vsx.layout";

/** Tamanhos em pixels. `0` = ainda não foi arrastado (usa o padrão do CSS). */
const DEFAULTS = {
  sidebarWidth: 300,
  reposHeight: 0,
  terminalHeight: 0,
  collapsed: { sidebar: false, repos: false, files: false, editor: false, terminal: false },
  /** No celular (painéis empilhados): a altura de cada painel acima de uma divisória. */
  mobile: {},
};

/** No celular: o painel acima de cada divisória, que ela redimensiona. */
const MOBILE_PANELS = { repos: "panel-repos", files: "panel-files", editor: "editor-area" };

/** Limites: o que for menor que isso não dá para usar. */
const LIMITS = {
  sidebarWidth: 200,
  reposHeight: 90,
  terminalHeight: 120,
  mobileHeight: 120,
};

/** Altura inicial da lista de repositórios, como fração da barra lateral. */
const REPOS_RATIO = 0.38;

/** No celular o layout vira uma coluna: os tamanhos em pixels não valem. */
const empilhado = () => window.matchMedia("(max-width: 860px)").matches;

/** Rótulos dos botões de recolher (o ícone é um chevron que gira). */
const PANELS = {
  sidebar: { title: "a barra lateral", glyph: null },
  repos: { title: "os repositórios", glyph: "▾" },
  files: { title: "os arquivos", glyph: "▾" },
  editor: { title: "o editor", glyph: "▾" },
  terminal: { title: "o terminal", glyph: "▾" },
};

/** Os painéis que estão à vista, de cima para baixo (ou da esquerda para a direita). */
export function expandedPanels(collapsed = {}) {
  const open = [];
  if (!collapsed.sidebar) {
    if (!collapsed.repos) open.push("repos");
    if (!collapsed.files) open.push("files");
  }
  if (!collapsed.editor) open.push("editor");
  if (!collapsed.terminal) open.push("terminal");
  return open;
}

/** O painel que fica sozinho à vista — ele recebe todo o espaço restante. */
export function soloPanel(collapsed = {}) {
  const open = expandedPanels(collapsed);
  return open.length === 1 ? open[0] : null;
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    return {
      ...DEFAULTS,
      ...saved,
      collapsed: { ...DEFAULTS.collapsed, ...(saved.collapsed || {}) },
      mobile: { ...(saved.mobile || {}) },
    };
  } catch {
    return { ...DEFAULTS, collapsed: { ...DEFAULTS.collapsed }, mobile: {} };
  }
}

function write(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    /* navegador em modo privado: os tamanhos valem só para esta sessão */
  }
}

/**
 * Liga uma divisória.
 *
 * `onStart` e `onMove` recebem o evento do ponteiro durante o arrasto, `onStep` recebe o
 * quanto mudou quando o teclado move a divisória, e `onDone` é chamada no fim
 * de cada interação — com `restore` verdadeiro quando foi um duplo clique
 * (aí o tamanho volta ao padrão).
 */
export function bindSplitter(handle, { cursor, onStart, onMove, onStep, onDone }) {
  if (!handle) return;

  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
    handle.classList.add("dragging");
    document.body.style.cursor = typeof cursor === "function" ? cursor() : cursor;
    document.body.style.userSelect = "none";
    // sem isto o navegador rola a página para manter parado o painel de baixo
    // (o editor em foco, por exemplo), e a divisória foge do dedo
    document.body.style.overflowAnchor = "none";
    onStart?.(event);

    const move = (ev) => onMove(ev);
    const stop = () => {
      handle.classList.remove("dragging");
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      document.body.style.overflowAnchor = "";
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", stop);
      handle.removeEventListener("pointercancel", stop);
      onDone(false);
    };

    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  });

  handle.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 48 : 16;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      onStep(-step);
    } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      onStep(step);
    } else {
      return;
    }
    onDone(false);
  });

  handle.addEventListener("dblclick", () => onDone(true));
}

/**
 * Aplica os tamanhos guardados, liga as divisórias e devolve o controle dos
 * painéis expansíveis.
 *
 * `onResize` é chamado sempre que o espaço do editor muda (janela redimensionada
 * ou painel recolhido) — é o que o CodeMirror precisa para se reajustar.
 */
export function setupLayout({ onResize, onLocked } = {}) {
  const layout = document.querySelector(".layout");
  const sidebar = document.getElementById("sidebar");
  const repos = document.getElementById("panel-repos");
  const files = document.getElementById("panel-files");
  const terminal = document.getElementById("terminal");
  const main = document.querySelector(".panel-main");
  const editorArea = document.getElementById("editor-area");

  if (!layout || !sidebar || !repos || !files || !terminal || !main || !editorArea) return null;

  const state = read();

  /**
   * Painéis presos recolhidos: o terminal, com o Codespace desligado, e os
   * repositórios, sem o GitHub conectado. Não é guardado.
   */
  const locked = new Set();
  const isCollapsed = (name) => locked.has(name) || Boolean(state.collapsed[name]);
  const collapsedNow = () => Object.fromEntries(Object.keys(PANELS).map((name) => [name, isCollapsed(name)]));

  /** Os nós e os botões de cada painel expansível. */
  const nodes = {
    sidebar,
    repos,
    files,
    editor: editorArea,
    terminal,
  };

  const buttons = {
    sidebar: document.getElementById("btn-toggle-sidebar"),
    repos: document.getElementById("btn-toggle-repos"),
    files: document.getElementById("btn-toggle-files"),
    editor: document.getElementById("btn-toggle-editor"),
    terminal: document.getElementById("btn-toggle-terminal"),
  };

  /* --------------------------------------------------------- larguras/alturas */

  const applySidebar = (width) => {
    if (empilhado()) return;
    // o editor precisa de pelo menos um terço da tela
    const max = Math.max(window.innerWidth - 320, LIMITS.sidebarWidth);
    state.sidebarWidth = clamp(Math.round(width), LIMITS.sidebarWidth, max);
    layout.style.setProperty("--sidebar-width", `${state.sidebarWidth}px`);
  };

  const applyRepos = (height) => {
    if (empilhado()) return;
    const max = Math.max(sidebar.clientHeight - 160, LIMITS.reposHeight);
    state.reposHeight = clamp(Math.round(height), LIMITS.reposHeight, max);
    layout.style.setProperty("--repos-height", `${state.reposHeight}px`);
  };

  /** O tamanho do terminal só vale enquanto ele divide o espaço com o editor. */
  const applyTerminalSize = () => {
    const fill =
      isCollapsed("editor") || isCollapsed("terminal") || soloPanel(collapsedNow()) === "terminal";
    if (empilhado() || fill || state.terminalHeight <= 0) {
      terminal.style.flex = "";
      return;
    }
    terminal.style.flex = `0 0 ${state.terminalHeight}px`;
  };

  /** Marca no layout o painel que está sozinho, para o CSS dar todo o espaço a ele. */
  const applySolo = () => {
    const solo = soloPanel(collapsedNow());
    if (solo) layout.dataset.solo = solo;
    else delete layout.dataset.solo;
  };

  const applyTerminal = (height) => {
    if (empilhado()) return;
    const max = Math.max(main.clientHeight - 160, LIMITS.terminalHeight);
    state.terminalHeight = clamp(Math.round(height), LIMITS.terminalHeight, max);
    applyTerminalSize();
  };

  const resetRepos = () => {
    // volta para a fração inicial da barra lateral
    applyRepos(sidebar.clientHeight * REPOS_RATIO);
  };

  const resetTerminal = () => {
    state.terminalHeight = DEFAULTS.terminalHeight;
    applyTerminalSize();
  };

  // a altura que está na tela agora (base do teclado quando nunca se arrastou)
  const reposNow = () => repos.getBoundingClientRect().height;
  const terminalNow = () => terminal.getBoundingClientRect().height;

  /* ------------------------------------------------- celular (empilhado) */

  /**
   * No celular os painéis ficam um embaixo do outro, e cada divisória muda a
   * altura do painel logo acima dela: a lista de repositórios, a de arquivos
   * ou o editor. O terminal sempre ocupa a tela inteira quando se chega nele.
   */
  const applyMobile = (name, height) => {
    const panel = document.getElementById(MOBILE_PANELS[name]);
    const screen = window.visualViewport?.height || window.innerHeight;
    const max = Math.max(screen - 120, LIMITS.mobileHeight);
    state.mobile[name] = clamp(Math.round(height), LIMITS.mobileHeight, max);
    panel.style.setProperty("--m-h", `${state.mobile[name]}px`);
    notifyResize();
  };

  const resetMobile = (name) => {
    delete state.mobile[name];
    document.getElementById(MOBILE_PANELS[name]).style.removeProperty("--m-h");
    notifyResize();
  };

  /** Aplica (no celular) ou tira (no computador) as alturas guardadas. */
  const applyMobileSizes = () => {
    for (const [name, id] of Object.entries(MOBILE_PANELS)) {
      const height = state.mobile[name];
      const panel = document.getElementById(id);
      if (empilhado() && height) panel.style.setProperty("--m-h", `${height}px`);
      else panel.style.removeProperty("--m-h");
    }
  };

  const mobileNow = (name) => document.getElementById(MOBILE_PANELS[name]).getBoundingClientRect().height;

  /** Onde o dedo começou e a altura do painel ali: a divisória anda o mesmo que o dedo. */
  let grab = null;
  const grabMobile = (name, event) => {
    grab = { y: event.clientY, height: mobileNow(name) };
  };
  const dragMobile = (name, event) => applyMobile(name, grab.height + event.clientY - grab.y);

  /* ------------------------------------------------------------- divisórias */

  // no celular, a divisória da barra lateral fica entre os arquivos e o editor
  bindSplitter(document.getElementById("splitter-sidebar"), {
    cursor: () => (empilhado() ? "row-resize" : "col-resize"),
    onStart: (event) => grabMobile("files", event),
    onMove: (event) => {
      if (empilhado()) dragMobile("files", event);
      else applySidebar(event.clientX - sidebar.getBoundingClientRect().left);
    },
    onStep: (delta) => {
      if (empilhado()) applyMobile("files", mobileNow("files") + delta);
      else applySidebar(state.sidebarWidth + delta);
    },
    onDone: (restore) => {
      if (restore) {
        if (empilhado()) resetMobile("files");
        else applySidebar(DEFAULTS.sidebarWidth);
      }
      write(state);
    },
  });

  bindSplitter(document.getElementById("splitter-repos"), {
    cursor: "row-resize",
    onStart: (event) => grabMobile("repos", event),
    onMove: (event) => {
      if (empilhado()) dragMobile("repos", event);
      else applyRepos(event.clientY - repos.getBoundingClientRect().top);
    },
    onStep: (delta) => {
      if (empilhado()) applyMobile("repos", mobileNow("repos") + delta);
      else applyRepos((state.reposHeight || reposNow()) + delta);
    },
    onDone: (restore) => {
      if (restore) {
        if (empilhado()) resetMobile("repos");
        else resetRepos();
      }
      write(state);
    },
  });

  // no celular, a divisória do terminal muda a altura do editor
  bindSplitter(document.getElementById("splitter-terminal"), {
    cursor: "row-resize",
    onStart: (event) => grabMobile("editor", event),
    onMove: (event) => {
      if (empilhado()) {
        dragMobile("editor", event);
        return;
      }
      const rect = main.getBoundingClientRect();
      applyTerminal(rect.bottom - event.clientY);
    },
    onStep: (delta) => {
      if (empilhado()) applyMobile("editor", mobileNow("editor") + delta);
      else applyTerminal((state.terminalHeight || terminalNow()) + delta);
    },
    onDone: (restore) => {
      if (restore) {
        if (empilhado()) resetMobile("editor");
        else resetTerminal();
      }
      write(state);
    },
  });

  /* ------------------------------------------------------- painéis expansíveis */

  const notifyResize = () => {
    requestAnimationFrame(() => onResize?.());
  };

  const applyCollapsed = (name) => {
    const collapsed = isCollapsed(name);
    nodes[name]?.classList.toggle("collapsed", collapsed);

    if (name === "terminal") {
      main.classList.toggle("terminal-collapsed", collapsed);
    } else if (name === "editor") {
      main.classList.toggle("editor-collapsed", collapsed);
    } else if (name === "repos" || name === "files") {
      sidebar.classList.toggle(`${name}-collapsed`, collapsed);
    }

    applySolo();
    applyTerminalSize();

    const button = buttons[name];
    if (button) {
      const panel = PANELS[name];
      button.setAttribute("aria-pressed", collapsed ? "true" : "false");
      button.classList.toggle("active", collapsed);
      if (panel.glyph) button.textContent = collapsed ? "▴" : panel.glyph;
      button.title = `${collapsed ? "Mostrar" : "Recolher"} ${panel.title}`;
      button.setAttribute("aria-label", button.title);
    }
  };

  const toggle = (name) => {
    if (!nodes[name]) return;
    if (locked.has(name)) return onLocked?.(name);
    state.collapsed[name] = !state.collapsed[name];
    applyCollapsed(name);
    write(state);
    notifyResize();
  };

  /** Prende o painel recolhido; ao soltar, ele volta como o usuário tinha deixado. */
  const lock = (name, on) => {
    if (locked.has(name) === on) return;
    if (on) locked.add(name);
    else locked.delete(name);
    nodes[name].classList.toggle("locked", on);
    (name === "repos" ? sidebar : main).classList.toggle(`${name}-locked`, on);
    applyCollapsed(name);
    notifyResize();
  };

  /** Abre o painel (se não estiver preso), e guarda a escolha. */
  const open = (name) => {
    if (locked.has(name) || !state.collapsed[name]) return;
    state.collapsed[name] = false;
    applyCollapsed(name);
    write(state);
    notifyResize();
  };

  for (const name of Object.keys(PANELS)) {
    buttons[name]?.addEventListener("click", () => toggle(name));
    applyCollapsed(name);
  }

  /* ------------------------------------------------------------- aplicação */

  applySidebar(state.sidebarWidth);
  if (state.reposHeight > 0) {
    applyRepos(state.reposHeight);
  } else {
    // primeira vez: a lista de repositórios fica com um terço da barra lateral
    applyRepos(sidebar.clientHeight * REPOS_RATIO);
  }
  applyTerminalSize();
  applyMobileSizes();

  // a janela encolheu: a barra lateral não pode ficar maior que a tela
  window.addEventListener("resize", () => {
    applyMobileSizes();
    applySidebar(state.sidebarWidth);
    if (!state.collapsed.sidebar && state.reposHeight > 0) applyRepos(state.reposHeight);
    applyTerminalSize();
    notifyResize();
  });

  notifyResize();

  return {
    toggle,
    lock,
    open,
    isCollapsed,
  };
}
