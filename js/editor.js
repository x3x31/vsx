import { workspace } from "./api.js";
import { isRunnable } from "./run.js";
import { installProgress, isMissing, languageOf, onLanguagesChange } from "./languages.js";
import { downloadSize } from "./languages-screen.js";
import { toast } from "./dom.js";
import { ask } from "./dialog.js";
import { isDatabasePath } from "./sqlite.js";
import { setupTouchDelete } from "./touch-delete.js";
import { detectIndent } from "./indent.js";
import { headingSlug, isMarkdownPath, renderMarkdown, resolveRelativePath } from "./markdown.js";

const MODES = {
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  jsx: "jsx",
  ts: "text/typescript",
  tsx: "text/typescript-jsx",
  lua: "lua",
  por: "portugol",
  alg: "portugol",
  json: { name: "javascript", json: true },
  css: "css",
  scss: "css",
  less: "css",
  html: "htmlmixed",
  htm: "htmlmixed",
  xml: "xml",
  svg: "xml",
  vue: "htmlmixed",
  py: "python",
  md: "markdown",
  markdown: "markdown",
  mdown: "markdown",
  mkd: "markdown",
  mkdn: "markdown",
  sh: "shell",
  bash: "shell",
  zsh: "shell",
  yml: "yaml",
  yaml: "yaml",
  sql: "sql",
  toml: "toml",
  go: "go",
  rs: "rust",
  java: "text/x-java",
  c: "text/x-csrc",
  cpp: "text/x-c++src",
  h: "text/x-csrc",
  cs: "text/x-csharp",
  php: "application/x-httpd-php",
  rb: "ruby",
  swift: "swift",
  kt: "text/x-kotlin",
  ini: "text/x-ini",
  env: "text/x-ini",
  txt: null,
  lock: null,
};

