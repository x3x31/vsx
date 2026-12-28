/**
 * Sanfona do celular.
 *
 * No celular a página é uma coluna: Repositórios, Arquivos, editor e terminal.
 * Assim que o título de um painel passa por baixo da barra superior, o painel
 * entra na faixa da barra (a mesma faixa que aparece quando a barra lateral é
 * recolhida) e só sai dela quando o título volta a aparecer ou com um toque no
 * botão, que rola até ele. O editor aparece como o arquivo aberto (com o ponto
 * laranja se houver alteração não salva) e o terminal como a aba à vista
 * (Terminal ou OpenCode, girando enquanto o OpenCode trabalha).
 *
 * Os painéis da barra lateral, depois de passarem inteiros por baixo da barra,
 * se dobram: saem da página. Ao voltar ao topo, o último dobrado se desdobra
 * acima do conteúdo. O que está na tela não pula: a rolagem é compensada a
 * cada mudança na altura da barra.
 *
 * Embaixo acontece o espelho disso: enquanto o título de um painel (arquivos,
 * editor, terminal e OpenCode) está atrás da faixa fixa do rodapé, ou mais
 * abaixo, o painel fica como botão nela. Um toque leva até o painel; quando o
 * título sobe acima da faixa, o botão sai. A faixa some com o teclado aberto (ele
 * ocupa o rodapé), com uma janela aberta e quando as teclas do
 * terminal estão à vista.
 *
 * Com o Codespace desligado, o painel do terminal sai da página e fica preso na
 * faixa do rodapé: o toque abre a janela para ligar (quem decide é a aba).
 * Do mesmo jeito, sem o GitHub conectado, os repositórios saem da página e
 * ficam presos na faixa de cima: o toque abre a janela para conectar.
 *
 * Tocar no nome de um painel (no título dele ou nas faixas) amplia o painel: ele
 * ocupa toda a área entre a barra de cima e a de baixo. Tocar de novo no título
 * devolve o tamanho anterior, e arrastar uma divisória também.
 *
 * No computador nada disso acontece: os painéis ficam lado a lado.
 */
import { fileIcon } from "./icons.js";

const stacked = () => window.matchMedia("(max-width: 860px)").matches;

/** De cima para baixo: os painéis que dobram e o que vem depois deles. */
const ORDER = ["panel-repos", "panel-files", "editor-area"];
const FOLDABLE = ORDER.slice(0, 2);

/** O título de cada painel: é ele que decide quando o painel entra nas faixas. */
const HEADS = [
  ["panel-repos", ".panel-head"],
  ["panel-files", ".panel-head"],
  ["editor-area", ".tabbar"],
  ["terminal", ".terminal-head"],
];
const headOf = (panel) => {
  const selector = HEADS.find(([id]) => id === panel.id)?.[1];
  return (selector && panel.querySelector(selector)) || panel;
};

