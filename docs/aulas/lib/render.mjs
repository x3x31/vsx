/**
 * Aula em markdown → slides em HTML (16:9).
 *
 * O arquivo começa com os dados da aula entre linhas "---" (chave: valor) e
 * segue com os slides:
 *
 *   # Explicação            muda a seção (vai no rótulo vermelho dos slides seguintes)
 *   ## Título {.classe}     começa um slide
 *   |||                     divide o slide em duas colunas (||| < ou ||| > alarga um lado; << ou >> alarga mais)
 *   > [!tip] Título         caixa (tip, fora, goal, note); as linhas seguintes com ">" são o texto
 *   ```portugol             código com cores (```term: saída do Terminal; ```scheme: resumo)
 *   - item ___              linha para o aluno responder (___ = resposta em branco)
 *   - [ ] item              lista para conferir
 *   [[Executar]]            botão do vsx
 *   {{saida}} {{passos}} {{codigo}} {{codigo:3-12}} {{proxima}}   trechos montados pelo gerador
 *   linhas que começam com "<": HTML puro
 */

export const LOGO = `<svg viewBox="118 136 280 240" aria-hidden="true"><path d="M150 168l104 88-104 88" fill="none" stroke="#ffe600" stroke-width="46" stroke-linecap="round" stroke-linejoin="round" /><rect x="282" y="312" width="104" height="44" rx="12" fill="#e8202a" /></svg>`;

const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ------------------------------------------------------------ dados da aula */

export function parseLesson(text) {
  const source = text.replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---\n/.exec(source);
  if (!match) throw new Error("A aula precisa começar com os dados entre linhas ---");
  const meta = {};
  for (const line of match[1].split("\n")) {
    const at = line.indexOf(":");
    if (at > 0) meta[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  return { meta, body: source.slice(match[0].length) };
}

/* ------------------------------------------------------------ cores do código */

const WORDS = {
  portugol: {
    k: "programa funcao inicio se senao enquanto para faca escolha caso contrario pare retorne const inclua biblioteca e ou nao leia escreva limpa verdadeiro falso",
    t: "inteiro real caracter cadeia logico vazio",
  },
  javascript: {
    k: "var let const function return if else switch case default break continue for while do of in new class extends super this typeof instanceof try catch finally throw async await import export from true false null undefined",
    t: "",
  },
  typescript: {
    k: "var let const function return if else switch case default break continue for while do of in new class extends implements interface type enum super this typeof instanceof try catch finally throw async await import export from public private protected readonly static abstract get set as true false null undefined",
    t: "string number boolean void any unknown never object",
  },
  sql: {
    k: "select from where and or not insert into values update set delete create table drop alter add column primary key foreign references unique null default check as join inner left right full outer on group by order asc desc having limit offset distinct count sum avg min max like in between is exists union all case when then else end index view trigger begin commit rollback transaction savepoint with integer text real blob numeric autoincrement if cross natural using returning release recursive over partition window rows range groups preceding following current row unbounded exclude filter explain query plan pragma rename to cascade restrict conflict ignore replace abort fail glob escape instead of after before for each new old raise collate nocase strict temp temporary vacuum analyze attach database detach truncate grant revoke procedure function returns without rowid nulls first last cast except intersect true false do nothing upsert deferred immediate exclusive key",
    t: "",
  },
};

function highlightWords(code, lang) {
  const words = WORDS[lang];
  const kw = new Set(words.k.split(" "));
  const ty = new Set(words.t.split(" ").filter(Boolean));
  const sql = lang === "sql";
  const rule = sql
    ? /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^'\n]|'')*')|(\b\d+(?:\.\d+)?\b)|([A-Za-zÀ-ú_][\w]*)|([\s\S])/g
    : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-zÀ-ú_$][\w$]*)|([\s\S])/g;
  let out = "";
  for (const [, comment, string, number, word, other] of code.matchAll(rule)) {
    if (comment) out += `<span class="c">${esc(comment)}</span>`;
    else if (string) out += `<span class="s">${esc(string)}</span>`;
    else if (number) out += `<span class="n">${number}</span>`;
    else if (word) {
      const key = sql ? word.toLowerCase() : word;
      out += kw.has(key) ? `<span class="${/^(verdadeiro|falso|true|false|null|undefined)$/.test(key) ? "n" : "k"}">${word}</span>` : ty.has(key) ? `<span class="t">${word}</span>` : esc(word);
    } else out += esc(other);
  }
  return out;
}

