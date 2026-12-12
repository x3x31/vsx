/**
 * Identidade visual: a do vsx (Dracula, padrão) ou a prévia com as cores da
 * Escola Estadual Professor Abel Freire Coelho (azul-marinho, amarelo e
 * vermelho), ainda no tema escuro. A marca é a mesma nas duas: só as cores
 * mudam.
 *
 * É só uma prévia, guardada neste navegador: o padrão continua sendo a
 * identidade do vsx. Com as cores da escola, o vsx abre com a marca nessas
 * cores (splash), e ícone e manifesto passam a ser os da escola: quem instalar
 * o app assim leva o ícone da escola para a tela do celular. Trocar de
 * identidade mostra a splash da identidade escolhida.
 *
 * O <head> do index.html aplica a escolha antes da primeira pintura, para a
 * tela não piscar com as cores erradas.
 */
const KEY = "vsx.identity";
const THEME_COLOR = { vsx: "#282a36", escola: "#11142e" };
const ICONS = {
  vsx: { icon: "./icons/icon.svg", manifest: "./manifest.webmanifest", apple: "./icons/apple-touch-icon.png" },
  escola: {
    icon: "./icons/escola/icon.svg",
    manifest: "./manifest-escola.webmanifest",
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

/** Na abertura: com as cores da escola, a splash fica até o vsx carregar (no mínimo 1,2 s). */
export function finishSplash() {
  const splash = document.getElementById("splash");
  if (!splash) return;
  if (currentIdentity() !== "escola") {
    splash.classList.add("done");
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
