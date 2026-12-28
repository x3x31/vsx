/**
 * Executar: roda no próprio navegador, sem o Codespace, a página HTML ou o
 * JavaScript aberto no editor, em tela cheia. Um botão com a logo do vsx, no
 * canto de baixo à direita, fecha a execução.
 *
 * - .html: a página abre com o CSS, o JS e as imagens do repositório, já com
 *   o que ainda não foi salvo. Links para outras páginas do projeto abrem
 *   dentro da execução, e um iframe com outra página do projeto mostra ela.
 * - .js: o arquivo roda sozinho e a tela mostra o que o console imprime.
 * - .svg: o desenho.
 * - Python, SQL, Portugol e outras: js/languages.js diz quais e guarda os
 *   arquivos delas; js/lang-runtime.js executa.
 *
 * O código do aluno roda num iframe isolado (sandbox sem allow-same-origin):
 * ele não alcança o vsx, o token do GitHub nem o localStorage do vsx.
 */

import { languagePage, PROJECT_FILES } from "./lang-runtime.js";
import { isOffline } from "./net.js";
import { isInstalled, languageOf, loadFiles } from "./languages.js";

const HTML = /\.html?$/i;
const PAGE = /\.(html?|php)$/i;
const IMAGE_TYPES = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  ico: "image/x-icon",
  bmp: "image/bmp",
  avif: "image/avif",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  mp4: "video/mp4",
  webm: "video/webm",
  vtt: "text/vtt", // legendas de vídeo
};

/** O armazenamento do navegador tem uns 5 MB para tudo. */
const MAX_SAVED = 2_000_000;

export const isRunnable = (path) => isInstalled(languageOf(path));

/**
 * Caminho de `ref` relativo a `from` dentro do repositório, ou null se for externo.
 * `root` é a pasta de onde partem os endereços que começam com "/".
 */
export function resolvePath(from, ref, root = "") {
  if (!ref || /^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref.trim())) return null;
  const url = new URL(ref.trim(), `https://repo.vsx/${from}`);
  if (url.host !== "repo.vsx") return null;
  const path = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
  return root && ref.trim().startsWith("/") ? `${root}/${path}` : path;
}

/* import e export entre arquivos do projeto: o iframe isolado não lê arquivos,
   então cada arquivo importado vira um módulo data:, com os imports dele já
   trocados também. O nome do arquivo vai no fim, para o aviso de erro. */
