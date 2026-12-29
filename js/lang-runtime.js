/**
 * O que roda dentro do iframe isolado do Executar para as linguagens que não são
 * do navegador (Python, SQL, Lua, PHP, Ruby, Portugol) e para o TypeScript.
 *
 * As funções daqui não usam nada de fora delas: `languagePage` leva o texto de
 * cada uma (Function.prototype.toString) para dentro do iframe. O programa do
 * aluno roda num worker: um laço sem fim não trava o vsx, e o Parar funciona.
 *
 * O programa enxerga os arquivos do projeto em /projeto. O que ele cria ou muda
 * (um banco de dados, um .txt) volta para o projeto pela mensagem `save`.
 */
import { portugol } from "./portugol.js";

/** Mais que isto na tela é laço sem fim, e o celular não aguenta. */
const MAX_OUTPUT = 100_000;

/* ------------------------------------------------------------ dentro do worker */

/** Base do worker: recebe o programa, manda a saída e espera as respostas. */
function workerCore(adapter) {
  let buffer = "";
  let kind = "log";
  let sent = 0;
  let last = 0;
  const flush = () => {
    if (buffer) postMessage({ out: buffer, kind });
    buffer = "";
    last = performance.now();
  };
  const write = (text, as = "log") => {
    if (!text) return;
    if (as !== kind) flush();
    kind = as;
    buffer += text;
    // linha a linha no começo; se o programa imprime demais, em blocos
    if ((sent < 400 && text.includes("\n") && ++sent) || buffer.length > 8000 || performance.now() - last > 60) flush();
  };
  let answer = null;
  const ask = () => {
    flush();
    postMessage({ ask: true });
    return new Promise((resolve) => (answer = resolve));
  };
  /**
   * Para linguagens que não sabem esperar: quando falta uma resposta, o programa
   * para, o aluno responde e ele roda de novo desde o começo, com as respostas
   * já dadas e sem repetir o que está na tela.
   */
  const replay = async (run) => {
    const answers = [];
    let shown = 0;
    for (;;) {
      let seen = 0;
      let next = 0;
      let missing = false;
      const out = (text, as) => {
        const rest = text.slice(Math.max(0, shown - seen));
        seen += text.length;
        if (missing || seen <= shown) return;
        shown = seen;
        write(rest, as);
      };
      const read = () => {
        if (next < answers.length) return answers[next++];
        missing = true;
        throw new Error("vsx: falta resposta");
      };
      try {
        await run(out, read);
      } catch (error) {
        if (!missing) throw error;
      }
      if (!missing) return;
      answers.push(await ask());
    }
  };
  const toBytes = (data) => (typeof data === "string" ? new TextEncoder().encode(data) : data);
  const same = (a, b) => Boolean(a) && a.length === b.length && a.every((byte, i) => byte === b[i]);
  /**
   * Recebe os arquivos como estão agora (Map de caminho para bytes) e manda para
   * o vsx os que mudaram. O código do aluno nunca é apagado por aqui.
   */
  const keeper = (project, own) => {
    const known = new Map(Object.entries(project).map(([name, data]) => [name, toBytes(data)]));
    const source = new RegExp(`\\.(${own.join("|")})$`, "i");
    return (now) => {
      const save = {};
      for (const [name, data] of now) {
        if (/(^|\/)(__pycache__\/|\.)|-(journal|wal|shm)$/.test(name) || same(known.get(name), data)) continue;
        known.set(name, data);
        save[name] = data;
      }
      for (const name of [...known.keys()]) {
        if (now.has(name) || source.test(name)) continue;
        known.delete(name);
        save[name] = null;
      }
      if (Object.keys(save).length) postMessage({ save });
    };
  };
  /** Os arquivos de /projeto num sistema de arquivos do Emscripten (Python e PHP). */
  const walk = (FS) => {
    const found = new Map();
    const visit = (folder) => {
      for (const name of FS.readdir(folder)) {
        if (name === "." || name === "..") continue;
        const full = `${folder}/${name}`;
        if (FS.isDir(FS.stat(full).mode)) visit(full);
        else found.set(full.slice("/projeto/".length), FS.readFile(full));
      }
    };
    visit("/projeto");
    return found;
  };
  onmessage = async ({ data }) => {
    if ("answer" in data) return answer(data.answer);
    try {
      const keep = keeper(data.project, data.own);
      await adapter({ ...data, write, ask, flush, replay, keep, walk, toBytes, post: (message) => (flush(), postMessage(message)) });
      flush();
      postMessage({ done: true });
    } catch (error) {
      flush();
      postMessage({ done: true, error: error?.message || String(error), line: error?.line });
    }
  };
}

