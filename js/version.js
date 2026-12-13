/**
 * Versão do vsx e atualização.
 *
 * VERSION é a versão deste código; o version.json publicado no site diz qual é
 * a mais nova. Ao abrir (e ao voltar para o app), o vsx compara as duas: se há
 * uma versão nova, aparece uma marca no botão da conta e, no menu, a opção de
 * atualizar. Atualizar remove o service worker, apaga o cache do vsx, baixa os
 * arquivos de novo e recarrega a página.
 *
 * Ao publicar uma versão, mude o número aqui, no index.html, no version.json e no package.json
 * (o teste test/version.test.mjs confere que todos são iguais).
 */
export const VERSION = "2.13.0";

/** Compara "2.10.0" com "2.9.1": positivo se a é mais nova. */
export function compareVersions(a, b) {
  const parse = (v) => String(v ?? "").replace(/^v/, "").split(/[.-]/).map((n) => parseInt(n, 10) || 0);
  const x = parse(a);
  const y = parse(b);
  for (let i = 0; i < Math.max(x.length, y.length, 3); i++) {
    const diff = (x[i] || 0) - (y[i] || 0);
    if (diff) return diff;
  }
  return 0;
}

/** Busca a versão publicada, sem cache. Retorna null sem rede. */
export async function latestVersion(fetchImpl = globalThis.fetch) {
  try {
    const url = new URL("../version.json", import.meta.url);
    url.searchParams.set("t", String(Date.now()));
    const response = await fetchImpl(url.href, { cache: "no-store" });
    if (!response.ok) return null;
    const data = await response.json();
    return typeof data?.version === "string" ? data.version : null;
  } catch {
    return null;
  }
}

/** A versão publicada é mais nova que esta? Retorna a versão nova ou null. */
export async function checkForUpdate(fetchImpl) {
  const latest = await latestVersion(fetchImpl);
  return latest && compareVersions(latest, VERSION) > 0 ? latest : null;
}

/**
 * Atualiza o vsx limpando o cache: tira o service worker, apaga os caches do
 * vsx, baixa de novo (sem o cache do navegador) os arquivos que a página
 * carregou e recarrega.
 */
export async function updateApp() {
  try {
    const registrations = (await navigator.serviceWorker?.getRegistrations?.()) || [];
    await Promise.all(registrations.map((registration) => registration.unregister()));
  } catch {
    /* sem service worker: segue */
  }
  try {
    const names = (await globalThis.caches?.keys()) || [];
    await Promise.all(names.filter((name) => name.startsWith("vsx-")).map((name) => caches.delete(name)));
  } catch {
    /* sem Cache Storage: segue */
  }

  // o GitHub Pages deixa os arquivos no cache do navegador por alguns minutos:
  // pede tudo de novo para que o recarregamento já venha com a versão nova
  const own = new Set([location.href.split("#")[0]]);
  for (const entry of performance.getEntriesByType?.("resource") || []) {
    try {
      const url = new URL(entry.name);
      // só arquivos do app: a ponte local responde em /api/ e não entra aqui
      if (url.origin === location.origin && !url.pathname.startsWith("/api/")) own.add(url.href);
    } catch {
      /* endereço estranho: ignora */
    }
  }
  await Promise.allSettled([...own].map((url) => fetch(url, { cache: "reload" })));

  location.reload();
}