export function setupDock({ layout, titlebar, dock, bottomDock, measureTop, toggleButton, getFile }) {
  const node = (id) => document.getElementById(id);
  const docked = new Set();
  /** Painéis com o título escondido atrás da barra superior. */
  let peek = new Set();
  const fileChip = node("dock-file");
  const terminalChip = node("dock-terminal");
  const tabChat = node("tab-chat");
  let quiet = false;
  /** O painel ampliado (um de cada vez). */
  let full = null;
  /** O nome de cada painel no layout, para abrir o que estiver recolhido. */
  const LAYOUT_NAMES = { "panel-repos": "repos", "panel-files": "files", "editor-area": "editor", terminal: "terminal" };
  let lastY = window.scrollY;
  /** Quando a tela mudou de tamanho: o teclado subiu ou desceu. */
  let resizedAt = -1000;

  const sidebarCollapsed = () => Boolean(layout?.isCollapsed("sidebar"));
  const modalOpen = () => document.documentElement.classList.contains("modal-open");
  const chatWorking = () => Boolean(tabChat?.classList.contains("working"));

  function renderFile() {
    const file = peek.has("editor-area") ? getFile?.() : null;
    fileChip.hidden = !file;
    dock.classList.toggle("has-file", Boolean(file));
    if (!file) return false;
    const name = file.path.split("/").pop();
    if (fileChip.dataset.path !== file.path) {
      const [char, color, extra] = fileIcon(name);
      const icon = document.createElement("span");
      icon.className = extra ? `seti-icon ${extra}` : "seti-icon";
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

  /** A aba à vista no terminal (Terminal ou OpenCode) e o "trabalhando" do OpenCode. */
  function renderWorking() {
    const chat = Boolean(tabChat?.classList.contains("active"));
    if (terminalChip) {
      node("dock-terminal-name").textContent = chat ? "OpenCode" : "Terminal";
      terminalChip.querySelector("use")?.setAttribute("href", chat ? "#i-chat" : "#i-terminal");
      terminalChip.title = chat ? "Voltar ao OpenCode" : "Voltar ao terminal";
      terminalChip.classList.toggle("working", chat && chatWorking());
    }
    for (const button of document.querySelectorAll('.dock-btn[data-tab="tab-chat"]')) {
      button.classList.toggle("working", chatWorking());
    }
  }

  function setFull(id) {
    if (full) node(full).classList.remove("full");
    full = id;
    if (full) node(full).classList.add("full");
  }

  function render() {
    const phone = stacked();
    if (full && docked.has(full)) setFull(null); // dobrou: volta no tamanho normal
    const collapsed = sidebarCollapsed();
    const file = phone && renderFile();
    let any = file;
    for (const button of dock.querySelectorAll("[data-open]")) {
      const id = button.dataset.open;
      let show =
        docked.has(id) || peek.has(id) || (FOLDABLE.includes(id) && node(id).classList.contains("locked")) || (collapsed && FOLDABLE.includes(id));
      // o editor com arquivo aberto aparece como o arquivo
      if (id === "editor-area" && file) show = false;
      button.hidden = !(phone && show);
      any ||= !button.hidden;
    }
    renderWorking();
    dock.hidden = !phone || !any;
    for (const id of FOLDABLE) node(id).classList.toggle("docked", phone && docked.has(id));
    measureTop();
    renderBottom();
  }

  /** Muda a altura da barra sem o conteúdo pular: a rolagem compensa. */
  function compensate(before) {
    const grew = titlebar.offsetHeight - before;
    if (!grew) return;
    quiet = true;
    window.scrollBy(0, grew);
    lastY = window.scrollY;
    requestAnimationFrame(() => (quiet = false));
  }

  /** Os painéis com o título atrás da barra superior. */
  function underBar() {
    const next = new Set();
    if (!stacked()) return next;
    const limit = titlebar.offsetHeight - 1;
    for (const [id] of HEADS) {
      if (docked.has(id)) continue;
      const panel = node(id);
      if (!panel?.offsetParent) continue; // fora da página (barra lateral recolhida)
      if (headOf(panel).getBoundingClientRect().top < limit) next.add(id);
    }
    return next;
  }

  /** Põe na faixa os painéis cujo título passou por baixo da barra e tira os que voltaram. */
  function updatePeek() {
    const next = underBar();
    const same = next.size === peek.size && [...next].every((id) => peek.has(id));
    if (same) {
      if (peek.has("editor-area")) renderFile(); // o arquivo ou o ponto de "não salvo" mudou
      return;
    }
    const before = titlebar.offsetHeight;
    peek = next;
    render();
    compensate(before);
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

  /** A maior altura visível nesta largura: a tela sem o teclado. */
  let tallest = { width: 0, height: 0 };

  /** Digitando, com o teclado aberto. Só o foco não basta: abrir um arquivo já foca o editor. */
  const typing = () => {
    const height = window.visualViewport?.height || window.innerHeight;
    if (tallest.width !== window.innerWidth) tallest = { width: window.innerWidth, height };
    tallest.height = Math.max(tallest.height, height);
    const active = document.activeElement;
    if (!active || active === document.body || tallest.height - height < 150) return false;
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
      !stacked() || modalOpen() || typing() || document.body.classList.contains("keys-on");
    let any = false;
    if (!off) {
      // o painel fica na faixa enquanto o título não aparece inteiro acima dela
      const limit = visibleBottom() - (bottomDock.hidden ? 0 : bottomDock.offsetHeight);
      for (const button of bottomDock.querySelectorAll("[data-goto]")) {
        const target = node(button.dataset.goto);
        // aba escondida (OpenCode não escolhido) ou painel preso na faixa (Codespace desligado)
        if (button.dataset.tab && node(button.dataset.tab).hidden) {
          button.hidden = true;
          continue;
        }
        if (target?.classList.contains("locked")) {
          button.hidden = false;
          any = true;
          continue;
        }
        const gone = !target || docked.has(target.id) || !target.offsetParent;
        button.hidden = gone || headOf(target).getBoundingClientRect().bottom <= limit + 1;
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
      updatePeek();
      if (sidebarCollapsed()) return;

      if (down) {
        // o painel que passou inteiro por baixo da barra superior se dobra
        for (const id of FOLDABLE) {
          if (docked.has(id)) continue;
          if (node(id).getBoundingClientRect().bottom > titlebar.offsetHeight) break;
          keepPlace(() => docked.add(id), after(id));
        }
      } else if (y <= 2 && docked.size && performance.now() - resizedAt < 600) {
        // foi o teclado que mexeu na página, e não o dedo: nada se desdobra
        quiet = true;
        window.scrollTo(0, 3);
        lastY = window.scrollY;
        requestAnimationFrame(() => (quiet = false));
      } else if (y <= 2 && docked.size) {
        // chegou ao topo: o painel dobrado mais perto do conteúdo se desdobra acima
        const id = [...FOLDABLE].reverse().find((item) => docked.has(item));
        keepPlace(() => docked.delete(id), after(id));
      }
      // dobrar mexe na barra e na página: confere de novo os títulos
      updatePeek();
    },
    { passive: true },
  );

  /**
   * Rola até `element`, com o título logo abaixo da barra superior. Depois,
   * a faixa se refaz: o que ficou acima (o editor, ao ir para o terminal)
   * entra nela, e o destino sai.
   */
  function scrollTo(element) {
    const index = HEADS.findIndex(([id]) => id === element.id);
    // o destino e o que vem depois dele vão ficar à vista: saem da faixa antes de medir
    const keep = new Set([...peek].filter((id) => HEADS.findIndex(([other]) => other === id) < index));
    if (keep.size !== peek.size) {
      peek = keep;
      render();
    }
    const top = element.getBoundingClientRect().top + window.scrollY - titlebar.offsetHeight;
    quiet = true;
    window.scrollTo({ top: Math.max(0, top) });
    lastY = window.scrollY;
    requestAnimationFrame(() => {
      updatePeek();
      renderBottom();
      // a barra superior pode ter ganhado um botão e crescido por cima do título
      const off = element.getBoundingClientRect().top - titlebar.offsetHeight;
      if (Math.abs(off) >= 1) window.scrollBy(0, off);
      lastY = window.scrollY;
      requestAnimationFrame(() => {
        quiet = false;
        updatePeek();
        renderBottom();
      });
    });
  }

  /** Mostra um painel dobrado (ou da barra lateral recolhida) e rola até ele. */
  function open(id) {
    if (FOLDABLE.includes(id)) {
      if (sidebarCollapsed()) {
        layout.toggle("sidebar");
        // só o painel pedido abre; o outro continua dobrado
        docked.clear();
        for (const other of FOLDABLE) if (other !== id) docked.add(other);
      } else {
        docked.delete(id);
      }
      render();
    }
    scrollTo(node(id));
  }

  /** Amplia o painel: abre, se preciso, e ocupa a área entre as barras. */
  function fill(id) {
    const name = LAYOUT_NAMES[id];
    // preso (repositórios sem o GitHub): o layout abre a janela para conectar
    if (node(id).classList.contains("locked")) return layout?.toggle(name);
    if (layout?.isCollapsed(name)) layout.toggle(name);
    if (!stacked()) return;
    setFull(id);
    open(id);
  }

  /** Dobra os painéis `ids` e rola até `target` (no celular). */
  function fold(ids, target) {
    if (!stacked()) return;
    for (const id of ids) docked.add(id);
    render();
    if (target) requestAnimationFrame(() => scrollTo(target));
  }

  for (const button of dock.querySelectorAll("[data-open]")) {
    button.addEventListener("click", () => fill(button.dataset.open));
  }

  for (const button of document.querySelectorAll("[data-fill]")) {
    button.addEventListener("click", () => {
      const id = button.dataset.fill;
      // já ampliado e no lugar: devolve o tamanho de antes
      const placed = Math.abs(node(id).getBoundingClientRect().top - titlebar.offsetHeight) < 4;
      if (full === id && placed) keepPlace(() => setFull(null), node(id));
      else fill(id);
    });
  }

  // Terminal e OpenCode: a aba é o nome (com o Codespace desligado, ela abre a janela de ligar)
  for (const tab of [node("tab-shell"), tabChat]) {
    tab?.addEventListener("click", () => {
      if (!node("terminal").classList.contains("locked")) requestAnimationFrame(() => fill("terminal"));
    });
  }

  // arrastar uma divisória: vale o tamanho escolhido com o dedo
  const ABOVE = { "splitter-repos": "panel-repos", "splitter-sidebar": "panel-files", "splitter-terminal": "editor-area" };
  for (const splitter of document.querySelectorAll(".layout .splitter")) {
    splitter.addEventListener("pointermove", () => {
      if (!full || !splitter.classList.contains("dragging")) return;
      // o painel que está sendo arrastado parte da altura ampliada (js/layout.js)
      if (full === ABOVE[splitter.id]) setFull(null);
      else keepPlace(() => setFull(null), splitter);
    });
  }

  for (const button of bottomDock?.querySelectorAll("[data-goto]") || []) {
    button.addEventListener("click", () => {
      // Terminal e OpenCode são abas do mesmo painel: escolhe a aba antes de ir
      if (button.dataset.tab) node(button.dataset.tab)?.click();
      const target = node(button.dataset.goto);
      if (target.classList.contains("locked")) return;
      // a aba pode ter aberto o terminal recolhido: mede depois do novo tamanho
      requestAnimationFrame(() => fill(target.id));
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
  // a aba à vista e o "trabalhando" do OpenCode aparecem nos botões das faixas
  const tabs = new MutationObserver(renderWorking);
  for (const tab of [tabChat, node("tab-shell")]) {
    if (tab) tabs.observe(tab, { attributes: true, attributeFilter: ["class"] });
  }
  window.visualViewport?.addEventListener("resize", () => {
    resizedAt = performance.now();
    renderBottom();
  });
  // painéis que mudam de altura (lista carregada, divisória arrastada) mudam o que está abaixo
  const page = document.querySelector(".layout");
  if (page) new ResizeObserver(() => renderBottom()).observe(page);

  // o arquivo na faixa leva de volta ao editor
  fileChip.addEventListener("click", () => fill("editor-area"));

  // o botão de recolher a barra lateral: ao mostrar, os dois painéis voltam
  toggleButton?.addEventListener("click", () => {
    if (!sidebarCollapsed()) docked.clear();
    render();
  });

  window.addEventListener("resize", () => {
    resizedAt = performance.now();
    render();
    renderBottom();
  });
  render();
  renderBottom();

  return { fold, open, render, updateFile: updatePeek, renderBottom };
}
