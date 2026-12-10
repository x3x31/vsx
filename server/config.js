import os from "node:os";
import path from "node:path";

export const HOME = os.homedir();

/** Onde ficam as cópias git dos repositórios abertos. */
export const WORKSPACE_DIR =
  process.env.VSX_WORKSPACE_DIR || path.join(HOME, ".local", "share", "vsx", "workspaces");

/** O vsx original, publicado no GitHub Pages. */
const HOME_APP_URL = "https://x3x31.github.io/vsx/";

/**
 * O vsx publicado a partir do repositório onde esta ponte roda. No Codespace,
 * `GITHUB_REPOSITORY` é o repositório que o criou: num fork `conta/vsx`, a
 * página que fala com a ponte é `https://conta.github.io/vsx/`. Assim um fork
 * funciona sem trocar nada aqui.
 */
export function siteFor(repository) {
  const match = String(repository || "").match(/^([A-Za-z0-9-]+)[/]([A-Za-z0-9._-]+)$/);
  if (!match) return null;
  const owner = match[1].toLowerCase();
  const name = match[2];
  return name.toLowerCase() === `${owner}.github.io`
    ? `https://${owner}.github.io/`
    : `https://${owner}.github.io/${name}/`;
}

/** Endereço do vsx publicado: a página que fala com a ponte. */
export const APP_URL = process.env.VSX_APP_URL || siteFor(process.env.GITHUB_REPOSITORY) || HOME_APP_URL;

/** Origens autorizadas (CORS). `CORS_ORIGINS` substitui a lista, separada por vírgula. */
export const ALLOWED_ORIGINS = (
  process.env.CORS_ORIGINS ||
  [
    ...new Set([new URL(APP_URL).origin, new URL(HOME_APP_URL).origin]),
    "http://127.0.0.1:5173",
    "http://localhost:5173",
  ].join(",")
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

/** API do GitHub (trocada nos testes por um GitHub simulado). */
export const GITHUB_API = (process.env.VSX_GITHUB_API || "https://api.github.com").replace(/\/+$/, "");

/** Dados do GitHub Codespaces, quando a ponte roda dentro de um. */
export function codespaceInfo() {
  const name = process.env.CODESPACE_NAME || "";
  const domain = process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN || "app.github.dev";
  const detected = process.env.CODESPACES === "true" || Boolean(name);
  return { detected, name, domain, owner: process.env.GITHUB_USER || "" };
}

/** URL pública da porta no Codespace, ou `null` fora dele. */
export function publicUrlFor(port) {
  const { name, domain } = codespaceInfo();
  return name ? `https://${name}-${port}.${domain}` : null;
}
