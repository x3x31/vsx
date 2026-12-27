/**
 * Executa o exemplo de uma aula fora do navegador, do mesmo jeito que o vsx,
 * e devolve o que aparece na tela. As respostas digitadas vêm marcadas ⟦assim⟧.
 */
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { readFileSync, existsSync } from "node:fs";

const root = resolve(import.meta.dirname, "../../..");
const load = (file) => import(pathToFileURL(resolve(root, file)).href);

export async function runExample({ lang, files, open, answers = [], size, styles, net = false, clicks = "", wait = 0 }) {
  const queue = [...answers];
  let out = "";
  if (lang === "portugol") {
    const { portugol } = await load("js/portugol.js");
    // os outros arquivos da aula ficam na mesma pasta, como no vsx
    const disk = new Map(Object.entries(files));
    const io = {
      write: (text) => (out += text),
      clear: () => (out = ""),
      ask: async () => {
        if (!queue.length) throw new Error("O programa pediu mais respostas do que as da aula (entradas).");
        const answer = queue.shift();
        out += `⟦${answer}⟧\n`;
        return answer;
      },
      files: { read: (name) => disk.get(name) ?? null, write: (name, text) => disk.set(name, text), remove: (name) => disk.delete(name) },
    };
    // o sorteio fica sempre igual (o meio da faixa), para a saída e os testes não mudarem
    const random = Math.random;
    Math.random = () => 0.5;
    try {
      await portugol(files[open], io);
    } catch (err) {
      out += `⟪${err.line ? `Erro na linha ${err.line}: ` : ""}${err.message}⟫\n`;
      return { out, error: err };
    } finally {
      Math.random = random;
    }
    if (queue.length) throw new Error(`Sobraram respostas: ${queue.join(", ")}`);
    return { out };
  }
  if (lang === "html" || lang === "css") return runPage({ files, open, size, styles, net });
  if (lang === "javascript") return runPage({ files, open, size, styles, net, answers, clicks, wait, script: !/\.html?$/i.test(open) });
  if (lang === "typescript") return runPage({ files, open, size, styles, net, answers, clicks, wait, typescript: true });
  if (lang === "sql") return runSql({ files, open });
  return null; // as outras linguagens entram com as próximas disciplinas
}

/* ------------------------------------------------------------------ SQLite */

let SQL = null;

/** Uma tabela do resultado em texto, como a do vsx: cabeçalho, registros e a contagem. */
function drawTable(columns, rows) {
  const show = (cell) => (cell === null ? "NULL" : cell instanceof Uint8Array ? "(binário)" : String(cell));
  const cells = rows.map((row) => row.map(show));
  const width = columns.map((name, i) => Math.max(name.length, ...cells.map((row) => row[i].length)));
  const number = columns.map((_, i) => rows.some((row) => typeof row[i] === "number") && rows.every((row) => row[i] === null || typeof row[i] === "number"));
  const pad = (text, i) => (number[i] ? text.padStart(width[i]) : text.padEnd(width[i]));
  const line = (row) => row.map(pad).join(" │ ").trimEnd();
  return [line(columns), width.map((w) => "─".repeat(w)).join("─┼─"), ...cells.map(line), `${rows.length} linha(s)`, ""].join("\n");
}

/** Executa o script como o vsx (js/lang-runtime.js): comando por comando, com .open. */
async function runSql({ files, open }) {
  if (!SQL) {
    (0, eval)(readFileSync(resolve(root, "vendor/langs/sql-wasm.js"), "utf8") + ";globalThis.initSqlJs = initSqlJs;");
    SQL = await globalThis.initSqlJs({ wasmBinary: readFileSync(resolve(root, "vendor/langs/sql-wasm.wasm")) });
  }
  let code = files[open];
  // ".open banco/x.db": o banco fica num arquivo do projeto; aqui começa sempre vazio
  code = code.replace(/^[ \t]*\.open[ \t]+.*$/m, (line) => `--${line.slice(2)}`);
  const db = new SQL.Database();
  let out = "";
  let from = 0;
  const SKIP = /^(?:\s+|--[^\n]*|\/\*[\s\S]*?\*\/)*/;
  const statements = db.iterateStatements(code);
  try {
    for (;;) {
      const step = statements.next();
      if (step.done) break;
      const statement = step.value;
      const columns = statement.getColumnNames();
      const rows = [];
      while (statement.step()) rows.push(statement.get());
      if (columns.length) out += drawTable(columns, rows);
      else {
        const command = statement.getSQL().replace(SKIP, "").split(/[\s;]+/).filter(Boolean).slice(0, 2).join(" ").toUpperCase();
        const count = /^(INSERT|UPDATE|DELETE|REPLACE)/.test(command) ? `${db.getRowsModified()} linha(s)` : "feito";
        out += `${command.startsWith("CREATE") || command.startsWith("DROP") ? command : command.split(" ")[0]}: ${count}\n`;
      }
      from = code.length - statements.getRemainingSQL().length;
    }
  } catch (err) {
    const skipped = SKIP.exec(code.slice(from))[0].length;
    const line = code.slice(0, from + skipped).split("\n").length;
    out += `⟪Erro na linha ${line}: ${err.message}⟫\n`;
    return { out, error: err };
  } finally {
    db.close();
  }
  return { out };
}

