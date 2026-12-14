/**
 * Linguagens do Executar: as que já vêm no vsx e as que o aluno instala quando
 * quiser (menu da conta → Linguagens, ou o botão Instalar sobre o código).
 *
 * Instalar baixa os arquivos uma vez e guarda num cache próprio do navegador;
 * depois funciona até sem internet. O nome do cache não começa com "vsx-": assim
 * o service worker e o "Atualizar o vsx" não apagam o que foi instalado.
 *
 * Os pacotes grandes vêm do jsDelivr, em versões fixas; os pequenos, de
 * vendor/langs (feitos por tools/langs/build.mjs). Cada arquivo só entra no
 * cache se o SHA-256 for o esperado.
 */

const CACHE = "linguagens-vsx-v1";
const LIST_KEY = "vsx.langs";

const PYODIDE = "https://cdn.jsdelivr.net/npm/pyodide@314.0.8/";
const PHP = "https://cdn.jsdelivr.net/npm/php-wasm@0.2.0/";
const PHP_WASM = "6733ae879e026f8b36961884052b87de4def4e15.wasm";
const RUBY = "https://cdn.jsdelivr.net/npm/@ruby/3.4-wasm-wasi@2.10.1/dist/ruby+stdlib.wasm";
const own = (file) => new URL(`../vendor/langs/${file}`, import.meta.url).href;

/**
 * `run`: "page" (o navegador abre), "console" (o resultado em texto) ou ausente
 * (só para editar). `download`: quanto a instalação gasta de internet, já
 * comprimido. `files`: o que instalar; sem ele, a linguagem já vem no vsx.
 */
