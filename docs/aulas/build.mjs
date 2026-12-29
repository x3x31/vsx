/**
 * Gera as aulas de uma disciplina: os slides em HTML (abrem dentro do vsx), o
 * PDF para projetar e a lista dos Exemplos (exemplos/index.json).
 *
 *   node docs/aulas/build.mjs estruturada            todas as aulas da disciplina
 *   node docs/aulas/build.mjs estruturada 01 02      só estas
 *   node docs/aulas/build.mjs estruturada --no-pdf   só o HTML (mais rápido, para revisar)
 *   node docs/aulas/build.mjs estruturada --professor C:/caminho/vsx-gabaritos
 *       um arquivo só, para o professor, com sumário, todas as aulas e o gabarito
 *       (fica na pasta dos gabaritos, fora do repositório); testa as soluções
 *
 * Cada aula: docs/aulas/src/<disciplina>/NN-assunto.md (veja lib/render.mjs) e o
 * código de exemplo em exemplos/aulas/<disciplina>/NN-assunto/.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { launchBrowser } from "../../test/helpers.mjs";
import { DISCIPLINES, two } from "./lib/disciplinas.mjs";
import { band, cover, highlight, inline, page, parseLesson, slideBody, splitSlides } from "./lib/render.mjs";
import { closeRunners, runExample } from "./lib/runners.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const args = process.argv.slice(2);
const flag = (name) => {
  const at = args.indexOf(name);
  if (at < 0) return null;
  const value = args[at + 1];
  const has = value && !value.startsWith("--");
  args.splice(at, has ? 2 : 1);
  return has ? value : true;
};
const noPdf = flag("--no-pdf");
const professor = flag("--professor");
const [id, ...only] = args;
const disc = DISCIPLINES[id];
if (!disc) throw new Error(`Disciplina desconhecida: ${id}. Use uma de: ${Object.keys(DISCIPLINES).join(", ")}`);

const srcDir = path.join(ROOT, "docs/aulas/src", id);
const outDir = path.join(ROOT, "exemplos/aulas", id);
fs.mkdirSync(outDir, { recursive: true });

const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const list = (value = "") => value.split(/\s*\|\s*/).filter(Boolean);
const range = (text, spec) => {
  if (!spec) return text.replace(/\n+$/, "");
  const [a, b] = spec.split("-").map(Number);
  const lines = text.split("\n").slice(a - 1, b || a);
  // o trecho perde o recuo que tinha dentro do programa
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => /^ */.exec(l)[0].length));
  return lines.map((l) => l.slice(indent)).join("\n");
};
/** A foto da página aberta, como o aluno vê ao Executar. */
const screen = (shot, cls) => `<figure class="tela${cls ? ` ${cls}` : ""}"><span class="bar">● ● ●</span><img src="data:image/png;base64,${shot.toString("base64")}" alt="" /></figure>`;
const term = (text) => `<pre class="term">${esc(text).replace(/⟦(.*?)⟧/g, '<span class="in">$1</span>').replace(/⟪(.*?)⟫/g, '<span class="err">$1</span>')}</pre>`;

/* ------------------------------------------------------------ ler as aulas */

const all = fs
  .readdirSync(srcDir)
  .filter((file) => /^\d\d-.*\.md$/.test(file))
  .sort()
  .map((file) => {
    const slug = file.slice(0, -3);
    const { meta, body } = parseLesson(fs.readFileSync(path.join(srcDir, file), "utf8"));
    const number = Number(meta.aula || slug.slice(0, 2));
    const names = list(meta.exemplo);
    if (!names.length) throw new Error(`${file}: falta "exemplo"`);
    const files = Object.fromEntries(names.map((name) => [name, fs.readFileSync(path.join(outDir, slug, name), "utf8")]));
    meta.roda ||= "sim";
    return { slug, file, meta, body, number, names, files, open: names[0], folder: meta.pasta || `${disc.prefix}Aula${two(number)}` };
  });
const lessons = only.length ? all.filter((l) => only.includes(two(l.number))) : all;

/* ------------------------------------------------------------ montar os slides */

