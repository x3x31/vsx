/**
 * Markdown do editor: arquivos .md abrem com a formatação do GitHub.
 * Confere o reconhecimento da extensão, os links relativos e o HTML gerado
 * (a limpeza de HTML é feita pelo DOMPurify no navegador).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fsp from "node:fs/promises";
import path from "node:path";
import { ROOT } from "./helpers.mjs";
import {
  headingSlug,
  isMarkdownPath,
  renderMarkdown,
  resolveRelativePath,
} from "../js/markdown.js";

const read = (file) => fsp.readFile(path.join(ROOT, file), "utf8");

/** No Node o DOMPurify importado não tem DOM; o teste usa um falso sanitizador. */
function withSanitizer(run) {
  globalThis.DOMPurify = { isSupported: true, sanitize: (html) => html };
  try {
    return run();
  } finally {
    delete globalThis.DOMPurify;
  }
}

test("reconhece os arquivos Markdown pela extensão", () => {
  for (const file of ["README.md", "docs/guia.MD", "a/b/nota.markdown", "x.mdown", "y.mkd", "z.mkdn"]) {
    assert.equal(isMarkdownPath(file), true, file);
  }
  for (const file of ["index.html", "style.css", "app.js", "README", "a.md.js"]) {
    assert.equal(isMarkdownPath(file), false, file);
  }
});

test("gera âncoras de título como no GitHub", () => {
  assert.equal(headingSlug("Meu título"), "meu-título");
  assert.equal(headingSlug("  Primeiros passos  "), "primeiros-passos");
  assert.equal(headingSlug("API: o que é?"), "api-o-que-é");
  assert.equal(headingSlug("a_b-c"), "a_b-c");
});

test("resolve links relativos a partir da pasta do arquivo", () => {
  assert.equal(resolveRelativePath("docs/guia.md", "./outro.md"), "docs/outro.md");
  assert.equal(resolveRelativePath("docs/guia.md", "../README.md#inicio"), "README.md");
  assert.equal(resolveRelativePath("docs/a/guia.md", "../../x/y.md?raw=1"), "x/y.md");
  assert.equal(resolveRelativePath("README.md", "img/logo.png"), "img/logo.png");
  assert.equal(resolveRelativePath("README.md", "/LICENSE"), "LICENSE");
  assert.equal(resolveRelativePath("docs/guia.md", "meu%20arquivo.md"), "docs/meu arquivo.md");
  assert.equal(resolveRelativePath("README.md", "#somente-ancora"), null);
  assert.equal(resolveRelativePath("docs/guia.md", "../../fora.md"), null);
});

test("gera a mesma estrutura de Markdown do GitHub", () => {
  const html = withSanitizer(() =>
    renderMarkdown(
      [
        "# Título",
        "",
        "**forte**, *itálico*, ~~riscado~~ e `código`.",
        "",
        "- item",
        "- [x] feito",
        "- [ ] aberto",
        "",
        "1. um",
        "2. dois",
        "",
        "> citação",
        "",
        "| A | B |",
        "|---|---|",
        "| 1 | 2 |",
        "",
        "```js",
        'const x = "<y>";',
        "```",
        "",
        "[link](https://example.com) e [relativo](./outro.md)",
      ].join("\n"),
    ),
  );

  assert.match(html, /<h1>Título<\/h1>/);
  assert.match(html, /<strong>forte<\/strong>/);
  assert.match(html, /<em>itálico<\/em>/);
  assert.match(html, /<del>riscado<\/del>/);
  assert.match(html, /<code>código<\/code>/);
  assert.match(html, /<ul>[\s\S]*<li>item<\/li>/);
  assert.match(html, /<input checked="" disabled="" type="checkbox"> feito/);
  assert.match(html, /<input disabled="" type="checkbox"> aberto/);
  assert.match(html, /<ol>[\s\S]*<li>um<\/li>/);
  assert.match(html, /<blockquote>[\s\S]*citação/);
  assert.match(html, /<table>[\s\S]*<th>A<\/th>[\s\S]*<td>1<\/td>/);
  assert.match(html, /<pre><code class="language-js">/);
  assert.match(html, /&lt;y&gt;/);
  assert.match(html, /<a href="https:\/\/example.com">link<\/a>/);
  assert.match(html, /<a href="\.\/outro.md">relativo<\/a>/);
});

test("sem o sanitizador, a prévia é texto puro (nunca HTML cru)", () => {
  const html = renderMarkdown('<script>alert("x")</script>\n\n# Título');
  assert.match(html, /^<pre class="markdown-plain">/);
  assert.doesNotMatch(html, /<script>/);
  assert.doesNotMatch(html, /<h1>/);
  assert.match(html, /&lt;script&gt;/);
});

test("o editor liga a prévia ao Markdown e mantém o botão de edição", async () => {
  const html = await read("index.html");
  assert.match(html, /id="markdown-view"/);
  assert.match(html, /class="markdown-body" id="markdown-body"/);
  assert.match(html, /id="btn-markdown-view"/);
  // ícones do próprio vsx: o codicon.css daqui não tem olho nem lápis
  assert.match(html, /class="i markdown-toggle-icon"[^>]*><use href="#i-eye"/);
  assert.match(html, /<symbol id="i-edit"/);

  const main = await read("js/main.js");
  assert.match(main, /container: \$\("markdown-view"\)/);
  assert.match(main, /body: \$\("markdown-body"\)/);
  assert.match(main, /previewToggle: \$\("btn-markdown-view"\)/);

  const editor = await read("js/editor.js");
  assert.match(editor, /view: isMarkdownPath\(path\) \? "preview" : "edit"/);
  assert.match(editor, /renderMarkdown\(tab\.content\)/);

  const css = await read("css/app.css");
  assert.match(css, /\.markdown-view \{/);
  assert.match(css, /\.markdown-body \{/);
  assert.match(css, /\.markdown-body pre \{/);
});

test("as bibliotecas de Markdown e de limpeza estão versionadas", async () => {
  for (const file of [
    "vendor/marked/marked.esm.js",
    "vendor/marked/LICENSE",
    "vendor/dompurify/purify.es.js",
    "vendor/dompurify/LICENSE",
  ]) {
    const info = await fsp.stat(path.join(ROOT, file));
    assert.ok(info.size > 0, file);
  }
  assert.match(await read("NOTICE"), /marked/);
  assert.match(await read("NOTICE"), /DOMPurify/);
});