/* ------------------------------------------------------------ páginas HTML */

const TYPES = { html: "text/html", css: "text/css", js: "text/javascript", svg: "image/svg+xml", txt: "text/plain", json: "application/json" };
const SITE = "http://aula.vsx/";
let browser = null;

/** Abre o endereço; às vezes o Chrome trava no primeiro carregamento, então tenta de novo. */
async function visit(tab, url) {
  try {
    await tab.goto(url, { timeout: 20000 });
  } catch (err) {
    if (err.name !== "TimeoutError") throw err;
    await tab.goto(url, { timeout: 180000 });
  }
}

/** Fecha o navegador das páginas, quando alguma foi aberta. */
export async function closeRunners() {
  await browser?.close();
  browser = null;
}

/**
 * Abre a página no Chrome com os arquivos da aula (CSS, imagens, outras
 * páginas), como o Executar do vsx, e devolve o texto que aparece na tela e
 * uma foto dela. Nada de fora da aula carrega: a foto sai sempre igual.
 */
async function runPage({ files, open, size = "520x325", styles = "", net = false, answers = [], clicks = "", wait = 0, script = false, typescript = false }) {
  const { launchBrowser } = await import(pathToFileURL(resolve(root, "test/helpers.mjs")).href);
  browser ||= await launchBrowser();
  const [width, height] = size.split("x").map(Number);
  let page = "";
  const tab = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  const errors = [];
  const queue = [...answers];
  tab.on("pageerror", (err) => errors.push(err.message));
  // prompt() pede a próxima resposta da aula; alert() e confirm() só fecham
  tab.on("dialog", async (dialog) => {
    if (dialog.type() !== "prompt") return dialog.type() === "confirm" ? dialog.accept() : dialog.dismiss();
    if (!queue.length) {
      errors.push("O programa pediu mais respostas do que as da aula (entradas).");
      return dialog.dismiss();
    }
    await dialog.accept(queue.shift());
  });
  // o sorteio fica sempre igual (o meio da faixa), para a saída e os testes não mudarem
  await tab.addInitScript(() => {
    Math.random = () => 0.5;
  });
  try {
    await tab.route("**/*", (route) => {
      const url = route.request().url();
      // de fora, só nas aulas marcadas com "internet: sim" (o Bootstrap, por exemplo)
      if (!url.startsWith(SITE)) return net ? route.continue() : route.abort();
      const name = decodeURIComponent(url.slice(SITE.length).split(/[?#]/)[0]);
      // o próprio vsx monta a página do .js sozinho (js/run.js)
      if (name === "__run.html") return route.fulfill({ status: 200, contentType: "text/html", body: page });
      if (name === "__vsx/") return route.fulfill({ status: 200, contentType: "text/html", body: "<!DOCTYPE html><title>vsx</title>" });
      if (name.startsWith("__vsx/")) {
        const file = resolve(root, name.slice(6));
        return existsSync(file) ? route.fulfill({ status: 200, contentType: "text/javascript", body: readFileSync(file) }) : route.fulfill({ status: 404, body: "" });
      }
      if (!(name in files)) return route.fulfill({ status: 404, body: "" });
      route.fulfill({ status: 200, contentType: TYPES[name.split(".").pop()] || "text/plain", body: files[name] });
    });
    if (script) {
      await visit(tab, SITE + "__vsx/");
      // os outros arquivos da aula também, para o import e o export
      page = await tab.evaluate(async ([path, all]) => {
        const { Runner } = await import("/__vsx/js/run.js");
        const readText = async (name) => {
          if (!(name in all)) throw new Error(`${name} não existe`);
          return all[name];
        };
        return Runner.prototype.buildScript.call({ readText }, path);
      }, [open, files]);
      await visit(tab, SITE + "__run.html");
    } else if (typescript) {
      // a mesma página do Executar do vsx (js/lang-runtime.js); o programa chega por mensagem
      await visit(tab, SITE + "__vsx/");
      page = await tab.evaluate(async (path) => {
        const { languagePage } = await import("/__vsx/js/lang-runtime.js");
        return languagePage({ id: "typescript", name: "TypeScript e React" }, path);
      }, open);
      await visit(tab, SITE + "__run.html");
      await tab.evaluate(async ([path, all]) => {
        // vsx.lerArquivo e vsx.salvarArquivo: os arquivos da aula, como o vsx responde (js/run.js)
        const disk = { ...all };
        addEventListener("message", ({ data }) => {
          if (!data?.vsxRun || !data.id) return;
          const name = data.read ?? data.write;
          if (data.read !== undefined) postMessage({ vsxFile: data.id, content: name in disk ? new TextEncoder().encode(disk[name]) : null }, "*");
          else {
            disk[name] = typeof data.content === "string" ? data.content : new TextDecoder().decode(data.content);
            postMessage({ vsxFile: data.id }, "*");
          }
        });
        const files = {};
        for (const name of ["react.js", "react-dom.js", "typescript.js"]) {
          files[name] = await (await fetch("/__vsx/vendor/langs/" + name)).arrayBuffer();
        }
        postMessage({ vsxLang: { files, path, code: all[path], project: all } }, "*");
        await new Promise((done) => setTimeout(done, 300));
      }, [open, files]);
    } else await visit(tab, SITE + open);
    // cliques e teclas da aula: "#botao; #botao; input#nome=Ana; #nome Enter"
    for (const step of clicks.split(";").map((c) => c.trim()).filter(Boolean)) {
      const [, sel, text] = /^(.+?)=(.*)$/.exec(step) || [];
      if (sel) await tab.fill(sel, text);
      else if (/\s(Enter|Tab|Escape|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|[a-zA-Z0-9])$/.test(step)) {
        const at = step.lastIndexOf(" ");
        await tab.press(step.slice(0, at), step.slice(at + 1));
      } else await tab.click(step);
    }
    if (wait) await tab.waitForTimeout(Number(wait));
    await tab.evaluate(() => document.fonts.ready);
    const out = typescript
      ? await tab.evaluate(() => [...document.querySelectorAll("#out span")].filter((l) => !l.classList.contains("end")).map((l) => (l.classList.contains("error") && l.textContent.startsWith("Erro") ? `⟪${l.textContent.trimEnd()}⟫` : l.textContent.replace(/\n$/, ""))).join("\n"))
      : await tab.evaluate((console) => (console ? [...document.querySelectorAll("#out .line")].map((l) => (l.classList.contains("ask") ? `${l.dataset.question} ⟦${l.dataset.answer}⟧` : l.classList.contains("error") && l.textContent.startsWith("Erro: ") ? `⟪${l.textContent}⟫` : l.textContent)).join("\n") : document.body.innerText), script);
    if (queue.length) errors.push(`Sobraram respostas: ${queue.join(", ")}`);
    // o estilo que o CSS tem de dar: "h1 color rgb(46, 52, 119); p.aviso font-size 18px"
    // seletor com espaço vai antes de uma barra: "nav a | color rgb(255, 255, 255)"
    for (const check of styles.split(";").map((c) => c.trim()).filter(Boolean)) {
      const [, selector, prop, want] = /^(.+?)\s+\|\s+([a-z-]+)\s+(.+)$/.exec(check) || /^(.+?)\s+([a-z-]+)\s+(.+)$/.exec(check) || [];
      if (!selector) throw new Error(`estilo mal escrito: ${check}`);
      const got = await tab.evaluate(([sel, p]) => {
        // pseudo-elemento no fim (p::before) vai para o getComputedStyle
        const [, base, pseudo = null] = /^(.*?)(::[a-z-]+)?$/.exec(sel);
        const el = document.querySelector(base);
        return el ? getComputedStyle(el, pseudo).getPropertyValue(p) : null;
      }, [selector, prop]);
      if (got !== want) errors.push(`${selector} { ${prop} } deu "${got}", esperado "${want}"`);
    }
    const shot = await tab.screenshot({ type: "png" });
    return { out, shot, error: errors.length ? new Error(errors.join("; ")) : null };
  } finally {
    await tab.close();
  }
}