const PAGES = ["html", "css"];
const RODA = { sim: "Roda no vsx", parcial: "Parte fora do vsx", nao: "Fora do vsx" };

/** O arquivo do banco que o exemplo de SQL abre com .open (relativo à pasta da aula). */
const dbOf = (lesson) => /^[ \t]*\.open[ \t]+(\S+)/m.exec(lesson.files[lesson.open] || "")?.[1];

function steps(lesson) {
  const { meta, folder, open } = lesson;
  const items = [
    `Em [[Exemplos]], pesquise **Aula ${two(lesson.number)}** e toque em [[Baixar]].`,
    `Escolha [[Baixar o código]]: a pasta **${folder}** vem para Local.`,
    `Leia o código e os comentários.`,
    meta.roda === "nao"
      ? `Este exemplo não roda no vsx: siga as orientações do professor.`
      : PAGES.includes(disc.lang) || /\.html?$/i.test(open)
        ? `Toque em [[▶ Executar]]: a página abre em tela cheia.`
        : disc.lang === "typescript"
          ? `Na primeira vez, toque em [[Instalar TypeScript e React]]. Depois, toque em [[▶ Executar]]: o console aparece na tela.`
          : disc.lang === "sql"
          ? `Toque em [[▶ Executar]] (na primeira vez, em [[Instalar SQL]]): cada comando mostra o que fez${dbOf(lesson) ? ` e o banco fica em **${dbOf(lesson)}**` : ""}.`
          : disc.lang === "javascript"
          ? `Toque em [[▶ Executar]]${list(meta.entradas).length ? " e responda às perguntas" : ""}: o console aparece na tela.`
          : `Toque em [[▶ Executar]]${list(meta.entradas).length ? " e responda às perguntas" : ""}.`,
  ];
  // SQL: três passos; o banco que o script criou abre no editor de SQLite do vsx
  if (disc.lang === "sql" && meta.roda !== "nao" && dbOf(lesson))
    items.splice(0, items.length,
      `Em [[Exemplos]], pesquise **Aula ${two(lesson.number)}**, toque em [[Baixar]] e escolha [[Baixar o código]].`,
      `Abra **${open}** e toque em [[▶ Executar]] (na primeira vez, em [[Instalar SQL]]).`,
      `Toque em **${dbOf(lesson)}**: abre o editor de SQLite, com as tabelas. Escreva uma consulta e toque em [[▶ Executar]].`,
    );
  return `<ol class="steps">${items.map((t) => `<li>${inline(t)}</li>`).join("")}</ol>`;
}

