/**
 * A tela Exemplos (menu da conta): o aluno escolhe a linguagem e depois o tipo
 * de exemplo, e o projeto vem para Local. Nada disso vem com o vsx: a lista
 * (exemplos/index.json) e os arquivos são baixados na hora.
 */
import { el } from "./dom.js";
import { fileIcon } from "./icons.js";
import { isOffline, netFetch, NO_INTERNET } from "./net.js";

const $ = (id) => document.getElementById(id);
const address = (path) => new URL(`../exemplos/${path}`, import.meta.url).href;

async function get(path) {
  const response = await netFetch(address(path), { cache: "no-cache" });
  if (!response.ok) throw new Error(`Não foi possível baixar ${path}: o servidor respondeu ${response.status}.`);
  return response;
}

/** Os textos de um exemplo: { "programa.py": "..." }. */
export async function downloadExample(item) {
  if (isOffline()) throw new Error(NO_INTERNET);
  const read = async (name) => [name, await (await get(`${item.path}/${name}`)).text()];
  return Object.fromEntries(await Promise.all(item.files.map(read)));
}

function icon(ext) {
  const [char, color] = fileIcon(`x.${ext}`);
  const node = el("span", { class: "lang-icon seti-icon", "aria-hidden": "true", text: char });
  node.style.color = color;
  return node;
}

/**
 * `onDownload(item)` baixa, guarda e abre o projeto; devolve se deu certo.
 * `inLocal(folder)` diz se o projeto já está em Local.
 */
export function setupExamples({ onDownload, inLocal }) {
  const modal = $("modal-examples");
  const list = $("examples-list");
  const back = $("btn-examples-back");
  let languages = null;
  let current = null;

  const message = (text, retry) =>
    list.replaceChildren(
      el("p", { class: "modal-text", role: "alert", text }),
      retry && el("button", { class: "btn btn-primary", type: "button", text: "Tentar de novo", onclick: load }),
    );

  const language = (lang) =>
    el("li", {}, [
      el("button", { class: "lang-row lang-choice", type: "button", dataset: { lang: lang.id }, onclick: () => show(lang) }, [
        icon(lang.ext),
        el("span", { class: "lang-text" }, [
          el("span", { class: "lang-name" }, [el("b", { text: lang.name }), el("span", { class: "lang-ext", text: `.${lang.ext}` })]),
          el("small", { text: lang.items.map((item) => item.name).join(", ") }),
        ]),
        el("span", { class: "lang-next", "aria-hidden": "true", text: "›" }),
      ]),
    ]);

  const example = (item) => {
    const button = el("button", {
      class: "btn btn-primary",
      type: "button",
      text: "Baixar",
      "aria-label": `Baixar o exemplo ${item.name}`,
      onclick: async () => {
        button.disabled = true;
        button.classList.add("loading");
        const done = await onDownload(item);
        button.disabled = false;
        button.classList.remove("loading");
        if (done) close();
      },
    });
    return el("li", { class: "lang-row", dataset: { example: item.folder } }, [
      el("div", { class: "lang-text" }, [
        el("div", { class: "lang-name" }, [el("b", { text: item.name })]),
        el("small", { text: item.about }),
        inLocal(item.folder) && el("small", { class: "lang-state on", text: `Já está em Local, na pasta ${item.folder}` }),
      ]),
      button,
    ]);
  };

  function show(lang = null) {
    const from = current;
    current = lang;
    back.hidden = !lang;
    $("examples-title").textContent = lang ? `Exemplos de ${lang.name}` : "Exemplos";
    $("examples-text").textContent = lang
      ? "O projeto vem para Local, pronto para executar e mudar."
      : "Escolha a linguagem e depois o exemplo. Cada um é baixado para uma pasta nova em Local.";
    list.replaceChildren(el("ul", {}, lang ? lang.items.map(example) : languages.map(language)));
    list.scrollTop = 0;
    if (lang) back.focus();
    else if (from) list.querySelector(`[data-lang="${from.id}"]`)?.focus();
  }

  async function load() {
    if (languages) return show();
    list.replaceChildren(el("p", { class: "examples-loading", role: "status" }, [el("span", { class: "spinner", "aria-hidden": "true" }), "Buscando os exemplos…"]));
    try {
      languages = (await (await get("index.json")).json()).languages;
      show();
    } catch (err) {
      message(err.message, true);
    }
  }

  const close = () => (modal.hidden = true);
  back.addEventListener("click", () => show());
  $("btn-examples-close").addEventListener("click", close);
  modal.addEventListener("click", (event) => event.target === modal && close());
  modal.addEventListener("keydown", (event) => event.key === "Escape" && (current ? show() : close()));
  return {
    open() {
      current = null;
      back.hidden = true;
      modal.hidden = false;
      $("btn-examples-close").focus();
      load();
    },
  };
}