export const LANGUAGES = [
  { id: "html", name: "HTML", ext: ["html", "htm"], run: "page", about: "Páginas, com o CSS e o JavaScript do projeto" },
  { id: "javascript", name: "JavaScript", ext: ["js", "mjs"], run: "console", about: "O que o console.log mostra aparece na tela" },
  { id: "portugol", name: "Portugol", ext: ["por", "alg"], run: "console", about: "Escrita do Portugol Studio ou do VisuAlg" },
  { id: "svg", name: "SVG", ext: ["svg"], run: "page", about: "Desenhos feitos com código" },
  {
    id: "python",
    name: "Python",
    ext: ["py"],
    run: "console",
    version: "314.0.8",
    download: 6.1e6,
    about: "print, input e a biblioteca padrão. Sem tkinter e pygame",
    files: [
      { name: "pyodide.mjs", url: `${PYODIDE}pyodide.mjs`, size: 17758, sha256: "1bb8cc14f9405aaa7cd4e00c12edd0a8539de9cc026618d6ee5a9663f367dc70" },
      { name: "pyodide.asm.mjs", url: `${PYODIDE}pyodide.asm.mjs`, size: 1250259, sha256: "22514b8be6980e28a02c8b1d6387ce8dfe666fc4edf8d547cff5dce29ff4d972" },
      { name: "pyodide.asm.wasm", url: `${PYODIDE}pyodide.asm.wasm`, size: 9597892, sha256: "e14d49ceca9b4a0e274ea918f3a898de2d3880b6e5573a6cfe1a2267ecc70329" },
      { name: "python_stdlib.zip", url: `${PYODIDE}python_stdlib.zip`, size: 2545550, sha256: "2bd3394a145bfbbe5bbc9d9d6ab9136abbb986c6fef6c142b3a2962227aa5c28" },
      { name: "pyodide-lock.json", url: `${PYODIDE}pyodide-lock.json`, size: 119077, sha256: "5dc2fc119108bc148c7457dc86e7675b5c87e1cafd420b9c34c1eaef7b36c010" },
    ],
  },
  {
    id: "sql",
    name: "SQL",
    ext: ["sql"],
    run: "console",
    version: "1.17.0",
    download: 0.4e6,
    about: "Banco SQLite novo a cada execução, com as consultas em tabela",
    files: [
      { name: "sql-wasm.js", url: own("sql-wasm.js"), size: 62144, sha256: "b9104418b49747fc51956f3be0dffe1208af090c066bb5a08563c33237b09562" },
      { name: "sql-wasm.wasm", url: own("sql-wasm.wasm"), size: 688280, sha256: "6918fd54c1192011b85af0365a819411285bb5579b9ae6a7308778a1750a2765" },
    ],
  },
  {
    id: "typescript",
    name: "TypeScript e React",
    ext: ["ts", "tsx", "jsx"],
    run: "console",
    version: "3.35.1",
    download: 0.1e6,
    about: "Roda sem conferir os tipos; .jsx e .tsx abrem como página",
    files: [
      { name: "typescript.js", url: own("typescript.js"), size: 206490, sha256: "0f206a4c61c54815ff23288eb58fd77754d1a8fef1270e6086dd8fcdfa3cce0a" },
      { name: "react.js", url: own("react.js"), size: 10751, sha256: "d949f1c3687aedadcedac85261865f29b17cd273997e7f6b2bfc53b2f9d4c4dd" },
      { name: "react-dom.js", url: own("react-dom.js"), size: 131835, sha256: "35f4f974f4b2bcd44da73963347f8952e341f83909e4498227d4e26b98f66f0d" },
    ],
  },
  {
    id: "lua",
    name: "Lua",
    ext: ["lua"],
    run: "console",
    version: "0.1.5",
    download: 0.1e6,
    about: "Lua 5.3, a base dos jogos do Roblox",
    files: [{ name: "lua.js", url: own("lua.js"), size: 208320, sha256: "5ec1b22c87c64f4840af205e4cf9ee17eb2ab588b7e91351ff1253f7d89a1011" }],
  },
  {
    id: "php",
    name: "PHP",
    ext: ["php"],
    run: "console",
    version: "0.2.0",
    download: 2.7e6,
    about: "PHP 8.4; o HTML gerado abre como página. Sem MySQL e sem receber formulários",
    files: [
      { name: "php.mjs", url: `${PHP}php8.4-web.mjs`, size: 716676, sha256: "504312263241f39008f3ea1c9dd305c8984156eb31c163e9be560d8438cd9c7c" },
      { name: "php.wasm", url: PHP + PHP_WASM, size: 12868946, sha256: "7da04fb61f9be008c79eb1eee385dab5ed3d3702f7bed07dd65fd82ba3bf3729" },
    ],
  },
  {
    id: "ruby",
    name: "Ruby",
    ext: ["rb"],
    run: "console",
    version: "2.10.1",
    download: 7e6,
    about: "Ruby 3.4, com puts, gets e a biblioteca padrão",
    files: [
      { name: "ruby.js", url: own("ruby.js"), size: 47616, sha256: "014e3c46d4a540c473e09363894b7f5edd42ec437616f36fee190998d77bed0d" },
      { name: "ruby.wasm", url: RUBY, size: 30635497, sha256: "4b814fc9d13505ea5b4c1f3bd3a7cc7ccca137f551196b9b21f0a7caf9cc5878" },
    ],
  },
  { id: "css", name: "CSS", ext: ["css"], about: "Aparece ao executar a página que o usa" },
  { id: "markdown", name: "Markdown", ext: ["md"], about: "Tem o botão Visualizar" },
  { id: "dados", name: "JSON, XML e YAML", ext: ["json", "xml", "yml"], about: "Arquivos de dados e de configuração" },
  { id: "outras", name: "Java, C, C++, C#, Go e Rust", ext: ["java", "c", "cpp", "cs", "go", "rs"], about: "Para executar, use o terminal do Codespace" },
];

const extension = (path) => (/\.([a-z0-9]+)$/i.exec(path || "")?.[1] || "").toLowerCase();

export const languageOf = (path) => LANGUAGES.find((item) => item.ext.includes(extension(path))) || null;

/* ----------------------------------------------------------------- guardado */

const key = (lang, file) => new URL(`../linguagens/${lang.id}/${lang.version}/${file.name}`, import.meta.url).href;

let installed = null;
function list() {
  if (!installed) {
    try {
      installed = JSON.parse(localStorage.getItem(LIST_KEY)) || {};
    } catch {
      installed = {};
    }
  }
  return installed;
}
function remember(lang, version) {
  const next = { ...list() };
  if (version) next[lang.id] = version;
  else delete next[lang.id];
  installed = next;
  try {
    localStorage.setItem(LIST_KEY, JSON.stringify(next));
  } catch {
    /* sem espaço para a lista: vale só até fechar */
  }
}