const ADAPTERS = {
  async portugol({ code, path, project, write, ask, post, keep, toBytes }) {
    const now = new Map(Object.entries(project));
    const full = (name) => decodeURIComponent(new URL(name.replace(/\\/g, "/"), `https://vsx.invalid/${path}`).pathname.slice(1));
    const save = () => keep(new Map([...now].map(([name, data]) => [name, toBytes(data)])));
    const files = {
      read(name) {
        const data = now.get(full(name));
        return data === undefined ? null : typeof data === "string" ? data : new TextDecoder().decode(data);
      },
      write: (name, text) => now.set(full(name), text),
      remove: (name) => now.delete(full(name)),
    };
    const wait = () => (save(), ask());
    try {
      // `portugol` vem junto no worker
      // eslint-disable-next-line no-undef
      await portugol(code, { write, ask: wait, clear: () => post({ clear: true }), files });
    } finally {
      save();
    }
  },

  async python({ files, code, path, project, write, ask, flush, replay, keep, walk, toBytes }) {
    // sem isto, o Pyodide recusa um worker clássico, mesmo funcionando nele
    globalThis.importScripts = undefined;
    const module = (name) =>
      import(URL.createObjectURL(new Blob([files[name]], { type: "text/javascript" })));
    const { loadPyodide } = await module("pyodide.mjs");
    const { default: createPyodideModule } = await module("pyodide.asm.mjs");
    const types = { "pyodide.asm.wasm": "application/wasm" };
    globalThis.fetch = async (url) => {
      const name = String(url.url || url).split("/").pop();
      if (!files[name]) throw new TypeError("sem rede no Executar");
      return new Response(files[name], { headers: { "content-type": types[name] || "application/octet-stream" } });
    };
    const py = await loadPyodide({
      createPyodideModule,
      indexURL: "https://vsx.invalid/",
      packageBaseUrl: "https://vsx.invalid/",
      stdLibURL: "https://vsx.invalid/python_stdlib.zip",
      lockFileContents: new TextDecoder().decode(files["pyodide-lock.json"]),
    });
    postMessage({ ready: true });
    let out = write;
    let read = null;
    const decoders = { log: new TextDecoder(), error: new TextDecoder() };
    const stream = (kind) => ({
      write(bytes) {
        out(decoders[kind].decode(bytes, { stream: true }), kind);
        return bytes.length;
      },
    });
    py.setStdout(stream("log"));
    py.setStderr(stream("error"));
    const save = () => keep(walk(py.FS));
    py.registerJsModule("_vsx", { ask: () => (save(), ask()), flush, read: () => read() });
    // a cada repetição, o programa encontra os arquivos como estavam no começo
    const reset = () => {
      py.runPython('import os, shutil; os.chdir("/"); shutil.rmtree("/projeto", ignore_errors=True)');
      for (const [name, data] of Object.entries(project)) {
        const full = `/projeto/${name}`;
        py.FS.mkdirTree(full.split("/").slice(0, -1).join("/"));
        py.FS.writeFile(full, toBytes(data));
      }
    };
    reset();
    py.globals.set("_vsx_path", path);
    py.globals.set("_vsx_code", code);
    await py.runPythonAsync(`
import builtins, gc, os, sys, time, random, traceback, _vsx
from pyodide.ffi import can_run_sync, run_sync

_vsx_main = "/projeto/" + _vsx_path
_vsx_dir = os.path.dirname(_vsx_main)
sys.dont_write_bytecode = True
sys.path.insert(0, _vsx_dir)
sys.argv = [_vsx_main]
_vsx_modules = set(sys.modules)
_vsx_sleep = time.sleep

class _VsxMissing(BaseException):
    pass

def _vsx_input(prompt=""):
    sys.stdout.write(str(prompt))
    sys.stdout.flush()
    if _vsx_waits:
        return run_sync(_vsx.ask())
    try:
        return _vsx.read()
    except Exception:
        raise _VsxMissing() from None

def _vsx_wait(seconds):
    sys.stdout.flush()
    _vsx.flush()
    _vsx_sleep(seconds)

builtins.input = _vsx_input
time.sleep = _vsx_wait

_VSX_HINTS = {
    "SyntaxError": "o Python não entendeu esta linha",
    "IndentationError": "confira os espaços no começo da linha",
    "NameError": "esse nome não existe; confira a escrita",
    "TypeError": "os valores não combinam com a operação",
    "ValueError": "o valor não serve para a operação",
    "ZeroDivisionError": "divisão por zero",
    "IndexError": "essa posição não existe na lista",
    "KeyError": "essa chave não existe no dicionário",
    "ModuleNotFoundError": "este módulo não está no projeto nem na biblioteca padrão",
    "RecursionError": "a função chama a si mesma sem parar",
    "FileNotFoundError": "este arquivo não está no projeto; confira o nome e a pasta",
    "OperationalError": "o banco de dados recusou o comando; confira o SQL e os nomes das tabelas",
    "IntegrityError": "o banco recusou o valor: está repetido, vazio ou fora da regra da tabela",
}

def _vsx_run(seed):
    global _vsx_waits
    _vsx_waits = can_run_sync()
    os.chdir(_vsx_dir)
    random.seed(seed)
    for name in set(sys.modules) - _vsx_modules:
        file = getattr(sys.modules[name], "__file__", None) or ""
        if file.startswith("/projeto/"):
            del sys.modules[name]
    space = {"__name__": "__main__", "__file__": _vsx_main, "__builtins__": builtins}
    try:
        exec(compile(_vsx_code, _vsx_main, "exec"), space)
    except SystemExit as stop:
        if isinstance(stop.code, str):
            print(stop.code, file=sys.stderr)
    except _VsxMissing:
        pass
    except BaseException as error:
        sys.stdout.flush()
        trace = error.__traceback__.tb_next
        text = "".join(traceback.format_exception(type(error), error, trace, chain=False))
        hint = _VSX_HINTS.get(type(error).__name__)
        sys.stderr.write(text.replace("/projeto/", "").rstrip() + ("\\n→ " + hint if hint else "") + "\\n")
    # fecha o que o programa deixou aberto: os arquivos ficam completos
    space.clear()
    gc.collect()
    sys.stdout.flush()
    sys.stderr.flush()
`);
    // a mesma sorte nas repetições: o programa precisa seguir o mesmo caminho
    const seed = Math.floor(Math.random() * 2 ** 31);
    let runs = 0;
    await replay(async (write2, answers) => {
      if (runs++) reset();
      out = write2;
      read = answers;
      await py.runPythonAsync(`_vsx_run(${seed})`);
      save();
    });
  },

  async ruby({ files, path, project, replay, keep }) {
    (0, eval)(new TextDecoder().decode(files["ruby.js"]));
    const module = await WebAssembly.compile(files["ruby.wasm"]);
    postMessage({ ready: true });
    const seed = Math.floor(Math.random() * 2 ** 31);
    const main = JSON.stringify(`/projeto/${path}`).replace(/#/g, "\\#");
    const boot = `
$stdout.sync = true
$stderr.sync = true
Random.srand(${seed})
# o sistema de arquivos do navegador não tem travas nem permissões
class File
  def flock(*) = 0
  def self.readable?(path) = exist?(path)
  def self.writable?(path) = exist?(path)
end
Dir.chdir(File.dirname(${main})) rescue nil
$0 = ${main}
$LOAD_PATH.unshift(File.dirname(${main}))
begin
  load ${main}
rescue SystemExit
rescue Exception => error
  lines = (error.backtrace || []).select { |line| line.start_with?("/projeto/") }
  $stderr.puts "#{error.class}: #{error.message}", lines.map { |line| "  em " + line }
end
nil`;
    await replay(async (write, read) => {
      const clean = (text, kind) => write(text.split("/projeto/").join(""), kind);
      await globalThis.vsxRuby({ module, files: project, boot, write: clean, read, keep });
    });
  },

  async lua({ files, code, path, project, write, ask, keep, toBytes }) {
    (0, eval)(new TextDecoder().decode(files["lua.js"]));
    const folder = path.split("/").slice(0, -1);
    const source = (name) => {
      const file = [...folder, ...name.split(".")].join("/") + ".lua";
      return file in project ? [file, project[file]] : null;
    };
    const now = new Map(Object.entries(project).map(([name, data]) => [name, toBytes(data)]));
    const full = (name) => decodeURIComponent(new URL(name, `https://vsx.invalid/${path}`).pathname.slice(1));
    const disk = {
      read: (name) => now.get(full(name)) ?? null,
      write: (name, data) => now.set(full(name), data),
      remove: (name) => now.delete(full(name)),
    };
    const wait = () => (keep(now), ask());
    try {
      await globalThis.vsxLua({ code, name: path.split("/").pop(), write, ask: wait, source, disk });
    } finally {
      keep(now);
    }
  },

  async sql({ files, code, path, project, post, write, keep, toBytes }) {
    (0, eval)(new TextDecoder().decode(files["sql-wasm.js"]) + ";globalThis.initSqlJs = initSqlJs;");
    const SQL = await globalThis.initSqlJs({ wasmBinary: files["sql-wasm.wasm"] });
    // ".open pasta/nome.db": o banco é um arquivo do projeto, em vez de começar vazio
    let name = null;
    code = code.replace(/^[ \t]*\.open[ \t]+(['"]?)([^'"\n\r]+)\1.*$/m, (line, _, file) => {
      name = decodeURIComponent(new URL(file.trim(), `https://vsx.invalid/${path}`).pathname.slice(1));
      return `--${line.slice(2)}`;
    });
    const db = new SQL.Database(name && project[name] ? toBytes(project[name]) : undefined);
    const save = () => name && keep(new Map([...Object.entries(project).map(([file, data]) => [file, toBytes(data)]), [name, db.export()]]));
    let from = 0;
    const line = () => {
      const skipped = /^(?:\s+|--[^\n]*|\/\*[\s\S]*?\*\/)*/.exec(code.slice(from))[0].length;
      return code.slice(0, from + skipped).split("\n").length;
    };
    const statements = db.iterateStatements(code);
    for (;;) {
      let step;
      try {
        step = statements.next();
        if (step.done) break;
        const statement = step.value;
        const columns = statement.getColumnNames();
        const rows = [];
        let more = 0;
        while (statement.step()) {
          if (rows.length < 500) rows.push(statement.get());
          else more++;
        }
        if (columns.length) post({ table: { columns, rows, more } });
        else {
          const command = statement.getSQL().replace(/^(?:\s+|--[^\n]*|\/\*[\s\S]*?\*\/)*/, "").split(/[\s;]+/).filter(Boolean).slice(0, 2).join(" ").toUpperCase();
          const count = /^(INSERT|UPDATE|DELETE|REPLACE)/.test(command) ? `${db.getRowsModified()} linha(s)` : "feito";
          write(`${command.startsWith("CREATE") || command.startsWith("DROP") ? command : command.split(" ")[0]}: ${count}\n`, "info");
        }
      } catch (error) {
        error.line = line();
        save();
        throw error;
      }
      from = code.length - statements.getRemainingSQL().length;
    }
    save();
  },

  async php({ files, path, project, post, replay, keep, walk, toBytes }) {
    // o PHP foi compilado para uma página: no worker, falta só o endereço dela
    globalThis.window ??= globalThis;
    globalThis.document ??= { currentScript: null, baseURI: "https://vsx.invalid/", addEventListener() {}, querySelector: () => null };
    const url = URL.createObjectURL(new Blob([files["php.mjs"]], { type: "text/javascript" }));
    const { default: PHP } = await import(url);
    const wasmModule = await WebAssembly.compile(files["php.wasm"]);
    const SQLITE = ["php8.4-sqlite.so", "php8.4-pdo-sqlite.so"];
    const sqlite = URL.createObjectURL(new Blob([files["libsqlite3.so"]], { type: "application/wasm" }));
    postMessage({ ready: true });
    let html = "";
    await replay(async (write, read) => {
      const bytes = { log: [], error: [] };
      let page = "";
      let rest = [];
      let stopped = null;
      const send = (kind) => {
        const text = new TextDecoder().decode(new Uint8Array(bytes[kind])).split("/projeto/").join("");
        bytes[kind] = [];
        if (kind === "log") page += text;
        write(text, kind);
      };
      // uma linha por vez: o PHP entrega byte a byte
      const byte = (kind) => (value) => {
        if (value === null) return;
        bytes[kind].push(value);
        if (value === 10) send(kind);
      };
      const php = await PHP({
        stdin() {
          if (!rest.length) send("log");
          if (!rest.length) {
            let answer;
            try {
              answer = read();
            } catch (error) {
              stopped = error;
              throw error;
            }
            rest = [...new TextEncoder().encode(answer + "\n"), null];
          }
          return rest.shift();
        },
        stdout: byte("log"),
        stderr: byte("error"),
        instantiateWasm(imports, done) {
          // sem a resposta, o programa para na leitura: para o PHP, um erro do stdin
          // seria só um fgets vazio, e um menu ficaria repetindo sem fim
          const system = imports.wasi_snapshot_preview1;
          const { fd_read: original } = system;
          system.fd_read = Object.assign((...args) => {
            const result = original(...args);
            if (stopped) throw stopped;
            return result;
          }, { sig: original.sig });
          WebAssembly.instantiate(wasmModule, imports).then((instance) => done(instance, wasmModule));
          return {};
        },
        // as extensões pedem a libsqlite3.so pelo endereço; as outras .so não existem aqui
        locateFile: (name) => (name === "libsqlite3.so" ? sqlite : name.endsWith(".so") ? "data:," : `https://vsx.invalid/${name}`),
      });
      for (const [name, data] of Object.entries(project)) {
        const full = `/projeto/${name}`;
        php.FS.mkdirTree(full.split("/").slice(0, -1).join("/"));
        php.FS.writeFile(full, toBytes(data));
      }
      const main = `/projeto/${path}`;
      const folder = main.split("/").slice(0, -1).join("/");
      await php.ccall("pib_storage_init", "number", [], [], { async: true });
      // o SQLite do PHP são arquivos à parte
      php.FS.mkdirTree("/usr/lib");
      const preload = (name) => new Promise((done, fail) => php.FS.createPreloadedFile("/usr/lib", name, new Uint8Array(files[name]), true, false, done, () => fail(new Error(`não foi possível abrir ${name}`))));
      for (const name of SQLITE) await preload(name);
      php.FS.writeFile("/php.ini", "display_errors=1\nhtml_errors=0\nextension_dir=/usr/lib\nextension=php8.4-sqlite.so\nextension=php8.4-pdo-sqlite.so\n");
      await php.ccall("pib_init", "number", ["string"], ["embed"], { async: true });
      const quote = (text) => `'${text.replace(/[\\']/g, "\\$&")}'`;
      const start = () => php.ccall(
        "pib_run",
        "number",
        ["string"],
        [`defined('STDIN')||define('STDIN',fopen('php://stdin','r'));chdir(${quote(folder)});$_SERVER['SCRIPT_NAME']=${quote(`/${path}`)};include ${quote(main)};while(ob_get_level())ob_end_flush();`],
        { async: true },
      );
      try {
        await start();
      } finally {
        keep(walk(php.FS));
      }
      send("log");
      send("error");
      html = page;
    });
    // gerou HTML: mostra como página, com o CSS e as imagens do projeto
    if (/<[a-z!][^>]*>/i.test(html)) post({ html });
  },
};

/* ------------------------------------------------------------ dentro do iframe */

/** window.vsx: a página do aluno lê e guarda arquivos do próprio projeto. */
function projectFiles() {
  let count = 0;
  const waiting = new Map();
  const request = (message) =>
    new Promise((resolve, reject) => {
      waiting.set(++count, { resolve, reject });
      parent.postMessage({ vsxRun: true, id: count, ...message }, "*");
    });
  addEventListener("message", ({ data, source }) => {
    const wait = source === parent && data?.vsxFile && waiting.get(data.vsxFile);
    if (!wait) return;
    waiting.delete(data.vsxFile);
    if (data.error) wait.reject(new Error(data.error));
    else wait.resolve(data.content);
  });
  window.vsx = {
    /** Os bytes do arquivo (Uint8Array), ou null se ele não existe. */
    lerArquivo: (nome) => request({ read: String(nome) }),
    /** Cria ou troca o arquivo; `conteudo` é um texto ou um Uint8Array. */
    salvarArquivo: (nome, conteudo) => request({ write: String(nome), content: conteudo }),
  };
}
export const PROJECT_FILES = `(${projectFiles})();`;

/** A tela de texto: a saída, o campo para responder e o Parar. */
function consoleHost({ worker: source, limit }) {
  const $ = (id) => document.getElementById(id);
  const out = $("out");
  const form = $("ask");
  let worker = null;
  let total = 0;
  const bottom = () => scrollTo(0, document.documentElement.scrollHeight);
  // junta o que chega entre dois desenhos da tela: imprimir muito não trava
  let waiting = [];
  let frame = 0;
  const print = (text, kind = "log") => {
    const last = waiting[waiting.length - 1];
    if (last?.[1] === kind) last[0] += text;
    else waiting.push([text, kind]);
    frame ||= requestAnimationFrame(draw);
  };
  const draw = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!waiting.length) return;
    const near = innerHeight + scrollY > document.documentElement.scrollHeight - 80;
    for (const [text, kind] of waiting) {
      const span = document.createElement("span");
      span.className = kind;
      span.textContent = text;
      out.append(span);
    }
    waiting = [];
    if (near) bottom();
  };
  const finish = (text, kind = "end") => {
    worker?.terminate();
    worker = null;
    form.hidden = true;
    $("stop").hidden = true;
    $("loading").hidden = true;
    $("state").textContent = "";
    draw();
    if (out.lastChild && !/\n$/.test(out.lastChild.textContent)) out.append("\n");
    print(`${text}\n`, kind);
  };
  const table = ({ columns, rows, more }) => {
    draw();
    const node = document.createElement("div");
    node.className = "table";
    const grid = document.createElement("table");
    const row = (cells, tag) => {
      const tr = document.createElement("tr");
      for (const cell of cells) {
        const td = document.createElement(tag);
        td.textContent = cell === null ? "NULL" : cell instanceof Uint8Array ? "(binário)" : cell;
        if (cell === null) td.className = "null";
        tr.append(td);
      }
      grid.append(tr);
    };
    row(columns, "th");
    for (const cells of rows) row(cells, "td");
    const count = document.createElement("p");
    count.textContent = `${rows.length + more} linha(s)${more ? `, mostrando as primeiras ${rows.length}` : ""}`;
    node.append(grid, count);
    out.append(node);
  };

  $("stop").onclick = () => finish("Programa interrompido.");
  form.onsubmit = (event) => {
    event.preventDefault();
    const { value } = $("answer");
    $("answer").value = "";
    form.hidden = true;
    print(`${value}\n`, "typed");
    $("state").textContent = "Executando…";
    worker?.postMessage({ answer: value });
  };
  addEventListener("message", ({ data, source: from }) => {
    if (from !== parent || !data?.vsxLang || worker) return;
    const job = data.vsxLang;
    // clássico: no iframe isolado, o Chrome recusa um worker de módulo vindo de blob
    worker = new Worker(URL.createObjectURL(new Blob([source], { type: "text/javascript" })));
    worker.onerror = (event) => finish(`Não foi possível executar: ${event.message || "erro no navegador"}`, "error");
    worker.onmessage = ({ data: message }) => {
      if (!worker) return; // já foi interrompido
      if (message.save) parent.postMessage({ vsxRun: true, save: message.save }, "*");
      // a primeira notícia do programa: já abriu
      if (!$("loading").hidden) {
        $("loading").hidden = true;
        $("state").textContent = "Executando…";
      }
      if (message.clear) {
        waiting = [];
        out.textContent = "";
      }
      if (message.table) table(message.table);
      if (message.out) {
        total += message.out.length;
        print(message.out, message.kind);
        if (total > limit) return finish("O programa imprimiu demais e foi interrompido. Confira se há um laço sem fim.", "error");
      }
      if (message.html) parent.postMessage({ vsxRun: true, html: message.html }, "*");
      if (message.ask) {
        draw();
        $("state").textContent = "";
        form.hidden = false;
        $("answer").focus();
        bottom();
      }
      if (message.done) {
        if (message.error) finish(`Erro${message.line ? ` na linha ${message.line}` : ""}: ${message.error}`, "error");
        else finish("Fim do programa.");
      }
    };
    worker.postMessage(job, Object.values(job.files || {}));
  });
  parent.postMessage({ vsxRun: true, ready: true }, "*");
}

