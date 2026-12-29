/**
 * Banco de dados: a tela que abre ao tocar num arquivo .db, .sqlite ou .sqlite3.
 *
 * Três painéis, com o comportamento dos painéis do vsx (recolher, ampliar pelo
 * nome, divisórias): a árvore das tabelas, o editor de SQL e o resultado. No
 * computador a árvore fica à esquerda; no celular os três ficam numa coluna que
 * rola, com a sanfona da tela principal: o título que passa por baixo da barra
 * vira um botão na faixa dela, e a árvore se dobra ao rolar.
 *
 * Cada execução que muda o banco já guarda o arquivo no projeto. Os últimos 10
 * scripts executados em cada banco ficam no localStorage, com o texto atual.
 * A logo do vsx, o voltar do celular e o Esc fecham a tela.
 */
import { ask } from "./dialog.js";
import { clear, el, relativeTime } from "./dom.js";
import { holdGutter } from "./editor.js";
import { bindSplitter } from "./layout.js";
import { columnKind, explain, isDatabasePath, SqliteFile } from "./sqlite.js";
import { setupTouchDelete } from "./touch-delete.js";

export { isDatabasePath };

const LAYOUT_KEY = "vsx.db-layout";
const SCRIPTS_KEY = "vsx.sql-scripts";
const MAX_SCRIPTS = 10;
/** De quantos bancos os scripts ficam guardados. */
const MAX_DATABASES = 20;
const MIN_HEIGHT = 80;
const MAX_CELL = 2000;

const ZOOM_KEY = "vsx.dbCodeSize";
const ZOOM_MIN = 10;
const ZOOM_MAX = 32;
const ZOOM_NORMAL = 13;

const $ = (id) => document.getElementById(id);
const stacked = () => window.matchMedia("(max-width: 860px)").matches;
const plural = (count, one, many) => `${count.toLocaleString("pt-BR")} ${count === 1 ? one : many}`;
const lines = (count) => plural(count, "linha", "linhas");

const load = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
};
const store = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* sem espaço: vale só enquanto a tela está aberta */
  }
};

/** A lista com `sql` na frente, sem repetir, com no máximo 10. */
export function addScript(list, sql, ok, at = Date.now()) {
  return [{ sql, ok, at }, ...list.filter((item) => item.sql !== sql)].slice(0, MAX_SCRIPTS);
}

/** O valor de uma célula como o SQLite mostra. */
export function cellText(value) {
  if (value === null) return "NULL";
  if (value instanceof Uint8Array) return `(binário, ${plural(value.length, "byte", "bytes")})`;
  // os inteiros chegam como BigInt: um número comum é sempre REAL
  if (typeof value === "number" && Number.isInteger(value) && Math.abs(value) < 1e15) return value.toFixed(1);
  const text = String(value);
  return text.length > MAX_CELL ? `${text.slice(0, MAX_CELL)}…` : text;
}

const codicon = (name, extra = "") => el("span", { class: `${extra} codicon codicon-${name}`.trim(), "aria-hidden": "true" });

/** O ícone de cada tipo de campo. */
const TYPE_ICONS = {
  integer: "symbol-numeric",
  real: "symbol-ruler",
  numeric: "symbol-operator",
  text: "symbol-string",
  date: "calendar",
  boolean: "symbol-boolean",
  json: "json",
  blob: "file-binary",
  any: "question",
};

/* ---------------------------------------------------------------- painéis */

const PANELS = {
  tables: { node: "db-tables", title: "as tabelas", chip: "Tabelas" },
  sql: { node: "db-sql", title: "o editor de SQL", chip: "SQL" },
  result: { node: "db-result", title: "o resultado", chip: "Resultado" },
};

/**
 * Recolher, ampliar e dividir o espaço entre os três painéis.
 *
 * No computador os três dividem a tela. No celular eles ficam numa coluna que
 * rola, como a tela principal do vsx (js/dock.js): cada painel tem a sua
 * altura (a divisória logo abaixo dele muda), o toque no nome amplia o painel
 * para a área toda abaixo da barra e o painel cujo título passa por baixo da
 * barra vira um botão na faixa dela. A árvore das tabelas, depois de passar
 * inteira por baixo da barra, se dobra: sai da página e volta ao chegar ao topo.
 */