function highlightHtml(code) {
  let out = "";
  const rule = /(<!--[\s\S]*?-->)|(<\/?|<!)([\w-]+)((?:[^>"']|"[^"]*"|'[^']*')*)(\/?>)|([^<]+|<)/g;
  for (const [, comment, open, name, attrs, close, text] of code.matchAll(rule)) {
    if (comment) out += `<span class="c">${esc(comment)}</span>`;
    else if (name) {
      const a = attrs.replace(/([\w-:@]+)(=)?("[^"]*"|'[^']*')?/g, (all, n, eq, v) =>
        all.trim() ? `<span class="attr">${esc(n)}</span>${eq || ""}${v ? `<span class="s">${esc(v)}</span>` : ""}` : all,
      );
      out += `<span class="tg">${esc(open)}${name}</span>${a.replace(/&(?!lt;|gt;|amp;)/g, "&amp;")}<span class="tg">${esc(close)}</span>`;
    } else out += esc(text);
  }
  return out;
}

function highlightCss(code) {
  let out = "";
  const rule = /(\/\*[\s\S]*?\*\/)|([^{}]+)(\{)|([\w-]+)(\s*:)([^;}]*)|([\s\S])/g;
  for (const [, comment, selector, brace, prop, colon, value, other] of code.matchAll(rule)) {
    if (comment) out += `<span class="c">${esc(comment)}</span>`;
    else if (selector) out += `<span class="tg">${esc(selector)}</span>${brace}`;
    else if (prop) out += `<span class="attr">${esc(prop)}</span>${esc(colon)}<span class="s">${esc(value)}</span>`;
    else out += esc(other);
  }
  return out;
}

export function highlight(code, lang) {
  const name = { por: "portugol", js: "javascript", ts: "typescript", sqlite: "sql" }[lang] || lang;
  if (WORDS[name]) return highlightWords(code, name);
  if (name === "html") return highlightHtml(code);
  if (name === "css") return highlightCss(code);
  return esc(code);
}

/* ------------------------------------------------------------ texto */

export function inline(text) {
  // ``assim`` deixa usar a crase dentro do código: `` `Oi, ${nome}` ``
  // **`assim`** deixa o código em negrito
  const parts = text.split(/(\*\*`[^`]+`\*\*|``.+?``|`[^`]+`)/);
  return parts
    .map((part) => {
      if (/^\*\*`[^`]+`\*\*$/.test(part)) return `<b><code>${esc(part.slice(3, -3))}</code></b>`;
      if (/^``.+``$/.test(part)) return `<code>${esc(part.slice(2, -2).trim())}</code>`;
      if (/^`[^`]+`$/.test(part)) return `<code>${esc(part.slice(1, -1))}</code>`;
      return esc(part)
        .replace(/\[\[([^\]]+)\]\]/g, '<span class="btn">$1</span>')
        .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
        .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, "$1<i>$2</i>")
        .replace(/ -- /g, " – ");
    })
    .join("");
}

/** Resumo esquematizado: uma linha por fileira; nós separados por ";;" (ou "->" com setas). */
function scheme(src) {
  const node = (raw, cls = "") => {
    const [title, text = "", code = ""] = raw.split(" | ").map((s) => s.trim());
    return `<div class="node${cls}"><h4>${inline(title)}</h4>${text ? `<p>${inline(text)}</p>` : ""}${code ? `<p>${inline(code)}</p>` : ""}</div>`;
  };
  const rows = [];
  for (const line of src.split("\n").map((l) => l.trim()).filter(Boolean)) {
    if (line === "v") rows.push('<div class="sarrow">▼</div>');
    else if (line.startsWith("= ")) {
      const [title, text = ""] = line.slice(2).split(" | ");
      rows.push(`<div class="srow"><div class="node root"><h4>${inline(title)}</h4>${text ? ` <p>· ${inline(text)}</p>` : ""}</div></div>`);
    } else if (line.startsWith("# ")) rows.push(`<div class="shead">${inline(line.slice(2))}</div>`);
    else if (line.startsWith("types ")) rows.push(`<div class="srow types">${line.slice(6).split(" ;; ").map((n) => node(n)).join("")}</div>`);
    else if (line.includes(" -> ")) rows.push(`<div class="srow">${line.split(" -> ").map((n) => node(n)).join('<span class="sto">→</span>')}</div>`);
    else rows.push(`<div class="srow">${line.split(" ;; ").map((n) => node(n)).join("")}</div>`);
  }
  return `<div class="scheme">${rows.join("")}</div>`;
}

/** Os blocos de um trecho de markdown. `ctx.lang` dá as cores do código sem linguagem. */
export function blocks(src, ctx = {}) {
  const lines = src.split("\n");
  const html = [];
  let i = 0;
  const para = [];
  const flush = () => {
    if (para.length) html.push(`<p>${inline(para.join(" "))}</p>`);
    para.length = 0;
  };
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) {
      flush();
      i++;
      continue;
    }
    const fence = /^```\s*([\w-]*)\s*(\S*)?/.exec(trimmed);
    if (fence) {
      flush();
      const body = [];
      for (i++; i < lines.length && !lines[i].trim().startsWith("```"); i++) body.push(lines[i]);
      i++;
      const kind = fence[1] || ctx.lang || "";
      const cls = fence[2] ? ` ${fence[2].replace(/^\./, "")}` : "";
      const code = body.join("\n");
      if (kind === "scheme") html.push(scheme(code));
      else if (kind === "term") html.push(`<pre class="term${cls}">${esc(code).replace(/⟦(.*?)⟧/g, '<span class="in">$1</span>').replace(/⟪(.*?)⟫/g, '<span class="err">$1</span>')}</pre>`);
      else html.push(`<pre class="${cls.trim()}">${highlight(code, kind).replace(/⟦(.*?)⟧/g, '<span class="mark">$1</span>')}</pre>`);
      continue;
    }
    if (trimmed.startsWith("<")) {
      flush();
      const raw = [];
      for (; i < lines.length && lines[i].trim(); i++) raw.push(lines[i]);
      html.push(raw.join("\n"));
      continue;
    }
    const box = /^>\s*\[!(\w+)\]\s*(.*)$/.exec(trimmed);
    if (box) {
      flush();
      const body = [];
      for (i++; i < lines.length && /^>/.test(lines[i].trim()); i++) body.push(lines[i].trim().replace(/^>\s?/, ""));
      const title = box[2] || { fora: "⚠ Fora do vsx", tip: "Dica", goal: "Atenção", note: "Nota" }[box[1]];
      html.push(`<div class="box ${box[1]}"><b>${inline(title)}</b>${blocks(body.join("\n"), ctx)}</div>`);
      continue;
    }
    if (/^\|.*\|$/.test(trimmed)) {
      flush();
      const rows = [];
      for (; i < lines.length && /^\|.*\|$/.test(lines[i].trim()); i++) rows.push(lines[i].trim());
      const cells = (row) => row.slice(1, -1).split(/(?<!\\)\|/).map((c) => inline(c.trim().replace(/\\\|/g, "|")));
      const head = cells(rows[0]);
      const rest = rows.slice(/^\|[\s:|-]+\|$/.test(rows[1] || "") ? 2 : 1);
      html.push(
        `<table><tr>${head.map((c) => `<th>${c}</th>`).join("")}</tr>${rest.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`,
      );
      continue;
    }
    const item = /^(-|\d+\.)\s+(.*)$/.exec(trimmed);
    if (item) {
      flush();
      const ordered = item[1] !== "-";
      const items = [];
      for (; i < lines.length; i++) {
        const m = /^(-|\d+\.)\s+(.*)$/.exec(lines[i].trim());
        if (m) items.push(m[2]);
        else if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && items.length) items[items.length - 1] += " " + lines[i].trim();
        else break;
      }
      if (items.every((t) => /(___|=>\s*.+)$/.test(t))) {
        html.push(
          `<div class="fill">${items
            .map((t) => {
              const answer = /=>\s*(.+)$/.exec(t);
              const label = t.replace(/\s*(___|=>\s*.+)$/, "");
              return `<div>${inline(label)}</div><div class="${answer ? "answer" : "blank"}">${answer ? inline(answer[1]) : ""}</div>`;
            })
            .join("")}</div>`,
        );
      } else if (items.every((t) => t.startsWith("[ ] "))) {
        html.push(`<ul class="check">${items.map((t) => `<li>${inline(t.slice(4))}</li>`).join("")}</ul>`);
      } else {
        const cls = ctx.listClass ? ` class="${ctx.listClass}"` : "";
        html.push(`<${ordered ? "ol" : "ul"}${cls}>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</${ordered ? "ol" : "ul"}>`);
      }
      continue;
    }
    const h3 = /^###\s+(.*)$/.exec(trimmed);
    if (h3) {
      flush();
      html.push(`<h3>${inline(h3[1])}</h3>`);
      i++;
      continue;
    }
    para.push(trimmed);
    i++;
  }
  flush();
  return html.join("\n");
}