async function renderLesson(lesson, { label } = {}) {
  const { meta, number } = lesson;
  // o exemplo roda de verdade: a saída do slide é a mesma que o aluno vai ver
  let out = null;
  const shots = {};
  if (meta.roda !== "nao") {
    const result = await runExample({ lang: disc.lang, files: lesson.files, open: lesson.open, answers: list(meta.entradas), size: meta.tela, styles: meta.estilo, net: meta.internet === "sim", clicks: meta.acoes, wait: meta.aguarde });
    if (result) {
      out = result.out;
      if (result.shot) shots[lesson.open] = result.shot;
      if (meta.espera && !new RegExp(meta.espera).test(out.replace(/[⟦⟧⟪⟫]/g, ""))) {
        throw new Error(`${lesson.file}: a saída do exemplo não tem /${meta.espera}/:\n${out}`);
      }
      // erro só vale quando a aula mostra de propósito (no Portugol, ele aparece na saída)
      if (result.error && !(meta.espera && /⟪/.test(out))) throw new Error(`${lesson.file}: o exemplo deu erro: ${result.error.message}`);
    }
  }
  const next = all[all.indexOf(lesson) + 1];
  // os trechos montados aqui entram depois do markdown, inteiros
  const made = [];
  const keep = (html) => `\n\n⟨⟨${made.push(html) - 1}⟩⟩\n\n`;
  const put = (html) => html.replace(/(?:<p>)?⟨⟨(\d+)⟩⟩(?:<\/p>)?/g, (whole, n) => made[n]);
  // as fotos de outras páginas do exemplo: {{tela:outra.html}}
  for (const [, name] of lesson.body.matchAll(/\{\{tela:([^}\s]+)/g)) {
    if (!(name in lesson.files)) throw new Error(`${lesson.file}: {{tela}} de um arquivo que não está no exemplo: ${name}`);
    shots[name] ||= (await runExample({ lang: disc.lang, files: lesson.files, open: name, size: meta.tela, net: meta.internet === "sim", clicks: meta.acoes, wait: meta.aguarde })).shot;
  }
  const fill = (src) =>
    src
      .replace(/\{\{tela(?::([^}\s]+))?(?:\s+\.(\w+))?\}\}/g, (whole, name, cls) => {
        const shot = shots[name || lesson.open];
        if (!shot) throw new Error(`${lesson.file}: {{tela}} sem a página aberta`);
        return keep(screen(shot, cls));
      })
      .replace(/\{\{passos\}\}/g, () => keep(steps(lesson)))
      .replace(/\{\{saida(?::([\d-]+))?\}\}/g, (whole, spec) => {
        if (out == null) throw new Error(`${lesson.file}: {{saida}} sem execução`);
        return keep(term(range(out, spec)));
      })
      .replace(/\{\{codigo(?::([^}:\s]+\.\w+))?(?::([\d-]+))?(?:\s+\.(\w+))?\}\}/g, (whole, name, spec, cls) => {
        const file = name || lesson.open;
        if (!(file in lesson.files)) throw new Error(`${lesson.file}: {{codigo}} de um arquivo que não está no exemplo: ${file}`);
        return keep(`<pre${cls ? ` class="${cls}"` : ""}>${highlight(range(lesson.files[file], spec), path.extname(file).slice(1))}</pre>`);
      })
      .replace(/\{\{proxima\}\}/g, () =>
        keep(next
          ? `<div class="box goal"><b>Próxima aula</b><p>Aula ${two(next.number)} · ${inline(next.meta.titulo)}</p></div>`
          : `<div class="box goal"><b>Fim da disciplina</b><p>Esta foi a última aula de ${esc(disc.name)}.</p></div>`),
      );

  const chips = [
    `<span>Linguagem <b>${esc(disc.langName)}</b></span>`,
    `<span>Exemplo <b>${esc(lesson.open)}</b></span>`,
    meta.roda === "sim" ? `<span>Roda no <b>vsx</b></span>` : `<span class="warn">⚠ ${RODA[meta.roda] || RODA.parcial}</span>`,
  ];
  const slides = [cover({ discipline: disc.name, number: `Aula ${two(number)}`, title: meta.titulo, sub: meta.sub, chips })];
  for (const part of splitSlides(lesson.body)) {
    const listClass = /\bgoals\b/.test(part.cls) ? "goals" : /\bsteps\b/.test(part.cls) ? "steps" : "";
    const body = put(slideBody(fill(part.src), { lang: disc.lang, listClass }));
    slides.push(`<section class="slide ${part.cls}">
  ${band({ discipline: disc.name, number: two(number), label, section: part.kicker })}
  <h2>${inline(part.title)}</h2>
  <div class="body">${body}</div>
  <div class="foot"><span>${esc(disc.name)} · Aula ${two(number)}</span><span class="pg"></span></div>
</section>`);
  }
  return slides;
}

/** Número das páginas no rodapé: "3 / 11". */
const numberPages = (slides) => slides.map((slide, i) => slide.replace('<span class="pg"></span>', `<span class="pg">${i + 1} / ${slides.length}</span>`));

/* ------------------------------------------------------------ PDF e conferência */

