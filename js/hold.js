/**
 * Pressionar e segurar (no celular) ou clicar com o botão direito (no
 * computador) num item de uma lista. Chama `onHold(item)` uma vez por gesto, e
 * o toque que fecha o gesto não conta como clique no item.
 */
const HOLD = 500; // ms
const SLACK = 10; // px que o dedo pode escorregar

export function setupHold(container, selector, onHold) {
  let timer = null;
  let start = null;
  let heldAt = 0;

  const cancel = () => {
    clearTimeout(timer);
    timer = null;
  };
  const fire = (item) => {
    cancel();
    // alguns celulares também mandam o "botão direito" no mesmo gesto
    if (Date.now() - heldAt < 800) return;
    heldAt = Date.now();
    navigator.vibrate?.(15);
    onHold(item);
  };

  container.addEventListener("pointerdown", (event) => {
    cancel();
    heldAt = 0;
    const item = event.target.closest(selector);
    if (!item || event.button || event.target.closest("button")) return;
    start = { x: event.clientX, y: event.clientY };
    timer = setTimeout(() => fire(item), HOLD);
  });
  container.addEventListener("pointermove", (event) => {
    if (timer && Math.hypot(event.clientX - start.x, event.clientY - start.y) > SLACK) cancel();
  });
  // rolar a lista cancela o toque (pointercancel)
  for (const kind of ["pointerup", "pointercancel", "pointerleave"]) container.addEventListener(kind, cancel);

  // soltar o dedo não pode virar um toque na janela que acabou de abrir
  container.addEventListener("touchend", (event) => heldAt && event.cancelable && event.preventDefault(), { passive: false });

  container.addEventListener("contextmenu", (event) => {
    const item = event.target.closest(selector);
    if (!item) return;
    event.preventDefault();
    fire(item);
  });
  container.addEventListener(
    "click",
    (event) => {
      if (!heldAt) return;
      heldAt = 0;
      event.stopPropagation();
      event.preventDefault();
    },
    true,
  );
}
