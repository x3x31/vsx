/**
 * Página e código da mesma versão. Logo depois de uma publicação, o celular
 * pode juntar o index.html guardado com os módulos novos: faltam elementos, o
 * main.js para no começo e nenhum botão responde. Este módulo é o primeiro do
 * main.js: se a versão da página não é a do código, baixa tudo de novo e
 * recarrega (uma vez por versão). O caso contrário, página nova com código
 * antigo, é conferido pelo script do próprio index.html.
 */
import { VERSION } from "./version.js";

const pageVersion = document.querySelector('meta[name="vsx-version"]')?.content;

export async function refreshOnce(key) {
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    return; // sem como lembrar, poderia recarregar para sempre
  }
  const page = location.href.split("#")[0];
  const urls = new Set([...document.querySelectorAll("script[src], link[rel=stylesheet]")].map((el) => el.src || el.href));
  for (const entry of performance.getEntriesByType("resource")) urls.add(entry.name);
  const own = [...urls].filter((url) => url.startsWith(location.origin) && !new URL(url).pathname.startsWith("/api/"));
  try {
    const response = await fetch(page, { cache: "reload" });
    if (!response.ok) return;
  } catch {
    return; // sem rede: recarregar não ajudaria
  }
  await Promise.allSettled(own.map((url) => fetch(url, { cache: "reload" })));
  location.reload();
}

if (pageVersion !== VERSION) refreshOnce(`vsx.refresh.${VERSION}`);
