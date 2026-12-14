/**
 * Banco de dados: a tela que abre ao tocar num arquivo .db, .sqlite ou .sqlite3.
 *
 * Três painéis, com o comportamento dos painéis do vsx (recolher, ampliar pelo
 * nome, divisórias): a árvore das tabelas, o editor de SQL e o resultado. No
 * computador a árvore fica à esquerda; no celular os três ficam um embaixo do
 * outro, sempre com os títulos à vista.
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
  tables: { node: "db-tables", title: "as tabelas" },
  sql: { node: "db-sql", title: "o editor de SQL" },
  result: { node: "db-result", title: "o resultado" },
};

/** Recolher, ampliar e dividir o espaço entre os três painéis. */
function setupPanels({ root, onResize }) {
  const saved = load(LAYOUT_KEY);
  const state = {
    width: saved.width || 300,
    weights: { tables: 1, sql: 1.3, result: 1.5, ...saved.weights },
    collapsed: { ...saved.collapsed },
  };
  /** O painel ampliado pelo toque no nome e, com o teclado aberto, o do editor. */
  let full = null;
  let typing = false;
  const names = Object.keys(PANELS);
  const node = (name) => $(PANELS[name].node);
  const solo = () => (typing ? "sql" : full);
  const folded = (name) => (solo() ? solo() !== name : Boolean(state.collapsed[name]));

  function render() {
    for (const name of names) {
      const panel = node(name);
      const off = folded(name);
      panel.classList.toggle("collapsed", off);
      panel.style.setProperty("--weight", state.weights[name]);
      const button = panel.querySelector(".panel-toggle");
      button.textContent = off ? "▴" : "▾";
      button.setAttribute("aria-pressed", String(off));
      button.title = `${off ? "Mostrar" : "Recolher"} ${PANELS[name].title}`;
      button.setAttribute("aria-label", button.title);
    }
    root.style.setProperty("--db-width", `${state.width}px`);
    const phone = stacked();
    $("db-splitter-tables").hidden = phone && (folded("tables") || folded("sql"));
    $("db-splitter-result").hidden = folded("sql") || folded("result");
    root.classList.toggle("tables-collapsed", !phone && folded("tables"));
    // a logo flutua sobre o último painel aberto, sem tapar os títulos recolhidos
    const open = (phone ? names : ["sql", "result"]).filter((name) => !folded(name));
    const last = open.at(-1);
    const box = root.getBoundingClientRect();
    const floor = last ? node(last).getBoundingClientRect().bottom : box.bottom;
    root.style.setProperty("--db-floor", `${Math.max(0, Math.round(box.bottom - floor))}px`);
    root.classList.toggle("sql-last", last === "sql");
    root.classList.toggle("typing", typing);
    onResize();
  }

  const save = () => store(LAYOUT_KEY, state);

  function toggle(name) {
    const open = folded(name);
    // ampliado: o botão de outro painel volta aos tamanhos de antes com ele aberto
    full = null;
    state.collapsed[name] = !open;
    save();
    render();
  }

  function fill(name) {
    if (stacked() && full !== name) full = name;
    else full = null;
    state.collapsed[name] = false;
    save();
    render();
  }

  /** Deixa o painel à vista, sem mexer nos outros. */
  function show(name) {
    if (full !== name) full = null;
    state.collapsed[name] = false;
    render();
  }

  /** No celular, a árvore se dobra para dar lugar ao que o aluno foi ver. */
  function foldTables() {
    if (stacked()) state.collapsed.tables = true;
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
        else divide(above, below, grab.height + event.clientY - grab.y);
      },
      onStep: (delta) => {
        if (vertical()) widen(node(above).offsetWidth + delta);
        else divide(above, below, node(above).offsetHeight + delta);
      },
      onDone: (restore) => {
        if (restore && vertical()) state.width = 300;
        else if (restore) Object.assign(state.weights, defaults);
        save();
        render();
      },
    });
  };
  splitter("db-splitter-tables", "tables", "sql", { tables: 1, sql: 1.3 });
  splitter("db-splitter-result", "sql", "result", { sql: 1.3, result: 1.5 });

  for (const name of names) {
    node(name).querySelector(".panel-toggle").addEventListener("click", () => toggle(name));
    node(name).querySelector(".panel-name").addEventListener("click", () => fill(name));
  }

  return {
    render,
    show,
    foldTables,
    setTyping(on) {
      if (typing === on) return;
      typing = on;
      render();
    },
  };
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
  let ownHistory = false;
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

  const panels = setupPanels({ root, onResize: () => cm.refresh() });

  /* ---------------------------------------------------------- scripts */

  function keepScripts() {
    if (!path) return;
    scripts.text = cm.getValue();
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
    tree.append(el("div", { class: "tree-row tree-root", role: "treeitem", title: path }, [codicon("database", "tree-icon"), el("span", { class: "tree-root-name", text: name })]));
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

  function showOutcome({ results, error, ms, transaction }, { browse, notSaved }) {
    const affected = results.reduce((sum, item) => sum + (item.affected ?? 0), 0);
    const writes = results.some((item) => item.affected !== null);
    const done = plural(results.length, "comando executado", "comandos executados");
    const detail = [done, writes && plural(affected, "linha afetada", "linhas afetadas"), `${ms} ms`].filter(Boolean).join(" · ");
    const friendly = error && explain(error.message);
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
    if (stacked()) cm.getInputField().blur(); // o teclado sai da frente do resultado
    panels.foldTables();
    panels.show("result");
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
    $("db-name").textContent = name;
    $("db-path").textContent = target.includes("/") ? target.slice(0, -name.length - 1) : "";
    scripts = { text: "", unrun: "", runs: [], ...load(SCRIPTS_KEY)[idOf(target)] };
    root.hidden = false;
    document.documentElement.classList.add("running");
    window.history.pushState({ vsxDatabase: true }, "");
    ownHistory = true;
    fit();
    cm.setValue(scripts.text);
    cm.clearHistory();
    closeHistory();
    renderTree();
    setRunning(false);
    show(el("p", { class: "db-wait" }, [el("span", { class: "spinner", "aria-hidden": "true" }), "Abrindo o banco…"]));
    panels.render();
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
        el("button", { class: "btn db-retry", type: "button", onclick: () => shut().then(() => open(target)) }, "Tentar de novo"),
      );
      return;
    }
    if (path !== target) return;
    show(
      summary("", tables.length ? "Banco aberto" : "Banco vazio", tables.length ? "Escreva um comando SQL e toque em Executar, ou toque em ▷ numa tabela para ver os registros." : "Crie a primeira tabela no SQL e toque em Executar."),
    );
  }

  /** Fecha e tira do histórico o passo que a tela criou. */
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
    clear(output);
    clear(tree);
    document.documentElement.classList.remove("running");
    if (!ownHistory) return Promise.resolve();
    ownHistory = false;
    return new Promise((resolve) => {
      window.addEventListener("popstate", () => resolve(), { once: true });
      window.history.back();
    });
  }

  async function close() {
    if (!path) return;
    if (pending && !(await ask({ title: "Fechar o banco?", text: "Há uma transação aberta. Sem executar COMMIT, as mudanças dela se perdem.", confirmLabel: "Fechar mesmo assim", danger: true }))) return;
    await shut();
  }

  /** Acompanha a área visível: com o teclado do celular aberto, fica só o editor. */
  let tallest = { width: 0, height: 0 };
  function fit() {
    if (root.hidden) return;
    const view = window.visualViewport;
    const height = view?.height || window.innerHeight;
    if (tallest.width !== window.innerWidth) tallest = { width: window.innerWidth, height };
    tallest.height = Math.max(tallest.height, height);
    root.style.height = `${Math.round(height)}px`;
    root.style.top = `${Math.round(view?.offsetTop || 0)}px`;
    panels.setTyping(stacked() && tallest.height - height > 150 && $("db-editor").contains(document.activeElement));
    panels.render();
  }
  window.visualViewport?.addEventListener("resize", fit);
  window.visualViewport?.addEventListener("scroll", fit);
  window.addEventListener("resize", fit);

  runButton.addEventListener("click", run);
  stopButton.addEventListener("click", stop);
  $("btn-db-close").addEventListener("click", close);
  $("btn-db-history").addEventListener("click", () => {
    if (!history.hidden) return closeHistory();
    renderHistory();
    panels.show("sql");
    history.hidden = false;
    $("btn-db-history").classList.add("active");
    $("btn-db-history").setAttribute("aria-expanded", "true");
  });
  window.addEventListener("popstate", () => {
    if (!path || !ownHistory) return;
    ownHistory = false;
    if (!pending) return shut();
    // a transação aberta pede confirmação: a tela continua, com o passo de volta
    window.history.pushState({ vsxDatabase: true }, "");
    ownHistory = true;
    close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !path || event.defaultPrevented || document.documentElement.classList.contains("modal-open")) return;
    if (!history.hidden) closeHistory();
    else close();
  });
  window.addEventListener("pagehide", keepScripts);

  return { open, close, get isOpen() { return path !== null; } };
}
