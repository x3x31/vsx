/**
 * O card das telas Linguagens e Exemplos: o mesmo desenho em todas.
 *
 * À esquerda, um bloco com o ícone da linguagem (ou o número da aula); no meio,
 * o título, uma linha menor (extensões ou disciplina), a descrição e o estado;
 * à direita, um círculo que mostra o que o toque faz. A faixa da borda, o
 * detalhe do canto e o fundo do bloco ficam na cor da linguagem.
 *
 * Com `onClick`, o card todo é o botão; sem ele, é só para ler.
 */
import { el } from "./dom.js";
import { fileIcon } from "./icons.js";

/** Os ícones próprios (desenhos em CSS) têm o caractere invisível: a cor vem daqui. */
const OWN_COLORS = { "icon-portugol": "#f5b800", "icon-sqlite": "#2f7bd0", "icon-visualg": "#0a8a8a" };

/** O ícone da linguagem pela extensão, no tamanho do bloco do card. */
export function langIcon(ext) {
  const [char, color, extra] = fileIcon(`x.${ext}`);
  const node = el("span", { class: `lang-icon seti-icon${extra ? ` ${extra}` : ""}`, "aria-hidden": "true", text: char });
  node.style.color = color;
  return node;
}

/** A cor da linguagem: a do ícone dela. */
export function tintOf(ext) {
  const [, color, extra] = fileIcon(`x.${ext}`);
  return OWN_COLORS[extra] || (color && color !== "transparent" ? color : "var(--accent)");
}

const PATHS = {
  next: '<path d="M9 5l7 7-7 7" />',
  download: '<path d="M12 4v11M6.5 10.5 12 16l5.5-5.5M5 20h14" />',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5" />',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" /><path d="M9 9h6M9 13h6" />',
};

/**
 * `go`: o que o toque faz, no círculo da direita: "next" (abrir), "download",
 * "check" (instalado), "book" (aula) ou { percent } enquanto instala.
 */
export function card({ ext, number, title, meta, about, states = [], go, onClick, label, data = {}, progress = null }) {
  const left = number
    ? el("span", { class: "card-left is-number", "aria-hidden": "true" }, [el("small", { text: "Aula" }), el("b", { text: number })])
    : el("span", { class: "card-left", "aria-hidden": "true" }, [langIcon(ext)]);
  let circle = null;
  if (go && typeof go === "object") {
    circle = el("span", { class: "card-go is-progress", "aria-hidden": "true", style: `--done:${go.percent}%` }, [el("b", { text: `${go.percent}%` })]);
  } else if (go) {
    circle = el("span", { class: `card-go is-${go}`, "aria-hidden": "true", html: `<svg class="i" viewBox="0 0 24 24">${PATHS[go]}</svg>` });
  }
  const body = [
    left,
    el("span", { class: "card-text" }, [
      el("b", { class: "card-title", text: title }),
      meta && el("small", { class: "card-meta", text: meta }),
      about && el("small", { class: "card-about", text: about }),
      ...states.filter(Boolean).map(([kind, text]) => el("small", { class: `card-state ${kind}`, text })),
      progress !== null &&
        el("span", {
          class: "lang-progress",
          role: "progressbar",
          "aria-label": label,
          "aria-valuenow": progress,
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          style: `--done:${progress}%`,
        }),
    ]),
    circle,
  ];
  const node = onClick
    ? el("button", { class: "card", type: "button", "aria-label": label, dataset: data, onclick: (event) => onClick(event, node) }, body)
    : el("div", { class: "card is-static", dataset: data }, body);
  node.style.setProperty("--tint", tintOf(ext));
  return node;
}
