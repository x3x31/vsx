/**
 * Identidade visual: a do vsx (Dracula, padrão) ou a prévia com as cores da
 * Escola Estadual Professor Abel Freire Coelho (azul-marinho, amarelo,
 * azul-claro e vermelho), ainda no tema escuro.
 *
 * É só uma prévia, guardada neste navegador: o padrão continua sendo a
 * identidade do vsx. Com as cores da escola, o vsx abre com uma tela de
 * apresentação (splash) com a marca nessas cores.
 *
 * O <head> do index.html aplica a escolha antes da primeira pintura, para a
 * tela não piscar com as cores erradas.
 */
const KEY = "vsx.identity";
const THEME_COLOR = { vsx: "#282a36", escola: "#11142e" };

export function currentIdentity() {
  return document.documentElement.dataset.identity === "escola" ? "escola" : "vsx";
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
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[escola ? "escola" : "vsx"]);
  // o terminal (xterm) pinta com cores próprias: avisa para ele trocar
  window.dispatchEvent(new Event("vsx-identity"));
}

/** Esconde a tela de apresentação depois de `min` ms desde que ela apareceu. */
function hideSplash(splash, shownAt, min) {
  const wait = Math.max(0, min - (performance.now() - shownAt));
  setTimeout(() => {
    splash.classList.add("leaving");
    setTimeout(() => {
      splash.classList.add("done");
      splash.classList.remove("leaving");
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

/** Mostra a splash de novo (ao trocar para as cores da escola). */
export function playSplash() {
  const splash = document.getElementById("splash");
  if (!splash) return;
  splash.classList.remove("done", "leaving");
  hideSplash(splash, performance.now(), 1600);
}
