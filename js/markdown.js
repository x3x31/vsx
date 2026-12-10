/**
 * Markdown do editor: o texto do arquivo vira HTML com a mesma estrutura que
 * o GitHub mostra (títulos, listas, tabelas, código cercado, tarefas...).
 *
 * O material vem de repositórios de terceiros, então tudo passa pelo
 * DOMPurify antes de chegar à página. Sem o sanitizador (por exemplo, num
 * teste no Node), a prévia vira texto puro — nunca HTML sem limpeza.
 */
import { marked } from "../vendor/marked/marked.esm.js";
import DOMPurify from "../vendor/dompurify/purify.es.js";

const EXTENSIONS = new Set(["md", "markdown", "mdown", "mkd", "mkdn"]);

const ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

/** O arquivo deve abrir na prévia formatada? */
export function isMarkdownPath(path) {
  const name = String(path || "").split("/").pop().toLowerCase();
  const ext = name.includes(".") ? name.split(".").pop() : "";
  return EXTENSIONS.has(ext);
}

/** Âncora de um título, no mesmo espírito dos links do GitHub (`#meu-titulo`). */
export function headingSlug(text) {
  return String(text ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s+/g, "-");
}

/** Caminho de um link relativo do Markdown, a partir do arquivo aberto. */
export function resolveRelativePath(fromPath, href) {
  let reference = String(href || "").split("#")[0].split("?")[0];
  if (!reference) return null;
  try {
    reference = decodeURIComponent(reference);
  } catch {
    /* link com % inválido: usa como veio */
  }

  const absolute = reference.startsWith("/");
  const parts = absolute ? [] : String(fromPath || "").split("/").slice(0, -1);
  for (const part of reference.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      if (!parts.length) return null;
      parts.pop();
    } else {
      parts.push(part);
    }
  }
  return parts.length ? parts.join("/") : null;
}

function sanitizer() {
  const domPurify = globalThis.DOMPurify || DOMPurify;
  if (!domPurify || domPurify.isSupported === false) return null;
  return typeof domPurify.sanitize === "function" ? domPurify : null;
}

/** Converte o Markdown em HTML seguro para injetar na prévia. */
export function renderMarkdown(source) {
  const text = String(source ?? "");
  const purify = sanitizer();

  if (!purify) {
    return `<pre class="markdown-plain">${escapeHtml(text)}</pre>`;
  }

  const html = marked.parse(text, { gfm: true, breaks: false });
  return purify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "form", "iframe", "object", "embed"],
    FORBID_ATTR: ["style"],
  });
}