/* ------------------------------------------------------------ slides */

/** Divide o corpo em slides: [{ kicker, title, cls, src }]. */
export function splitSlides(body) {
  const slides = [];
  let kicker = "";
  let current = null;
  let inFence = false;
  for (const line of body.split("\n")) {
    if (line.trim().startsWith("```")) inFence = !inFence;
    const k = !inFence && /^#\s+(.*)$/.exec(line);
    const t = !inFence && /^##\s+(.*?)\s*(?:\{([^}]*)\})?\s*$/.exec(line);
    if (k) kicker = k[1].trim();
    else if (t) {
      current = { kicker, title: t[1], cls: (t[2] || "").replace(/\./g, " ").trim(), src: [] };
      slides.push(current);
    } else if (current) current.src.push(line);
  }
  return slides.map((s) => ({ ...s, src: s.src.join("\n") }));
}

export function slideBody(src, ctx) {
  const at = src.split("\n").findIndex((l) => /^\|\|\|\s*(<<?|>>?)?\s*$/.test(l.trim()));
  if (at < 0) return blocks(src, ctx);
  const lines = src.split("\n");
  const mark = lines[at].trim();
  const wide = mark.endsWith("<<") ? " wider-left" : mark.endsWith(">>") ? " wider-right" : mark.endsWith("<") ? " wide-left" : mark.endsWith(">") ? " wide-right" : "";
  return `<div class="cols${wide}"><div class="col">${blocks(lines.slice(0, at).join("\n"), ctx)}</div><div class="col">${blocks(lines.slice(at + 1).join("\n"), ctx)}</div></div>`;
}

