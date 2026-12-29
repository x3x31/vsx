/**
 * A tela Exemplos (menu da conta): o aluno escolhe a linguagem e depois o
 * exemplo, ou pesquisa por aula, assunto ou linguagem, e o projeto vem para
 * Local. Nada disso vem com o vsx: a lista (exemplos/index.json) e os arquivos
 * são baixados na hora.
 *
 * As linguagens das disciplinas têm aulas: em Baixar, o aluno escolhe ver a
 * aula (os slides, com o PDF para baixar) ou baixar o código. Ao fechar a aula,
 * a escolha volta.
 */
import { choose } from "./dialog.js";
import { el, toast } from "./dom.js";
import { card } from "./card.js";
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

/**
 * Uma palavra da pesquisa no texto. Número só acha o número inteiro: "01" e "1"
 * acham a Aula 01, e não a 11, a 19 nem o h1 do resumo.
 */
export const matches = (text, word) => (/^\d+$/.test(word) ? new RegExp(`(^|[^a-z0-9])${word}([^a-z0-9]|$)`).test(text) : text.includes(word));

/** Sem acento e em minúsculas; "aula 1" também acha "Aula 01". */
const plain = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b0+(\d)/g, "$1");

const RODA = { parcial: "⚠ Parte desta aula é feita fora do vsx", nao: "⚠ Esta aula é feita fora do vsx" };

/**
 * A aula aberta dentro do vsx, abaixo da barra superior. Devolve uma promessa
 * que termina quando ela fecha (pelo x, pelo voltar, pelo Esc ou tocando fora).
 * O quadro é novo a cada aula: trocar o endereço de um quadro aberto criaria
 * passos no histórico, e o voltar do celular passaria a navegar dentro dele.
 */
function showLesson(item) {
  const modal = $("modal-aula");
  const box = modal.querySelector(".manual-modal");
  const frame = el("iframe", { class: "manual-frame", id: "aula-frame", title: item.name, src: address(item.page) });
  box.replaceChildren(frame);
  modal.hidden = false;
  box.focus();
  return new Promise((resolve) => {
    const done = () => {
      modal.hidden = true;
      box.replaceChildren();
      modal.removeEventListener("keydown", onKey);
      modal.removeEventListener("click", onClick);
      window.removeEventListener("message", onMessage);
      resolve();
    };
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      done();
    };
    const onClick = (event) => event.target === modal && done();
    const onMessage = (event) => event.origin === location.origin && event.data?.vsx === "close-aula" && done();
    modal.addEventListener("keydown", onKey);
    modal.addEventListener("click", onClick);
    window.addEventListener("message", onMessage);
  });
}

/**
 * `onDownload(item)` baixa, guarda e abre o projeto; devolve se deu certo.
 * `inLocal(folder)` diz se o projeto já está em Local.
 */
