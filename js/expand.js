/**
 * Editor expandido e o tamanho da tela.
 *
 * Os botões do editor ficam numa sanfona (o + amarelo abre, o x vermelho fecha):
 * Desfazer, expandir e Executar. Expandir cobre os outros painéis e deixa só a
 * primeira linha da barra superior; aí Salvar e Commit & Push entram na sanfona.
 * O mesmo botão, o Esc nele e o voltar do celular (js/back.js) devolvem o
 * tamanho de antes.
 *
 * O vsx não aumenta nem diminui: a pinça, o toque duplo, o Ctrl+roda e o
 * Ctrl + / Ctrl - não mudam a página. Sobre o Editor, expandido ou não, esses
 * gestos mudam só o tamanho do código e dos números das linhas, guardado no aparelho.
 */
const KEY = "vsx.codeSize";
const MIN = 10;
const MAX = 32;
const NORMAL = 13;

const clamp = (value) => Math.min(MAX, Math.max(MIN, Math.round(value * 2) / 2));
const distance = (touches) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);

export function setupExpand({ button, area, editor, layout, saveButton, commitButton, floatSave, floatCommit, floatUndo, toggle, stack }) {
  const root = document.documentElement;
  const expanded = () => root.classList.contains("editor-max");

  let size = NORMAL;
  try {
    size = clamp(Number(localStorage.getItem(KEY)) || NORMAL);
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }

  let frame = 0;
  const apply = () => {
    root.style.setProperty("--code-size", `${size}px`);
    // o CodeMirror mede a letra de novo para os números e o cursor acompanharem
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => editor.refresh());
  };
  const save = () => {
    try {
      localStorage.setItem(KEY, String(size));
    } catch {
      /* sem armazenamento */
    }
  };
  const resize = (next) => {
    size = clamp(next);
    apply();
  };

  /** A sanfona dos botões (só no expandido): abre para cima com o toque na seta. */
  // fechando, os botões voltam para dentro do + antes de sumir (css: .closing)
  let closing = 0;
  const fold = (open, { animate = true } = {}) => {
    clearTimeout(closing);
    const was = Boolean(stack?.classList.contains("open"));
    stack?.classList.toggle("open", open);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const leave = was && !open && animate && !calm;
    stack?.classList.toggle("closing", leave);
    if (leave) closing = setTimeout(() => stack.classList.remove("closing"), 400);
    if (was !== open && animate && !calm) flyDot(open);
    toggle?.setAttribute("aria-expanded", String(open));
    if (!toggle) return;
    toggle.title = open ? "Esconder os botões" : "Mostrar os botões";
    toggle.setAttribute("aria-label", toggle.title);
  };
  // o pontinho do + (alteração não salva) voa até o Salvar ao abrir e volta ao
  // fechar, chegando ao + antes de os botões sumirem. Aberta, o pontinho fica no
  // Salvar (css: .float-stack.open); no voo, o do Salvar espera (css: .dot-flying)
  let flight = null;
  function flyDot(open) {
    flight?.cancel();
    const dot = toggle?.querySelector(".float-dot");
    if (!dot || dot.hidden || !floatSave?.classList.contains("dirty") || !floatSave.offsetParent) return;
    // em coordenadas da pilha, sem as animações: onde cada pontinho fica parado
    const from = { x: toggle.offsetLeft + dot.offsetLeft + dot.offsetWidth / 2, y: toggle.offsetTop + dot.offsetTop + dot.offsetHeight / 2 };
    const to = { x: floatSave.offsetLeft + floatSave.offsetWidth - 1, y: floatSave.offsetTop + 1 }; // .btn.dirty::after: 8px a 3px para fora do canto
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const away = `translate(${dx}px, ${dy}px) scale(0.8)`;
    const arc = `translate(${dx / 2 + 14}px, ${dy / 2}px) scale(1.5)`; // faz uma curva para a direita
    const home = "translate(0, 0) scale(1)";
    stack.classList.add("dot-flying");
    flight = dot.animate(
      open
        ? [{ transform: home }, { transform: arc, offset: 0.5 }, { transform: away }]
        : [{ transform: away }, { transform: arc, offset: 0.5 }, { transform: home }],
      // abrindo, chega junto com o Salvar (que sai do + em 0,165 s + 0,4 s); fechando,
      // em 0,22 s: antes do último botão sumir (0,105 s + 0,22 s)
      open ? { duration: 460, delay: 90, easing: "cubic-bezier(0.3, 0.7, 0.4, 1)", fill: "backwards" } : { duration: 220, easing: "cubic-bezier(0.5, 0, 0.5, 1)" },
    );
    const done = flight;
    flight.onfinish = flight.oncancel = () => {
      if (flight !== done) return;
      flight = null;
      stack.classList.remove("dot-flying");
    };
  }
  toggle?.addEventListener("click", () => {
    fold(!stack.classList.contains("open"));
    // no celular, o botão tocado continuava com cara de selecionado
    if (matchMedia("(pointer: coarse)").matches) toggle.blur();
  });

  function set(on) {
    fold(false, { animate: false });
    if (on && layout?.isCollapsed("editor")) layout.toggle("editor");
    root.classList.toggle("editor-max", on);
    const label = on ? "Voltar ao tamanho normal" : "Expandir o editor";
    button.title = label;
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-pressed", String(on));
    button.querySelector("use")?.setAttribute("href", on ? "#i-shrink" : "#i-expand");
    requestAnimationFrame(() => editor.refresh());
  }

  apply();
  button.addEventListener("click", () => set(!expanded()));

  // Salvar e Commit & Push da barra somem no expandido: os da pilha fazem o mesmo
  const mirror = (from, to) => {
    const copy = () => {
      to.disabled = from.disabled;
      to.classList.toggle("dirty", from.classList.contains("dirty"));
      to.title = from.title;
    };
    new MutationObserver(copy).observe(from, { attributes: true, attributeFilter: ["disabled", "class", "title"] });
    copy();
    to.addEventListener("click", () => from.click());
  };
  if (saveButton && floatSave) mirror(saveButton, floatSave);

  // o + mostra o pontinho do Salvar: ao começar a editar e ao abrir um arquivo que
  // ainda não foi salvo, ele cresce um pouco e volta ao tamanho normal
  const dot = toggle?.querySelector(".float-dot");
  if (saveButton && dot) {
    let shown = null;
    const sync = () => {
      const dirty = editor.activeDirty;
      const path = dirty ? editor.currentPath : null;
      dot.hidden = !dirty;
      if (!dirty || path === shown) return void (shown = path);
      shown = path;
      dot.classList.remove("pulse");
      void dot.offsetWidth; // recomeça a animação
      dot.classList.add("pulse");
    };
    new MutationObserver(sync).observe(saveButton, { attributes: true, attributeFilter: ["class"] });
    editor.cm.on("swapDoc", () => queueMicrotask(sync));
    dot.addEventListener("animationend", () => dot.classList.remove("pulse"));
    sync();
  }
  if (commitButton && floatCommit) mirror(commitButton, floatCommit);

  // Desfazer: a última edição do arquivo aberto (sem abrir o teclado)
  if (floatUndo) {
    // depois do que estiver em andamento: abrir um arquivo troca o texto e só então limpa o histórico
    const refresh = () => queueMicrotask(() => (floatUndo.disabled = !editor.cm.historySize().undo));
    editor.cm.on("changes", refresh);
    editor.cm.on("swapDoc", refresh);
    floatUndo.addEventListener("click", () => {
      editor.cm.undo();
      refresh();
    });
    refresh();
  }

  // o teclado sobe e o código encolhe: o cursor continua à vista, senão o celular fecha o teclado
  const keepCursor = () => {
    if (!expanded() || !editor.cm.hasFocus()) return;
    requestAnimationFrame(() => editor.cm.scrollIntoView(null, 48));
  };
  window.visualViewport?.addEventListener("resize", keepCursor);
  window.addEventListener("resize", keepCursor);
  // o voltar do celular chega aqui como Esc
  button.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !expanded()) return;
    event.preventDefault();
    set(false);
  });

  /* ---------------------------------------------------------------- zoom */

  const onCode = (target) => target instanceof Node && area.contains(target);

  document.addEventListener(
    "wheel",
    (event) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      if (!onCode(event.target)) return;
      resize(size * (event.deltaY < 0 ? 1.1 : 1 / 1.1));
      save();
    },
    { passive: false },
  );

  document.addEventListener(
    "keydown",
    (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      const step = { "+": 1, "=": 1, "-": -1, _: -1, 0: 0 }[event.key];
      if (step === undefined) return;
      event.preventDefault();
      if (!expanded() && !onCode(document.activeElement)) return;
      resize(step === 0 ? NORMAL : size + step);
      save();
    },
    true,
  );

  // pinça: no código, muda a letra; no resto, nada
  let pinch = null;
  let movedAt = -1;
  const move = (event) => {
    if (!pinch || event.touches.length < 2 || event.timeStamp === movedAt) return;
    movedAt = event.timeStamp; // com dois alvos, o mesmo movimento chega duas vezes
    event.preventDefault();
    resize(pinch.size * (distance(event.touches) / pinch.from));
  };
  const stop = (event) => {
    if (!pinch || event.touches.length >= 2) return;
    for (const target of pinch.targets) {
      target.removeEventListener("touchmove", move);
      target.removeEventListener("touchend", stop);
      target.removeEventListener("touchcancel", stop);
    }
    pinch = null;
    save();
  };
  document.addEventListener(
    "touchstart",
    (event) => {
      if (pinch || event.touches.length !== 2 || !onCode(event.target)) return;
      // sobre o texto, o navegador tomaria o gesto para selecionar: a pinça fica com o vsx
      event.preventDefault();
      // a letra nova faz o CodeMirror redesenhar as linhas, e a linha tocada sai da página:
      // os toques seguintes continuam indo para ela, e não chegam mais ao document
      const targets = new Set([...event.touches].map((touch) => touch.target));
      pinch = { from: distance(event.touches), size, targets };
      for (const target of targets) {
        target.addEventListener("touchmove", move, { passive: false });
        target.addEventListener("touchend", stop);
        target.addEventListener("touchcancel", stop);
      }
    },
    { passive: false },
  );
  // a pinça na página não dá zoom
  document.addEventListener(
    "touchmove",
    (event) => {
      if (event.touches.length > 1) event.preventDefault();
    },
    { passive: false },
  );
  // o Safari tem os próprios eventos de pinça
  for (const name of ["gesturestart", "gesturechange", "gestureend"]) {
    document.addEventListener(name, (event) => event.preventDefault(), { passive: false });
  }

  return { set, expanded };
}