let browser = null;
async function toPdf(htmlFile, pdfFile) {
  browser ||= await launchBrowser();
  const tab = await browser.newPage({ viewport: { width: 1000, height: 700 } });
  try {
    await tab.goto(pathToFileURL(htmlFile).href, { timeout: 180000 }); // com pouca memória livre, o Chrome demora
    await tab.emulateMedia({ media: "print" });
    await tab.evaluate(() => document.fonts.ready);
    // nada pode passar do rodapé nem da largura do slide
    const over = await tab.evaluate(() =>
      [...document.querySelectorAll(".slide:not(.cover)")]
        .map((slide) => {
          const all = [...document.querySelectorAll(".slide")];
          const limit = slide.querySelector(".foot").getBoundingClientRect().top - 2;
          const right = slide.getBoundingClientRect().right - parseFloat(getComputedStyle(slide).paddingRight) + 2;
          let bottom = 0;
          let wide = 0;
          for (const node of slide.querySelectorAll(".body *")) {
            const box = node.getBoundingClientRect();
            bottom = Math.max(bottom, box.bottom);
            wide = Math.max(wide, box.right);
          }
          for (const pre of slide.querySelectorAll("pre")) if (pre.scrollWidth > pre.clientWidth + 1) wide = Infinity;
          // nada pode sair da própria coluna
          for (const col of slide.querySelectorAll(".col")) {
            const edge = col.getBoundingClientRect().right + 2;
            for (const node of col.querySelectorAll("*")) if (node.getBoundingClientRect().right > edge) wide = Infinity;
          }
          // código não pode quebrar linha: cada linha do texto ocupa uma linha só
          let wrapped = "";
          for (const pre of slide.querySelectorAll("pre")) {
            const style = getComputedStyle(pre);
            const lines = (pre.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)) / parseFloat(style.lineHeight);
            const text = pre.textContent.replace(/\n$/, "").split("\n");
            if (Math.round(lines) > text.length) wrapped = text.reduce((a, b) => (b.length > a.length ? b : a));
          }
          const where = `slide ${all.indexOf(slide) + 1} "${slide.querySelector("h2").textContent}"`;
          return bottom > limit ? `${where}: ${Math.round(bottom - limit)}px abaixo do limite` : wide > right ? `${where}: largo demais` : wrapped ? `${where}: código quebrou linha (${wrapped.length} letras: ${wrapped.trim()})` : null;
        })
        .filter(Boolean),
    );
    if (!noPdf) await tab.pdf({ path: pdfFile, width: "254mm", height: "142.875mm", printBackground: true, preferCSSPageSize: true });
    return over;
  } finally {
    await tab.close();
  }
}

/* ------------------------------------------------------------ aulas do aluno */

async function buildStudent() {
  const problems = [];
  for (const lesson of lessons) {
    const slides = numberPages(await renderLesson(lesson));
    const htmlFile = path.join(outDir, `${lesson.slug}.html`);
    const title = `Aula ${two(lesson.number)} · ${lesson.meta.titulo}`;
    fs.writeFileSync(htmlFile, page({ title, slides, pdf: `${lesson.slug}.pdf`, css: "../aula.css" }));
    const over = await toPdf(htmlFile, path.join(outDir, `${lesson.slug}.pdf`));
    problems.push(...over.map((o) => `${lesson.file}: ${o}`));
    console.log(`${over.length ? "⚠" : "✔"} ${lesson.slug}`);
  }
  // os Exemplos do vsx: a linguagem da disciplina passa a ter as aulas
  const indexFile = path.join(ROOT, "exemplos/index.json");
  const index = JSON.parse(fs.readFileSync(indexFile, "utf8"));
  const entry = {
    id: disc.entry || disc.lang,
    name: disc.cardName || disc.langName,
    ext: disc.ext,
    discipline: disc.name,
    items: all.map((lesson) => ({
      name: `Aula ${two(lesson.number)} · ${lesson.meta.titulo}`,
      about: lesson.meta.sub,
      path: `aulas/${id}/${lesson.slug}`,
      folder: lesson.folder,
      open: lesson.open,
      files: [...lesson.names].sort(),
      aula: lesson.number,
      roda: lesson.meta.roda,
      page: `aulas/${id}/${lesson.slug}.html`,
      pdf: `aulas/${id}/${lesson.slug}.pdf`,
    })),
  };
  const at = index.languages.findIndex((lang) => lang.id === (disc.entry || disc.lang));
  if (at >= 0) index.languages[at] = entry;
  else index.languages.push(entry);
  fs.writeFileSync(indexFile, JSON.stringify(index, null, 2) + "\n");
  return problems;
}

