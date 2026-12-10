# vsx — arquitetura e decisões

Documento de referência para quem for manter o vsx. O uso está no [README](README.md) e no
[guia do aluno](docs/GUIA_ALUNO.md).

## 1. O que é

Editor de repositórios do GitHub no navegador (HTML, CSS e JavaScript puros, sem framework
e sem build), com o OpenCode no terminal. Feito para turmas: cada aluno entra com a própria
conta, edita os próprios repositórios e usa o OpenCode no próprio Codespace, sem instalar
nada: basta o navegador, inclusive no celular. Não existe servidor central com dados de
alunos. (Fora da tela dos alunos, a ponte também roda num computador, pelo `npx`: uso do
professor e desenvolvimento.)

```
                 navegador do aluno (GitHub Pages)
                 │            │                    │
   login (PKCE)  │   API REST │ (CORS liberado)    │ x-vsx-token
                 ▼            ▼                    ▼
      broker (Cloudflare)   api.github.com     ponte (server/)
      troca code → token                       ├─ cópia git do repositório
      não guarda nada                          └─ opencode serve
                                               no Codespace do aluno
                                               (ou num computador, pelo npx)
```

## 2. Restrições do navegador que moldaram o desenho

| Fato | Consequência |
| --- | --- |
| `api.github.com` aceita CORS | O editor e o commit funcionam sem servidor nenhum (modo direto) |
| `github.com/login/**` **não** aceita CORS, nem em requisição "simples" | A troca do código OAuth por token precisa de um servidor: o broker |
| O GitHub não tem implicit grant, mas aceita PKCE (`S256`) | O login usa PKCE; o `verifier` fica no `sessionStorage` da aba e nunca na URL |
| O GitHub compara o `redirect_uri` caractere a caractere com o cadastrado | O vsx envia `location.origin + location.pathname` sem mexer (a barra final importa) |
| O endpoint de token é documentado com corpo form-encoded | O broker envia `application/x-www-form-urlencoded` e aceita resposta JSON ou form |
| `EventSource` não envia cabeçalhos | O stream de eventos é lido com `fetch` + `ReadableStream`, que envia o token |
| Uma porta **privada** do Codespace redireciona para login, inclusive no preflight | A porta 4173 fica **pública**; a proteção é o token do dono (§4) |
| O Chrome bloqueia uma página pública chamando `127.0.0.1` (Local Network Access) | No modo `npx` (fora da tela dos alunos) a própria ponte serve o vsx em `127.0.0.1:4173`; o login passa pelo vsx publicado (`?vsx_local=`), que pede confirmação e devolve o token em `#vsx_token=` |

O login é por **redirecionamento da página inteira**, não por pop-up: o pop-up dependia de
`window.open` dentro do gesto do clique e de `window.opener`, que o `Cross-Origin-Opener-Policy`
do github.com pode cortar, e é ruim no celular.

## 3. Frontend (`js/`)

| Arquivo | Papel |
| --- | --- |
| `config.js` | Tudo o que muda entre instalações: Client ID, broker, escopos, repositório do Codespace, porta |
| `auth.js` | Login: `startLogin()` vai ao GitHub, `finishLogin()` troca o código no broker e guarda o token |
| `github.js` | Cliente da API REST (repositórios, branches, árvore, conteúdo, blobs, commits) |
| `codespaces.js` | Acha, cria ou liga o Codespace do aluno (`ensure()`) e o desliga |
| `bridge.js` | Cliente da ponte: `check()` (`/api/bridge/whoami`), rotas de workspace e OpenCode, `events()` |
| `workspace.js` | Arquivos em dois modos: `github` (API, alterações pendentes até o commit) e `bridge` (cópia git) |
| `main.js` | Liga tudo: login, painéis, botão OpenCode, stream de eventos |
| `editor.js`, `tree.js`, `icons.js`, `git.js`, `repos.js`, `terminal.js`, `layout.js`, `dom.js` | Interface |
| `markdown.js` | Prévia de `.md` com a estrutura do GitHub (`marked` + `DOMPurify`) |
| `pwa.js` | Registra o `sw.js`: instalação e interface em cache para abrir offline |

