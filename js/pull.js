/**
 * Puxar para recarregar, no celular.
 *
 * O navegador recarregava a página sempre que o aluno puxava para baixo no
 * topo, inclusive no meio do código ou do terminal. Agora o recarregamento
 * nativo fica desligado (overscroll-behavior no CSS) e só acontece quando o
 * gesto começa nas barras fixas do topo (título e sanfona). Em qualquer outro
 * lugar, sem nada para rolar acima, aparece só um brilho que acompanha o dedo.
 */
const THRESHOLD = 72; // px (já amortecidos) para soltar e recarregar
const MAX = 110;

/** Algum elemento rolável entre o alvo e a página ainda pode subir? */
function canScrollUp(node) {
  for (let el = node instanceof Element ? node : node?.parentElement; el; el = el.parentElement) {
    if (el.scrollTop > 0) {
      const overflow = getComputedStyle(el).overflowY;
      if (overflow === "auto" || overflow === "scroll" || el === document.scrollingElement) return true;
    }
  }
  return (document.scrollingElement?.scrollTop || window.scrollY) > 0;
}

export function setupPullToRefresh({ bar, indicator, glow, reload = () => location.reload() }) {
  if (!bar || !indicator || !glow) return;

  let start = null; // { x, y, fromBar, target }
  let base = null; // y em que o gesto começou a "puxar" (já no topo)
  let distance = 0;
  let vertical = null;

  const damp = (dy) => Math.min(MAX, dy * 0.55);

  function show() {
    if (start.fromBar) {
      indicator.hidden = false;
      indicator.style.setProperty("--pull", `${distance}px`);
      indicator.classList.toggle("ready", distance >= THRESHOLD);
    } else {
      glow.hidden = false;
      glow.style.setProperty("--pull", String(distance / MAX));
    }
  }

  function reset() {
    indicator.classList.remove("ready");
    indicator.style.setProperty("--pull", "0px");
    glow.style.setProperty("--pull", "0");
    indicator.classList.add("leaving");
    glow.classList.add("leaving");
    setTimeout(() => {
      indicator.classList.remove("leaving");
      glow.classList.remove("leaving");
      if (!indicator.classList.contains("reloading")) indicator.hidden = true;
      glow.hidden = true;
    }, 220);
  }

  document.addEventListener(
    "touchstart",
    (event) => {
      if (event.touches.length !== 1) {
        start = null;
        return;
      }
      const touch = event.touches[0];
      start = { x: touch.clientX, y: touch.clientY, fromBar: bar.contains(event.target), target: event.target };
      base = null;
      distance = 0;
      vertical = null;
    },
    { passive: true },
  );

  document.addEventListener(
    "touchmove",
    (event) => {
      if (!start || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (vertical === null && Math.hypot(dx, dy) > 8) vertical = Math.abs(dy) > Math.abs(dx);
      if (!vertical) return;

      if (base === null) {
        // só começa a puxar quando já não há nada para rolar acima
        if (dy <= 0 || canScrollUp(start.fromBar ? document.body : start.target)) return;
        base = touch.clientY;
      }
      distance = damp(Math.max(0, touch.clientY - base));
      show();
    },
    { passive: true },
  );

  const end = () => {
    if (!start) return;
    const ready = start.fromBar && distance >= THRESHOLD;
    const pulled = base !== null;
    start = null;
    if (!pulled) return;
    if (ready) {
      indicator.classList.add("reloading");
      reload();
      return;
    }
    reset();
  };
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener("touchcancel", end, { passive: true });
}
