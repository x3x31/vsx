/**
 * Apagar para trás no teclado do celular.
 *
 * No Android a tecla de apagar não chega como tecla: o navegador muda o texto
 * da página sozinho e o CodeMirror lê o resultado 80 ms depois. No começo de
 * uma linha isso não funciona: o que está antes do cursor é o número da linha,
 * e é ele que o navegador apaga, não a quebra. Com a tecla segurada, a próxima
 * chega antes da leitura e o cursor também trava.
 *
 * Aqui o começo da linha (e qualquer apagar com leitura pendente) é feito pelo
 * próprio editor, que junta a linha com a de cima. No meio da linha o navegador
 * continua apagando, e a leitura é feita na hora.
 */
const BACKWARD = /^delete(Content|Word|SoftLine|HardLine)Backward$/;

export function setupTouchDelete(cm) {
  const input = cm.getInputField();
  const reader = cm.display.input;
  // no computador o CodeMirror usa um <textarea>, que não tem o problema
  if (!input.isContentEditable || !reader.updateFromDOM) return;

  const ignore = (event) =>
    !BACKWARD.test(event.inputType) || event.isComposing || cm.isReadOnly() || (reader.composing && !reader.composing.done);

  const pending = () => reader.readDOMTimeout != null || Boolean(reader.composing);

  /** Lê agora o que o navegador mudou e redesenha as linhas. */
  const flush = () => {
    reader.composing = null;
    reader.updateFromDOM();
  };

  const atLineStart = () => !cm.somethingSelected() && cm.getCursor().ch === 0;

  input.addEventListener(
    "beforeinput",
    (event) => {
      if (ignore(event) || !event.cancelable) return;
      const late = pending();
      if (late) flush();
      else reader.pollSelection();
      if (!late && !atLineStart()) return;
      event.preventDefault();
      cm.execCommand("delCharBefore");
    },
    true,
  );

  // o que já foi apagado pelo navegador (nem todo teclado avisa antes)
  input.addEventListener(
    "input",
    (event) => {
      if (ignore(event)) return;
      event.stopImmediatePropagation();
      const join = !pending() && atLineStart();
      const before = cm.changeGeneration();
      flush();
      // no começo da linha nada mudou no texto: junta com a de cima
      if (join && cm.isClean(before)) cm.execCommand("delCharBefore");
    },
    true,
  );
}