/** TypeScript e React: direto na página, porque usam a tela. */
function typescriptHost() {
  const report = (message, where) => parent.postMessage({ vsxRun: true, error: message, where }, "*");
  const place = (file, line) => `${file.replace(/^vsx:\/\//, "")}, linha ${line}`;
  const log = document.getElementById("out");
  const show = (value) => {
    if (typeof value === "string") return value;
    if (value instanceof Error) return `${value.name}: ${value.message}`;
    try {
      return JSON.stringify(value, null, 2) ?? String(value);
    } catch {
      return String(value);
    }
  };
  const print = (kind, text) => {
    if (!log) return;
    const span = document.createElement("span");
    span.className = kind;
    span.textContent = `${text}\n`;
    log.append(span);
  };
  const fail = (message, where = "") => {
    if (log) print("error", `Erro${where ? ` (${where})` : ""}: ${message}`);
    else report(message, where);
  };
  if (log) {
    for (const kind of ["log", "info", "warn", "error", "debug"]) {
      const original = console[kind].bind(console);
      console[kind] = (...args) => {
        print(kind, args.map(show).join(" "));
        original(...args);
      };
    }
  }
  addEventListener("error", (event) => {
    const own = String(event.filename).startsWith("vsx://");
    fail(event.message, own ? place(event.filename, event.lineno) : "");
  });
  addEventListener("unhandledrejection", (event) => fail(String(event.reason?.message || event.reason)));

  addEventListener("message", ({ data, source }) => {
    if (source !== parent || !data?.vsxLang) return;
    const { files, path, code, project } = data.vsxLang;
    const run = (name) => (0, eval)(new TextDecoder().decode(files[name]));
    for (const name of ["react.js", "react-dom.js", "typescript.js"]) run(name);
    const sources = { ...project, [path]: code };
    const libraries = {
      react: window.React,
      "react-dom": window.ReactDOM,
      "react-dom/client": window.ReactDOM,
    };
    const loaded = {};
    const load = (file) => {
      if (loaded[file]) return loaded[file].exports;
      const module = (loaded[file] = { exports: {} });
      if (/\.css$/i.test(file)) {
        const style = document.createElement("style");
        style.textContent = sources[file];
        document.head.append(style);
        return module.exports;
      }
      if (/\.json$/i.test(file)) return (module.exports = JSON.parse(sources[file]));
      let js;
      try {
        const jsx = /x$/i.test(file) ? ["jsx"] : [];
        js = window.vsxTs(sources[file], { transforms: ["typescript", "imports", ...jsx], production: true }).code;
      } catch (error) {
        const where = /\((\d+):\d+\)/.exec(error.message);
        throw Object.assign(new Error(error.message.replace(/^Error transforming[^:]*: /, "").replace(/ \(\d+:\d+\)$/, "")), {
          where: where ? place(file, where[1]) : file,
        });
      }
      const require = (ref) => {
        if (!ref.startsWith(".")) {
          if (libraries[ref]) return libraries[ref];
          throw new Error(`o pacote "${ref}" não funciona no Executar; há o react e o react-dom`);
        }
        const base = new URL(ref, `https://vsx.invalid/${file}`).pathname.slice(1);
        const found = ["", ".ts", ".tsx", ".jsx", ".js", "/index.ts", "/index.tsx"].map((end) => decodeURIComponent(base) + end).find((item) => item in sources);
        if (!found) throw new Error(`não encontrei ${ref}, usado em ${file}`);
        return load(found);
      };
      // tudo na mesma linha: o número da linha do erro é o do arquivo do aluno
      (0, eval)(`(function(require,module,exports,React){${js}\n})\n//# sourceURL=vsx://${encodeURI(file)}`)(require, module, module.exports, window.React);
      return module.exports;
    };
    try {
      const result = load(path);
      // um arquivo que só exporta o componente também aparece
      const root = document.getElementById("root");
      if (root && typeof result.default === "function" && !root.childNodes.length && !root._reactRootContainer && !Object.keys(root).length) {
        window.ReactDOM.createRoot(root).render(window.React.createElement(result.default));
      }
      if (log && !log.childNodes.length) print("end", "O programa rodou e não imprimiu nada. Use console.log() para ver valores aqui.");
    } catch (error) {
      const at = /vsx:\/\/([^\s)]+?):(\d+):\d+/.exec(error?.stack || "");
      fail(error?.message || String(error), error?.where || (at ? place(decodeURI(at[1]), at[2]) : ""));
    }
  });
  parent.postMessage({ vsxRun: true, ready: true }, "*");
}