function setupPanels({ root, onResize }) {
  const saved = load(LAYOUT_KEY);
  const state = {
    width: saved.width || 300,
    weights: { tables: 1, sql: 1.3, result: 1.5, ...saved.weights },
    /** No celular: a altura escolhida com a divisória (sem ela, uma parte da tela). */
    heights: { ...saved.heights },
    collapsed: { ...saved.collapsed },
  };
  /** O painel ampliado pelo toque no nome. */
  let full = null;
  /**
   * Com o teclado aberto, nada muda de tamanho (como o editor da tela principal):
   * as alturas partem da tela sem o teclado, e a coluna rola até o cursor.
   */
  let keyboard = false;
  let tall = 0;
  const names = Object.keys(PANELS);
  const node = (name) => $(PANELS[name].node);
  const page = root.querySelector(".db-layout");
  const bar = root.querySelector(".db-bar");
  const dock = $("db-dock");
  const chips = Object.fromEntries(names.map((name) => [name, dock.querySelector(`[data-db-open="${name}"]`)]));
  /** A faixa de baixo: os painéis com o título ainda abaixo da tela (some com o teclado). */
  const bottomDock = $("db-dock-bottom");
  /** A altura da faixa de baixo (a última medida). */
  let lowHeight = 53;
  const lows = Object.fromEntries(names.map((name) => [name, bottomDock.querySelector(`[data-db-goto="${name}"]`)]));
  /** Celular: a árvore dobrada ao rolar e os painéis com o título atrás da barra. */
  let docked = false;
  let peek = new Set();
  let quiet = false;
  let lastY = 0;
  const folded = (name) => Boolean(state.collapsed[name]);
  /**
   * Fora da página, no celular: a árvore dobrada ao rolar (fica na faixa de cima) e o
   * Resultado recolhido, que fica preso na faixa de baixo, como o terminal com o Codespace
   * desligado. Assim ele não sobe para a tela quando o teclado abre no SQL.
   */
  const gone = (name) => stacked() && ((name === "tables" && docked) || (name === "result" && folded("result")));
  /** A área abaixo da barra, sem contar o teclado. */
  const area = () => Math.max(page.clientHeight, tall - bar.offsetHeight);

  /** A altura de um painel aberto no celular. O SQL é como o editor da tela principal: 62% e pelo menos 260 px. */
  function heightOf(name, space) {
    // ampliado: entre a barra de cima e a faixa de baixo, onde fica o título do painel seguinte
    if (full === name) return Math.max(space - (names.slice(names.indexOf(name) + 1).some((next) => !folded(next)) ? lowHeight : 0), MIN_HEIGHT);
    if (name === "result") return space;
    const base = state.heights[name] || (name === "tables" ? space * 0.42 : Math.max(space * 0.62, 260));
    return Math.round(Math.min(Math.max(base, MIN_HEIGHT), space));
  }

  function renderDock() {
    const phone = stacked();
    let any = false;
    for (const name of names) {
      const show = phone && (peek.has(name) || (name === "tables" && gone(name)));
      chips[name].hidden = !show;
      any ||= show;
    }
    dock.hidden = !any;
  }

  /** O painel fica na faixa de baixo enquanto o título não aparece inteiro acima dela. */
  function renderBottom() {
    const off = !stacked() || keyboard || root.hidden;
    let any = false;
    if (!off) {
      // a medida é sempre a da faixa, à vista ou não: assim ela não aparece e some sem parar
      const limit = page.getBoundingClientRect().bottom - lowHeight;
      for (const name of names) {
        const panel = node(name);
        const show =
          (name === "result" && gone(name)) ||
          (!gone(name) && panel.offsetParent !== null && panel.querySelector(".panel-head").getBoundingClientRect().bottom > limit + 1);
        lows[name].hidden = !show;
        any ||= show;
      }
    }
    bottomDock.hidden = off || !any;
    if (!bottomDock.hidden) lowHeight = bottomDock.offsetHeight;
    root.style.setProperty("--db-dock-bottom-h", bottomDock.hidden ? "0px" : `${bottomDock.offsetHeight}px`);
  }

  /** A logo flutua sobre o painel do fundo da tela, sem tapar os títulos recolhidos. */
  function renderFloor() {
    renderBottom();
    const phone = stacked();
    const open = (phone ? names : ["sql", "result"]).filter((name) => !folded(name) && !gone(name));
    const last = open.at(-1);
    const box = root.getBoundingClientRect();
    const floor = last ? node(last).getBoundingClientRect().bottom : box.bottom;
    // acima da faixa de baixo, que já sobe a logo sozinha (css: --db-dock-bottom-h)
    const strip = stacked() && !bottomDock.hidden ? bottomDock.offsetHeight : 0;
    root.style.setProperty("--db-floor", `${Math.max(0, Math.round(box.bottom - strip - floor))}px`);
    // no celular, vale o painel que está no fundo da tela agora
    let bottom = last;
    if (phone && last) {
      const y = Math.min(box.bottom - (bottomDock.hidden ? 0 : bottomDock.offsetHeight), floor) - 40; // acima da faixa de baixo
      bottom = open.find((name) => {
        const rect = node(name).getBoundingClientRect();
        return rect.top <= y && y < rect.bottom;
      });
    }
    root.classList.toggle("sql-last", bottom === "sql");
    // o Executar acompanha o fundo da parte do SQL que está na tela (sem descer atrás do teclado)
    let lift = 0;
    if (phone && !folded("sql")) {
      const sql = node("sql").getBoundingClientRect();
      const room = sql.height - node("sql").querySelector(".panel-head").offsetHeight - 76;
      const visible = page.getBoundingClientRect().bottom - (bottomDock.hidden ? 0 : bottomDock.offsetHeight);
      lift = Math.min(Math.max(0, sql.bottom - visible), Math.max(0, room));
    }
    root.style.setProperty("--db-run-lift", `${Math.round(lift)}px`);
  }

  function render() {
    const phone = stacked();
    renderDock(); // a faixa muda a altura da barra: vem antes de medir
    const space = area();
    // as telas que abrem abaixo da barra (Linguagens, Exemplos, Manual) ficam abaixo desta
    document.documentElement.style.setProperty("--db-bar-h", `${bar.offsetHeight}px`);
    for (const name of names) {
      const panel = node(name);
      const off = folded(name);
      panel.classList.toggle("collapsed", off);
      panel.classList.toggle("docked", gone(name));
      panel.classList.toggle("full", phone && full === name && !off);
      panel.style.setProperty("--weight", state.weights[name]);
      if (phone && !off) panel.style.setProperty("--db-h", `${heightOf(name, space)}px`);
      else panel.style.removeProperty("--db-h");
      const button = panel.querySelector(".panel-toggle");
      button.textContent = off ? "▴" : "▾";
      button.setAttribute("aria-pressed", String(off));
      button.title = `${off ? "Mostrar" : "Recolher"} ${PANELS[name].title}`;
      button.setAttribute("aria-label", button.title);
    }
    root.style.setProperty("--db-width", `${state.width}px`);
    // no celular, a divisória abaixo de um painel muda a altura dele
    $("db-splitter-tables").hidden = phone ? folded("tables") || gone("tables") : false;
    $("db-splitter-result").hidden = folded("sql") || folded("result");
    root.classList.toggle("tables-collapsed", !phone && folded("tables"));
    root.classList.toggle("keyboard", keyboard);
    renderFloor();
    onResize();
  }

  const save = () => store(LAYOUT_KEY, { width: state.width, weights: state.weights, heights: state.heights, collapsed: state.collapsed });

  /** Rola a coluna do celular sem disparar a dobra da árvore. */
  function scrollBy(delta) {
    if (Math.abs(delta) < 1) return;
    quiet = true;
    page.scrollTop += delta;
    lastY = page.scrollTop;
    requestAnimationFrame(() => (quiet = false));
  }

  const fromTop = (element) => element.getBoundingClientRect().top - page.getBoundingClientRect().top;

  /** Faz a mudança sem a tela pular: `anchor` fica à mesma distância da barra. */
  function keepPlace(change, anchor) {
    const before = fromTop(anchor);
    change();
    render();
    scrollBy(fromTop(anchor) - before);
    // a faixa pode ter ganhado ou perdido um botão: o painel volta ao lugar
    updatePeek();
    scrollBy(fromTop(anchor) - before);
  }

  /** Os painéis com o título atrás da barra (só no celular). */
  function underBar() {
    const next = new Set();
    if (!stacked()) return next;
    const limit = page.getBoundingClientRect().top - 4; // o respiro de 3 px do topo não conta
    for (const name of names) {
      if (gone(name)) continue;
      if (node(name).querySelector(".panel-head").getBoundingClientRect().top < limit) next.add(name);
    }
    return next;
  }

  /** Põe na faixa os painéis cujo título passou por baixo da barra e tira os que voltaram. */
  function updatePeek() {
    const next = underBar();
    if (next.size === peek.size && [...next].every((name) => peek.has(name))) return renderFloor();
    const before = bar.offsetHeight;
    peek = next;
    renderDock();
    // a barra cresceu ou encolheu: a rolagem compensa, e as alturas se refazem
    scrollBy(bar.offsetHeight - before);
    render();
  }

  /** Rola até o painel, com o título logo abaixo da barra. */
  function scrollTo(name) {
    const index = names.indexOf(name);
    // o destino e o que vem depois dele vão ficar à vista: saem da faixa antes de medir
    peek = new Set([...peek].filter((other) => names.indexOf(other) < index));
    render();
    scrollBy(fromTop(node(name)));
    breathe();
    requestAnimationFrame(() => {
      updatePeek();
      scrollBy(fromTop(node(name))); // a faixa pode ter crescido por cima do título
      breathe();
      requestAnimationFrame(updatePeek);
    });
  }

  /**
   * Dobra a árvore sem a tela pular. Fica um respiro de 3 px no topo: rolar
   * para cima até o começo é o gesto que a desdobra.
   */
  function dockTables() {
    keepPlace(() => (docked = true), node("sql"));
    breathe();
  }

  /** Com a árvore dobrada, a coluna nunca fica no 0: sem o respiro, não haveria como subir para desdobrá-la. */
  function breathe() {
    if (docked && page.scrollTop < 3) scrollBy(3 - page.scrollTop);
  }

  page.addEventListener(
    "scroll",
    () => {
      const y = page.scrollTop;
      const down = y > lastY;
      lastY = y;
      if (quiet || !stacked()) return renderFloor();
      updatePeek();
      if (down && !docked && !folded("tables")) {
        // a árvore passou inteira por baixo da barra: se dobra
        const limit = page.getBoundingClientRect().top;
        if ($("db-splitter-tables").getBoundingClientRect().bottom <= limit) dockTables();
      } else if (!down && docked && y <= 2) {
        // chegou ao topo: a árvore se desdobra acima
        keepPlace(() => (docked = false), node("sql"));
      }
      updatePeek();
    },
    { passive: true },
  );

  function toggle(name) {
    const open = folded(name);
    full = null;
    state.collapsed[name] = !open;
    if (open && name === "tables") docked = false;
    save();
    render();
  }

  /** Amplia o painel. No celular ele ocupa a área toda abaixo da barra, e a tela rola até ele. */
  function fill(name) {
    state.collapsed[name] = false;
    save();
    if (!stacked()) {
      full = null;
      return render();
    }
    if (name === "tables") docked = false;
    full = name;
    render();
    scrollTo(name);
  }

  /** O toque no nome: amplia; no ampliado e já no lugar, volta ao tamanho de antes. */
  function tapName(name) {
    const placed = stacked() && Math.abs(fromTop(node(name))) < 4;
    if (full === name && placed) keepPlace(() => (full = null), node(name));
    else fill(name);
  }

  /** Deixa o painel à vista, sem mexer nos outros. */
  function show(name) {
    if (full !== name) full = null;
    state.collapsed[name] = false;
    render();
  }

  /** No celular, a árvore se dobra para dar lugar ao que o aluno foi ver. */
  function foldTables() {
    if (stacked() && !docked && !folded("tables")) dockTables();
    else render();
  }

  /** No celular, rola até o painel: o título logo abaixo da barra (o Executar sempre mostra o Resultado). */
  function reveal(name) {
    if (stacked()) scrollTo(name);
  }

  /** Ao abrir um banco, tudo volta ao começo da coluna. */
  function reset() {
    full = null;
    docked = false;
    peek = new Set();
    page.scrollTop = 0;
    lastY = 0;
    render();
  }

  /** A divisória muda os dois painéis ao lado dela; o outro fica como está. */
  function divide(above, below, height) {
    const total = node(above).offsetHeight + node(below).offsetHeight;
    if (total < MIN_HEIGHT * 2) return;
    const part = Math.min(Math.max(height, MIN_HEIGHT), total - MIN_HEIGHT) / total;
    const weight = state.weights[above] + state.weights[below];
    state.weights[above] = weight * part;
    state.weights[below] = weight * (1 - part);
    render();
  }
  /** No celular, a divisória muda só o painel de cima: o que vem abaixo desce. */
  function resize(above, height) {
    full = null;
    state.heights[above] = Math.round(Math.min(Math.max(height, MIN_HEIGHT), page.clientHeight));
    render();
  }
  const widen = (width) => {
    state.width = Math.round(Math.min(Math.max(width, 200), Math.max(window.innerWidth - 320, 200)));
    render();
  };

  const splitter = (id, above, below, defaults) => {
    let grab = null;
    const vertical = () => id === "db-splitter-tables" && !stacked();
    bindSplitter($(id), {
      cursor: () => (vertical() ? "col-resize" : "row-resize"),
      onStart: (event) => (grab = { x: event.clientX, y: event.clientY, height: node(above).offsetHeight, width: node(above).offsetWidth }),
      onMove: (event) => {
        if (vertical()) widen(grab.width + event.clientX - grab.x);
        else if (stacked()) resize(above, grab.height + event.clientY - grab.y);
        else divide(above, below, grab.height + event.clientY - grab.y);
      },
      onStep: (delta) => {
        if (vertical()) widen(node(above).offsetWidth + delta);
        else if (stacked()) resize(above, node(above).offsetHeight + delta);
        else divide(above, below, node(above).offsetHeight + delta);
      },
      onDone: (restore) => {
        if (restore && vertical()) state.width = 300;
        else if (restore && stacked()) delete state.heights[above];
        else if (restore) Object.assign(state.weights, defaults);
        save();
        render();
      },
    });
  };
  splitter("db-splitter-tables", "tables", "sql", { tables: 1, sql: 1.3 });
  splitter("db-splitter-result", "sql", "result", { sql: 1.3, result: 1.5 });

  for (const item of names) {
    node(item).querySelector(".panel-toggle").addEventListener("click", () => toggle(item));
    node(item).querySelector(".panel-name").addEventListener("click", () => tapName(item));
    chips[item].addEventListener("click", () => fill(item));
    lows[item].addEventListener("click", () => fill(item));
  }

  return {
    render,
    show,
    fill,
    tapName,
    foldTables,
    reveal,
    reset,
    /** O nome da aba de SQL à vista, no botão da faixa. */
    setSqlName(text) {
      for (const chip of [chips.sql, lows.sql]) chip.querySelector("span:last-child").textContent = text;
    },
    /** O teclado abriu ou fechou; `height` é a altura da tela sem ele. */
    setKeyboard(on, height) {
      keyboard = on;
      tall = height;
    },
    /** Rola a coluna até o retângulo (o cursor) ficar entre a barra e o teclado. */
    keepVisible(rect) {
      if (!stacked()) return;
      const box = page.getBoundingClientRect();
      if (rect.bottom > box.bottom - 12) page.scrollTop += rect.bottom - box.bottom + 48;
      else if (rect.top < box.top + 8) page.scrollTop += rect.top - box.top - 48;
    },
  };
}