export function setupExamples({ onDownload, inLocal }) {
  const modal = $("modal-examples");
  const list = $("examples-list");
  const back = $("btn-examples-back");
  const search = $("examples-search");
  let languages = null;
  let current = null;

  const message = (text, retry) =>
    list.replaceChildren(
      el("p", { class: "modal-text", role: "alert", text }),
      retry && el("button", { class: "btn btn-primary", type: "button", text: "Tentar de novo", onclick: load }),
    );

  const language = (lang) =>
    el("li", {}, [
      card({
        ext: lang.ext,
        title: lang.name,
        meta: lang.discipline ? `${lang.discipline} · ${lang.items.length} aulas` : lang.items.map((item) => item.name).join(", "),
        go: "next",
        label: lang.discipline ? `${lang.name}: ${lang.items.length} aulas` : `Exemplos de ${lang.name}`,
        data: { lang: lang.id },
        onClick: () => show(lang),
      }),
    ]);

  /** Baixa o código; se deu certo, a tela fecha. */
  async function download(item, button) {
    button.disabled = true;
    button.classList.add("loading");
    const done = await onDownload(item);
    button.disabled = false;
    button.classList.remove("loading");
    if (done) close();
  }

  /** Aula: ver os slides ou baixar o código; depois de ver, a escolha volta. */
  async function offer(item, lang, button) {
    for (;;) {
      const choice = await choose({
        title: item.name,
        text: [lang.discipline, RODA[item.roda]].filter(Boolean).join(" · "),
        options: [
          { id: "aula", label: "Ver a aula (PDF)", icon: "i-book" },
          { id: "codigo", label: "Baixar o código", icon: "i-download" },
        ],
      });
      if (choice === "aula") {
        if (isOffline()) toast(NO_INTERNET, "error");
        else await showLesson(item);
        continue;
      }
      if (choice === "codigo") await download(item, button);
      else button.focus();
      return;
    }
  }

  /**
   * O card do exemplo, todo clicável: a aula pergunta se é para ver os slides ou
   * baixar o código; o exemplo avulso já baixa. Nas aulas, o número fica em destaque.
   */
  const example = (item, lang, withLang = false) => {
    const lesson = /^Aula\s+(\d+)\s*·\s*(.+)$/.exec(item.name);
    return el("li", {}, [
      card({
        ext: lang.ext,
        number: lesson?.[1],
        title: lesson ? lesson[2] : item.name,
        meta: withLang ? (lang.discipline ? `${lang.name} · ${lang.discipline}` : lang.name) : lesson ? "" : "Exemplo",
        about: item.about,
        states: [
          RODA[item.roda] && ["warn", RODA[item.roda]],
          inLocal(item.folder) && ["on", `Já está em Local, na pasta ${item.folder}`],
        ],
        go: item.page ? "book" : "download",
        label: item.page ? `${item.name}: ver a aula ou baixar o código` : `Baixar ${item.name}`,
        data: { example: item.folder },
        onClick: (event, node) => (item.page ? offer(item, lang, node) : download(item, node)),
      }),
    ]);
  };

  const titleOf = (lang) => (lang ? (lang.discipline ? `Aulas de ${lang.name}` : `Exemplos de ${lang.name}`) : "Exemplos");

  /** Pesquisa em tudo ou, com uma linguagem escolhida, só nas aulas e exemplos dela. */
  function find(query) {
    const words = plain(query).split(/\s+/).filter(Boolean);
    const found = [];
    for (const lang of current ? [current] : languages) {
      for (const item of lang.items) {
        const text = plain([item.name, item.about, lang.name, lang.discipline || ""].join(" "));
        if (words.every((word) => matches(text, word))) found.push(example(item, lang, !current));
      }
    }
    $("examples-title").textContent = titleOf(current);
    back.hidden = !current;
    $("examples-text").textContent = found.length ? `${found.length} resultado(s)` : "";
    list.replaceChildren(
      found.length
        ? el("ul", {}, found)
        : el("p", { class: "modal-text", role: "status", text: "Nada encontrado. Tente outra palavra, como o número da aula ou o assunto." }),
    );
    list.scrollTop = 0;
  }

  function show(lang = null) {
    const from = current;
    current = lang;
    back.hidden = !lang;
    search.placeholder = lang ? `Pesquisar ${lang.discipline ? "nas aulas" : "nos exemplos"} de ${lang.name}` : "Pesquisar: aula, assunto ou linguagem";
    if (search.value.trim() && languages) return find(search.value);
    $("examples-title").textContent = titleOf(lang);
    $("examples-text").textContent = lang
      ? lang.discipline
        ? `${lang.discipline}. Toque na aula para ver os slides ou baixar o código para Local.`
        : "O projeto vem para Local, pronto para executar e mudar."
      : "";
    if (lang) list.replaceChildren(el("ul", {}, lang.items.map((item) => example(item, lang))));
    else {
      // primeiro as disciplinas com aulas (slides + código), depois os exemplos avulsos
      const groups = [
        ["Com aulas", languages.filter((one) => one.discipline)],
        ["Só exemplos", languages.filter((one) => !one.discipline)],
      ].filter(([, some]) => some.length);
      list.replaceChildren(
        ...groups.flatMap(([title, some]) => [el("h3", { class: "examples-group", text: title }), el("ul", {}, some.map(language))]),
      );
    }
    list.scrollTop = 0;
    if (lang) back.focus();
    else if (from) list.querySelector(`[data-lang="${from.id}"]`)?.focus();
  }

  async function load(id = null) {
    if (languages) return show(id ? languages.find((lang) => lang.id === id) || current : current);
    list.replaceChildren(el("p", { class: "examples-loading", role: "status" }, [el("span", { class: "spinner", "aria-hidden": "true" }), "Buscando os exemplos…"]));
    try {
      languages = (await (await get("index.json")).json()).languages;
      show(languages.find((lang) => lang.id === id) || null);
    } catch (err) {
      message(err.message, true);
    }
  }

  const close = () => (modal.hidden = true);
  back.addEventListener("click", () => {
    search.value = "";
    show();
  });
  search.addEventListener("input", () => languages && (search.value.trim() ? find(search.value) : show(current)));
  $("btn-examples-close").addEventListener("click", close);
  modal.addEventListener("click", (event) => event.target === modal && close());
  // o Esc e o voltar do celular: limpam a pesquisa, depois voltam às linguagens, depois fecham
  modal.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (search.value) {
      search.value = "";
      show(current);
    } else if (current) show();
    else close();
  });
  return {
    /** Abre a tela; com `id`, já na linguagem (o toque numa linguagem pronta em Linguagens). */
    open(id = null) {
      current = null;
      search.value = "";
      back.hidden = true;
      modal.hidden = false;
      $("btn-examples-close").focus();
      load(id);
    },
    /** As linguagens que têm exemplos (baixa a lista, se ainda não veio). */
    async ids() {
      if (!languages) languages = (await (await get("index.json")).json()).languages;
      return new Set(languages.map((lang) => lang.id));
    },
  };
}
