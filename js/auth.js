import { CONFIG } from "./config.js";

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

/** Vai para a autorização do GitHub. */
export async function startLogin() {
  const state = randomString(16);
  const verifier = randomString(48);
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ state, verifier }));

  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", CONFIG.clientId);
  // vai exatamente como está cadastrado no OAuth App: o GitHub compara o
  // texto e uma barra a mais ou a menos faz a autorização falhar
  url.searchParams.set("redirect_uri", callbackUrl());
  url.searchParams.set("scope", CONFIG.scopes);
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
  history.replaceState(null, "", callbackUrl());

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

  if (!res) throw new Error("Não foi possível falar com o serviço de login. Tente de novo.");
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) {
    throw new Error(data.error || `O serviço de login respondeu ${res.status}.`);
  }

  setToken(data.token);
  return data.token;
}
