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
 * Quando as abas do editor passam por baixo da barra superior, a faixa mostra
 * o arquivo aberto (com o ponto laranja se houver alteração não salva); um
 * toque nele volta ao editor.
 *
 * Embaixo acontece o espelho disso: os painéis que ainda estão abaixo da
 * tela (arquivos, editor, terminal e OpenCode) ficam como botões numa faixa
 * fixa no rodapé. Um toque leva até o painel; ao rolar até ele, o botão sai
 * da faixa. A faixa some enquanto se digita (o teclado ocupa o rodapé), com
 * uma janela aberta e quando as teclas do terminal estão à vista.
 *
 * No computador nada disso acontece: os painéis ficam lado a lado.
 */
import { fileIcon } from "./icons.js";

const stacked = () => window.matchMedia("(max-width: 860px)").matches;

/** De cima para baixo: os painéis que dobram e o que vem depois deles. */
const ORDER = ["panel-repos", "panel-files", "editor-area"];
const FOLDABLE = ORDER.slice(0, 2);

export function setupDock({ layout, titlebar, dock, bottomDock, measureTop, toggleButton, getFile }) {
  const node = (id) => document.getElementById(id);
  const docked = new Set();
  const fileChip = node("dock-file");
  const tabbar = node("editor-area").querySelector(".tabbar");
  /** O arquivo está na faixa (as abas do editor passaram por baixo da barra). */
  let showFile = false;
  let quiet = false;
  let lastY = window.scrollY;

  const sidebarCollapsed = () => Boolean(layout?.isCollapsed("sidebar"));
  const modalOpen = () => document.documentElement.classList.contains("modal-open");

  function renderFile() {
    const file = showFile ? getFile?.() : null;
    fileChip.hidden = !file;
    dock.classList.toggle("has-file", Boolean(file));
    if (!file) return false;
    const name = file.path.split("/").pop();
    if (fileChip.dataset.path !== file.path) {
      const [char, color] = fileIcon(name);
      const icon = document.createElement("span");
      icon.className = "seti-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = char;
      icon.style.color = color;
      fileChip.querySelector(".seti-icon")?.remove();
      fileChip.prepend(icon);
      fileChip.dataset.path = file.path;
    }
    node("dock-file-name").textContent = name;
    fileChip.title = `${file.path}${file.dirty ? " (não salvo)" : ""}: voltar ao editor`;
    fileChip.classList.toggle("dirty", Boolean(file.dirty));
    return true;
  }

  function render() {
    const phone = stacked();
    const collapsed = sidebarCollapsed();
    let any = phone && renderFile();
    for (const button of dock.querySelectorAll("[data-open]")) {
      button.hidden = !(collapsed || docked.has(button.dataset.open));
      any ||= !button.hidden;
    }
    dock.hidden = !phone || !any;
    for (const id of FOLDABLE) node(id).classList.toggle("docked", phone && docked.has(id));
    measureTop();
    renderBottom();
  }

  /**
   * Põe ou tira o arquivo da faixa. A barra superior muda de altura; a rolagem
   * compensa para o conteúdo não pular.
   */
  function updateFile() {
    const under = stacked() && Boolean(getFile?.()) && tabbar.getBoundingClientRect().bottom <= titlebar.offsetHeight;
    if (under === showFile) {
      if (showFile) renderFile(); // o arquivo ou o ponto de "não salvo" mudou
      return;
    }
    const before = titlebar.offsetHeight;
    showFile = under;
    render();
    const grew = titlebar.offsetHeight - before;
    if (!grew) return;
    quiet = true;
    window.scrollBy(0, grew);
    lastY = window.scrollY;
    requestAnimationFrame(() => (quiet = false));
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

  /* ------------------------------------------------- faixa do rodapé */

  const editing = () => {
    const active = document.activeElement;
    if (!active || active === document.body) return false;
    return active.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);
  };

  /** O fundo da área visível (sem o teclado, quando ele cobre a página). */
  const visibleBottom = () => {
    const vv = window.visualViewport;
    return vv ? vv.offsetTop + vv.height : window.innerHeight;
  };

  function renderBottom() {
    if (!bottomDock) return;
    const off =
      !stacked() || modalOpen() || editing() || document.body.classList.contains("keys-on");
    let any = false;
    if (!off) {
      // o painel conta como "mais abaixo" enquanto não aparece nem um pouco na tela
      const limit = visibleBottom() - (bottomDock.hidden ? 0 : bottomDock.offsetHeight) - 4;
      for (const button of bottomDock.querySelectorAll("[data-goto]")) {
        const target = node(button.dataset.goto);
        const gone = !target || docked.has(target.id) || !target.offsetParent;
        button.hidden = gone || target.getBoundingClientRect().top < limit;
        any ||= !button.hidden;
      }
    }
    bottomDock.hidden = off || !any;
    document.body.classList.toggle("dock-bottom-on", !bottomDock.hidden);
    document.documentElement.style.setProperty(
      "--dock-bottom-h",
      bottomDock.hidden ? "0px" : `${bottomDock.offsetHeight}px`,
    );
  }

  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      const down = y > lastY;
      lastY = y;
      renderBottom();
      if (quiet || !stacked() || modalOpen()) return;
      updateFile();
      if (sidebarCollapsed()) return;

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
    // os destinos são o editor ou os painéis acima dele: as abas do editor vão
    // ficar à vista, então o arquivo sai da faixa antes de medir
    if (showFile) {
      showFile = false;
      render();
    }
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

  for (const button of bottomDock?.querySelectorAll("[data-goto]") || []) {
    button.addEventListener("click", () => {
      // Terminal e OpenCode são abas do mesmo painel: escolhe a aba antes de ir
      if (button.dataset.tab) node(button.dataset.tab)?.click();
      const target = node(button.dataset.goto);
      if (target.id !== "editor-area" && target.id !== "terminal") docked.delete(target.id);
      render();
      scrollTo(target);
      renderBottom();
    });
  }

  for (const kind of ["focusin", "focusout"]) {
    document.addEventListener(kind, () => requestAnimationFrame(renderBottom));
  }
  // as teclas do terminal e as janelas mudam de estado por classe
  new MutationObserver(() => renderBottom()).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(() => renderBottom()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  window.visualViewport?.addEventListener("resize", renderBottom);
  // painéis que mudam de altura (lista carregada, divisória arrastada) mudam o que está abaixo
  const page = document.querySelector(".layout");
  if (page) new ResizeObserver(() => renderBottom()).observe(page);

  // o arquivo na faixa leva de volta ao editor
  fileChip.addEventListener("click", () => scrollTo(node("editor-area")));

  // o botão de recolher a barra lateral: ao mostrar, os dois painéis voltam
  toggleButton?.addEventListener("click", () => {
    if (!sidebarCollapsed()) docked.clear();
    render();
  });

  window.addEventListener("resize", () => {
    render();
    renderBottom();
  });
  render();
  renderBottom();

  return { fold, open, render, updateFile, renderBottom };
}