/* ------------------------------------------------------------------- zoom */

/**
 * Zoom do editor de SQL: a pinça, o Ctrl+roda e o Ctrl + / Ctrl - / Ctrl 0
 * mudam o tamanho da letra do SQL (e dos números das linhas), guardado no aparelho.
 */
function setupZoom(cm, area, visible) {
  const clamp = (value) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(value * 2) / 2));
  const distance = (touches) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
  let size = clamp(Number(load(ZOOM_KEY)) || ZOOM_NORMAL);
  let frame = 0;
  const apply = () => {
    area.style.setProperty("--db-code-size", `${size}px`);
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => cm.refresh());
  };
  const save = () => store(ZOOM_KEY, size);
  const resize = (next) => {
    size = clamp(next);
    apply();
  };
  apply();

  area.addEventListener(
    "wheel",
    (event) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      resize(size * (event.deltaY < 0 ? 1.1 : 1 / 1.1));
      save();
    },
    { passive: false },
  );
  document.addEventListener("keydown", (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || !visible() || !area.contains(document.activeElement)) return;
    const step = { "+": 1, "=": 1, "-": -1, _: -1, 0: 0 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    resize(step === 0 ? ZOOM_NORMAL : size + step);
    save();
  });

  // pinça: o CodeMirror redesenha as linhas e a tocada sai da página, então
  // os toques seguintes são ouvidos nos próprios alvos (como em js/expand.js)
  let pinch = null;
  let movedAt = -1;
  const move = (event) => {
    if (!pinch || event.touches.length < 2 || event.timeStamp === movedAt) return;
    movedAt = event.timeStamp;
    event.preventDefault();
    resize(pinch.size * (distance(event.touches) / pinch.from));
  };
  const stop = (event) => {
    if (!pinch || event.touches.length >= 2) return;
    for (const target of pinch.targets) {
      target.removeEventListener("touchmove", move);
      target.removeEventListener("touchend", stop);
      target.removeEventListener("touchcancel", stop);
    }
    pinch = null;
    save();
  };
  area.addEventListener(
    "touchstart",
    (event) => {
      if (pinch || event.touches.length !== 2) return;
      event.preventDefault();
      const targets = new Set([...event.touches].map((touch) => touch.target));
      pinch = { from: distance(event.touches), size, targets };
      for (const target of targets) {
        target.addEventListener("touchmove", move, { passive: false });
        target.addEventListener("touchend", stop);
        target.addEventListener("touchcancel", stop);
      }
    },
    { passive: false },
  );
  return { get size() { return size; } };
}

