/**
 * Executa o exemplo de uma aula fora do navegador, do mesmo jeito que o vsx,
 * e devolve o que aparece na tela. As respostas digitadas vêm marcadas ⟦assim⟧.
 */
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const load = (file) => import(pathToFileURL(resolve(root, file)).href);

export async function runExample({ lang, files, open, answers = [], size, styles }) {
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
  if (lang === "html" || lang === "css") return runPage({ files, open, size, styles });
  return null; // as outras linguagens entram com as próximas disciplinas
}

/* ------------------------------------------------------------ páginas HTML */

const TYPES = { html: "text/html", css: "text/css", js: "text/javascript", svg: "image/svg+xml", txt: "text/plain", json: "application/json" };
const SITE = "http://aula.vsx/";
let browser = null;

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
async function runPage({ files, open, size = "520x325", styles = "" }) {
  const { launchBrowser } = await import(pathToFileURL(resolve(root, "test/helpers.mjs")).href);
  browser ||= await launchBrowser();
  const [width, height] = size.split("x").map(Number);
  const tab = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  const errors = [];
  tab.on("pageerror", (err) => errors.push(err.message));
  try {
    await tab.route("**/*", (route) => {
      const url = route.request().url();
      if (!url.startsWith(SITE)) return route.abort();
      const name = decodeURIComponent(url.slice(SITE.length).split(/[?#]/)[0]);
      if (!(name in files)) return route.fulfill({ status: 404, body: "" });
      route.fulfill({ status: 200, contentType: TYPES[name.split(".").pop()] || "text/plain", body: files[name] });
    });
    await tab.goto(SITE + open);
    await tab.evaluate(() => document.fonts.ready);
    const out = await tab.evaluate(() => document.body.innerText);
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