const IMPORT = /(\bimport\s*(?:[\w$*{}\s,]+?\s*from\s*)?|\bexport\s*(?:\*(?:\s*as\s+[\w$]+)?|\{[^}]*\})\s*from\s*|\bimport\s*\(\s*)(["'])([^"'\n]+)\2/g;

export const usesImports = (code) => /\bimport\s*(?:\(|["'{*\w$])|\bexport\s/.test(code);

export async function linkModules(code, from, { readText, root = "", missing = [], cache = new Map(), stack = [from] }) {
  const urls = new Map();
  for (const ref of new Set([...code.matchAll(IMPORT)].map((m) => m[3]))) {
    const file = resolvePath(from, ref, root);
    // de fora do projeto ou um ciclo (a importa b, que importa a): fica como está
    if (!file || stack.includes(file)) continue;
    if (!cache.has(file)) {
      cache.set(file, readText(file).then(
        async (text) => {
          const linked = await linkModules(text, file, { readText, root, missing, cache, stack: [...stack, file] });
          return "data:text/javascript;charset=utf-8," + encodeURIComponent(`${linked}\n//# vsx-file=${file}`);
        },
        () => {
          missing.push(file);
          return null;
        },
      ));
    }
    const url = await cache.get(file);
    if (url) urls.set(ref, url);
  }
  return code.replace(IMPORT, (whole, head, quote, ref) => (urls.has(ref) ? head + quote + urls.get(ref) + quote : whole));
}

/* De qual arquivo importado veio o erro (o módulo data: leva o nome no fim). */
const WHERE = `const vsxWhere = (e) => {
    try {
      const m = /vsx-file=([^\\n]*)$/.exec(decodeURIComponent(e.filename || ""));
      return m ? m[1] + ", linha " + e.lineno : "";
    } catch { return ""; }
  };`;

/** Texto seguro dentro de <script> ou <style> (não fecha a tag antes da hora). */
const guard = (text, tag) => text.replace(new RegExp(`</(${tag})`, "gi"), "<\\/$1");

/* Roda antes do código do aluno, dentro do iframe: guarda o localStorage em
   memória (o iframe isolado não tem um), leva os links internos de volta ao
   vsx e avisa os erros. */
const PRELUDE = `(() => {
  const memory = () => {
    const data = new Map();
    return {
      getItem: (k) => (data.has(String(k)) ? data.get(String(k)) : null),
      setItem: (k, v) => data.set(String(k), String(v)),
      removeItem: (k) => data.delete(String(k)),
      clear: () => data.clear(),
      key: (i) => [...data.keys()][i] ?? null,
      get length() { return data.size; },
    };
  };
  for (const name of ["localStorage", "sessionStorage"]) {
    try { window[name].length; } catch { try { Object.defineProperty(window, name, { value: memory(), configurable: true }); } catch {} }
  }
  // os scripts do projeto vão dentro da página, sem o src: document.currentScript.src
  // vinha vazio, e new URL("../api/", document.currentScript.src) quebrava. Agora o
  // src diz de que arquivo do projeto o script veio
  const src = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src");
  Object.defineProperty(HTMLScriptElement.prototype, "src", {
    configurable: true,
    enumerable: src.enumerable,
    get() {
      const file = this.getAttribute("data-vsx-file");
      return file && !this.hasAttribute("src") ? new URL(file, "https://repo.vsx/").href : src.get.call(this);
    },
    set(value) { src.set.call(this, value); },
  });
  const tell = (message) => parent.postMessage({ vsxRun: true, ...message }, "*");
  ${WHERE}
  addEventListener("error", (e) => tell({ error: e.message || String(e.error), line: e.lineno, where: vsxWhere(e) }));
  addEventListener("unhandledrejection", (e) => tell({ error: String(e.reason?.message || e.reason) }));
  document.addEventListener("click", (e) => {
    const link = e.target.closest && e.target.closest("a[data-vsx-page]");
    if (!link) return;
    e.preventDefault();
    tell({ open: link.getAttribute("data-vsx-page"), hash: link.getAttribute("data-vsx-hash") || "" });
  });
})();`;

/* Para um .js sozinho: um console na tela. */
const CONSOLE = `(() => {
  const out = document.getElementById("out");
  const show = (args) => args.map((a) => {
    if (typeof a === "string") return a;
    // números, true/false e undefined como o console do navegador (NaN não vira null)
    if (a === null || (typeof a !== "object" && typeof a !== "function")) return String(a);
    if (a instanceof Error) return a.name + ": " + a.message;
    try { return JSON.stringify(a, null, 2) ?? String(a); } catch { return String(a); }
  }).join(" ");
  const line = (kind, text) => {
    const el = document.createElement("div");
    el.className = "line " + kind;
    el.textContent = text;
    out.append(el);
    document.getElementById("empty").hidden = true;
    return el;
  };
  for (const kind of ["log", "info", "warn", "error", "debug"]) {
    const original = console[kind].bind(console);
    console[kind] = (...args) => { line(kind, show(args)); original(...args); };
  }
  console.table = (data) => line("log", show([data]));
  // o que o prompt perguntou e o que a pessoa respondeu ficam no console
  const ask = window.prompt.bind(window);
  window.prompt = (question = "", value) => {
    const answer = ask(question, value);
    const el = line("ask", question + " " + (answer ?? "(cancelou)"));
    el.dataset.question = question;
    el.dataset.answer = answer ?? "(cancelou)";
    return answer;
  };
  const warn = window.alert.bind(window);
  window.alert = (message = "") => { line("info", "Alerta: " + message); warn(message); };
  console.clear = () => { out.textContent = ""; };
  ${WHERE}
  addEventListener("error", (e) => {
    const where = vsxWhere(e) || (e.lineno > VSX_FIRST_LINE - 1 ? "linha " + (e.lineno - VSX_FIRST_LINE + 1) : "");
    line("error", "Erro: " + (e.message || e.error) + (where ? " (" + where + ")" : ""));
  });
  addEventListener("unhandledrejection", (e) => line("error", "Erro: " + (e.reason?.message || e.reason)));
})();`;

const CONSOLE_PAGE = (title) => `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>
  body { margin: 0; padding: 16px 16px 96px; background: #161a3a; color: #f5f7ff; font: 14px/1.5 "Cascadia Mono", Consolas, monospace; }
  h1 { margin: 0 0 12px; font: 600 13px system-ui, sans-serif; color: #c3c8ea; }
  .line { padding: 6px 0; border-bottom: 1px solid #232859; white-space: pre-wrap; word-break: break-word; }
  .warn { color: #ffe600; }
  .error { color: #ff6b73; }
  .info, .debug { color: #3ec1f0; }
  .ask { color: #c3c8ea; }
  #empty { color: #7a82c4; font-family: system-ui, sans-serif; }
</style></head>
<body><h1>Console · ${title}</h1><p id="empty">O programa rodou e não imprimiu nada. Use console.log() para ver valores aqui.</p><div id="out"></div></body></html>`;

/** Linha (a partir de 1) em que o texto da posição `index` começa. */
const lineAt = (text, index) => text.slice(0, index).split("\n").length;

const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export class Runner {
  /**
   * @param {object} options
   * @param {(path: string) => Promise<string>} options.readText  texto do arquivo (com o que não foi salvo)
   * @param {(path: string) => Promise<string>} options.readBase64  conteúdo binário em base64
   * @param {(path: string, ext: string[]) => Promise<object>} options.readProject  o projeto: { caminho: texto ou bytes }
   * @param {(path: string) => Promise<string | Uint8Array | null>} options.readData  o arquivo como está, ou null
   * @param {(files: object) => Promise<void>} options.saveFiles  guarda o que o programa criou: { caminho: texto, bytes ou null (apagado) }
   * @param {(path: string) => string} [options.rootOf]  a pasta do projeto do arquivo ("": a raiz)
   */
  constructor({ overlay, frame, closeButton, errorBar, readText, readBase64, readProject, readData, saveFiles, rootOf = () => "", onError }) {
    this.overlay = overlay;
    this.frame = frame;
    this.closeButton = closeButton;
    this.errorBar = errorBar;
    this.readText = readText;
    this.readBase64 = readBase64;
    this.readProject = readProject;
    this.readData = readData;
    this.saveFiles = saveFiles;
    this.job = null; // a promessa do programa que o iframe espera
    this.rootOf = rootOf;
    this.onError = onError;
    this.path = null;
    this.remote = ""; // o site de onde a página busca arquivos, se houver
    this.sources = []; // onde cada .js do projeto ficou na página montada
    this.missing = [];

    closeButton.addEventListener("click", () => this.close());
    window.addEventListener("message", (event) => {
      if (event.source !== this.frame.contentWindow || !event.data?.vsxRun) return;
      if (event.data.open) this.run(event.data.open, { hash: String(event.data.hash || "") });
      if (event.data.error) this.showError(event.data.error, event.data.line, event.data.where);
      if (event.data.ready && this.job) {
        this.deliver(this.job, this.frame);
        this.job = null;
      }
      if (event.data.save) this.store(event.data.save).catch(() => {}); // o aviso já está na tela
      if (event.data.id) this.answerFile(event.data, event.source);
      if (event.data.html) this.showPage(event.data.html);
    });
    // o voltar do celular chega como Esc (js/back.js)
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this.isOpen) this.close();
    });
  }

  get isOpen() {
    return !this.overlay.hidden;
  }

  /** @param {{ hash?: string }} [options]  o #... do link que abriu a página (ex.: app/#/entrar) */
  async run(path, { hash = "" } = {}) {
    if (!isRunnable(path)) return;
    const lang = languageOf(path);
    let doc;
    let job = null;
    this.remote = "";
    try {
      if (lang.id === "html") doc = await this.buildPage(path, null, 0, hash);
      else if (lang.id === "javascript") doc = await this.buildScript(path);
      else if (lang.id === "svg") doc = await this.buildDrawing(path);
      else {
        this.missing = [];
        this.sources = [];
        // a tela abre já, com o carregando; o programa chega quando estiver pronto
        job = this.prepare(lang, path);
        job.catch(() => {}); // quem mostra o erro é o `deliver`
        doc = languagePage(lang, path);
      }
    } catch (err) {
      this.onError?.(err.message || `Não foi possível executar ${path}`);
      return;
    }
    this.path = path;
    this.job = job;
    this.errorBar.hidden = true;
    this.setFrame(doc, `Execução de ${path}`);
    if (this.missing.length) {
      this.showMessage(
        isOffline()
          ? `Sem internet para abrir ${this.missing.join(", ")}`
          : `Não encontrei no repositório: ${this.missing.join(", ")}`,
      );
    } else if (isOffline() && this.remote) {
      this.showMessage(`Sem conexão com a internet: esta página usa arquivos de ${this.remote}`);
    }
    if (!this.isOpen) {
      this.overlay.hidden = false;
      document.documentElement.classList.add("running");
      this.closeButton.focus({ preventScroll: true });
    }
  }

  async prepare(lang, path) {
    const [files, code, project] = await Promise.all([loadFiles(lang), this.readText(path), this.readProject(path, lang.ext)]);
    return { files, code, path, own: lang.ext, project: { ...project, [path]: code } };
  }

  async deliver(promise, frame) {
    try {
      const job = await promise;
      if (this.frame === frame) frame.contentWindow.postMessage({ vsxLang: job }, "*", Object.values(job.files));
    } catch (err) {
      if (this.frame !== frame) return; // já fechou
      const { path } = this;
      this.close();
      this.onError?.(err.message || `Não foi possível executar ${path}`);
    }
  }

  /** O que o programa criou ou mudou fica no projeto. */
  async store(files) {
    try {
      const root = this.rootOf(this.path);
      const outside = Object.keys(files).find((name) => /(^|\/)\.\.?(\/|$)/.test(name) || (root && !name.startsWith(`${root}/`)));
      if (outside) throw new Error(`${outside} fica fora do projeto.`);
      const size = Object.values(files).reduce((sum, data) => sum + (data?.length || 0), 0);
      if (size > MAX_SAVED) throw new Error("são grandes demais para este aparelho.");
      await this.saveFiles(files);
    } catch (err) {
      this.showMessage(`Os arquivos do programa não foram guardados: ${err.message}`);
      throw err;
    }
  }

  /** window.vsx.lerArquivo e salvarArquivo, da página do aluno. */
  async answerFile({ id, read, write, content }, source) {
    const reply = (message) => source.postMessage({ vsxFile: id, ...message }, "*");
    try {
      const file = this.resolve(this.path, read ?? write);
      const root = this.rootOf(this.path);
      if (!file || (root && !file.startsWith(`${root}/`))) throw new Error(`${read ?? write} fica fora do projeto.`);
      if (read !== undefined) return reply({ content: await this.readData(file) });
      if (typeof content !== "string" && !(content instanceof Uint8Array)) throw new Error("salvarArquivo guarda um texto ou um Uint8Array.");
      await this.store({ [file]: content });
      reply({});
    } catch (err) {
      reply({ error: err.message });
    }
  }

  close() {
    if (!this.isOpen) return;
    this.overlay.hidden = true;
    this.job = null;
    this.setFrame("", "Execução");
    document.documentElement.classList.remove("running");
  }

  /**
   * Um iframe novo a cada execução: trocar o srcdoc do mesmo iframe criaria
   * passos no histórico, e o voltar do celular não fecharia a execução.
   */
  setFrame(doc, title) {
    const next = this.frame.cloneNode(false);
    next.srcdoc = doc;
    next.title = title;
    this.frame.replaceWith(next);
    this.frame = next;
  }

  showError(message, line, place = "") {
    const source = this.sources.find((item) => line >= item.start && line <= item.end);
    const where = place || (source ? `${source.file}, linha ${line - source.start + 1}` : "");
    this.showMessage(`Erro no JavaScript${where ? ` (${where})` : ""}: ${message}`);
  }

  /** O HTML que um programa (PHP) gerou, com o CSS e as imagens do projeto. */
  async showPage(html) {
    const { path, frame } = this;
    const doc = await this.buildPage(path, html);
    if (this.isOpen && this.frame === frame) this.setFrame(doc, `Execução de ${path}`);
  }

  async buildDrawing(path) {
    this.sources = [];
    this.missing = [];
    const svg = (await this.readText(path)).replace(/^\s*<\?xml[^>]*\?>/, "");
    return (
      '<!DOCTYPE html><html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />' +
      "<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fff}svg{max-width:100vw;max-height:100vh}</style>" +
      `</head><body>${svg}</body></html>`
    );
  }

  showMessage(text) {
    // o primeiro aviso costuma ser a causa dos outros
    if (!this.errorBar.hidden) return;
    this.errorBar.textContent = text;
    this.errorBar.hidden = false;
  }

  resolve(from, ref) {
    return resolvePath(from, ref, this.rootOf(from));
  }

  async buildScript(path) {
    let code = await this.readText(path);
    this.sources = [];
    this.missing = [];
    const module = /^\s*(import|export)\s/m.test(code) || /\.mjs$/i.test(path);
    if (usesImports(code)) {
      const root = this.rootOf ? this.rootOf(path) : "";
      code = await linkModules(code, path, { readText: this.readText, root, missing: this.missing });
    }
    const page = new DOMParser().parseFromString(CONSOLE_PAGE(escapeHtml(path)), "text/html");
    const setup = page.createElement("script");
    setup.textContent = guard(PROJECT_FILES + CONSOLE, "script");
    const script = page.createElement("script");
    if (module) script.type = "module";
    script.id = "vsx-code";
    script.textContent = guard(code, "script");
    page.body.append(setup, script);
    const doc = "<!DOCTYPE html>\n" + page.documentElement.outerHTML;
    const first = lineAt(doc, doc.lastIndexOf('id="vsx-code"'));
    return doc.split("VSX_FIRST_LINE").join(String(first));
  }

  async buildPage(path, generated = null, depth = 0, hash = "") {
    const html = generated ?? (await this.readText(path));
    const page = new DOMParser().parseFromString(html, "text/html");
    const jobs = [];
    const missing = [];
    const scripts = [];

    // CSS do projeto, com as imagens de url() dentro dele
    for (const link of page.querySelectorAll('link[rel~="stylesheet"][href]')) {
      const file = this.resolve(path, link.getAttribute("href"));
      if (!file) continue;
      jobs.push(
        this.inlineCss(file).then((css) => {
          const style = page.createElement("style");
          style.textContent = guard(css, "style");
          style.dataset.vsxFile = file;
          link.replaceWith(style);
        }, () => {
          missing.push(file);
          link.remove();
        }),
      );
    }
    for (const style of page.querySelectorAll("style")) {
      jobs.push(this.inlineUrls(path, style.textContent).then((css) => (style.textContent = guard(css, "style"))));
    }

    // módulos: os imports viram módulos data: (o iframe isolado não lê arquivos)
    const cache = new Map();
    const isModule = (script) => (script.getAttribute("type") || "").trim().toLowerCase() === "module";
    const link = (code, from) =>
      usesImports(code) ? linkModules(code, from, { readText: this.readText, root: this.rootOf(from), missing, cache }) : code;
    for (const script of page.querySelectorAll("script:not([src])")) {
      if (isModule(script)) jobs.push(Promise.resolve(link(script.textContent, path)).then((code) => (script.textContent = guard(code, "script"))));
    }

    // scripts do projeto, no lugar onde estavam (a ordem importa)
    for (const script of page.querySelectorAll("script[src]")) {
      const file = this.resolve(path, script.getAttribute("src"));
      if (!file) continue;
      jobs.push(
        this.readText(file).then(async (text) => (isModule(script) ? link(text, file) : text)).then(
          (code) => {
            script.removeAttribute("src");
            script.dataset.vsxFile = file;
            script.textContent = guard(code, "script");
            scripts.push(script);
          },
          () => {
            missing.push(file);
            script.remove();
          },
        ),
      );
    }

    // imagens, áudio, vídeo, legendas e ícone
    for (const el of page.querySelectorAll("img[src], source[src], audio[src], video[src], video[poster], track[src], input[type=image][src], link[rel~=icon][href]")) {
      for (const attr of ["src", "poster", "href"]) {
        const file = el.hasAttribute(attr) && this.resolve(path, el.getAttribute(attr));
        if (file) jobs.push(this.dataUrl(file).then((url) => el.setAttribute(attr, url), () => {}));
      }
    }

    // links para outras páginas do projeto abrem dentro da execução. Link para uma
    // pasta (app/) abre o index.html dela; o #... vai junto (app/#/entrar)
    for (const link of page.querySelectorAll("a[href]")) {
      const href = link.getAttribute("href");
      const at = href.indexOf("#");
      const ref = at < 0 ? href : href.slice(0, at);
      let file = this.resolve(path, ref);
      if (file !== null && (file === "" || file.endsWith("/"))) file += "index.html";
      if (file && PAGE.test(file)) {
        link.dataset.vsxPage = file;
        if (at >= 0 && at < href.length - 1) link.dataset.vsxHash = href.slice(at);
      } else if (!href.startsWith("#") && !link.target) link.target = "_blank";
    }

    // iframe com outra página do projeto: a página inteira vai no srcdoc
    for (const frame of depth < 3 ? page.querySelectorAll("iframe[src]") : []) {
      const file = this.resolve(path, frame.getAttribute("src"));
      if (!file || !HTML.test(file)) continue;
      jobs.push(
        this.buildPage(file, null, depth + 1).then(
          (doc) => {
            frame.removeAttribute("src");
            frame.setAttribute("srcdoc", doc);
          },
          () => missing.push(file),
        ),
      );
    }

    // defer só vale com src: no lugar dele, o script vai para o fim da página
    const deferred = [...page.querySelectorAll("script[src][defer]:not([type=module])")];

    await Promise.all(jobs);
    for (const script of deferred) {
      if (script.isConnected && !script.hasAttribute("src")) page.body.append(script);
    }

    const prelude = page.createElement("script");
    // aberta por um link com #... (app/#/entrar): a página já começa com ele
    const start = hash ? `try { location.hash = ${JSON.stringify(hash)}; } catch {}\n` : "";
    prelude.textContent = guard(PROJECT_FILES + start, "script") + PRELUDE;
    page.head.prepend(prelude);
    if (!page.querySelector("meta[charset]")) {
      const meta = page.createElement("meta");
      meta.setAttribute("charset", "utf-8");
      page.head.prepend(meta);
    }
    const address = [...page.querySelectorAll("script[src], link[rel~=stylesheet][href], img[src]")]
      .map((node) => node.getAttribute("src") || node.getAttribute("href"))
      .find((ref) => /^(https?:)?\/\//i.test(ref));
    this.remote = address ? new URL(address, "https://repo.vsx").host : "";
    const doctype = page.doctype ? `<!DOCTYPE ${page.doctype.name}>\n` : "";
    scripts.forEach((script, i) => script.setAttribute("data-vsx-script", i));
    const doc = doctype + page.documentElement.outerHTML;
    this.missing = missing;
    this.sources = scripts.map((script, i) => {
      const start = lineAt(doc, doc.indexOf(`data-vsx-script="${i}"`));
      return { file: script.dataset.vsxFile, start, end: start + script.textContent.split("\n").length - 1 };
    });
    return doc;
  }

  async inlineCss(file) {
    return this.inlineUrls(file, await this.readText(file));
  }

  /** Troca as imagens e fontes de url() por data: URLs (relativas ao arquivo `from`). */
  async inlineUrls(from, css) {
    const refs = new Map();
    for (const match of css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) {
      const file = this.resolve(from, match[2]);
      if (file && !refs.has(match[0])) refs.set(match[0], file);
    }
    for (const [text, file] of refs) {
      try {
        css = css.split(text).join(`url("${await this.dataUrl(file)}")`);
      } catch {
        // arquivo que não existe: o navegador só não mostra a imagem
      }
    }
    return css;
  }

  async dataUrl(file) {
    const ext = file.split(".").pop().toLowerCase();
    // os que são texto (desenho e legenda) vão como texto
    if (ext === "svg" || ext === "vtt") {
      return `data:${IMAGE_TYPES[ext]};charset=utf-8,${encodeURIComponent(await this.readText(file))}`;
    }
    const type = IMAGE_TYPES[ext] || (ext === "woff2" ? "font/woff2" : ext === "woff" ? "font/woff" : ext === "ttf" ? "font/ttf" : "application/octet-stream");
    return `data:${type};base64,${await this.readBase64(file)}`;
  }
}