/* ------------------------------------------------------------------- tela */

/**
 * @param {object} options
 * @param {(path: string) => Promise<Uint8Array>} options.read  o arquivo, como está no projeto
 * @param {(path: string, bytes: Uint8Array) => Promise<void>} options.save  guarda o arquivo no projeto
 * @param {(path: string) => string} options.idOf  identifica o banco (projeto e caminho) para guardar os scripts
 */
export function setupDatabase({ read, save, idOf }) {
  const root = $("database");
  const output = $("db-output");
  const tree = $("db-tree");
  const history = $("db-history");
  const runButton = $("btn-db-run");
  const stopButton = $("btn-db-stop");

  let path = null;
  let file = null;
  let bytes = null; // como está guardado no projeto
  let ready = false;
  let running = false;
  let pending = false; // transação aberta com mudanças
  let tables = [];
  const expanded = new Set();
  /** { text, unrun, runs: [{ sql, ok, at }] } deste banco. */
  let scripts = { text: "", unrun: "", runs: [] };
  let markedLine = null;

  const cm = window.CodeMirror($("db-editor"), {
    mode: "text/x-sqlite",
    theme: "dracula",
    lineNumbers: true,
    indentUnit: 2,
    tabSize: 2,
    autoCloseBrackets: true,
    matchBrackets: true,
    extraKeys: {
      "Ctrl-Enter": () => run(),
      "Cmd-Enter": () => run(),
      Tab: (editor) => (editor.somethingSelected() ? editor.indentSelection("add") : editor.execCommand("insertSoftTab")),
    },
  });
  setupTouchDelete(cm);
  holdGutter(cm);
  setupZoom(cm, $("db-editor"), () => !root.hidden);

  const panels = setupPanels({ root, onResize: () => cm.refresh() });

  /* ------------------------------------------------------- abas de SQL */

  // SQL, SQL1, SQL2...: cada aba tem o seu texto (um Doc do CodeMirror) e o seu Resultado
  const tabsBox = $("db-tabs");
  const firstTab = $("db-tab-0");
  const resultName = $("db-result").querySelector(".panel-name");
  const newDoc = (text = "") => new window.CodeMirror.Doc(text, "text/x-sqlite");
  /** { name, doc, nodes, grids, scroll } */
  let sessions = [{ name: "SQL", doc: cm.getDoc(), nodes: [], grids: false, scroll: 0 }];
  let active = 0;

  function renderTabs() {
    firstTab.classList.toggle("active", active === 0);
    firstTab.title = active === 0 ? "Ampliar o editor de SQL" : "Ir para a aba SQL";
    firstTab.disabled = running && active !== 0;
    clear(tabsBox);
    sessions.slice(1).forEach((session, i) => {
      const index = i + 1;
      const on = index === active;
      const close = el("span", { class: "db-tab-close", role: "button", title: `Fechar ${session.name}`, "aria-label": `Fechar ${session.name}`, text: "×" });
      const tab = el("button", { class: `panel-title db-tab${on ? " active" : ""}`, type: "button", title: on ? "Ampliar o editor de SQL" : `Ir para a aba ${session.name}`, dataset: { tab: session.name }, disabled: running && !on }, [el("span", { text: session.name }), close]);
      tab.addEventListener("click", (event) => {
        if (event.target === close) return closeTab(index);
        if (on) panels.tapName("sql");
        else switchTab(index);
      });
      tabsBox.append(tab);
    });
    resultName.textContent = active === 0 ? "Resultado" : `Resultado ${sessions[active].name}`;
    panels.setSqlName(sessions[active].name);
    tabsBox.querySelector(".db-tab.active")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function switchTab(index) {
    if (running || index === active || !sessions[index]) return;
    const from = sessions[active];
    from.nodes = [...output.childNodes];
    from.grids = output.classList.contains("db-grids");
    from.scroll = output.scrollTop;
    if (markedLine) cm.removeLineClass(markedLine, "background", "db-error-line");
    markedLine = null;
    hideToast();
    closeHistory();
    active = index;
    const to = sessions[index];
    cm.swapDoc(to.doc);
    clear(output).append(...to.nodes);
    output.classList.toggle("db-grids", to.grids);
    output.scrollTop = to.scroll;
    renderTabs();
    panels.show("sql");
    if (!stacked()) cm.focus();
  }

  function addTab() {
    if (running) return;
    const used = new Set(sessions.map((session) => session.name));
    let n = 1;
    while (used.has(`SQL${n}`)) n++;
    sessions.push({ name: `SQL${n}`, doc: newDoc(), nodes: [emptyResult(`SQL${n}`)], grids: false, scroll: 0 });
    switchTab(sessions.length - 1);
    keepScripts();
  }

  async function closeTab(index) {
    const session = sessions[index];
    if (!session || index === 0 || running) return;
    if (session.doc.getValue().trim() && !(await ask({ title: `Fechar ${session.name}?`, text: "O SQL desta aba e o Resultado dela saem da tela.", confirmLabel: "Fechar a aba", danger: true }))) return;
    if (index === active) switchTab(index - 1);
    else if (index < active) active--;
    sessions.splice(index, 1);
    renderTabs();
    keepScripts();
  }

  /** Começa as abas do banco aberto: a SQL e as que ficaram guardadas. */
  function startTabs() {
    active = 0;
    sessions = [{ name: "SQL", doc: newDoc(scripts.text), nodes: [], grids: false, scroll: 0 }];
    for (const tab of scripts.tabs || []) sessions.push({ name: tab.name, doc: newDoc(tab.text), nodes: [emptyResult(tab.name)], grids: false, scroll: 0 });
    cm.swapDoc(sessions[0].doc);
    renderTabs();
    syncClear();
  }

  const emptyResult = (name) => el("p", { class: "db-note", text: `O Resultado de ${name} aparece aqui quando você executar o SQL desta aba.` });

  firstTab.addEventListener(
    "click",
    (event) => {
      if (active === 0) return; // na aba ativa, o nome amplia o painel
      event.stopImmediatePropagation();
      switchTab(0);
    },
    { capture: true },
  );
  $("btn-db-new-tab").addEventListener("click", addTab);

  // limpar a aba: apaga todo o SQL dela (o Desfazer do editor traz de volta)
  const clearButton = $("btn-db-clear");
  const syncClear = () => (clearButton.disabled = !cm.getValue());
  cm.on("change", syncClear);
  cm.on("swapDoc", syncClear);
  clearButton.addEventListener("click", async () => {
    if (!cm.getValue()) return;
    const name = sessions[active].name;
    if (!(await ask({ title: `Limpar ${name}?`, text: "Todo o SQL desta aba será apagado. O Resultado continua na tela.", confirmLabel: "Limpar", danger: true }))) return;
    cm.setValue("");
    keepScripts();
    if (!stacked()) cm.focus();
  });

  /* ---------------------------------------------------------- scripts */

  function keepScripts() {
    if (!path) return;
    scripts.text = sessions[0].doc.getValue();
    scripts.tabs = sessions.slice(1).map((session) => ({ name: session.name, text: session.doc.getValue() }));
    const all = load(SCRIPTS_KEY);
    const id = idOf(path);
    delete all[id]; // o usado por último fica no fim
    all[id] = scripts;
    for (const old of Object.keys(all).slice(0, -MAX_DATABASES)) delete all[old];
    store(SCRIPTS_KEY, all);
  }
  let keepTimer = 0;
  cm.on("change", () => {
    if (markedLine) cm.removeLineClass(markedLine, "background", "db-error-line");
    markedLine = null;
    clearTimeout(keepTimer);
    keepTimer = setTimeout(keepScripts, 400);
  });

  function closeHistory() {
    history.hidden = true;
    $("btn-db-history").classList.remove("active");
    $("btn-db-history").setAttribute("aria-expanded", "false");
  }

  function useScript(sql) {
    const current = cm.getValue();
    if (current.trim() && current !== sql && !scripts.runs.some((item) => item.sql === current)) scripts.unrun = current;
    if (sql === scripts.unrun) scripts.unrun = "";
    cm.setValue(sql);
    keepScripts();
    closeHistory();
    if (!stacked()) cm.focus();
  }

  function renderHistory() {
    const row = (sql, kind, when) =>
      el("button", { class: "db-script", type: "button", title: "Colocar este script no editor", onclick: () => useScript(sql) }, [
        el("code", { text: sql.trim() }),
        el("small", { class: kind }, when),
      ]);
    clear(history).append(
      el("p", { class: "db-history-title", text: "Últimos scripts executados" }),
      ...(scripts.unrun ? [row(scripts.unrun, "", "não executado")] : []),
      ...scripts.runs.map((item) => {
        const when = relativeTime(item.at);
        return row(item.sql, item.ok ? "ok" : "error", `${item.ok ? "executado" : "com erro"} · ${when === "agora" || when.includes("/") ? when : `há ${when}`}`);
      }),
    );
    if (!scripts.runs.length && !scripts.unrun) history.append(el("p", { class: "db-note", text: "Os 10 últimos scripts que você executar neste banco aparecem aqui." }));
  }

  /* ------------------------------------------------------------ árvore */

  const leaf = (depth, icon, name, detail = "") =>
    el("div", { class: "tree-row db-leaf", role: "treeitem", style: `padding-left:${6 + depth * 12}px` }, [
      codicon(icon, `tree-icon db-i-${icon}`),
      el("span", { class: "tree-name", text: name }),
      detail ? el("span", { class: "db-type", text: detail }) : null,
    ]);

  /** Uma linha que abre e fecha; `key` a identifica entre um desenho e outro. */
  function branch(depth, key, name, icon, extra, props = {}) {
    const open = expanded.has(key);
    const row = el("div", { class: "tree-row tree-folder", role: "treeitem", "aria-expanded": String(open), style: `padding-left:${6 + depth * 12}px`, ...props }, [
      codicon(open ? "chevron-down" : "chevron-right", "tree-caret"),
      codicon(icon, `tree-icon db-i-${icon}`),
      el("span", { class: "tree-name", text: name }),
      ...extra,
    ]);
    row.addEventListener("click", () => {
      if (!expanded.delete(key)) expanded.add(key);
      renderTree();
    });
    tree.append(row);
    return open;
  }

  /** O campo, com as marcas (chave, ligação, único, NULL) e, aberto, o que cada uma quer dizer. */
  function renderColumn(table, column) {
    const { kind, label } = columnKind(column.type);
    const { link } = column;
    // a chave primária INTEGER nunca fica vazia, mesmo sem NOT NULL
    const empty = !column.required && !column.key;
    const marks = [
      column.key && ["key", "Chave primária"],
      column.auto && ["list-ordered", column.auto === "autoincrement" ? "Autoincremento" : "Numeração automática"],
      link && ["key-foreign", `Chave estrangeira: ${link.table}`],
      column.unique && ["verified", "Único"],
      empty ? ["circle-slash", "Aceita NULL"] : ["pass", "Obrigatório"],
    ].filter(Boolean);
    const open = branch(2, `${table}\n${column.name}`, column.name, TYPE_ICONS[kind], [
      el("span", { class: "db-type", text: column.type || "sem tipo" }),
      el("span", { class: "db-marks" }, marks.map(([icon, title]) => el("span", { class: `codicon codicon-${icon} db-i-${icon}`, title, role: "img", "aria-label": title }))),
    ], { dataset: { column: `${table}.${column.name}` }, title: [column.type, ...marks.map(([, title]) => title)].filter(Boolean).join(" · ") });
    if (!open) return;
    tree.append(leaf(5, TYPE_ICONS[kind], column.type || "Sem tipo", label));
    if (column.key) tree.append(leaf(5, "key", "Chave primária", "identifica cada registro"));
    if (column.auto === "autoincrement") tree.append(leaf(5, "list-ordered", "Autoincremento", "AUTOINCREMENT: o banco numera sozinho e nunca reusa um número"));
    else if (column.auto) tree.append(leaf(5, "list-ordered", "Numeração automática", "INTEGER PRIMARY KEY: o banco numera sozinho"));
    if (link) {
      tree.append(leaf(5, "key-foreign", "Chave estrangeira", `→ ${link.table}${link.column ? `.${link.column}` : ""}`));
      for (const [rule, name] of [[link.remove, "Ao apagar"], [link.update, "Ao atualizar"]]) {
        if (rule && rule !== "NO ACTION") tree.append(leaf(6, "zap", name, rule));
      }
    }
    if (column.unique) tree.append(leaf(5, "verified", "Único", "não aceita valor repetido"));
    tree.append(empty ? leaf(5, "circle-slash", "Aceita NULL", "pode ficar sem valor") : leaf(5, "pass", "Obrigatório", "não aceita NULL"));
    if (column.initial !== null && column.initial !== undefined) tree.append(leaf(5, "symbol-constant", "Valor padrão", String(column.initial)));
    if (column.generated) tree.append(leaf(5, "symbol-operator", "Calculado", "o banco preenche sozinho"));
  }

  function renderTree() {
    clear(tree);
    const count = tables.filter((item) => item.type === "table").length;
    $("db-count").textContent = ready ? plural(count, "tabela", "tabelas") : "";
    if (!ready) return;
    const name = path.split("/").pop();
    // o banco e, na frente, a pasta onde ele está (BancoAula17/banco)
    const folder = path.includes("/") ? path.slice(0, -name.length - 1) : "";
    tree.append(
      el("div", { class: "tree-row tree-root", role: "treeitem", title: path }, [
        el("span", { class: "tree-icon sqlite-mark", "aria-hidden": "true" }),
        el("span", { class: "tree-root-name", text: name }),
        folder && el("span", { class: "db-folder", text: folder }),
      ]),
    );
    if (!tables.length) {
      tree.append(el("p", { class: "db-note" }, ["Este banco ainda não tem tabelas. Crie a primeira no SQL, por exemplo: ", el("code", { text: "CREATE TABLE alunos (id INTEGER PRIMARY KEY, nome TEXT);" })]));
      return;
    }
    for (const item of tables) {
      const what = item.type === "view" ? "view" : item.count === null ? "" : lines(Number(item.count));
      const open = branch(1, item.name, item.name, item.type === "view" ? "eye" : "table", [
        el("span", { class: "db-type", text: what }),
        el(
          "button",
          {
            class: "icon-btn tree-add",
            title: `Ver os registros de ${item.name}`,
            "aria-label": `Ver os registros de ${item.name}`,
            onclick: (event) => {
              event.stopPropagation();
              execute(`SELECT * FROM "${item.name.replace(/"/g, '""')}"`, { browse: item.name });
            },
          },
          codicon("play"),
        ),
      ], { title: item.name, dataset: { table: item.name } });
      if (!open) continue;
      for (const column of item.columns) renderColumn(item.name, column);
      for (const other of item.others) tree.append(leaf(3, other.type === "index" ? "list-ordered" : "zap", other.name, other.type === "index" ? "índice" : "gatilho"));
    }
  }

  /* --------------------------------------------------------- resultado */

  const summary = (kind, title, detail) =>
    el("div", { class: `db-summary ${kind}`, role: kind === "error" ? "alert" : "status" }, [el("strong", { text: title }), detail ? el("span", { text: detail }) : null]);

  function show(...nodes) {
    output.classList.remove("db-grids");
    clear(output).append(...nodes.filter(Boolean));
    output.scrollTop = 0;
  }

  function tableNode({ columns, rows, total }) {
    const head = el("tr", {}, columns.map((name) => el("th", { text: name })));
    const body = rows.map((row) =>
      el("tr", {}, row.map((value) => el("td", { class: value === null ? "null" : typeof value === "bigint" || typeof value === "number" ? "number" : "", text: cellText(value) }))),
    );
    return el("div", { class: "db-records", tabindex: "0" }, [
      el("table", {}, [el("thead", {}, head), el("tbody", {}, body)]),
      total > rows.length ? el("p", { class: "db-note", text: `Mostrando as primeiras ${rows.length} de ${lines(total)}.` }) : null,
    ]);
  }

  /** A linha de cima de um comando: o que foi, quanto deu e onde está no script. */
  function resultHead(item, browse) {
    const outcome = item.columns ? lines(item.total) : item.affected !== null ? plural(item.affected, "linha afetada", "linhas afetadas") : "feito";
    return el("p", { class: "db-result-head" }, [
      el("b", { text: browse ? `Registros de ${browse}` : item.command }),
      el("span", { text: outcome }),
      browse ? null : el("small", { text: `linha ${item.line} do script` }),
    ]);
  }

  function resultNode(item, browse) {
    const outcome = item.columns ? lines(item.total) : item.affected !== null ? plural(item.affected, "linha afetada", "linhas afetadas") : "feito";
    const also = item.columns && item.affected !== null ? ` · ${plural(item.affected, "linha afetada", "linhas afetadas")}` : "";
    return el("section", { class: "db-result" }, [
      el("p", { class: "db-result-head" }, [
        el("b", { text: browse ? `Registros de ${browse}` : item.command }),
        el("span", { text: outcome + also }),
        browse ? null : el("small", { text: `linha ${item.line} do script` }),
      ]),
      item.columns && item.total ? tableNode(item) : null,
      item.columns && !item.total ? el("p", { class: "db-note", text: `Nenhum registro. Colunas: ${item.columns.join(", ")}.` }) : null,
    ]);
  }

  /* ------------------------------------------- avisos em pop-up, embaixo */

  // com uma tabela no resultado, as mensagens saem da frente: vão para um pop-up
  const toast = el("div", { class: "db-toast", id: "db-toast", role: "status", hidden: true });
  const toastBody = el("div", { class: "db-toast-body" });
  const toastClose = el("button", { class: "icon-btn db-toast-close", title: "Fechar o aviso", "aria-label": "Fechar o aviso", text: "×" });
  toast.append(toastBody, toastClose);
  root.append(toast);
  let toastTimer = 0;
  const hideToast = () => {
    clearTimeout(toastTimer);
    toast.hidden = true;
    clear(toastBody);
  };
  toastClose.addEventListener("click", hideToast);
  function showToast(nodes, { stay }) {
    clearTimeout(toastTimer);
    clear(toastBody).append(...nodes.filter(Boolean));
    toast.hidden = false;
    // só sucesso some sozinho; erro e aviso ficam até fechar
    if (!stay) toastTimer = setTimeout(hideToast, 8000);
  }

  function showOutcome({ results, error, ms, transaction }, { browse, notSaved }) {
    const affected = results.reduce((sum, item) => sum + (item.affected ?? 0), 0);
    const writes = results.some((item) => item.affected !== null);
    const done = plural(results.length, "comando executado", "comandos executados");
    const detail = [done, writes && plural(affected, "linha afetada", "linhas afetadas"), `${ms} ms`].filter(Boolean).join(" · ");
    const friendly = error && explain(error.message);
    const grids = results.filter((item) => item.columns && item.total);
    if (grids.length) {
      // em Resultado, só as tabelas; o resto vira o aviso de baixo
      show(...grids.map((item) => el("section", { class: "db-result" }, [tableNode(item)])));
      // o cabeçalho fica preso embaixo da barra Resultado e as linhas rolam por trás dele
      output.classList.add("db-grids");
      showToast(
        [
          error
            ? summary("error", `Erro na linha ${error.line}: ${friendly || error.message}`, [friendly && `SQLite: ${error.message}`, `Antes do erro: ${detail}`].filter(Boolean).join(" · "))
            : summary("ok", "Executado com sucesso", detail),
          notSaved ? summary("error", "O banco mudou, mas não foi guardado no projeto", notSaved) : null,
          transaction ? summary("warn", "Há uma transação aberta", "Execute COMMIT para guardar as mudanças no projeto, ou ROLLBACK para desfazer.") : null,
          ...results.map((item) => resultHead(item, browse)),
        ],
        { stay: Boolean(error || notSaved || transaction) },
      );
      return;
    }
    hideToast();
    show(
      error
        ? summary("error", `Erro na linha ${error.line}: ${friendly || error.message}`, [friendly && `SQLite: ${error.message}`, results.length ? `Antes do erro: ${detail}` : "Nada foi executado"].filter(Boolean).join(" · "))
        : results.length
          ? summary("ok", "Executado com sucesso", detail)
          : summary("", "Nenhum comando para executar", "O script só tem comentários ou está vazio."),
      notSaved ? summary("error", "O banco mudou, mas não foi guardado no projeto", notSaved) : null,
      transaction ? summary("warn", "Há uma transação aberta", "Execute COMMIT para guardar as mudanças no projeto, ou ROLLBACK para desfazer.") : null,
      ...results.map((item) => resultNode(item, browse)),
    );
  }

  /* ---------------------------------------------------------- execução */

  function setRunning(on) {
    running = on;
    runButton.disabled = on || !ready;
    renderTabs(); // executando, as outras abas esperam
    clearTimeout(setRunning.timer);
    if (!on) {
      runButton.hidden = false;
      stopButton.hidden = true;
      return;
    }
    // uma execução rápida não pisca
    setRunning.timer = setTimeout(() => {
      runButton.hidden = true;
      stopButton.hidden = false;
      show(el("p", { class: "db-wait" }, [el("span", { class: "spinner", "aria-hidden": "true" }), "Executando…"]));
    }, 250);
  }

  async function execute(sql, { browse = "" } = {}) {
    if (running || !ready) return;
    const target = path;
    closeHistory();
    hideToast();
    if (stacked()) cm.getInputField().blur(); // o teclado sai da frente do resultado
    panels.foldTables();
    panels.show("result");
    panels.reveal("result");
    setRunning(true);
    let outcome;
    try {
      outcome = await file.run(sql);
    } catch (err) {
      if (path !== target || err.closed) return;
      setRunning(false);
      if (!err.stopped) show(summary("error", "Não foi possível executar", err.message));
      return;
    }
    if (path !== target) return;
    pending = outcome.transaction && outcome.unsaved;
    tables = outcome.tables;
    let notSaved = "";
    if (outcome.bytes) {
      bytes = outcome.bytes;
      try {
        await save(target, outcome.bytes);
      } catch (err) {
        notSaved = err.message || "Tente executar de novo.";
      }
    }
    if (path !== target) return;
    setRunning(false);
    renderTree();
    if (!browse && outcome.results.length + (outcome.error ? 1 : 0)) {
      scripts.runs = addScript(scripts.runs, sql, !outcome.error);
      if (scripts.unrun === sql) scripts.unrun = "";
      keepScripts();
    }
    showOutcome(outcome, { browse, notSaved });
    if (outcome.error && !browse) markedLine = cm.addLineClass(outcome.error.line - 1, "background", "db-error-line");
  }

  function run() {
    if (markedLine) cm.removeLineClass(markedLine, "background", "db-error-line");
    markedLine = null;
    return execute(cm.getValue());
  }

  /** Interrompe a consulta: o banco volta ao que está guardado no projeto. */
  async function stop() {
    if (!running) return;
    const reason = new Error("Interrompido");
    reason.stopped = true;
    file.end(reason);
    const lost = pending;
    const target = path;
    ready = false;
    try {
      await start(bytes);
    } catch (err) {
      if (path === target) show(summary("error", "Não foi possível reabrir o banco", err.message));
      return;
    }
    if (path !== target) return;
    show(summary("warn", "Execução interrompida", lost ? "As mudanças desta execução e da transação aberta foram desfeitas." : "As mudanças desta execução foram desfeitas."));
  }

  /** Abre `data` num worker novo. */
  async function start(data) {
    const mine = new SqliteFile();
    file = mine;
    pending = false;
    const opened = await mine.open(data);
    if (file !== mine) return mine.close();
    tables = opened.tables;
    ready = true;
    setRunning(false);
    renderTree();
  }

  /* ----------------------------------------------------- abrir e fechar */

  async function open(target) {
    if (path) return;
    path = target;
    ready = false;
    tables = [];
    expanded.clear();
    const name = target.split("/").pop();
    scripts = { text: "", unrun: "", runs: [], ...load(SCRIPTS_KEY)[idOf(target)] };
    root.hidden = false;
    document.documentElement.classList.add("running");
    fit();
    startTabs();
    closeHistory();
    renderTree();
    setRunning(false);
    show(el("p", { class: "db-wait" }, [el("span", { class: "spinner", "aria-hidden": "true" }), "Abrindo o banco…"]));
    panels.reset();
    $("btn-db-close").focus({ preventScroll: true });
    try {
      const data = await read(target);
      if (path !== target) return;
      bytes = data;
      await start(data.slice());
    } catch (err) {
      if (path !== target || err.closed) return;
      const why = explain(err.message);
      panels.show("result");
      show(
        summary("error", "Não foi possível abrir o banco", why || err.message),
        el("button", { class: "btn db-retry", type: "button", onclick: () => (shut(), open(target)) }, "Tentar de novo"),
      );
      return;
    }
    if (path !== target) return;
    show(
      summary("", tables.length ? "Banco aberto" : "Banco vazio", tables.length ? "Escreva um comando SQL e toque em Executar, ou toque em ▷ numa tabela para ver os registros." : "Crie a primeira tabela no SQL e toque em Executar."),
    );
  }

  function shut() {
    clearTimeout(keepTimer);
    keepScripts();
    const worker = file;
    path = null;
    file = null;
    bytes = null;
    ready = false;
    pending = false;
    worker?.close();
    setRunning(false);
    root.hidden = true;
    hideToast();
    clear(output);
    clear(tree);
    document.documentElement.classList.remove("running");
  }

  async function close() {
    if (!path) return;
    if (pending && !(await ask({ title: "Fechar o banco?", text: "Há uma transação aberta. Sem executar COMMIT, as mudanças dela se perdem.", confirmLabel: "Fechar mesmo assim", danger: true }))) return;
    shut();
  }

  /** Acompanha a área visível: com o teclado do celular aberto, a coluna rola até o cursor. */
  let tallest = { width: 0, height: 0 };
  function fit() {
    if (root.hidden) return;
    const view = window.visualViewport;
    const height = view?.height || window.innerHeight;
    if (tallest.width !== window.innerWidth) tallest = { width: window.innerWidth, height };
    tallest.height = Math.max(tallest.height, height);
    root.style.height = `${Math.round(height)}px`;
    root.style.top = `${Math.round(view?.offsetTop || 0)}px`;
    panels.setKeyboard(stacked() && tallest.height - height > 150, Math.round(tallest.height));
    panels.render();
    clearTimeout(caretTimer);
    caretTimer = setTimeout(keepCaret, 60);
  }
  let caretTimer = 0;
  /** O cursor do SQL fica à vista acima do teclado, como no editor da tela principal. */
  function keepCaret() {
    if (root.hidden || !cm.hasFocus()) return;
    panels.keepVisible(cm.cursorCoords(null, "window"));
  }
  cm.on("cursorActivity", () => requestAnimationFrame(keepCaret));
  window.visualViewport?.addEventListener("resize", fit);
  window.visualViewport?.addEventListener("scroll", fit);
  window.addEventListener("resize", fit);

  runButton.addEventListener("click", run);
  stopButton.addEventListener("click", stop);
  $("btn-db-close").addEventListener("click", close);
  $("btn-db-home").addEventListener("click", close); // a logo da barra também volta ao vsx
  $("btn-db-history").addEventListener("click", () => {
    if (!history.hidden) return closeHistory();
    renderHistory();
    panels.show("sql");
    history.hidden = false;
    $("btn-db-history").classList.add("active");
    $("btn-db-history").setAttribute("aria-expanded", "true");
  });
  // o voltar do celular chega como Esc (js/back.js)
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !path || event.defaultPrevented || document.documentElement.classList.contains("modal-open")) return;
    if ($("user-menu")?.hidden === false) return; // o Esc fecha só o menu da conta (js/main.js)
    if (event.target.closest?.(".modal-backdrop")) return; // e só a tela aberta por cima (Linguagens, Exemplos...)
    if (!history.hidden) closeHistory();
    else close();
  });
  window.addEventListener("pagehide", keepScripts);

  return { open, close, get isOpen() { return path !== null; } };
}