/* -------------------------------------------------------------- a página pronta */

const STYLE = `
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  body { margin: 0; padding: 16px 16px 110px; background: #161a3a; color: #f5f7ff; font: 14px/1.5 "Cascadia Mono", Consolas, "Roboto Mono", monospace; }
  header { position: sticky; top: 0; display: flex; align-items: center; gap: 10px; min-height: 44px; margin: -16px -16px 12px; padding: 4px 16px; background: #11142e; border-bottom: 1px solid #2b316b; font: 600 13px system-ui, sans-serif; color: #c3c8ea; }
  header span { font-weight: 400; color: #8f97d8; }
  #state:not(:empty)::before { content: ""; display: inline-block; width: 12px; height: 12px; margin-right: 8px; vertical-align: -2px; border: 2px solid #2b316b; border-top-color: #ffe600; border-radius: 50%; animation: turn .9s linear infinite; }
  header button { margin-left: auto; height: 34px; padding: 0 14px; border: 1px solid #ff6b73; border-radius: 6px; background: none; color: #ff8a90; font: 600 13px system-ui, sans-serif; }
  #out { white-space: pre-wrap; overflow-wrap: anywhere; }
  .warn { color: #ffe600; }
  .error { color: #ff8a90; }
  .info, .debug { color: #3ec1f0; }
  .typed { color: #ffe600; }
  .end { color: #8f97d8; font-family: system-ui, sans-serif; font-size: 13px; }
  #loading { position: fixed; inset: 48px 0 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding-bottom: 72px; font: 600 15px system-ui, sans-serif; color: #c3c8ea; animation: show .2s .15s both; }
  #loading i { width: 44px; height: 44px; border: 4px solid #2b316b; border-top-color: #ffe600; border-radius: 50%; animation: turn .9s linear infinite; }
  @keyframes turn { to { transform: rotate(1turn); } }
  @keyframes show { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { #loading i { animation-duration: 3s; } }
  .table { margin: 8px 0 14px; white-space: normal; overflow-x: auto; }
  table { border-collapse: collapse; }
  th, td { padding: 5px 12px; border: 1px solid #2b316b; text-align: left; overflow-wrap: normal; }
  th { background: #232859; }
  td.null { color: #8f97d8; }
  .table p { margin: 4px 0 0; color: #8f97d8; font: 12px system-ui, sans-serif; }
  form { display: flex; gap: 8px; margin: 8px 0; max-width: 560px; }
  input { flex: 1; min-width: 0; height: 44px; padding: 0 12px; border: 1px solid #ffe600; border-radius: 6px; background: #11142e; color: #f5f7ff; font: 16px "Cascadia Mono", Consolas, monospace; }
  form button { height: 44px; padding: 0 16px; border: 0; border-radius: 6px; background: #ffe600; color: #11142e; font: 600 14px system-ui, sans-serif; }
`;