export function band({ discipline, number, label, section = "" }) {
  return `<div class="band">${LOGO}<b>vsx</b><span class="sep">·</span>${esc(discipline)}${section ? `<span class="sec">${inline(section)}</span>` : ""}<span class="num">${esc(label || `Aula ${number}`)}</span></div>`;
}

export function cover({ discipline, number, title, sub, chips = [], stamp = "" }) {
  return `<section class="slide cover">
  <div class="left">${LOGO}</div>
  <div class="right">
    <p class="disc">${esc(discipline)}</p>
    <p class="num">${esc(number)}</p>
    <h1>${inline(title)}</h1>
    <div class="rule"></div>
    ${sub ? `<p class="sub">${inline(sub)}</p>` : ""}
    ${chips.length ? `<div class="meta">${chips.join("")}</div>` : ""}
    ${stamp ? `<span class="stamp">${esc(stamp)}</span>` : ""}
    <div class="who"><p class="url">x3x31.github.io/vsx</p>vsx · criado por <b>Michel Alves</b></div>
  </div>
</section>`;
}

/** O documento inteiro: uma ou mais aulas, para a tela e para o PDF. */
export function page({ title, slides, pdf, css = "aula.css" }) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="theme-color" content="#11142e" />
<title>${esc(title)} · vsx</title>
<link rel="stylesheet" href="${css}" />
</head>
<body>
<header class="screen-bar">
  <span>${esc(title)}</span>
  <div class="bar-actions">
    ${pdf ? `<a href="${pdf}" download>Baixar PDF</a>` : ""}
    <button class="bar-close" id="bar-close" type="button" title="Fechar a aula" aria-label="Fechar a aula" hidden>×</button>
  </div>
</header>
${slides.join("\n")}
<script>
  // o slide (254 mm) encolhe para caber na largura da tela
  function fit() {
    const value = Math.min(1, (window.innerWidth - 16) / (254 * 96 / 25.4));
    document.documentElement.style.setProperty("--fit", value.toFixed(3));
  }
  fit();
  window.addEventListener("resize", fit);
  // dentro do vsx: o x fecha a aula, e a pinça (ou Ctrl+roda) aumenta os slides
  if (window.parent !== window) {
    const close = document.getElementById("bar-close");
    close.hidden = false;
    close.addEventListener("click", () => window.parent.postMessage({ vsx: "close-aula" }, location.origin));
    document.addEventListener("keydown", (event) => event.key === "Escape" && window.parent.postMessage({ vsx: "close-aula" }, location.origin));
    let zoom = 1;
    const setZoom = (value) => {
      zoom = Math.min(3, Math.max(1, value));
      requestAnimationFrame(() => document.documentElement.style.setProperty("--zoom", zoom.toFixed(3)));
    };
    const distance = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    let pinch = null;
    document.addEventListener("touchstart", (event) => {
      if (event.touches.length !== 2) return;
      event.preventDefault();
      pinch = { from: distance(event.touches), zoom };
    }, { passive: false });
    document.addEventListener("touchmove", (event) => {
      if (event.touches.length < 2 || !pinch) return;
      event.preventDefault();
      setZoom(pinch.zoom * (distance(event.touches) / pinch.from));
    }, { passive: false });
    document.addEventListener("touchend", (event) => event.touches.length < 2 && (pinch = null));
    document.addEventListener("wheel", (event) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      setZoom(zoom * (event.deltaY < 0 ? 1.1 : 1 / 1.1));
    }, { passive: false });
  }
</script>
</body>
</html>
`;
}
