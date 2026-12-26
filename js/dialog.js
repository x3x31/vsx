/**
 * Janela de diálogo do vsx, no lugar das janelas nativas do navegador
 * (`confirm`, `prompt` e `alert`), com o mesmo visual das outras janelas.
 *
 *   await ask({ title, text })                    → true (confirmou) ou false
 *   await ask({ title, input: { label } })        → o texto digitado, ou null
 *   await ask({ title, input: { value, readonly } }) → só mostra (para copiar)
 *   await ask({ title, input: { mustBe } })       → só confirma com esse texto exato
 *   await ask({ title, input, folders: { root, list } }) → { value, folder }
 *     com input.rootValue: o nome sugerido só enquanto a raiz está escolhida
 *   await choose({ title, text, options })        → o `id` da opção, ou null
 *
 * Pode abrir por cima de outra janela. Enter confirma, Esc cancela, e só a
 * janela de diálogo fecha (a de baixo continua aberta).
 */

import { el } from "./dom.js";

const $ = (id) => document.getElementById(id);

let pending = null;

function finish(result) {
  if (!pending) return;
  const { resolve, previous } = pending;
  pending = null;
  $("modal-dialog").hidden = true;
  previous?.focus?.();
  resolve(result);
}

/** A árvore de pastas para escolher uma: a raiz (`""`) e as pastas, em ordem. */
function renderFolders({ root, list }) {
  const pick = (button) => {
    for (const item of $("dialog-folders").children) {
      item.setAttribute("aria-checked", String(item === button));
      item.querySelector(".codicon").className =
        `codicon ${item === button ? "codicon-folder-opened" : "codicon-folder"}`;
    }
    pending.folder = button.dataset.folder;
    // o nome sugerido vale para a raiz; o que o aluno escreveu não se mexe
    const field = $("dialog-input");
    const { rootValue } = pending;
    if (rootValue && pending.folder && field.value === rootValue) field.value = "";
    else if (rootValue && !pending.folder && !field.value) field.value = rootValue;
  };
  const row = (path, name, depth) =>
    el(
      "button",
      {
        class: "folder-choice",
        type: "button",
        role: "radio",
        title: path || root,
        style: `padding-left:${8 + depth * 18}px`,
        dataset: { folder: path },
        onclick: (event) => pick(event.currentTarget),
      },
      [el("span", { class: "codicon", "aria-hidden": "true" }), el("span", { text: name })],
    );
  // pasta por pasta, para "a/b" vir logo abaixo de "a"
  const byPart = (a, b) => {
    const [x, y] = [a.split("/"), b.split("/")];
    for (let i = 0; i < Math.min(x.length, y.length); i++) {
      const order = x[i].localeCompare(y[i], "pt-BR", { numeric: true });
      if (order) return order;
    }
    return x.length - y.length;
  };
  $("dialog-folders").replaceChildren(
    row("", root, 0),
    ...[...list].sort(byPart).map((path) => row(path, path.split("/").pop(), path.split("/").length)),
  );
  pick($("dialog-folders").firstChild);
}

export function ask({
  title,
  text = "",
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  danger = false,
  input = null,
  folders = null,
}) {
  finish(input ? null : false); // um diálogo por vez
  return new Promise((resolve) => {
    pending = { resolve, previous: document.activeElement, input: Boolean(input), mustBe: input?.mustBe, rootValue: input?.rootValue };

    $("dialog-title").textContent = title;
    $("dialog-text").textContent = text;
    $("dialog-text").hidden = !text;

    $("dialog-folders").hidden = !folders;

    const field = $("dialog-input");
    $("dialog-field").hidden = !input;
    $("dialog-label").textContent = input?.label || "";
    $("dialog-label").hidden = !input?.label;
    field.value = input?.value || input?.rootValue || "";
    field.placeholder = input?.placeholder || "";
    field.readOnly = Boolean(input?.readonly);
    if (folders) renderFolders(folders);
    $("dialog-error").hidden = true;

    const ok = $("btn-dialog-ok");
    ok.textContent = confirmLabel;
    ok.classList.toggle("btn-danger", danger);
    ok.classList.toggle("btn-primary", !danger);
    $("btn-dialog-cancel").textContent = cancelLabel;
    $("btn-dialog-cancel").hidden = cancelLabel === null;

    $("modal-dialog").hidden = false;
    if (input) {
      field.focus();
      // ao renomear, só o nome fica selecionado: o tipo (.html) continua
      if (input.select) field.setSelectionRange(0, input.select);
      else field.select();
    } else {
      ok.focus();
    }
  });
}

function confirmDialog() {
  if (!pending) return;
  if (!pending.input) return finish(true);
  const value = $("dialog-input").value.trim();
  if (!value && !$("dialog-input").readOnly) {
    $("dialog-error").textContent = "Preencha o campo para continuar.";
    $("dialog-error").hidden = false;
    $("dialog-input").focus();
    return;
  }
  if (pending.mustBe && value !== pending.mustBe) {
    $("dialog-error").textContent = `Escreva exatamente: ${pending.mustBe}`;
    $("dialog-error").hidden = false;
    $("dialog-input").focus();
    return;
  }
  finish(pending.folder === undefined ? value : { value, folder: pending.folder });
}

let choosing = null;

/** Uma lista de opções em botões grandes, para o dedo. */
export function choose({ title, text = "", options }) {
  choosing?.(null);
  return new Promise((resolve) => {
    choosing = (id) => {
      choosing = null;
      $("modal-menu").hidden = true;
      resolve(id);
    };
    $("menu-title").textContent = title;
    $("menu-text").textContent = text;
    $("menu-text").hidden = !text;
    const icon = document.createElement("template");
    $("menu-options").replaceChildren(
      ...options.map(({ id, label, icon: name, danger, disabled }) => {
        icon.innerHTML = `<svg class="i" aria-hidden="true"><use href="#${name}" /></svg>`;
        return el(
          "button",
          { class: `menu-option${danger ? " danger" : ""}`, type: "button", disabled, dataset: { id }, onclick: () => choosing(id) },
          [icon.content.firstChild, label],
        );
      }),
    );
    $("modal-menu").hidden = false;
    // o dedo que segurou o item não deixa texto selecionado na janela
    window.getSelection()?.removeAllRanges();
    $("btn-menu-cancel").focus();
  });
}

export function setupDialog() {
  $("btn-menu-cancel").addEventListener("click", () => choosing?.(null));
  $("modal-menu").addEventListener("click", (event) => {
    if (event.target === $("modal-menu")) choosing?.(null);
  });
  $("modal-menu").addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    choosing?.(null);
  });
  $("dialog-form").addEventListener("submit", (event) => {
    event.preventDefault();
    confirmDialog();
  });
  $("btn-dialog-cancel").addEventListener("click", () => finish(pending?.input ? null : false));
  // clicar fora da caixa cancela
  $("modal-dialog").addEventListener("click", (event) => {
    if (event.target === $("modal-dialog")) finish(pending?.input ? null : false);
  });
  // Esc fecha só o diálogo, não a janela que está embaixo dele
  $("modal-dialog").addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    finish(pending?.input ? null : false);
  });
}
