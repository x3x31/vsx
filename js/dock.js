/**
 * Sanfona do celular.
 *
 * No celular a página é uma coluna: Repositórios, Arquivos, editor e terminal.
 * Ao rolar para baixo, o painel que sai por cima da tela se dobra: some da
 * página e vira um botão na faixa da barra superior (a mesma faixa que aparece
 * quando a barra lateral é recolhida). Ao voltar ao topo, o último painel
 * dobrado se desdobra acima do conteúdo; um toque no botão também o traz de
 * volta. O que está na tela não pula: a rolagem é compensada a cada dobra.
 *
 * No computador nada disso acontece: os painéis ficam lado a lado.
 */

const stacked = () => window.matchMedia("(max-width: 860px)").matches;

/** De cima para baixo: os painéis que dobram e o que vem depois deles. */
const ORDER = ["panel-repos", "panel-files", "editor-area"];
const FOLDABLE = ORDER.slice(0, 2);

export function setupDock({ layout, titlebar, dock, measureTop, toggleButton }) {
  const node = (id) => document.getElementById(id);
  const docked = new Set();
  let quiet = false;
  let lastY = window.scrollY;

  const sidebarCollapsed = () => Boolean(layout?.isCollapsed("sidebar"));
  const modalOpen = () => document.documentElement.classList.contains("modal-open");

  function render() {
    const phone = stacked();
    const collapsed = sidebarCollapsed();
    let any = false;
    for (const button of dock.querySelectorAll("[data-open]")) {
      button.hidden = !(collapsed || docked.has(button.dataset.open));
      any ||= !button.hidden;
    }
    dock.hidden = !phone || !any;
    for (const id of FOLDABLE) node(id).classList.toggle("docked", phone && docked.has(id));
    measureTop();
  }

  /** O primeiro painel à vista depois de `id` (o editor está sempre à vista). */
  const after = (id) =>
    ORDER.slice(ORDER.indexOf(id) + 1)
      .map(node)
      .find((item) => item.id === "editor-area" || !docked.has(item.id));

  /**
   * Faz a mudança sem a tela pular: o painel de referência fica à mesma
   * distância da barra superior (que pode ganhar ou perder a faixa).
   */
  function keepPlace(change, anchor) {
    const header = titlebar.offsetHeight;
    const before = anchor.getBoundingClientRect().top - header;
    change();
    render();
    const shift = anchor.getBoundingClientRect().top - titlebar.offsetHeight - before;
    if (Math.abs(shift) < 1) return;
    quiet = true;
    window.scrollBy(0, shift);
    lastY = window.scrollY;
    requestAnimationFrame(() => (quiet = false));
  }

  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      const down = y > lastY;
      lastY = y;
      if (quiet || !stacked() || sidebarCollapsed() || modalOpen()) return;

      if (down) {
        // o painel que passou inteiro por baixo da barra superior se dobra
        for (const id of FOLDABLE) {
          if (docked.has(id)) continue;
          if (node(id).getBoundingClientRect().bottom > titlebar.offsetHeight) break;
          keepPlace(() => docked.add(id), after(id));
        }
      } else if (y <= 2 && docked.size) {
        // chegou ao topo: o painel dobrado mais perto do conteúdo se desdobra acima
        const id = [...FOLDABLE].reverse().find((item) => docked.has(item));
        keepPlace(() => docked.delete(id), after(id));
      }
    },
    { passive: true },
  );

  /** Rola até `element`, logo abaixo da barra superior. */
  function scrollTo(element) {
    const top = element.getBoundingClientRect().top + window.scrollY - titlebar.offsetHeight;
    quiet = true;
    window.scrollTo({ top: Math.max(0, top) });
    lastY = window.scrollY;
    requestAnimationFrame(() => (quiet = false));
  }

  /** Mostra um painel dobrado (ou da barra lateral recolhida) e rola até ele. */
  function open(id) {
    if (sidebarCollapsed()) {
      layout.toggle("sidebar");
      // só o painel pedido abre; o outro continua dobrado
      docked.clear();
      for (const other of FOLDABLE) if (other !== id) docked.add(other);
    } else {
      docked.delete(id);
    }
    render();
    scrollTo(node(id));
  }

  /** Dobra os painéis `ids` e rola até `target` (no celular). */
  function fold(ids, target) {
    if (!stacked()) return;
    for (const id of ids) docked.add(id);
    render();
    if (target) requestAnimationFrame(() => scrollTo(target));
  }

  for (const button of dock.querySelectorAll("[data-open]")) {
    button.addEventListener("click", () => open(button.dataset.open));
  }

  // o botão de recolher a barra lateral: ao mostrar, os dois painéis voltam
  toggleButton?.addEventListener("click", () => {
    if (!sidebarCollapsed()) docked.clear();
    render();
  });

  window.addEventListener("resize", render);
  render();

  return { fold, open, render };
}
