/**
 * Janela de diálogo do vsx, no lugar das janelas nativas do navegador
 * (`confirm`, `prompt` e `alert`), com o mesmo visual das outras janelas.
 *
 *   await ask({ title, text })                    → true (confirmou) ou false
 *   await ask({ title, input: { label } })        → o texto digitado, ou null
 *   await ask({ title, input: { value, readonly } }) → só mostra (para copiar)
 *
 * Pode abrir por cima de outra janela. Enter confirma, Esc cancela, e só a
 * janela de diálogo fecha (a de baixo continua aberta).
 */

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

export function ask({
  title,
  text = "",
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  danger = false,
  input = null,
}) {
  finish(input ? null : false); // um diálogo por vez
  return new Promise((resolve) => {
    pending = { resolve, previous: document.activeElement, input: Boolean(input) };

    $("dialog-title").textContent = title;
    $("dialog-text").textContent = text;
    $("dialog-text").hidden = !text;

    const field = $("dialog-input");
    $("dialog-field").hidden = !input;
    $("dialog-label").textContent = input?.label || "";
    $("dialog-label").hidden = !input?.label;
    field.value = input?.value || "";
    field.placeholder = input?.placeholder || "";
    field.readOnly = Boolean(input?.readonly);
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
      field.select();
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
  finish(value);
}

export function setupDialog() {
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