**PWA.** `manifest.webmanifest` e `icons/` descrevem o aplicativo instalável; `js/pwa.js`
registra o `sw.js`. O service worker guarda a interface (a lista de arquivos sai do próprio
`index.html` e dos módulos e CSS que ele carrega) para abrir offline, mas nunca intercepta
outras origens nem `/api/`: login, GitHub, terminal e OpenCode seguem exigindo rede.

**Markdown.** Arquivos `.md` abrem na prévia formatada, com títulos, listas, tabelas,
código cercado e caixas de tarefa no estilo do GitHub; o botão **Visualizar/Editar** volta
ao CodeMirror sem perder o conteúdo. O HTML vem do `marked` e passa pelo `DOMPurify` antes
de ir para a página (o conteúdo vem de repositórios de terceiros). Links relativos abrem o
arquivo no editor e âncoras (`#titulo`) rolam até o título correspondente.

O estado do OpenCode (`off`, `starting`, `on`, `stopped`) aparece no botão do topo. O Codespace
escolhido fica em `localStorage["vsx.opencode"]`. A janela do OpenCode só oferece o Codespace:
o aluno não instala nada. Na volta ao vsx ele
reconecta **sem ligar** um Codespace parado, para não gastar a cota do aluno.

Ao ligar o OpenCode, alterações pendentes do modo direto seriam perdidas; o vsx pede
confirmação antes.

## 4. Ponte (`server/`)

`server/index.js` é um servidor HTTP sem dependências. No Codespace ele só responde em
`/api/*` e qualquer outro caminho redireciona para o vsx publicado; no computador (`npx`)
ele também serve a interface, o manifesto e o service worker.

**Autenticação.** Toda rota exige o cabeçalho `x-vsx-token` com um token do GitHub. A ponte
consulta `GET /user` (com cache de 10 minutos por hash do token) e compara o login com o dono:

- no Codespace: `GITHUB_USER`, o titular do Codespace;
- fora dele: `VSX_OWNER` ou, se não houver, a primeira conta válida que chamar a ponte.

Sem token, 401; com token de outra conta, 403. O token do dono também é o usado no
`git clone`/`push` (via `http.extraHeader`, sem gravar em disco).

**Rotas.** `GET /api/bridge/whoami` (também inicia o OpenCode e informa se falhou);
`/api/workspace/*` (open, files, file GET/PUT/DELETE, new, status, diff, commit, discard);
`/api/opencode/*` (session, session/new, prompt, interrupt, permission, form, model, agent,
messages); `GET /api/stream` (SSE com `opencode`, `git.status`, `fs.changed`).

**Cópias git** em `~/.local/share/vsx/workspaces/<dono>/<repo>` (clone raso). Todo caminho
recebido passa por `safeJoin`, que recusa sair da pasta do repositório. Sem `user.email` no
git, o commit usa `<login>@users.noreply.github.com`.

**OpenCode.** `server/opencode.js` sobe um `opencode serve` dedicado em porta livre do
loopback (senha lida da saída do processo) e cria cada sessão com `location.directory` na
cópia do repositório: o agente só enxerga aquele repositório. Quando a ferramenta
`question` pergunta algo, o pedido fica pendente como um *form* do OpenCode; a aba do chat
lista as alternativas (inclusive resposta livre e múltipla escolha) e devolve a escolha por
`POST /api/opencode/form`, sem deixar o carregamento preso.

## 5. Codespace (`.devcontainer/`)

