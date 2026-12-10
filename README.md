# vsx

Editor de repositórios do GitHub no navegador, com o **OpenCode** (assistente de IA) no
terminal. Cada aluno entra com a própria conta do GitHub, edita os próprios projetos e faz
commit sem instalar nada.

**Link para os alunos:** <https://x3x31.github.io/vsx/>

Guia passo a passo para o aluno: [docs/GUIA_ALUNO.md](docs/GUIA_ALUNO.md).

## Como funciona

| Parte | O que faz | Onde roda |
| --- | --- | --- |
| Interface (`index.html`, `css/`, `js/`) | Repositórios, árvore de arquivos, editor, commit, terminal | GitHub Pages |
| Broker (`broker/`) | Troca o código do login do GitHub por um token. Não guarda nada | Cloudflare Workers |
| Ponte (`server/`) | Roda o OpenCode e mantém a cópia git do repositório aberto | Codespace do aluno **ou** computador do aluno |

1. **Login.** O aluno clica em *Conectar com GitHub* e autoriza (OAuth com PKCE). O token
   fica só no navegador dele.
2. **Edição.** Sem o OpenCode, o vsx edita e faz commit direto pela API do GitHub.
   Pelo vsx o aluno também cria repositórios (**＋** no painel Repositórios), escolhe se
   são públicos ou privados e publica o site no GitHub Pages (botão **Publicar**, ao lado de Salvar e Sincronizar), com o
   link para abrir, copiar e compartilhar.
3. **Codespace.** O botão *Codespace*, no topo, cria (na primeira vez) ou liga um Codespace
   na conta do aluno, a partir deste repositório, e o `.devcontainer/` sobe a ponte. O aluno
   não instala nada no aparelho; basta o navegador, inclusive no celular.
4. **Terminal e OpenCode.** Como no VS Code, o painel de baixo tem a aba **Terminal**, um
   terminal de verdade no Codespace, e a aba **OpenCode**, uma conversa com o OpenCode.
   Depois do login o vsx pergunta se pode ligar, com o OpenCode já escolhido (ou outra IA:
   Claude Code, Gemini CLI, Codex, Copilot CLI). Ao ligar, ele digita no terminal, à vista do
   aluno, o comando que instala a IA na primeira vez
   (`curl -fsSL https://opencode.ai/v2/install | bash` no caso do OpenCode) e a abre.

   Com o Codespace ligado, o editor passa a usar a cópia git da ponte: o que o OpenCode ou um
   comando altera aparece na hora, e o commit sai dali.

**Segurança.** A ponte não tem senha: o navegador manda o token do GitHub do aluno, e a
ponte só atende o **dono**. No Codespace, o dono é quem criou o Codespace. No computador, é
a primeira conta que se conecta. Isso importa porque o OpenCode executa comandos. A ponte
também só aceita chamadas vindas da página do vsx (CORS).

**Modelo de IA.** O OpenCode já funciona com os modelos gratuitos dele, sem conta. Para usar
outros, o aluno clica em **IA**, na aba OpenCode, e conecta a própria conta sem sair do vsx:
GitHub Copilot (gratuito para estudantes com o GitHub Education) pelo código de
dispositivo, ou a chave de API de outro provedor (OpenAI, Anthropic, Google, OpenRouter...).

**Terminal.** É o xterm.js (o mesmo do VS Code) ligado por WebSocket a um `bash` num PTY no
Codespace: `opencode`, `nano`, `npm`, `git` funcionam como num terminal comum. O shell
continua rodando quando a página fecha e, na volta, mostra o que passou. No celular aparece
uma barra com Esc, Tab, Ctrl+C e setas. Nada roda no aparelho. O `curl` de instalação baixa
uns 236 MB no Codespace e não precisa do Node.js; ao terminar, a ponte encontra o OpenCode e
o liga sem reiniciar.

**Custo.** O Codespace usa a cota gratuita do próprio aluno (cerca de 60 horas por mês na
máquina de 2 núcleos). Ele desliga sozinho depois de 30 minutos parado, e o botão
*Desligar o Codespace* desliga na hora.

## Para o professor

O link acima já funciona. Para publicar um vsx seu (num fork):

1. Crie um OAuth App em <https://github.com/settings/developers> com
   **Authorization callback URL** igual ao endereço do seu GitHub Pages
   (ex.: `https://SEU-USUARIO.github.io/vsx/`, com a barra no fim).
2. Publique o broker com o Client ID dele ([broker/README.md](broker/README.md)).
3. Troque os valores de [js/config.js](js/config.js) (Client ID, broker e repositório do
   Codespace) e o `APP_URL` de [server/config.js](server/config.js).
4. Ative o GitHub Pages na branch `main`, pasta raiz.

**Sem Codespace (opcional, fora da tela dos alunos).** Quem tem Node.js 20+ e git pode rodar
`npx -y github:x3x31/vsx`: a ponte abre o próprio vsx em `http://127.0.0.1:4173`, com o
OpenCode junto. O login passa pelo vsx publicado, que devolve o token à página local (o
Chrome não deixa uma página pública chamar `127.0.0.1`).

## Desenvolvimento

```sh
npm install           # só o Playwright, para os testes no navegador
npm test              # broker e ponte (GitHub simulado, repositórios locais)
npm run test:e2e      # no navegador: login, OpenCode no computador, layout
npm start             # sobe a ponte em http://127.0.0.1:4173
```

Variáveis da ponte:

| Variável | Padrão | Para quê |
| --- | --- | --- |
| `PORT` | `4173` | Porta |
| `HOST` | `127.0.0.1` (`0.0.0.0` no Codespace) | Interface de escuta |
| `VSX_OWNER` | dono do Codespace ou primeira conta | Fixa a conta do GitHub atendida |
| `VSX_APP_URL` | `https://x3x31.github.io/vsx/` | Página do vsx (CORS) |
| `CORS_ORIGINS` | origem do `VSX_APP_URL` | Lista de origens, separada por vírgula |
| `VSX_WORKSPACE_DIR` | `~/.local/share/vsx/workspaces` | Onde ficam as cópias git |

Arquitetura e decisões: [ESPECIFICACAO.md](ESPECIFICACAO.md).
