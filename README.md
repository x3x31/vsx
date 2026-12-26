# vsx

**Programar de verdade no celular, sem pagar nada e sem instalar nada.**

O vsx é um ambiente de programação completo no navegador. Tem um editor dos seus
repositórios do GitHub, um terminal Linux de verdade e um assistente de IA, o
[OpenCode](https://opencode.ai). Foi desenhado primeiro para a tela de um celular e
também funciona no computador.

**Abrir o vsx:** <https://x3x31.github.io/vsx/>

Criado por **[Michel Alves](https://github.com/x3x31)**.

**Vídeo de demonstração (5 minutos, narrado):**
<https://x3x31.github.io/vsx/docs/vsx-demonstracao.mp4>

**Manual do aluno (PDF, com as telas no celular):**
<https://x3x31.github.io/vsx/docs/manual-do-aluno.pdf>. Dentro do vsx, ele abre pelo
menu da conta, em **Manual do aluno**, para ler na tela ou baixar. Guia em texto:
[docs/GUIA_ALUNO.md](docs/GUIA_ALUNO.md).

---

## Por que o vsx existe

Muita gente que quer aprender a programar não tem computador. Tem um celular, às vezes
simples, às vezes emprestado, e um pacote de dados contado. As ferramentas profissionais
partem do princípio contrário: um computador potente, espaço em disco, horas de
instalação e uma tela grande.

O vsx nasceu numa sala de aula para resolver isso. Michel Alves o criou em 2026 para a
turma do **3º ano INFV3A** do **Curso Técnico de Nível Médio em Informática** da **Escola
Estadual Professor Abel Freire Coelho**. Nem todos os alunos da turma tinham computador. A
ideia é que um aluno com poucos recursos tenha a mesma prática de quem programa num
computador: abrir um projeto, editar, rodar comandos, pedir ajuda a uma IA, fazer commit e
publicar um site, tudo do celular.

> Esta turma foi a minha primeira depois que troquei de carreira e me tornei professor.
> Estive com eles desde o primeiro ano, e o vsx é para eles.
>
> — Michel Alves

O projeto nasceu para alunos, mas serve para qualquer pessoa: quem estuda sozinho, quem
ensina, quem quer corrigir um site no ônibus ou quem só não quer depender de um
computador.

## O que dá para fazer

- **Editar os seus repositórios do GitHub**, com realce de sintaxe, abas, busca e ícones
  por tipo de arquivo. Arquivos Markdown abrem com a formatação do GitHub e voltam para a
  edição com um botão.
- **Usar um terminal Linux de verdade**, com `git`, `npm`, `python`, `nano` e o que mais
  você instalar. Ele roda no seu Codespace, na nuvem, e continua rodando quando a página
  fecha.
- **Programar com IA, inclusive em vibe coding.** O OpenCode já vem pronto para uso, com modelos gratuitos e sem
  criar conta. Se preferir, troque por Claude Code, Gemini CLI, Codex ou Copilot CLI, ou
  conecte a sua própria conta.
- **Salvar, sincronizar e fazer commit** sem decorar comandos. O botão Salvar muda de cor
  quando há algo para salvar.
- **Criar repositórios** e escolher se são públicos ou privados.
- **Publicar sites no GitHub Pages** com um botão, com o link para abrir, copiar e
  compartilhar.
- **Começar sem conta**: o **Local** fica no aparelho, guarda um projeto por pasta e já permite
  criar, editar e executar. Conectar ao GitHub, abrir um repositório e ligar o Codespace
  são três passos, em janelas seguidas ao abrir o vsx, nenhum obrigatório.
- **Executar no próprio navegador**, com o Codespace desligado: HTML, JavaScript, Portugol e SVG
  já vêm prontos; Python, SQL, TypeScript e React, Lua, PHP e Ruby são instalados com um toque.
- **Estudar com exemplos prontos** em cada linguagem: condicionais, laços, um projeto completo e
  banco de dados.
- **Criar e consultar bancos SQLite**: um arquivo `.db` abre numa tela com a árvore das tabelas,
  o editor de SQL e o resultado.
- **Ter o seu próprio vsx** com um toque: um fork na sua conta, já publicado e sem nada
  para configurar (veja abaixo).

## Vibe coding pelo celular

Com o vsx dá para fazer *vibe coding*: descrever em português o que você quer e deixar a
IA escrever o código, enquanto você testa e pede ajustes. A diferença é que tudo acontece
num projeto de verdade. A IA roda no seu Codespace, lê e altera os arquivos do
repositório, cada mudança aparece no editor e no histórico do git, e o resultado vai para o
ar no GitHub Pages com um toque. Assim, uma ideia vira um site publicado sem sair do
celular.

Para quem está aprendendo, o vsx incentiva o uso consciente: a IA mostra o que lê e o que
altera, pede permissão antes de executar comandos e pode explicar cada mudança. O
[manual do aluno](https://x3x31.github.io/vsx/docs/manual-do-aluno.pdf) traz um roteiro
de vibe coding e regras simples para usar a IA sem deixar de aprender.

## Pensado para o celular

O vsx não é uma página de computador espremida. Cada tela foi pensada para o polegar:

- a barra superior fica fixa e concentra o que mais se usa: Salvar, Sincronizar, Publicar
  e Enviar;
- os painéis funcionam como uma sanfona. Repositórios, arquivos, editor e terminal
  (Terminal/OpenCode) podem ser recolhidos pelo cabeçalho; quando só um fica aberto, ele
  ocupa todo o espaço que sobrou. Ao rolar, assim que o título de um painel passa por baixo
  da barra, ele vira um botão logo abaixo dela (o editor aparece como o arquivo aberto) e
  só sai quando o título volta a aparecer ou com um toque. Embaixo é o espelho: os painéis
  com o título atrás da faixa fixa do rodapé, ou mais abaixo, ficam nela, a um toque;
- tocar no nome de um painel amplia o painel: ele ocupa toda a área entre a barra de cima e
  a de baixo, e outro toque no título devolve o tamanho de antes;
- enquanto o OpenCode trabalha, a aba e os botões dele nas faixas mostram um anel girando,
  e o botão de parar fica vermelho;
- cada divisória entre painéis tem um botão de segurar e arrastar para mudar o tamanho,
  também com o dedo;
- na conversa com o OpenCode, quem rola para reler o histórico não é puxado de volta pelas
  mensagens novas: um botão flutuante leva ao fim (com um ponto verde quando chegou algo);
- quando o OpenCode faz uma pergunta, ela abre numa janela por cima de qualquer aba, com as
  alternativas grandes e a explicação de cada uma; dá para responder depois, por um aviso
  que fica no chat;
- ao abrir o teclado, a tela rola para o cursor continuar visível;
- puxar a tela para baixo só recarrega quando o gesto começa nas barras fixas do topo; no
  código, no terminal ou na conversa, aparece só um brilho e nada se perde;
- o Enter segue a indentação do próprio arquivo (espaços ou tabulação), sem misturar as
  duas, e o texto digitado no celular logo depois da indentação não some mais;
- no terminal, uma barra fixa traz as teclas que o celular não tem: Esc, Tab, Ctrl+C e as
  setas;
- tudo acontece em janelas do próprio vsx, sem caixas de diálogo do navegador, e a tela de
  trás não rola enquanto uma janela está aberta.

Sem conta conectada, tocar na lista de repositórios vazia abre a janela para conectar ao
GitHub; conectado, abre o menu da conta. Com o Codespace desligado, o painel do
terminal fica recolhido e tocar nele abre a janela para ligar. A aba OpenCode só aparece se o
OpenCode for a IA escolhida ao ligar.

Depois de **Sair**, no celular, a janela de conexão traz **Fechar o vsx**: no app instalado
(PWA) ele fecha o aplicativo; se o navegador não deixar, fica uma tela avisando que já dá para
fechar.

**Cores da escola.** O vsx usa a paleta da E. E. Prof. Abel Freire Coelho (azul-marinho,
amarelo e vermelho) no tema escuro, com a mesma marca `>_`, que aparece sozinha numa tela de
apresentação ao abrir. O ícone do app instalado também é o da escola (`icons/escola/`, gerado
por `node icons/escola/render.mjs`, e `manifest.webmanifest`). A identidade anterior, no tema
Dracula, continua no código (`icons/`, `manifest-vsx.webmanifest` e `js/identity.js`), com o
item do menu que alternava entre as duas oculto.

No computador, a mesma interface vira um mini VS Code, com barra lateral, editor e
terminal lado a lado, no mesmo tema escuro com as cores da escola.

## Instalar no celular (PWA)

O vsx é um **PWA** (aplicativo web instalável): pode ficar na tela inicial, abrir em tela
cheia e guardar a interface no aparelho para abrir mesmo sem internet. O login, os
repositórios, o terminal e a IA continuam precisando de conexão.

- **Android/Chrome:** menu **⋮** → **Instalar app** (em versões antigas, "Adicionar à tela
  inicial").
- **iPhone/iPad (Safari):** botão **Compartilhar** → **Adicionar à Tela de Início**.
- **Computador (Chrome/Edge):** ícone de instalação na barra de endereço.

Quando sai uma versão nova, aparece um ponto verde no botão da conta. No menu dele ficam a
versão atual e a opção **Atualizar**, que baixa a versão nova e limpa o cache do aparelho.
O número da versão fica em `js/version.js`, `version.json` e `package.json` (o teste
`test/version.test.mjs` confere que os três batem).

Um fork publicado no GitHub Pages também é instalável: o manifesto e o service worker usam
caminhos relativos (`manifest.webmanifest`, `sw.js` e `icons/`).

## Quanto custa

Nada. O vsx usa só o que o GitHub oferece de graça a qualquer conta:

| O quê | Para quê | Custo |
| --- | --- | --- |
| Conta do GitHub | Repositórios e login | Grátis |
| GitHub Codespaces | O terminal e a IA rodam na nuvem, não no aparelho | Cota grátis de cerca de 60 horas por mês |
| GitHub Pages | Publicar o vsx e os sites dos alunos | Grátis para repositórios públicos |
| OpenCode | Assistente de IA | Modelos gratuitos, sem conta |

O aparelho só precisa de um navegador. O trabalho pesado, como instalar pacotes, compilar
ou rodar a IA, acontece no Codespace, que desliga sozinho depois de 30 minutos parado
para não gastar a cota. Estudantes podem pedir o [GitHub Education](https://education.github.com),
que amplia a cota e libera o GitHub Copilot.

## Ter o seu próprio vsx

Um fork do vsx funciona sem configurar nada.

**Pelo próprio vsx (o caminho mais fácil):** toque no seu nome, no topo, e escolha **Ter
o meu próprio vsx**. O vsx faz o fork na sua conta, liga o GitHub Pages e mostra o
endereço, por exemplo `https://seu-usuario.github.io/vsx/`. Em um ou dois minutos o site
está no ar.

**Pelo GitHub:** clique em **Fork** neste repositório. Depois, no fork, abra Settings →
Pages, escolha *Deploy from a branch*, o branch `main` e a pasta `/ (root)`.

Por que não precisa de configuração:

- **Endereço.** O vsx descobre sozinho onde está publicado. O repositório de onde nascem os
  Codespaces passa a ser o seu fork ([js/config.js](js/config.js)).
- **Login.** O login passa pelo vsx original, que tem o OAuth App e o broker. Ele pede a
  sua confirmação, mostrando o endereço do fork, e devolve o acesso ao fork. Nenhum segredo
  fica no seu repositório.
- **Terminal.** A ponte que roda no Codespace aceita a página do repositório de onde o
  Codespace nasceu ([server/config.js](server/config.js)).

Para receber as novidades do vsx original, use **Sync fork** na página do seu fork no
GitHub.

Quem usa o vsx de outra pessoa deve confiar em quem o publicou, já que um fork pode mudar
o código. O vsx original só entrega o login a endereços do GitHub Pages e ao vsx do
próprio computador, e sempre pergunta antes.

## Como funciona

| Parte | O que faz | Onde roda |
| --- | --- | --- |
| Interface (`index.html`, `css/`, `js/`) | Repositórios, arquivos, editor, commit, terminal | GitHub Pages |
| PWA (`manifest.webmanifest`, `sw.js`, `icons/`) | Instalação e interface em cache para abrir offline | Navegador de quem usa |
| Broker (`broker/`) | Troca o código do login do GitHub por um token e não guarda nada | Cloudflare Workers |
| Ponte (`server/`) | Terminal, OpenCode e a cópia git do repositório aberto | Codespace de quem usa, ou o computador dela |

1. **Login.** Você clica em *Conectar com GitHub* e autoriza (OAuth com PKCE). O token fica
   só no seu navegador.
2. **Edição.** Sem o Codespace, o vsx edita e faz commit direto pela API do GitHub.
3. **Codespace.** O vsx cria (na primeira vez) ou liga um Codespace na sua conta, a partir
   deste repositório. O `.devcontainer/` sobe a ponte.
4. **Terminal e IA.** O painel de baixo tem a aba **Terminal**, com o xterm.js (o mesmo do
   VS Code) ligado por WebSocket a um `bash` no Codespace, e a aba **OpenCode**. Ao ligar,
   o vsx digita no terminal, à vista de quem usa, o comando que instala a IA escolhida.
   Com o Codespace ligado, o editor usa a cópia git da ponte: o que a IA ou um comando
   altera aparece na hora.

**Segurança.** A ponte não tem senha. O navegador manda o token do GitHub, e a ponte só
atende o dono do Codespace. Ela também só aceita chamadas da página do vsx (CORS). Isso
importa porque a IA executa comandos.

**Modelo de IA.** Na aba OpenCode, o botão **IA** conecta outra conta sem sair do vsx:
GitHub Copilot, pelo código de dispositivo, ou a chave de API de outro provedor (OpenAI,
Anthropic, Google, OpenRouter...).

Arquitetura e decisões: [ESPECIFICACAO.md](ESPECIFICACAO.md).

## Hospedar em outro lugar

Fora do GitHub Pages (um domínio próprio, por exemplo), o login emprestado não vale. É
preciso ter um login próprio:

1. Crie um OAuth App em <https://github.com/settings/developers> com o **Authorization
   callback URL** igual ao endereço do seu vsx, com a barra no fim.
2. Publique o broker com o Client ID dele ([broker/README.md](broker/README.md)).
3. Troque `HOME`, `clientId` e `broker` em [js/config.js](js/config.js).
4. No Codespace, defina `VSX_APP_URL` com o endereço do seu vsx, ou troque `HOME_APP_URL`
   em [server/config.js](server/config.js).

**Sem Codespace.** Quem tem Node.js 20+ e git pode rodar `npx -y github:x3x31/vsx`: a
ponte abre o vsx em `http://127.0.0.1:4173`, com o OpenCode junto, e o login passa pelo
vsx publicado.

## Desenvolvimento

```sh
npm install           # só o Playwright, para os testes no navegador
npm test              # broker, ponte e fork (GitHub simulado, repositórios locais)
npm run test:e2e      # no navegador: login, fork, celular, OpenCode no computador
npm start             # sobe a ponte em http://127.0.0.1:4173
node docs/manual/capture.mjs   # refaz as telas do manual (celular simulado)
node docs/manual/qr.mjs        # refaz e confere o QR Code do passo 1
node docs/manual/build.mjs     # gera docs/manual-do-aluno.pdf
npm install --no-save mp4-muxer
node docs/video/narrar.mjs <modelo>  # a voz da narração (como baixar: no próprio arquivo)
node docs/video/gravar.mjs     # grava o vídeo de demonstração, quadro a quadro
node docs/video/montar.mjs     # gera docs/vsx-demonstracao.mp4
```

Variáveis da ponte:

| Variável | Padrão | Para quê |
| --- | --- | --- |
| `PORT` | `4173` | Porta |
| `HOST` | `127.0.0.1` (`0.0.0.0` no Codespace) | Interface de escuta |
| `VSX_OWNER` | dono do Codespace ou primeira conta | Fixa a conta do GitHub atendida |
| `VSX_APP_URL` | site do repositório do Codespace, ou `https://x3x31.github.io/vsx/` | Página do vsx (CORS) |
| `CORS_ORIGINS` | origem do `VSX_APP_URL` e a do vsx original | Lista de origens, separada por vírgula |
| `VSX_WORKSPACE_DIR` | `~/.local/share/vsx/workspaces` | Onde ficam as cópias git |

## Licença e crédito

O vsx é software livre, sob a **GNU AGPL-3.0** (ou versão posterior), com termos
adicionais de crédito. Você pode usar, copiar, estudar, modificar e publicar o vsx, de
graça. Em troca, toda cópia ou versão derivada deve:

1. manter a mesma licença e publicar o código-fonte das mudanças, **inclusive quando a
   versão é oferecida pela internet** (um site ou um serviço on-line);
2. dizer no README, ou na documentação principal, que é baseada no vsx, criado por Michel
   Alves, com o link <https://github.com/x3x31/vsx>;
3. mostrar esse crédito em algum lugar visível da interface. O vsx já mostra "vsx · criado
   por Michel Alves" no menu da conta e na tela de login: basta mantê-lo. Você pode mudar o
   texto, o idioma e a posição, desde que continue visível;
4. não se apresentar como o vsx original, nem como feita ou aprovada por Michel Alves, nem
   usar o nome ou a logo do vsx como nome ou logo da versão modificada.

**Os projetos que você escreve no vsx são seus**: a licença do vsx não vale para eles. Os
exemplos em `exemplos/` têm uma licença à parte, sem nenhuma condição (MIT No
Attribution), para você usar nos seus projetos como quiser.

**Licença comercial.** Para usar o vsx sem as condições da AGPL (por exemplo, num produto
com código fechado), fale com o autor: <https://github.com/x3x31>.

Os textos que valem são o [LICENSE](LICENSE) (a AGPL-3.0) e o [NOTICE](NOTICE) (os termos
adicionais). As versões até a 2.24.0 foram publicadas sob a licença anterior (MIT com
cláusula de atribuição), que continua valendo para elas. As bibliotecas em `vendor/`
(CodeMirror, xterm.js, Codicons, Seti) mantêm as próprias licenças, que estão nas pastas
delas.

**Como citar.** Em trabalhos acadêmicos, artigos ou apresentações, use o botão *Cite this
repository* do GitHub ([CITATION.cff](CITATION.cff)) ou:

> ALVES, Michel. **vsx**: ambiente de programação no navegador, pensado para o celular.
> 2026. Disponível em: <https://github.com/x3x31/vsx>.

## In English

**vsx** is a free, mobile-first coding environment that runs in the browser. It puts a
GitHub repository editor, a real Linux terminal (in the user's own GitHub Codespace) and
an AI coding agent ([OpenCode](https://opencode.ai)) on a phone, with nothing to install
and no cost beyond GitHub's free tiers. Michel Alves created it in 2026 for his class 3º ano INFV3A
(Computer Technician course, Escola Estadual Professor Abel Freire Coelho, Brazil), where
not every student had a computer, so that they could still learn to code and ship real
projects. Anyone can use it at
<https://x3x31.github.io/vsx/>. Anyone can also fork it: a fork on GitHub Pages works with
zero configuration.

vsx is licensed under the **GNU AGPL-3.0-or-later**, with additional attribution terms
(section 7): copies and modified versions, including ones offered over a network, must
keep the same license, publish their source code and credit **Michel Alves** as the
creator of the original vsx, in the README and somewhere visible in the user interface.
The projects you write with vsx are yours, and the examples in `exemplos/` are under
MIT No Attribution. For a commercial license, contact the author at
<https://github.com/x3x31>. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