/* ------------------------------------------------------------ arquivo do professor */

/** Todos os arquivos de uma pasta, também os das subpastas: { "img/sol.svg": "..." }. */
const readFolder = (folder) =>
  Object.fromEntries(
    fs
      .readdirSync(folder, { recursive: true })
      .map((name) => name.replaceAll("\\", "/"))
      .filter((name) => fs.statSync(path.join(folder, name)).isFile())
      .map((name) => [name, fs.readFileSync(path.join(folder, name), "utf8")]),
  );

/** O gabarito: {{arquivo:solucao.por}} ou {{arquivo:solucao.por:3-10 .small}} mostra o código da solução. */
function solutions(src, dir, shots = {}) {
  const made = [];
  const text = src
    .replace(/\{\{tela:([^}\s]+)(?:\s+\.(\w+))?\}\}/g, (whole, name, cls) => `\n\n⟨⟨${made.push(screen(shots[name], cls)) - 1}⟩⟩\n\n`)
    .replace(/\{\{arquivo:([^}:\s]+)(?::([\d-]+))?(?:\s+\.(\w+))?\}\}/g, (whole, name, spec, cls) => {
    const code = range(fs.readFileSync(path.join(dir, name), "utf8"), spec);
    return `\n\n⟨⟨${made.push(`<pre${cls ? ` class="${cls}"` : ""}>${highlight(code, path.extname(name).slice(1))}</pre>`) - 1}⟩⟩\n\n`;
  });
  return slideBody(text, { lang: disc.lang }).replace(/(?:<p>)?⟨⟨(\d+)⟩⟩(?:<\/p>)?/g, (whole, n) => made[n]);
}