/** As cores do Portugol (o CodeMirror não tem este modo). */
CodeMirror.defineSimpleMode("portugol", {
  start: [
    { regex: /\/\/.*/, token: "comment" },
    { regex: /\/\*/, token: "comment", next: "comment" },
    { regex: /"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)'?/, token: "string" },
    { regex: /\d+(?:\.\d+)?/, token: "number" },
    {
      regex: /(?:programa|funcao|função|inicio|início|inclua|biblioteca|const|algoritmo|fimalgoritmo|var|vetor|de|procedimento|fimprocedimento|fimfuncao|se|entao|então|senao|senão|fimse|enquanto|faca|faça|fimenquanto|para|ate|até|passo|fimpara|repita|fimrepita|escolha|caso|contrario|outrocaso|fimescolha|pare|interrompa|retorne|e|ou|nao|não|div|mod)(?![\wÀ-ú])/i,
      token: "keyword",
    },
    { regex: /(?:inteiro|real|cadeia|caracter|caractere|literal|logico|vazio)(?![\wÀ-ú])/i, token: "variable-3" },
    { regex: /(?:verdadeiro|falso)(?![\wÀ-ú])/i, token: "atom" },
    { regex: /(?:escreva|escreval|leia|limpa|limpatela)(?![\wÀ-ú])/i, token: "builtin" },
    { regex: /[\wÀ-ú]+/, token: "variable" },
    { regex: /[{([]/, indent: true },
    { regex: /[})\]]/, dedent: true },
    { regex: /[-+*/%=<>!&|^]+/, token: "operator" },
  ],
  comment: [
    { regex: /.*?\*\//, token: "comment", next: "start" },
    { regex: /.*/, token: "comment" },
  ],
  meta: { lineComment: "//", electricInput: /^\s*\}$/ },
});

function modeFor(path) {
  const name = path.split("/").pop().toLowerCase();
  if (name === "dockerfile" || name.endsWith(".dockerfile")) return "dockerfile";
  const ext = name.includes(".") ? name.split(".").pop() : "";
  return MODES[ext] ?? null;
}

/** Publica a largura da coluna dos números, para o CSS que a mantém parada na rolagem lateral. */
export function holdGutter(cm) {
  const measure = () => {
    const { style } = cm.getWrapperElement();
    style.setProperty("--gutter", `${cm.getGutterElement().offsetWidth}px`);
    style.setProperty("--line", `${Math.ceil(cm.defaultTextHeight())}px`);
  };
  cm.on("update", measure);
  cm.on("refresh", measure);
}

export class EditorPanel {
  constructor({ onDatabase, host, emptyNode, preview, previewToggle, runButton, installButton, tabbar, tabbarEmpty, onOpen, onDirty, onSaved }) {
    this.runButton = runButton || null;
    this.installButton = installButton || null;
    onLanguagesChange(() => this.updateVisibility());
    this.canRun = true;
    this.host = host;
    this.emptyNode = emptyNode;
    this.preview = preview || null;
    this.previewToggle = previewToggle || null;
    this.previewIcon = this.previewToggle?.querySelector(".markdown-toggle-icon use") || null;
    this.previewLabel = this.previewToggle?.querySelector(".markdown-toggle-label") || null;
    this.tabbar = tabbar;
    // o painel do Editor aparece (ou muda de largura): a aba aberta continua à vista
    if (typeof ResizeObserver === "function" && tabbar) new ResizeObserver(() => this.revealActiveTab()).observe(tabbar);
    this.tabbarEmpty = tabbarEmpty;
    this.onOpen = onOpen;
    this.onDatabase = onDatabase;
    this.onDirty = onDirty;
    this.onSaved = onSaved;

    this.tabs = [];
    this.activePath = null;
    this.empty = true;

    // antes do CodeMirror, que redesenha as linhas quando a tela muda de tamanho
    for (const target of [window, window.visualViewport]) target?.addEventListener("resize", () => this.endComposition());

    this.cm = window.CodeMirror(host, {
      mode: null,
      theme: "dracula",
      lineNumbers: true,
      lineWrapping: false,
      indentUnit: 2,
      tabSize: 2,
      indentWithTabs: false,
      smartIndent: true,
      autoCloseBrackets: true,
      autoCloseTags: true,
      matchBrackets: true,
      foldGutter: true,
      gutters: ["CodeMirror-linenumbers", "CodeMirror-foldgutter"],
      extraKeys: {
        "Ctrl-S": () => this.save(),
        "Cmd-S": () => this.save(),
        Tab: (cm) => {
          if (cm.somethingSelected()) cm.indentSelection("add");
          else cm.execCommand(cm.getOption("indentWithTabs") ? "insertTab" : "insertSoftTab");
        },
      },
    });

    setupTouchDelete(this.cm);

    holdGutter(this.cm);

    this.cm.on("change", () => {
      if (this.suppressChange) return;
      const tab = this.activeTab;
      if (!tab) return;
      tab.content = this.cm.getValue();
      tab.dirty = true;
      this.renderTabs();
      this.onDirty?.(tab.path);
    });

    this.previewToggle?.addEventListener("click", () => this.toggleView());
    this.preview?.body.addEventListener("click", (event) => this.openPreviewLink(event));

    this.setEmpty(true);
  }

  setEmpty(empty) {
    this.empty = empty;
    this.updateVisibility();
  }

  /** Liga ou desliga o botão Executar (desligado com o Codespace ligado). */
  setCanRun(canRun) {
    if (this.canRun === canRun) return;
    this.canRun = canRun;
    this.updateVisibility();
  }

  /** Mostra o editor, a prévia do Markdown ou o estado vazio. */
  updateVisibility() {
    const empty = this.empty;
    const previewing = !empty && this.isPreviewing;
    if (this.emptyNode) this.emptyNode.hidden = !empty;
    if (this.preview) this.preview.container.hidden = !previewing;
    this.cm.getWrapperElement().style.visibility = empty || previewing ? "hidden" : "visible";

    // Executar: só sem o Codespace (com ele, há o terminal)
    if (this.runButton) this.runButton.hidden = empty || !this.canRun || !isRunnable(this.activePath);
    this.updateInstall(empty);

    const markdown = !empty && isMarkdownPath(this.activePath);
    if (!this.previewToggle) return;
    this.previewToggle.hidden = !markdown;
    if (!markdown) return;
    if (this.previewIcon) {
      this.previewIcon.setAttribute("href", previewing ? "#i-edit" : "#i-eye");
    }
    if (this.previewLabel) this.previewLabel.textContent = previewing ? "Editar" : "Visualizar";
    const title = previewing ? "Editar o Markdown" : "Visualizar o Markdown formatado";
    this.previewToggle.title = title;
    this.previewToggle.setAttribute("aria-label", title);
    this.previewToggle.setAttribute("aria-pressed", String(previewing));
  }

  /** Instalar: no lugar do Executar, quando falta a linguagem do arquivo. */
  updateInstall(empty) {
    const button = this.installButton;
    if (!button) return;
    const lang = empty ? null : languageOf(this.activePath);
    button.hidden = !this.canRun || !isMissing(lang);
    if (button.hidden) return;
    const progress = installProgress(lang);
    button.disabled = progress !== null;
    button.querySelector("span").textContent =
      progress === null ? `Instalar ${lang.name} · ${downloadSize(lang)}` : `Instalando… ${Math.round(progress * 100)}%`;
    button.title = `Baixar ${lang.name} para executar este arquivo`;
  }

  get activeTab() {
    return this.tabs.find((tab) => tab.path === this.activePath) || null;
  }

  /** A prévia formatada está no lugar do editor? */
  get isPreviewing() {
    const tab = this.activeTab;
    return Boolean(this.preview && tab?.view === "preview" && isMarkdownPath(tab.path));
  }

  /** A aba ativa tem alteração que ainda não foi salva? */
  get activeDirty() {
    return Boolean(this.activeTab?.dirty);
  }

  get currentPath() {
    return this.activePath;
  }

  /**
   * O CodeMirror precisa se reajustar quando o espaço muda — janela
   * redimensionada, painel recolhido ou layout em modo celular.
   */
  refresh() {
    this.endComposition();
    this.cm.refresh();
  }

  /**
   * As letras que o teclado do celular ainda está compondo (sublinhadas) vão
   * para o texto. Sem isso, redesenhar o editor, como quando o teclado sobe ou
   * desce e a tela muda de tamanho, apaga o que foi digitado.
   */
  endComposition() {
    this.cm?.display.input.forceCompositionEnd?.();
  }

  async open(path) {
    // o banco de dados tem a tela dele
    if (isDatabasePath(path)) return this.onDatabase?.(path);
    const existing = this.tabs.find((tab) => tab.path === path);
    if (existing) {
      this.activate(path);
      return;
    }

    try {
      const file = await workspace.readFile(path);
      if (file.binary) {
        toast("Arquivo binário — não pode ser editado", "error");
        return;
      }
      this.tabs.push({
        path,
        content: file.content ?? "",
        dirty: false,
        scroll: 0,
        previewScroll: 0,
        // Markdown abre formatado, como no GitHub; o botão volta para a edição.
        view: isMarkdownPath(path) ? "preview" : "edit",
      });
      this.activate(path);
    } catch (err) {
      toast(err.message || "Não foi possível abrir o arquivo", "error");
    }
  }

  activate(path) {
    const tab = this.tabs.find((item) => item.path === path);
    if (!tab) return;

    if (this.activeTab && this.activeTab !== tab) {
      if (this.isPreviewing) {
        this.activeTab.previewScroll = this.preview?.container.scrollTop || 0;
      } else {
        this.activeTab.scroll = this.cm.getScrollInfo();
      }
    }

    this.activePath = path;
    this.cm.setOption("mode", modeFor(path));
    this.cm.setOption("readOnly", false);
    this.suppressChange = true;
    this.applyIndent(tab.content);
    this.cm.setValue(tab.content);
    this.cm.clearHistory();
    this.suppressChange = false;
    this.setEmpty(false);
    this.applyView();
    this.renderTabs();
    this.onOpen?.(path);
  }

  /**
   * Segue a indentação do próprio arquivo (tabulação ou N espaços): o Enter
   * não mistura tabulação num arquivo indentado com espaços.
   */
  applyIndent(content) {
    const { tabs, unit } = detectIndent(content);
    this.cm.setOption("indentWithTabs", tabs);
    this.cm.setOption("indentUnit", unit);
    this.cm.setOption("tabSize", unit);
  }

  /** Alterna entre o Markdown formatado e o texto para edição. */
  toggleView() {
    const tab = this.activeTab;
    if (!tab || !isMarkdownPath(tab.path)) return;

    if (tab.view === "preview") {
      tab.view = "edit";
    } else {
      tab.scroll = this.cm.getScrollInfo();
      tab.content = this.cm.getValue();
      tab.view = "preview";
    }
    this.applyView();
  }

  /** Coloca na tela a vista escolhida para a aba ativa. */
  applyView() {
    const tab = this.activeTab;
    if (!tab) {
      this.updateVisibility();
      return;
    }

    if (this.isPreviewing) {
      this.renderPreview(tab);
      if (this.preview) this.preview.container.scrollTop = tab.previewScroll || 0;
    } else {
      const scroll = tab.scroll || { left: 0, top: 0 };
      this.cm.scrollTo(scroll.left || 0, scroll.top || 0);
      requestAnimationFrame(() => {
        this.cm.refresh();
        this.cm.focus();
      });
    }
    this.updateVisibility();
  }

  renderPreview(tab) {
    if (!this.preview) return;
    tab.content = this.cm.getValue();
    this.preview.body.innerHTML = renderMarkdown(tab.content);
    for (const checkbox of this.preview.body.querySelectorAll('input[type="checkbox"]')) {
      checkbox.closest("li")?.classList.add("task-list-item");
    }
    for (const link of this.preview.body.querySelectorAll("a[href]")) {
      const href = link.getAttribute("href") || "";
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
    }
  }

  /** Links relativos do Markdown abrem o arquivo no próprio editor. */
  openPreviewLink(event) {
    const link = event.target.closest?.("a[href]");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (!href) return;

    // sumário do próprio arquivo: rola até o título correspondente
    if (href.startsWith("#")) {
      event.preventDefault();
      let target = href.slice(1);
      try {
        target = decodeURIComponent(target);
      } catch {
        /* âncora com % inválido: usa como veio */
      }
      const seen = new Map();
      let heading = null;
      for (const item of this.preview.body.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
        const base = headingSlug(item.textContent);
        const count = seen.get(base) || 0;
        seen.set(base, count + 1);
        // títulos repetidos viram #titulo-1, #titulo-2, como no GitHub
        const slug = count ? `${base}-${count}` : base;
        if (slug === target) {
          heading = item;
          break;
        }
      }
      heading?.scrollIntoView({ block: "start" });
      return;
    }

    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) return;

    const tab = this.activeTab;
    if (!tab) return;
    const path = resolveRelativePath(tab.path, href);
    if (!path) return;
    event.preventDefault();
    this.open(path);
  }

  async save() {
    const tab = this.activeTab;
    if (!tab) return;
    try {
      await workspace.writeFile(tab.path, this.cm.getValue());
      tab.content = this.cm.getValue();
      tab.dirty = false;
      this.renderTabs();
      this.onSaved?.(tab.path);
      toast(`Salvo: ${tab.path}`, "success");
    } catch (err) {
      toast(err.message || "Não foi possível salvar", "error");
    }
  }

  async saveAll() {
    for (const tab of this.tabs.filter((item) => item.dirty)) {
      await workspace.writeFile(tab.path, tab.content);
      tab.dirty = false;
    }
    this.renderTabs();
  }

  close(path) {
    const index = this.tabs.findIndex((tab) => tab.path === path);
    if (index < 0) return;
    this.tabs.splice(index, 1);

    if (this.activePath === path) {
      this.activePath = null;
      const next = this.tabs[index] || this.tabs[index - 1];
      if (next) this.activate(next.path);
      else {
        this.suppressChange = true;
        this.cm.setValue("");
        this.suppressChange = false;
        this.cm.setOption("readOnly", true);
        this.setEmpty(true);
        this.renderTabs();
        this.onOpen?.(null); // sem aba aberta: nada para salvar
      }
    } else {
      this.renderTabs();
    }
  }

  closeAll() {
    this.tabs = [];
    this.activePath = null;
    this.suppressChange = true;
    this.cm.setValue("");
    this.suppressChange = false;
    this.cm.setOption("readOnly", true);
    this.setEmpty(true);
    this.renderTabs();
    this.onOpen?.(null);
  }

  /** Um arquivo (ou a pasta dele) mudou de nome: a aba segue aberta, com o que foi escrito. */
  rename(from, to) {
    for (const tab of this.tabs) {
      if (tab.path !== from && !tab.path.startsWith(`${from}/`)) continue;
      const path = to + tab.path.slice(from.length);
      if (this.activePath === tab.path) this.activePath = path;
      tab.path = path;
    }
    if (this.activePath) this.cm.setOption("mode", modeFor(this.activePath));
    this.updateVisibility();
    this.renderTabs();
  }

  /** Fecha as abas do arquivo (ou da pasta) que foi removido. */
  closeUnder(path) {
    const gone = this.tabs.filter((tab) => tab.path === path || tab.path.startsWith(`${path}/`));
    for (const tab of gone) this.close(tab.path);
  }

  isDirty(path) {
    return Boolean(this.tabs.find((tab) => tab.path === path)?.dirty);
  }

  refreshFromDisk(path) {
    const tab = this.tabs.find((item) => item.path === path);
    if (!tab || tab.dirty) return;
    workspace
      .readFile(path)
      .then((file) => {
        tab.content = file.content ?? "";
        if (this.activePath === path) {
          this.suppressChange = true;
          this.applyIndent(tab.content);
          this.cm.setValue(tab.content);
          this.suppressChange = false;
          if (this.isPreviewing) this.renderPreview(tab);
        }
      })
      .catch(() => {});
  }

  renderTabs() {
    while (this.tabbar.firstChild) this.tabbar.removeChild(this.tabbar.firstChild);
    if (!this.tabs.length) {
      this.tabbar.append(this.tabbarEmpty);
      return;
    }

    for (const tab of this.tabs) {
      const node = document.createElement("div");
      node.className = `tab${tab.path === this.activePath ? " active" : ""}${tab.dirty ? " dirty" : ""}`;
      node.title = tab.path;

      const name = document.createElement("span");
      name.className = "tab-name";
      name.textContent = tab.path.split("/").pop();
      node.append(name);

      const close = document.createElement("button");
      close.className = "tab-close";
      close.textContent = "×";
      close.title = "Fechar";
      close.addEventListener("click", async (event) => {
        event.stopPropagation();
        // com alteração não salva, confirma antes: fechar perde o que não foi salvo
        if (tab.dirty) {
          const ok = await ask({
            title: "Fechar sem salvar?",
            text: `${tab.path} tem alterações não salvas, que serão perdidas.`,
            confirmLabel: "Fechar sem salvar",
            danger: true,
          });
          if (!ok) return;
        }
        this.close(tab.path);
      });
      node.append(close);

      node.addEventListener("click", () => this.activate(tab.path));
      this.tabbar.append(node);
    }
    this.revealActiveTab();
  }

  /** Com muitas abas, rola a barra até o nome do arquivo aberto ficar visível. */
  revealActiveTab() {
    const bar = this.tabbar;
    const node = bar.querySelector(".tab.active");
    if (!node || !bar.clientWidth) return;
    const box = bar.getBoundingClientRect();
    const rect = node.getBoundingClientRect();
    const left = rect.left - box.left + bar.scrollLeft;
    const right = left + rect.width;
    if (left < bar.scrollLeft) bar.scrollLeft = left;
    else if (right > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = right - bar.clientWidth;
  }
}
