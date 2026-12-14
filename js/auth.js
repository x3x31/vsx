import { CONFIG } from "./config.js";
import { isOffline, NO_INTERNET } from "./net.js";

/**
 * Login com o GitHub: web flow com PKCE, por redirecionamento da própria
 * página (funciona igual no computador e no celular, sem janela pop-up).
 *
 * 1. o vsx guarda um `state` e um `verifier` aleatórios nesta aba e vai
 *    para a página de autorização do GitHub;
 * 2. o GitHub volta para o vsx com `?code=...&state=...`;
 * 3. o broker troca o código por token (o navegador não pode: o
 *    `github.com/login/oauth` não envia CORS) e o token fica no
 *    localStorage deste navegador. O broker não guarda nada.
 */

const TOKEN_KEY = "vsx.token";
const PENDING_KEY = "vsx.oauth.pending";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/** Endereço desta página, que é o "Authorization callback URL" do OAuth App. */
export function callbackUrl() {
  return `${location.origin}${location.pathname}`;
}

const base64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const randomString = (size = 32) => base64url(crypto.getRandomValues(new Uint8Array(size)));

async function challengeFor(verifier) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return base64url(digest);
}

/** Vai para a autorização do GitHub. `extra` pede uma permissão além das de sempre. */
export async function startLogin(extra = "") {
  const state = randomString(16);
  const verifier = randomString(48);
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ state, verifier }));

  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", CONFIG.clientId);
  // vai exatamente como está cadastrado no OAuth App: o GitHub compara o
  // texto e uma barra a mais ou a menos faz a autorização falhar
  url.searchParams.set("redirect_uri", callbackUrl());
  url.searchParams.set("scope", [CONFIG.scopes, extra].filter(Boolean).join(" "));
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", await challengeFor(verifier));
  url.searchParams.set("code_challenge_method", "S256");
  location.assign(url.toString());
}

/**
 * Se a página voltou do GitHub, troca o código por token.
 * Devolve `null` quando não há retorno de autorização na URL.
 */
export async function finishLogin() {
  const params = new URLSearchParams(location.search);
  const code = params.get("code");
  const error = params.get("error");
  if (!code && !error) return null;

  // limpa a URL: o código só vale uma vez e não deve ficar no histórico
  history.replaceState(history.state, "", callbackUrl());

  let pending = null;
  try {
    pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) || "null");
  } catch {
    pending = null;
  }
  sessionStorage.removeItem(PENDING_KEY);

  if (error) {
    throw new Error(params.get("error_description") || `O GitHub recusou a autorização (${error}).`);
  }
  if (!pending || pending.state !== params.get("state")) {
    throw new Error("A autorização não começou nesta aba. Clique em “Conectar com GitHub” de novo.");
  }

  const res = await fetch(`${CONFIG.broker}/oauth/exchange`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ code, redirectUri: callbackUrl(), verifier: pending.verifier }),
  }).catch(() => null);

  if (!res) throw new Error(isOffline() ? NO_INTERNET : "Não foi possível falar com o serviço de login. Tente de novo.");
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) {
    throw new Error(data.error || `O serviço de login respondeu ${res.status}.`);
  }

  setToken(data.token);
  return data.token;
}

/* ---------------------------------------------------------------------------
 * Login emprestado do vsx original
 *
 * O OAuth App só volta para o vsx original (CONFIG.loginApp). Dois tipos de
 * vsx pedem o login a ele:
 *
 *   - o vsx no computador do aluno, servido pela ponte em
 *     http://127.0.0.1:<porta> (o `npx`);
 *   - um fork publicado no GitHub Pages (https://conta.github.io/repo/), que
 *     assim funciona sem OAuth App nem broker próprios.
 *
 * O pedido vai para `loginApp?vsx_local=<endereço de quem pediu>`. O vsx
 * original faz o login (ou usa o que já tem), pede confirmação mostrando o
 * endereço e devolve o token na âncora `#vsx_token=`. A âncora não vai para
 * servidor nenhum, e quem recebe a apaga da barra de endereço na hora.
 * ------------------------------------------------------------------------- */

const HANDOFF_KEY = "vsx.handoff";
const LOOPBACK = /^http:\/\/(127\.0\.0\.1|localhost):\d{2,5}$/;
const PAGES_SITE = /^https:\/\/[a-z0-9-]+\.github\.io\/([A-Za-z0-9._-]+\/)?$/;

/** Endereços que podem receber o login: o vsx local e forks no GitHub Pages. */
export function handoffAllowed(target) {
  if (typeof target !== "string") return false;
  if (LOOPBACK.test(target)) return true;
  return PAGES_SITE.test(target) && target.toLowerCase() !== CONFIG.loginApp.toLowerCase();
}

/** `"local"` para o vsx do computador, `"site"` para um fork publicado. */
export function handoffKind(target) {
  return LOOPBACK.test(target) ? "local" : "site";
}

/** Esta página foi servida pela ponte (vsx no computador do aluno)? */
export async function servedByBridge() {
  if (!LOOPBACK.test(location.origin)) return false;
  try {
    const res = await fetch(`${location.origin}/api/bridge/ping`);
    const data = await res.json();
    return data.name === "vsx-bridge";
  } catch {
    return false;
  }
}

/** No vsx local ou num fork: pede o login ao vsx original. */
export function loginThroughApp(local = true) {
  const url = new URL(CONFIG.loginApp);
  url.searchParams.set("vsx_local", local ? location.origin : CONFIG.appUrl);
  location.assign(url.toString());
}

/** No vsx local ou num fork: recebe o token devolvido pelo vsx original. */
export function takeHandoffToken() {
  const hash = new URLSearchParams(location.hash.replace(/^#/, ""));
  const token = hash.get("vsx_token");
  if (!token) return null;
  history.replaceState(history.state, "", `${location.pathname}${location.search}`);
  setToken(token);
  return token;
}

/** No vsx original: quem pediu o login, se houver. */
export function pendingHandoff() {
  const params = new URLSearchParams(location.search);
  const asked = params.get("vsx_local");
  if (asked !== null) {
    params.delete("vsx_local");
    const query = params.toString();
    history.replaceState(history.state, "", `${location.pathname}${query ? `?${query}` : ""}`);
    if (handoffAllowed(asked)) sessionStorage.setItem(HANDOFF_KEY, asked);
  }
  const target = sessionStorage.getItem(HANDOFF_KEY);
  return handoffAllowed(target) ? target : null;
}

export function cancelHandoff() {
  sessionStorage.removeItem(HANDOFF_KEY);
}

/** No vsx original: devolve o token para quem pediu. */
export function completeHandoff(target, token) {
  sessionStorage.removeItem(HANDOFF_KEY);
  const base = target.endsWith("/") ? target : `${target}/`;
  location.assign(`${base}#vsx_token=${encodeURIComponent(token)}`);
}
