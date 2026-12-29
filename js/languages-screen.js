/**
 * A tela Linguagens (menu da conta): tudo o que dá para editar e executar, com
 * o botão para instalar ou remover as que não vêm no vsx.
 */
import { el } from "./dom.js";
import { card } from "./card.js";
import { ask } from "./dialog.js";
import { cancelInstall, installProgress, isInstalled, LANGUAGES, onLanguagesChange } from "./languages.js";

const $ = (id) => document.getElementById(id);

const size = (bytes) => (bytes < 1e6 ? `${Math.ceil(bytes / 1e5) * 100} KB` : `${Math.round(bytes / 1e6)} MB`);

/** "6 MB": quanto a instalação gasta de internet. */
export const downloadSize = (lang) => size(lang.download);

/**
 * O card da linguagem; o toque depende do estado: instalar, cancelar a
 * instalação, remover (as duas últimas perguntam antes) ou, nas que já vêm no
 * vsx, abrir os Exemplos dela. As que são só para editar não têm toque.
 */
function row(lang, { onInstall, onRemove, onExamples }, withExamples) {
  const progress = installProgress(lang);
  const percent = Math.round((progress || 0) * 100);
  const installed = isInstalled(lang);
  const space = lang.files?.reduce((sum, file) => sum + file.size, 0) || 0;

  let go = null;
  let state = null;
  let label = lang.name;
  let onClick = null;
  if (progress !== null) {
    go = { percent };
    state = ["", `Baixando: ${percent}%`];
    label = `Instalando ${lang.name}: ${percent}%. Toque para cancelar`;
    onClick = async () => {
      if (await ask({ title: `Cancelar a instalação de ${lang.name}?`, confirmLabel: "Cancelar a instalação", cancelLabel: "Continuar", danger: true })) cancelInstall(lang);
    };
  } else if (lang.files && installed) {
    go = "check";
    state = ["on", `Instalado · ocupa ${size(space)}`];
    label = `${lang.name} instalado. Toque para remover`;
    onClick = async () => {
      if (await ask({ title: `Remover ${lang.name}?`, text: "Sai deste aparelho. Para executar de novo, é só instalar outra vez.", confirmLabel: "Remover", danger: true })) onRemove(lang);
    };
  } else if (lang.files) {
    go = "download";
    state = ["", `Baixa ${downloadSize(lang)} · ocupa ${size(space)}`];
    label = `Instalar ${lang.name}`;
    onClick = () => onInstall(lang);
  } else if (lang.run && withExamples.has(lang.id)) {
    go = "next";
    label = `${lang.name}: ver os exemplos`;
    onClick = () => onExamples(lang);
  }

  return el("li", {}, [
    card({
      ext: lang.ext[0],
      title: lang.name,
      meta: lang.ext.map((ext) => `.${ext}`).join(" "),
      about: lang.about,
      states: [state],
      go,
      label,
      data: { lang: lang.id },
      progress: progress !== null ? percent : null,
      onClick,
    }),
  ]);
}

const GROUPS = [
  ["Prontas para executar", (lang) => isInstalled(lang)],
  ["Para instalar", (lang) => lang.files && !isInstalled(lang)],
  ["Só para editar", (lang) => !lang.run],
];

/**
 * `onInstall(lang)` e `onRemove(lang)` ficam com quem mostra os avisos (js/main.js);
 * `onExamples(lang)` abre os Exemplos dela, e `exampleIds()` diz quais têm exemplos.
 */
export function setupLanguages(actions) {
  const modal = $("modal-languages");
  /** As linguagens com exemplos: chegam da lista de Exemplos, baixada uma vez. */
  let withExamples = new Set();
  const render = () => {
    if (modal.hidden) return;
    // o foco continua no mesmo botão quando a lista é refeita
    const focused = document.activeElement?.closest?.("[data-lang]")?.dataset.lang;
    $("languages-list").replaceChildren(
      ...GROUPS.flatMap(([title, belongs]) => {
        const items = LANGUAGES.filter(belongs);
        if (!items.length) return [];
        return [el("h3", { text: title }), el("ul", {}, items.map((lang) => row(lang, actions, withExamples)))];
      }),
    );
    if (focused) $("languages-list").querySelector(`button[data-lang="${focused}"]`)?.focus({ preventScroll: true });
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
      if (!withExamples.size) {
        actions
          .exampleIds?.()
          .then((ids) => {
            withExamples = ids;
            render();
          })
          .catch(() => {}); // sem internet: as prontas ficam sem o atalho para os Exemplos
      }
      $("languages-list").scrollTop = 0;
      $("btn-languages-close").focus();
    },
  };
}