async function buildProfessor(dir) {
  const gDir = path.join(path.resolve(dir), id);
  const problems = [];
  const toc = [];
  const body = [];
  for (const lesson of lessons) {
    const slides = await renderLesson(lesson);
    const gFile = path.join(gDir, `${lesson.slug}.md`);
    let gabarito = [];
    if (fs.existsSync(gFile)) {
      const { meta, body: gBody } = parseLesson(fs.readFileSync(gFile, "utf8"));
      // as soluções que rodam no vsx são testadas aqui: "teste: arquivo || resp1; resp2 || o que tem de aparecer"
      for (const [key, spec] of Object.entries(meta).filter(([key]) => key.startsWith("estilo"))) {
        const [file, checks] = spec.split(/\s*\|\|\s*/);
        const result = await runExample({ lang: disc.lang, files: readFolder(path.join(gDir, lesson.slug)), open: file, styles: checks, size: meta.tela, net: lesson.meta.internet === "sim", wait: meta.aguarde });
        if (result.error) problems.push(`${lesson.slug} ${key}: ${file}: ${result.error.message}`);
        else console.log(`✔ estilo ${lesson.slug} · ${file}`);
      }
      for (const [key, spec] of Object.entries(meta).filter(([key]) => key.startsWith("teste"))) {
        const [file, answers = "", expected = "", clicks = ""] = spec.split(/\s*\|\|\s*/);
        // todos os arquivos da pasta da solução ficam juntos, como no vsx
        const files = readFolder(path.join(gDir, lesson.slug));
        const result = await runExample({ lang: disc.lang, files, open: file, answers: answers ? answers.split(/\s*;\s*/) : [], net: lesson.meta.internet === "sim", clicks, wait: meta.aguarde });
        const text = result.out.replace(/[⟦⟧⟪⟫]/g, "");
        // erro de JavaScript na página também conta (no Portugol, o erro esperado aparece na saída)
        if (result.error && !/⟪/.test(result.out)) problems.push(`${lesson.slug} ${key}: ${file} deu erro: ${result.error.message}`);
        else if (!new RegExp(expected).test(text)) problems.push(`${lesson.slug} ${key}: ${file} não mostrou /${expected}/:\n${text}`);
        else console.log(`✔ gabarito ${lesson.slug} · ${file}`);
      }
      // fotos das páginas da solução: {{tela:arquivo.html}}
      const shots = {};
      const folder = path.join(gDir, lesson.slug);
      for (const [, name] of gBody.matchAll(/\{\{tela:([^}\s]+)/g)) {
        const files = readFolder(folder);
        shots[name] ||= (await runExample({ lang: disc.lang, files, open: name, size: meta.tela, net: lesson.meta.internet === "sim", clicks: meta.acoes, wait: meta.aguarde })).shot;
      }
      gabarito = splitSlides(gBody).map(
        (part) => `<section class="slide ${part.cls}">
  ${band({ discipline: disc.name, number: two(lesson.number), label: `Gabarito · Aula ${two(lesson.number)}`, section: part.kicker || "Gabarito" })}
  <h2>${inline(part.title)}</h2>
  <div class="body">${solutions(part.src, folder, shots)}</div>
  <div class="foot"><span>Gabarito · ${esc(disc.name)} · Aula ${two(lesson.number)}</span><span class="pg"></span></div>
</section>`,
      );
    } else problems.push(`${lesson.slug}: falta o gabarito ${gFile}`);
    toc.push({ lesson, start: body.length });
    body.push(...slides, ...gabarito);
  }
  const perToc = 12;
  const tocSlides = Math.ceil(toc.length / perToc);
  const offset = 1 + tocSlides;
  const mark = { sim: '<span class="ok">✔ Sim</span>', parcial: '<span class="part">⚠ Em parte</span>', nao: '<span class="no">✘ Não</span>' };
  const tocParts = [];
  for (let i = 0; i < toc.length; i += perToc) {
    const rows = toc
      .slice(i, i + perToc)
      .map(
        ({ lesson, start }) =>
          `<tr><td><b>${two(lesson.number)}</b></td><td>${inline(lesson.meta.titulo)}</td><td>${mark[lesson.meta.roda]}${lesson.meta.fora ? ` <span class="muted">· ${inline(lesson.meta.fora)}</span>` : ""}</td><td>${offset + start + 1}</td></tr>`,
      )
      .join("");
    tocParts.push(`<section class="slide">
  ${band({ discipline: disc.name, number: "", label: "Sumário", section: `Sumário${tocSlides > 1 ? ` · ${i / perToc + 1} de ${tocSlides}` : ""}` })}
  <h2>As aulas de ${esc(disc.name)}</h2>
  <div class="body"><table class="toc"><tr><th>Aula</th><th>Assunto</th><th>Roda no vsx?</th><th>Página</th></tr>${rows}</table></div>
  <div class="foot"><span>Uso do professor · ${esc(disc.name)}</span><span class="pg"></span></div>
</section>`);
  }
  const slides = [
    cover({
      discipline: disc.name,
      number: `${all.length} aulas`,
      title: "Todas as aulas e o gabarito",
      sub: `Linguagem ${disc.langName}. Cada aula vem seguida do seu gabarito, e o sumário mostra o que roda no vsx.`,
      stamp: "Uso exclusivo do professor · não distribuir",
    }),
    ...tocParts,
    ...body,
  ];
  const numbered = slides.map((slide, i) => slide.replace('<span class="pg"></span>', `<span class="pg">${i + 1} / ${slides.length}</span>`));
  const name = `${disc.name.replace(/\s*[·:]\s*/g, " - ")} - aulas e gabarito`;
  fs.mkdirSync(gDir, { recursive: true });
  const htmlFile = path.join(gDir, `${name}.html`);
  const css = path.relative(gDir, path.join(ROOT, "exemplos/aulas/aula.css")).replaceAll("\\", "/");
  fs.writeFileSync(htmlFile, page({ title: `${disc.name} · aulas e gabarito`, slides: numbered, css }));
  problems.push(...(await toPdf(htmlFile, path.join(gDir, `${name}.pdf`))));
  console.log(path.join(gDir, `${name}.pdf`));
  return problems;
}

try {
  const problems = professor ? await buildProfessor(professor) : await buildStudent();
  if (problems.length) {
    console.error(`\n${problems.length} problema(s):\n- ${problems.join("\n- ")}`);
    process.exitCode = 1;
  }
} finally {
  await browser?.close();
  await closeRunners();
}