Imagem padrão do Codespaces (`universal:2`), que fica em cache nos servidores do GitHub e
já traz Node.js, Python, git e o GitHub CLI; nada é instalado na criação (o OpenCode, o aluno
instala no terminal). `start.sh` atualiza a cópia do vsx (`git pull --ff-only`), sobe a
ponte (`nohup setsid`, porque o Codespace encerra o que o comando de início deixa rodando)
e inicia `public-port.sh`, que mantém a porta 4173 pública com `gh codespace ports
visibility`, conferindo a cada 15 s (o Codespace às vezes a volta para privada).
Medido num Codespace real: criação do zero cerca de 8 min; religar, cerca de 30 s até a
ponte responder pela porta pública. Num aparelho novo, o vsx se conecta sozinho ao Codespace
que já estiver ligado (nunca liga um parado). `start.sh restart`
reinicia a ponte e o OpenCode.

**Contas de IA.** Sem conta, o OpenCode usa o provedor gratuito `opencode`. O botão **IA**
do terminal conecta outras contas pela API de integração do OpenCode, via ponte:
`GET /api/ai` (provedores), `POST /api/ai/key` (chave de API), `POST /api/ai/oauth`,
`GET /api/ai/oauth` e `POST /api/ai/oauth/complete` (login com código, como o
dispositivo do GitHub Copilot). Nada disso sai do vsx.

**Terminal.** `/api/terminal` é um WebSocket (servidor mínimo em `server/websocket.js`, sem
dependências). O navegador não manda cabeçalhos num WebSocket: a primeira mensagem é
`{"type":"auth","token","cols","rows"}`, e a ponte confere a origem (página do vsx) e o dono
como nas outras rotas. Depois: `input`, `resize` e `restart`; a ponte manda `ready` (com o
scrollback), `output`, `exit` e `error`. O shell (`server/shell.js`) é um `bash -l` num PTY
criado por `server/vsx_pty.py` com o Python da máquina (sem módulo nativo do Node), na pasta do
repositório aberto, com `~/.opencode/bin` no PATH. Ele sobrevive à página fechada e guarda
256 KB de scrollback. Sem Python (Windows), cai num modo por pipes, só para comandos de
linha. Não abre brecha nova: a ponte só atende o dono, e o OpenCode já executava comandos.

**OpenCode sob demanda.** O `whoami` responde na hora e liga o OpenCode em segundo plano (a
primeira partida pode levar segundos, e o vsx desistia antes). Sempre que alguém precisa
dele, a ponte procura o executável de novo (`VSX_OPENCODE_BIN`, dependência
`@opencode/cli`, `~/.opencode/bin` do instalador `curl`, `npm root -g`, PATH): o que o
aluno acabou de instalar no terminal liga sem reiniciar nada.

O Codespace nasce de `CONFIG.codespaceRepo` (este repositório, público), na conta e na cota
do aluno, com `idle_timeout_minutes: 30`. O aluno não precisa de permissão de escrita nele.

## 6. Testes

- `npm test`: broker (GitHub simulado) e ponte (GitHub simulado + repositório git local via
  `VSX_GIT_BASE`): dono, CORS, stream, abrir, editar, commit e push; o terminal por
  WebSocket (origem, dono, comando de verdade, scrollback) e o OpenCode que liga depois de
  "instalado" pelo terminal.
- `npm run test:e2e` (Playwright; usa o Chrome instalado se o Chromium não estiver baixado):
  o caminho do aluno (login e janela do Codespace sem passos de instalação; no modo `npx`,
  comando digitado no terminal e arquivo aberto pela ponte) e o layout responsivo.

## 7. O que não é testado automaticamente

- A criação e o início reais de um Codespace, o `gh codespace ports visibility` e o PTY do
  Linux (`server/vsx_pty.py`): os testes rodam no Windows, no modo por pipes. Teste manual:
  entrar no vsx com uma conta de aluno, **Ligar o Codespace** e instalar o OpenCode no
  terminal.
- O OpenCode de verdade (os testes rodam sem ele e conferem que a ponte avisa a falta).
