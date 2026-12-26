/**
 * O voltar do celular (o botão ou o gesto).
 *
 * Ele fecha o que está por cima: a janela, o menu da conta ou a tela aberta
 * (execução, banco de dados). Sem nada aberto, pergunta se é para sair do vsx.
 * Só depois de sair é que volta para a página anterior.
 *
 * O navegador só deixa o vsx se fechar sozinho quando a janela não tem
 * histórico, e este passo conta como histórico. Quando ele recusa, o vsx desce
 * ao passo de baixo (releaseBack): o próximo voltar fecha o aplicativo (ou
 * volta à página anterior, numa aba do navegador). Sem tela de aviso.
 *
 * Para isso o vsx fica um passo à frente no histórico. O voltar cai no passo de
 * baixo, e na hora a página retorna ao da frente. É sempre o mesmo passo: o
 * Chrome pula, no voltar, os passos criados sem um toque na página, e criar um
 * novo a cada vez deixaria o segundo voltar seguido sair do vsx.
 *
 * Cada janela e cada tela já sabe se fechar com o Esc; o voltar usa o mesmo caminho.
 */
const GUARD = "vsxGuard";
const onGuard = () => Boolean(history.state?.[GUARD]);
let releasing = null;

/** O próximo voltar sai do vsx; depois de `ms` sem ele, tudo volta ao normal. */
export function releaseBack(ms = 6000) {
  clearTimeout(releasing);
  releasing = setTimeout(() => {
    releasing = null;
    if (!onGuard()) history.forward();
  }, ms);
  if (onGuard()) history.back();
}

const visible = (selector) => [...document.querySelectorAll(selector)].filter((node) => !node.hidden);

/** O que está por cima de tudo, ou null. */
function topmost() {
  const modals = visible(".modal-backdrop");
  // o menu da conta abre por cima das telas abaixo da barra (Linguagens, Exemplos, Manual)
  const dialog = modals.filter((node) => node.classList.contains("modal-dialog")).at(-1);
  if (!dialog && visible("#user-menu").length) return document.getElementById("user-menu");
  // o diálogo e o menu de opções abrem por cima das outras janelas
  const screen = modals.filter((node) => node.classList.contains("modal-dialog")).at(-1) || modals.at(-1) || visible("#runner, #user-menu, #database")[0];
  if (screen) return screen;
  // o editor expandido volta ao tamanho normal (js/expand.js)
  return document.documentElement.classList.contains("editor-max") ? document.getElementById("btn-expand") : null;
}

export function setupBack({ onExit }) {
  const arm = () => {
    if (!onGuard() && !releasing) history.pushState({ [GUARD]: true }, "");
  };
  window.addEventListener("popstate", () => {
    if (onGuard()) return; // é o retorno ao passo da frente
    if (releasing) return; // desceu de propósito: o próximo voltar sai do vsx
    history.forward();
    setTimeout(arm, 600); // o passo da frente não existe mais: cria outro

    const open = topmost();
    if (open) open.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    else onExit();
  });
  arm();
}
