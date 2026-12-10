/**
 * PWA do vsx.
 *
 * Registra o service worker (sw.js) que guarda a interface no aparelho, para
 * abrir pela tela inicial e continuar abrindo sem internet. O terminal, a IA
 * e os repositórios do GitHub continuam precisando de conexão.
 *
 * Instalar: no Android/Chrome, menu ⋮ → "Instalar app"; no iPhone/iPad,
 * Compartilhar → "Adicionar à Tela de Início"; no computador, o ícone de
 * instalação na barra de endereço.
 */
export function setupPwa() {
  if (!("serviceWorker" in navigator)) return;

  // service worker só existe em https (ou localhost); em file:// não há o que fazer
  const secure = location.protocol === "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  if (!secure) return;

  // registra depois do carregamento: a instalação baixa a interface e não
  // deve competir com o que a página está carregando
  const register = () =>
    navigator.serviceWorker
      .register(new URL("../sw.js", import.meta.url), {
        // o GitHub Pages guarda o sw.js por alguns minutos; não queremos atrasar atualizações
        updateViaCache: "none",
      })
      .catch(() => {
        /* sem service worker o vsx continua funcionando, só não fica instalável */
      });

  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}