const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const inScript = (text) => text.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");

/** A página do iframe para executar `path`; o programa chega depois, por mensagem. */
export function languagePage(lang, path) {
  const title = escapeHtml(path.split("/").pop());
  const head = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${title}</title>`;
  if (lang.id === "typescript") {
    const page = /x$/i.test(path);
    const body = page ? '<div id="root"></div>' : `<header>${title}</header><div id="out"></div>`;
    return `${head}${page ? "" : `<style>${STYLE}</style>`}</head><body>${body}<script>${inScript(`${PROJECT_FILES}(${typescriptHost})()`)}</script></body></html>`;
  }
  // o VisuAlg usa o interpretador do Portugol (engine)
  const engine = lang.engine || lang.id;
  const adapter = `({${ADAPTERS[engine]}})[${JSON.stringify(engine)}]`;
  const worker = `${engine === "portugol" ? `${portugol}\n` : ""}(${workerCore})(${adapter});`;
  const config = JSON.stringify({ worker, limit: MAX_OUTPUT });
  return (
    `${head}<style>${STYLE}</style></head><body>` +
    `<header>${title}<span id="state" role="status"></span><button id="stop" type="button">Parar</button></header>` +
    `<div id="loading" role="status"><i></i>Abrindo ${escapeHtml(lang.name)}…</div>` +
    '<div id="out" aria-live="polite"></div>' +
    '<form id="ask" hidden><input id="answer" aria-label="Resposta para o programa" placeholder="Digite e toque em Enviar" autocomplete="off" autocapitalize="off" /><button>Enviar</button></form>' +
    `<script>${inScript(`(${consoleHost})(${config})`)}</script></body></html>`
  );
}
