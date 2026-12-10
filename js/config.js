/**
 * Configuração do vsx.
 *
 * Um fork não precisa mudar nada aqui. Publicado no GitHub Pages
 * (`https://<conta>.github.io/<repositório>/`), o vsx descobre sozinho o
 * próprio endereço e o repositório de onde nascem os Codespaces. O login
 * passa pelo vsx original, que tem o OAuth App e o broker.
 *
 * Só quem publica fora do GitHub Pages, ou quer um login próprio, troca os
 * valores de `HOME`. O README explica como, na seção "Hospedar em outro lugar".
 */

/** O vsx original: onde o OAuth App volta depois da autorização do GitHub. */
const HOME = {
  appUrl: "https://x3x31.github.io/vsx/",
  repo: "x3x31/vsx",
};

/** `https://conta.github.io/repo/` vira `{ appUrl, repo: "conta/repo" }`. */
export function detectSite(href) {
  let url;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().match(/^([a-z0-9-]+)\.github\.io$/);
  if (url.protocol !== "https:" || !host) return null;
  const owner = host[1];
  const first = url.pathname.split("/").filter(Boolean)[0];
  // `conta.github.io/` sem pasta é o site do repositório `conta.github.io`
  if (!first || /\.html?$/i.test(first)) return { appUrl: `${url.origin}/`, repo: `${owner}/${owner}.github.io` };
  return { appUrl: `${url.origin}/${first}/`, repo: `${owner}/${decodeURIComponent(first)}` };
}

const site = typeof location === "undefined" ? null : detectSite(location.href);

export const CONFIG = {
  /** Endereço do vsx original, o "Authorization callback URL" do OAuth App. */
  loginApp: HOME.appUrl,

  /** Endereço deste vsx: o original ou o de um fork no GitHub Pages. */
  appUrl: site?.appUrl || HOME.appUrl,

  /** Client ID do OAuth App (https://github.com/settings/developers). */
  clientId: "Ov23liY3KVcMBqRaEwBi",

  /** Worker que troca o código da autorização por token (pasta broker/). */
  broker: "https://vsx.x3x31.workers.dev",

  /**
   * Permissões pedidas ao aluno: `repo` para ler e gravar os próprios
   * repositórios e `codespace` para o vsx criar e ligar o Codespace dele.
   */
  scopes: "repo codespace",

  /** Repositório de onde nasce o Codespace de cada aluno (tem o .devcontainer/). */
  codespaceRepo: site?.repo || HOME.repo,

  /** Porta da ponte, no Codespace e no computador do aluno. */
  bridgePort: 4173,
};

/** Este é o vsx original, o único para onde o GitHub devolve o login? */
export function isLoginApp() {
  return CONFIG.appUrl.toLowerCase() === CONFIG.loginApp.toLowerCase();
}
