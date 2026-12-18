/**
 * Service worker do vsx: deixa a interface instalável no aparelho e abre mesmo
 * sem internet. O que sempre precisa de conexão é o trabalho de verdade:
 * login, repositórios do GitHub, terminal e OpenCode no Codespace.
 *
 * A interface não tem build, então a lista de arquivos sai do próprio
 * index.html (e, nos CSS e módulos, do que eles carregam). Com rede, os
 * arquivos vêm sempre da rede e o cache se atualiza; sem rede, vale o que
 * ficou guardado.
 */

const SHELL_CACHE = "vsx-shell-v4";
const ASSET_CACHE = "vsx-assets-v4";

/* --------------------------------------------------------------- instalação */

/**
 * O GitHub Pages já respondeu "200 OK" com arquivos vazios: um deles basta para
 * o vsx não abrir. Nenhum arquivo do vsx é vazio, então isso conta como falha.
 */
const isEmpty = (response) => response.ok && response.headers.get("content-length") === "0";

/** Baixa um arquivo para o cache; falha de rede não impede os outros. */
async function cacheFile(cache, url, seen) {
  const absolute = new URL(url, self.registration.scope).href;
  if (seen.has(absolute) || !/^https?:$/.test(new URL(absolute).protocol)) return;
  seen.add(absolute);
  try {
    const response = await fetch(absolute, { cache: "no-cache" });
    if (!response.ok || isEmpty(response)) return;
    await cache.put(absolute, response.clone());
    // o CSS do editor aponta para fontes e ícones: guarda junto
    if (/text\/css/.test(response.headers.get("content-type") || "")) {
      const css = await response.text();
      for (const match of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
        if (!match[1].startsWith("data:")) await cacheFile(cache, new URL(match[1], absolute).href, seen);
      }
    }
    // os módulos (js/main.js) carregam o resto do app e o xterm.js
    if (/javascript/.test(response.headers.get("content-type") || "")) {
      const js = await response.text();
      for (const match of js.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
        if (match[1].startsWith(".")) await cacheFile(cache, new URL(match[1], absolute).href, seen);
      }
    }
  } catch {
    /* sem rede agora: a próxima visita completa o cache */
  }
}

/** Guarda a página e tudo o que ela carrega (CSS, JS e vendor). */
async function precache() {
  const cache = await caches.open(SHELL_CACHE);
  const seen = new Set();
  await cacheFile(cache, "./index.html", seen);
  await cacheFile(cache, "./manifest.webmanifest", seen);
  await cacheFile(cache, "./icons/escola/logo-192.png", seen);
  await cacheFile(cache, "./icons/escola/logo-512.png", seen);

  const page = await cache.match(new URL("./index.html", self.registration.scope).href);
  if (!page) return;
  const html = await page.text();
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const url = match[1];
    if (/^(data:|https?:|\/\/|#)/.test(url)) continue;
    await cacheFile(cache, url, seen);
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL_CACHE, ASSET_CACHE]);
      for (const name of await caches.keys()) {
        if (name.startsWith("vsx-") && !keep.has(name)) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

/* ------------------------------------------------------------------- busca */

const isVendor = (path) => /\/(vendor|icons)\//.test(path);

/**
 * Confere com o servidor antes de usar o que o navegador guardou. O GitHub
 * Pages deixa cada arquivo valer 10 minutos, cada um no seu tempo: sem isto, a
 * página antiga podia abrir com o código novo, e o vsx não iniciava.
 */
async function fetchFresh(request) {
  const cache = ["reload", "no-store"].includes(request.cache) ? request.cache : "no-cache";
  const response = await fetch(request, { cache });
  // sem a cópia guardada, quem pediu recebe um erro, e a página avisa que não abriu
  if (isEmpty(response)) throw new Error("arquivo vazio");
  return response;
}

/** Página: rede primeiro (para pegar a versão publicada), cache se offline. */
async function navigate(request) {
  const cache = await caches.open(SHELL_CACHE);
  const index = new URL("./index.html", self.registration.scope).href;
  const isApp = [index, self.registration.scope].includes(request.url.split(/[?#]/)[0]);
  try {
    const response = await fetchFresh(request);
    // outra página do mesmo site (o manual) não substitui a interface: fica no endereço dela
    if (response.ok && /text\/html/.test(response.headers.get("content-type") || "")) {
      cache.put(isApp ? index : request.url, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const own = await caches.match(request, { ignoreSearch: true });
    const cached = isApp ? (await caches.match(index)) || own : own || (await caches.match(index));
    if (cached) return cached;
    return new Response("O vsx precisa de internet para abrir pela primeira vez.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
}

/** Arquivo do app: rede primeiro, com o cache salvando quando não há rede. */
async function networkFirst(request) {
  const cache = await caches.open(ASSET_CACHE);
  try {
    const response = await fetchFresh(request);
    if (response.ok && response.type === "basic") {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    throw new Error("offline");
  }
}

/** Biblioteca e ícone: cache primeiro (mudam pouco), atualizando em segundo plano. */
async function cacheFirst(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) {
    fetch(request)
      .then(async (response) => {
        if (response.ok && !isEmpty(response) && response.type === "basic") {
          const cache = await caches.open(ASSET_CACHE);
          await cache.put(request, response.clone());
        }
      })
      .catch(() => {});
    return cached;
  }
  return networkFirst(request);
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) return;

  const url = new URL(request.url);
  // GitHub, broker e a ponte do Codespace moram em outras origens
  if (url.origin !== self.location.origin) return;
  // a ponte local responde em /api/: nada de cache para dados
  if (url.pathname.startsWith("/api/")) return;
  // as linguagens têm um cache próprio, só de quem instala (js/languages.js)
  if (url.pathname.includes("/vendor/langs/")) return;
  // o vídeo de abertura vem direto da rede: é grande demais para o cache
  if (url.pathname.includes("/video/")) return;
  // o próprio service worker é atualizado pelo navegador
  if (url.pathname.endsWith("/sw.js")) return;
  const scope = new URL(self.registration.scope).pathname;
  if (!url.pathname.startsWith(scope)) return;

  event.respondWith(
    request.mode === "navigate"
      ? navigate(request)
      : isVendor(url.pathname)
        ? cacheFirst(request)
        : networkFirst(request),
  );
});
