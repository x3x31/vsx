/**
 * Identidade visual do vsx: as cores da Escola Estadual Professor Abel Freire
 * Coelho (azul-marinho, amarelo e vermelho) no tema escuro. É a identidade
 * oficial: o index.html já abre com data-identity="escola" e aponta para o
 * ícone e o manifesto da escola (icons/escola/, manifest.webmanifest).
 *
 * A identidade anterior (Dracula, com icons/ e manifest-vsx.webmanifest)
 * continua aqui, mas o item do menu que alternava entre as duas está oculto.
 * Ao abrir, o vsx mostra a marca (splash) nas cores da escola.
 */
const KEY = "vsx.identity";
const THEME_COLOR = { vsx: "#282a36", escola: "#11142e" };
const ICONS = {
  vsx: { icon: "./icons/icon.svg", manifest: "./manifest-vsx.webmanifest", apple: "./icons/apple-touch-icon.png" },
  escola: {
    icon: "./icons/escola/icon.svg",
    manifest: "./manifest.webmanifest",
    apple: "./icons/escola/apple-touch-icon.png",
  },
};

export function currentIdentity() {
  return document.documentElement.dataset.identity === "escola" ? "escola" : "vsx";
}

/** Ícone da aba, ícone do iPhone e manifesto (o que a instalação usa). */
function applyIcons(name) {
  const set = ICONS[name];
  document.querySelector('link[rel="icon"]')?.setAttribute("href", set.icon);
  document.querySelector('link[rel="manifest"]')?.setAttribute("href", set.manifest);
  document.querySelector('link[rel="apple-touch-icon"]')?.setAttribute("href", set.apple);
}

export function setIdentity(name) {
  const escola = name === "escola";
  if (escola) document.documentElement.dataset.identity = "escola";
  else delete document.documentElement.dataset.identity;
  try {
    if (escola) localStorage.setItem(KEY, "escola");
    else localStorage.removeItem(KEY);
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }
  const id = escola ? "escola" : "vsx";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[id]);
  applyIcons(id);
  // o terminal (xterm) pinta com cores próprias: avisa para ele trocar
  window.dispatchEvent(new Event("vsx-identity"));
}

/** Esconde a tela de apresentação depois de `min` ms desde que ela apareceu. */
function hideSplash(splash, shownAt, min) {
  clearTimeout(splash.hideTimer);
  const wait = Math.max(0, min - (performance.now() - shownAt));
  splash.hideTimer = setTimeout(() => {
    splash.classList.add("leaving");
    splash.hideTimer = setTimeout(() => {
      splash.classList.add("done");
      splash.classList.remove("leaving", "playing");
    }, 400);
  }, wait);
}

/**
 * Na abertura: com as cores da escola, a splash fica até o vsx carregar (no
 * mínimo 1,2 s). No app instalado ela não aparece: o celular já mostra a dele.
 */
export function finishSplash() {
  const splash = document.getElementById("splash");
  if (!splash) return;
  // na volta da autorização do GitHub, o index.html já a tirou
  if (splash.classList.contains("done")) {
    if (currentIdentity() === "escola") setIdentity("escola");
    return;
  }
  // na abertura (index.html), a splash fica com a música até o vsx carregar; aí a música baixa e para
  const opening = window.vsxOpening;
  if (opening) {
    window.vsxOpening = null;
    opening.end(1600);
    if (currentIdentity() === "escola") setIdentity("escola");
    hideSplash(splash, 0, 1200);
    return;
  }
  // no app instalado, a splash do próprio celular já apareceu: não repete
  const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (currentIdentity() !== "escola" || installed) {
    splash.classList.add("done");
    if (installed && currentIdentity() === "escola") setIdentity("escola");
    return;
  }
  setIdentity("escola"); // acerta a cor da barra do navegador
  hideSplash(splash, 0, 1200);
}

/** Mostra a splash da identidade atual (ao trocar de identidade, nas duas direções). */
export function playSplash() {
  const splash = document.getElementById("splash");
  if (!splash) return;
  splash.classList.remove("done", "leaving");
  splash.classList.add("playing");
  hideSplash(splash, performance.now(), 1400);
}