/** Pode executar agora? As que já vêm no vsx, sempre. */
export const isInstalled = (lang) => Boolean(lang?.run) && (!lang.files || list()[lang.id] === lang.version);

/** O arquivo tem como ser executado, mas a linguagem dele ainda não foi instalada. */
export const isMissing = (lang) => Boolean(lang?.files) && !isInstalled(lang);

const hex = (buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

async function download({ url, size, sha256 }, onBytes, signal) {
  const response = await fetch(url, { cache: "no-cache", signal });
  if (!response.ok) throw new Error(`o servidor respondeu ${response.status}`);
  const data = new Uint8Array(size);
  let at = 0;
  const reader = response.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (at + value.length > size) throw new Error("um arquivo chegou diferente do esperado");
    data.set(value, at);
    at += value.length;
    onBytes(value.length);
  }
  if (at !== size || hex(await crypto.subtle.digest("SHA-256", data)) !== sha256) {
    throw new Error("um arquivo chegou incompleto ou diferente do esperado");
  }
  return data;
}

/** As instalações em andamento: id → { progress, controller, promise }. */
const running = new Map();
const listeners = new Set();
export const onLanguagesChange = (listener) => listeners.add(listener);
const changed = () => listeners.forEach((listener) => listener());

/** De 0 a 1 enquanto baixa; `null` se não está instalando. */
export const installProgress = (lang) => running.get(lang?.id)?.progress ?? null;

export const cancelInstall = (lang) => running.get(lang.id)?.controller.abort();

/** Baixa e guarda uma linguagem. Devolve false se o aluno cancelou. */
export function install(lang) {
  const current = running.get(lang.id);
  if (current) return current.promise;
  const job = { progress: 0, controller: new AbortController() };
  job.promise = (async () => {
    try {
      if (!globalThis.caches || !globalThis.crypto?.subtle) throw new Error("este navegador não permite guardar arquivos aqui");
      const total = lang.files.reduce((sum, file) => sum + file.size, 0);
      let bytes = 0;
      let shown = 0;
      const cache = await caches.open(CACHE);
      for (const file of lang.files) {
        const data = await download(file, (count) => {
          bytes += count;
          job.progress = bytes / total;
          if (job.progress - shown < 0.01) return;
          shown = job.progress;
          changed();
        }, job.controller.signal);
        await cache.put(key(lang, file), new Response(data));
      }
      remember(lang, lang.version);
      await dropOld(cache, lang);
      // pede ao navegador para não apagar sozinho quando faltar espaço
      navigator.storage?.persist?.().catch(() => {});
      return true;
    } catch (err) {
      await erase(lang).catch(() => {});
      if (job.controller.signal.aborted) return false;
      const offline = err instanceof TypeError || navigator.onLine === false;
      const why =
        err.name === "QuotaExceededError" ? "falta espaço neste aparelho" : offline ? "confira a internet e tente de novo" : err.message;
      throw new Error(`Não foi possível instalar ${lang.name}: ${why}.`);
    } finally {
      running.delete(lang.id);
      changed();
    }
  })();
  running.set(lang.id, job);
  changed();
  return job.promise;
}

/** Apaga os arquivos de versões anteriores da linguagem. */
async function dropOld(cache, lang) {
  const keep = new Set(lang.files.map((file) => key(lang, file)));
  for (const request of await cache.keys()) {
    if (request.url.includes(`/linguagens/${lang.id}/`) && !keep.has(request.url)) await cache.delete(request);
  }
}

async function erase(lang) {
  const cache = await caches.open(CACHE);
  for (const request of await cache.keys()) {
    if (request.url.includes(`/linguagens/${lang.id}/`)) await cache.delete(request);
  }
}

export async function uninstall(lang) {
  await erase(lang);
  remember(lang, null);
  changed();
}

/** Os arquivos da linguagem, para executar: { nome: ArrayBuffer }. */
export async function loadFiles(lang) {
  const files = {};
  if (!lang.files) return files;
  const cache = await caches.open(CACHE);
  for (const file of lang.files) {
    const response = await cache.match(key(lang, file));
    if (!response) {
      // o navegador apagou sozinho, por falta de espaço
      remember(lang, null);
      changed();
      throw new Error(`${lang.name} não está mais guardado neste aparelho. Instale de novo para executar.`);
    }
    files[file.name] = await response.arrayBuffer();
  }
  return files;
}
