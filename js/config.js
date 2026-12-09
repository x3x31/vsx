/**
 * Tudo o que muda de uma instalação do vsx para outra fica aqui.
 * Para publicar o seu próprio vsx (um fork), troque estes valores e o
 * `broker/wrangler.toml` (veja o README, seção "Para o professor").
 */
export const CONFIG = {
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
  codespaceRepo: "x3x31/vsx",

  /** Porta da ponte, no Codespace e no computador do aluno. */
  bridgePort: 4173,
};

/** Endereço da ponte quando ela roda no computador do aluno. */
export const LOCAL_BRIDGE = `http://127.0.0.1:${CONFIG.bridgePort}`;
