/**
 * Tela do celular: barra superior fixa, teclado virtual e teclas especiais.
 *
 * Mede e publica no CSS:
 *
 *   - `--top-h`: a altura da barra superior (ela é fixa e pode ter duas linhas);
 *   - `--vvh`:   a altura visível da tela, que encolhe quando o teclado sobe;
 *   - `--kb`:    quanto o teclado cobre do fundo da página (iPhone, onde a
 *                página não encolhe com o teclado);
 *   - `--keys-h`: a altura da barra de teclas (Esc, Tab, Ctrl+C...).
 *
 * E mantém o cursor à vista: quando o teclado sobe (ou o foco muda), a página
 * rola até o ponto onde se está digitando. No terminal, a página encaixa o
 * painel inteiro entre a barra superior e o teclado.
 */

const stacked = () => window.matchMedia("(max-width: 860px)").matches;
const touch = () => window.matchMedia("(pointer: coarse)").matches;

export function setupViewport({ titlebar, terminal, keysBar, wantKeys, caretRect }) {
  const root = document.documentElement.style;
  const vv = window.visualViewport;
  let terminalOnScreen = false;

  /* ------------------------------------------------------------- medidas */

  const measureTop = () => root.setProperty("--top-h", `${titlebar.offsetHeight}px`);
  new ResizeObserver(measureTop).observe(titlebar);
  measureTop();

  const measureViewport = () => {
    const height = vv ? vv.height : window.innerHeight;
    const covered = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
    root.setProperty("--vvh", `${Math.round(height)}px`);
    root.setProperty("--kb", `${Math.round(covered)}px`);
  };

  /* ---------------------------------------------------- barra de teclas */

  const refreshKeys = () => {
    const on = touch() && terminalOnScreen && wantKeys();
    document.body.classList.toggle("keys-on", on);
    root.setProperty("--keys-h", on ? `${keysBar.offsetHeight}px` : "0px");
  };

  new IntersectionObserver(
    ([entry]) => {
      terminalOnScreen = entry.isIntersecting;
      refreshKeys();
    },
    { threshold: 0.15 },
  ).observe(terminal);

  /* ------------------------------------------------------ cursor à vista */

  const keysHeight = () => (document.body.classList.contains("keys-on") ? keysBar.offsetHeight : 0);

  const keepCaretVisible = () => {
    if (!stacked()) return;
    // o editor expandido não rola a página: quem rola é o código (js/expand.js)
    if (document.documentElement.classList.contains("editor-max")) return;
    // janela, execução ou banco aberto: a página de trás fica parada
    if (/modal-open|running/.test(document.documentElement.className)) return;
    const active = document.activeElement;
    if (!active || active === document.body) return;
    const top = (vv?.offsetTop || 0) + titlebar.offsetHeight;
    const bottom = (vv ? vv.offsetTop + vv.height : window.innerHeight) - keysHeight();

    // no terminal (e na conversa com a IA), o painel inteiro cabe na área visível
    if (terminal.contains(active)) {
      const box = terminal.getBoundingClientRect();
      if (Math.abs(box.top - top) > 2) window.scrollBy({ top: box.top - top });
      return;
    }

    const rect = caretRect?.() || active.getBoundingClientRect();
    if (!rect || (!rect.top && !rect.bottom)) return;
    if (rect.bottom > bottom - 12) window.scrollBy({ top: rect.bottom - bottom + 48 });
    else if (rect.top < top + 8) window.scrollBy({ top: rect.top - top - 48 });
  };

  let pending = 0;
  const schedule = (delay = 0) => {
    clearTimeout(pending);
    pending = setTimeout(() => requestAnimationFrame(keepCaretVisible), delay);
  };

  const onViewport = () => {
    measureViewport();
    refreshKeys();
    schedule(60);
  };

  vv?.addEventListener("resize", onViewport);
  window.addEventListener("resize", onViewport);
  // o teclado leva um instante para subir depois do toque
  document.addEventListener("focusin", (event) => {
    if (event.target.matches?.("input, textarea, select, [contenteditable]")) schedule(350);
  });
  measureViewport();

  return { refreshKeys, keepCaretVisible, measureTop };
}
