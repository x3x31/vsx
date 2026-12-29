/**
 * A tela Linguagens (menu da conta): tudo o que dá para editar e executar, com
 * o botão para instalar ou remover as que não vêm no vsx.
 */
import { el } from "./dom.js";
import { fileIcon } from "./icons.js";
import { cancelInstall, installProgress, isInstalled, LANGUAGES, onLanguagesChange } from "./languages.js";

const $ = (id) => document.getElementById(id);

const size = (bytes) => (bytes < 1e6 ? `${Math.ceil(bytes / 1e5) * 100} KB` : `${Math.round(bytes / 1e6)} MB`);

/** "6 MB": quanto a instalação gasta de internet. */
export const downloadSize = (lang) => size(lang.download);

function row(lang, { onInstall, onRemove }) {
  const [char, color, extra] = fileIcon(`x.${lang.ext[0]}`);
  const icon = el("span", { class: `lang-icon seti-icon${extra ? ` ${extra}` : ""}`, "aria-hidden": "true", text: char });
  icon.style.color = color;
  const progress = installProgress(lang);
  const percent = Math.round((progress || 0) * 100);

  let action = null;
  if (progress !== null) {
    action = el("button", {
      class: "btn btn-ghost",
      type: "button",
      text: "Cancelar",
      "aria-label": `Cancelar a instalação de ${lang.name}`,
      onclick: () => cancelInstall(lang),
    });
  } else if (lang.files && isInstalled(lang)) {
    action = el("button", {
      class: "btn btn-ghost",
      type: "button",
      text: "Remover",
      "aria-label": `Remover ${lang.name}`,
      onclick: () => onRemove(lang),
    });
  } else if (lang.files) {
    action = el("button", {
      class: "btn btn-primary",
      type: "button",
      text: "Instalar",
      "aria-label": `Instalar ${lang.name}`,
      onclick: () => onInstall(lang),
    });
  }

  const space = lang.files?.reduce((sum, file) => sum + file.size, 0) || 0;
  let state = "";
  if (progress !== null) state = `Baixando: ${percent}%`;
  else if (lang.files && isInstalled(lang)) state = `Instalado · ocupa ${size(space)}`;
  else if (lang.files) state = `Baixa ${downloadSize(lang)} · ocupa ${size(space)}`;

  return el("li", { class: "lang-row", dataset: { lang: lang.id } }, [
    icon,
    el("div", { class: "lang-text" }, [
      el("div", { class: "lang-name" }, [
        el("b", { text: lang.name }),
        el("span", { class: "lang-ext", text: lang.ext.map((ext) => `.${ext}`).join(" ") }),
      ]),
      el("small", { text: lang.about }),
      state && el("small", { class: `lang-state${isInstalled(lang) ? " on" : ""}`, text: state }),
      progress !== null &&
        el("div", {
          class: "lang-progress",
          role: "progressbar",
          "aria-label": `Instalação de ${lang.name}`,
          "aria-valuenow": percent,
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          style: `--done:${percent}%`,
        }),
    ]),
    action,
  ]);
}

const GROUPS = [
  ["Prontas para executar", (lang) => isInstalled(lang)],
  ["Para instalar", (lang) => lang.files && !isInstalled(lang)],
  ["Só para editar", (lang) => !lang.run],
];

/** `onInstall(lang)` e `onRemove(lang)` ficam com quem mostra os avisos (js/main.js). */
export function setupLanguages(actions) {
  const modal = $("modal-languages");
  const render = () => {
    if (modal.hidden) return;
    // o foco continua no mesmo botão quando a lista é refeita
    const focused = document.activeElement?.closest?.(".lang-row")?.dataset.lang;
    $("languages-list").replaceChildren(
      ...GROUPS.flatMap(([title, belongs]) => {
        const items = LANGUAGES.filter(belongs);
        if (!items.length) return [];
        return [el("h3", { text: title }), el("ul", {}, items.map((lang) => row(lang, actions)))];
      }),
    );
    if (focused) $("languages-list").querySelector(`[data-lang="${focused}"] button`)?.focus({ preventScroll: true });
  };
  const close = () => (modal.hidden = true);
  onLanguagesChange(render);
  $("btn-languages-close").addEventListener("click", close);
  modal.addEventListener("click", (event) => event.target === modal && close());
  modal.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault(); // fecha só esta tela (a do banco, atrás, continua)
    close();
  });
  return {
    open() {
      modal.hidden = false;
      render();
      $("languages-list").scrollTop = 0;
      $("btn-languages-close").focus();
    },
  };
}
