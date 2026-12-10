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
3. **OpenCode.** O botão *OpenCode*, no topo, liga o assistente no Codespace do aluno: o
   vsx cria (na primeira vez) ou liga um Codespace na conta dele, a partir deste
   repositório, e o `.devcontainer/` instala o OpenCode e sobe a ponte. O aluno não instala
   nada; basta o navegador, inclusive no celular.

   Com o OpenCode ligado, o editor passa a usar a cópia git da ponte: o que o OpenCode
   altera aparece na hora, e o commit sai dali.

**Segurança.** A ponte não tem senha: o navegador manda o token do GitHub do aluno, e a
ponte só atende o **dono**. No Codespace, o dono é quem criou o Codespace. No computador, é
a primeira conta que se conecta. Isso importa porque o OpenCode executa comandos. A ponte
também só aceita chamadas vindas da página do vsx (CORS).

**Modelo de IA.** O OpenCode já funciona com os modelos gratuitos dele, sem conta. Para usar
outros, o aluno clica em **IA**, no terminal, e conecta a própria conta sem sair do vsx:
GitHub Copilot (gratuito para estudantes com o GitHub Education) pelo código de
dispositivo, ou a chave de API de outro provedor (OpenAI, Anthropic, Google, OpenRouter...).

**Comandos no terminal.** O terminal do vsx também roda comandos, na ponte (Codespace ou
computador) e na pasta do repositório aberto: linhas que começam com `$` ou com um comando
conhecido (`git`, `npm`, `curl`...). Nada roda no celular. Se o OpenCode não estiver
instalado, o terminal mostra o comando que o instala:
`curl -fsSL https://opencode.ai/v2/install | bash` (ou `npm install -g @opencode/cli` no
Windows). Os dois baixam o mesmo programa, de uns 236 MB; o `curl` não precisa do Node.js.
Ao terminar, a ponte encontra o OpenCode e o liga sem reiniciar.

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
