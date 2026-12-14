# Guia do aluno: vsx

O vsx é um mini VS Code no navegador: editor dos seus repositórios do GitHub, um terminal
de verdade e o **OpenCode** (um assistente de IA). Tudo roda no seu Codespace, na nuvem:
você não precisa instalar nada no seu aparelho.

Prefere com imagens? Veja o [manual do aluno em PDF](https://x3x31.github.io/vsx/docs/manual-do-aluno.pdf).

## 1. Entrar

1. Abra <https://x3x31.github.io/vsx/>.
2. Na janela do passo 1, clique em **Conectar com GitHub** e depois em **Authorize** no GitHub.
   O vsx pede duas permissões: seus repositórios (para editar) e Codespaces (para ligar o
   OpenCode para você).
3. De volta ao vsx, a janela do passo 2 mostra os seus repositórios: escolha um ou crie outro.

### No celular

A tela é uma coluna: Repositórios, Arquivos, editor e terminal. Ela funciona como uma
sanfona: ao rolar para baixo, o painel que sai da tela se dobra e vira um botão na faixa
logo abaixo da barra superior; ao voltar ao topo, ele se desdobra. Tocar num repositório
dobra a lista e mostra os arquivos; tocar num arquivo dobra os dois e leva ao editor. Para
reabrir um painel, toque no botão dele na faixa. Assim que o título de um painel passa por
baixo da barra, ele já entra na faixa, e só sai quando o título volta a aparecer ou quando
você toca nele. O editor aparece como o nome do arquivo aberto (com um ponto laranja se não
estiver salvo).

Embaixo acontece o mesmo ao contrário: enquanto o título de um painel (editor,
**Terminal** e **OpenCode**, com o Codespace ligado) está atrás da faixa fixa do rodapé, ou mais abaixo, ele aparece
nela, e um toque leva até lá. A faixa some enquanto você digita.

Para ampliar um painel, toque no **nome** dele, no título (**Repositórios**, **Arquivos**,
**Editor**, **Terminal**) ou nas faixas: ele ocupa toda a tela entre a barra de cima e a de
baixo. Outro toque no título devolve o tamanho de antes.

Enquanto o OpenCode trabalha, a aba dele e o botão nas faixas mostram um anel girando, e o
botão de parar (■) fica vermelho: toque nele para interromper.

Para mudar o tamanho de um painel, segure o botão com tracinhos na divisória entre dois
painéis e arraste. Dois toques rápidos nele voltam ao tamanho padrão.

Na aba **OpenCode**, você pode rolar para cima para reler a conversa sem ser puxado de volta
quando chega mensagem nova. Toque no botão com a seta para baixo para voltar ao fim; o ponto
verde nele avisa que chegou algo novo.

Quando o OpenCode precisa de uma escolha sua, a pergunta abre numa janela por cima da tela,
em qualquer aba. Toque na alternativa (embaixo de cada uma aparece a explicação) e em
**Responder**. Se quiser pensar antes, toque em **Responder depois**: no chat fica o aviso
com o botão **Ver a pergunta**, e o OpenCode espera a sua resposta.

Puxar a tela para baixo só recarrega o vsx quando você começa o gesto na barra fixa do
topo. No meio do código, do terminal ou da conversa, puxar só mostra um brilho: nada
recarrega e nada do que você digitou se perde.

Se você ainda não conectou, tocar na lista de repositórios abre a janela para conectar ao
GitHub. Com o Codespace desligado, o **Terminal** fica recolhido embaixo da tela: tocar nele
abre a janela para ligar. A aba **OpenCode** aparece ao lado quando você liga o Codespace com
o OpenCode escolhido.

Para sair da sua conta, toque no seu nome → **Sair**. No celular, a janela que aparece em
seguida tem o botão **Fechar o vsx**, que fecha o aplicativo instalado (se o celular não
deixar, aparece um aviso de que você já pode fechá-lo).

### Versão nova

Quando sai uma versão nova do vsx, aparece um **ponto verde** no botão da sua conta (no
canto de cima). Toque nele: o menu mostra a versão que você está usando e a opção
**Atualizar para a versão…**, que baixa a versão nova e limpa o cache do aparelho.

### Instalar como aplicativo

O vsx também pode ficar na tela inicial, como um aplicativo. No Android (Chrome), menu
**⋮** → **Instalar app**. No iPhone/iPad (Safari), **Compartilhar** → **Adicionar à Tela de
Início**. Ele abre em tela cheia e a interface fica guardada no aparelho, mas o login, o
terminal e a IA continuam precisando de internet.

## 2. Editar sem o OpenCode

1. Clique num repositório e depois num arquivo.
2. Edite e salve com **Ctrl+S** (ou o botão **Salvar**, que fica laranja quando há algo
   para salvar).
3. Clique em **Commit & Push**, escreva o que mudou e clique em **Enviar**.

### Local: usar sem conta

Ao abrir, o vsx mostra três janelas, uma depois da outra: conectar ao GitHub, abrir um
repositório e ligar o Codespace. Nenhuma é obrigatória: em **Agora não**, você usa o **Local**, um projeto com um
`index.html`, um `style.css` e um `script.js` de exemplo. Dá para criar (**＋** em Arquivos),
editar e executar sem conta e sem o Codespace.

Para organizar, toque no botão de **pasta**, ao lado do **＋**, e escreva o nome dela. O **＋** que
aparece na linha da pasta cria um arquivo ali dentro.

Ao abrir um repositório, aparecem os arquivos dele, e os de **Local** ficam guardados. Toque no **✕** ao
lado do nome do repositório (ou em **Local**) para fechá-lo e ter os seus arquivos de volta.

Os arquivos de **Local** ficam só neste aparelho e somem se você limpar os dados do navegador.
Para guardá-los no GitHub, toque em **Commit & Push**: o vsx pede para conectar, cria um repositório e envia os
arquivos. Pastas vazias não vão: o GitHub só guarda pastas que têm algum arquivo.

### Executar HTML e JavaScript

Com o Codespace desligado, os arquivos `.html` e `.js` têm o botão **Executar**, em cima do
editor. Ele roda o que está na tela, mesmo sem salvar:

- **HTML**: a página abre em tela cheia, com o CSS, o JavaScript e as imagens do repositório.
- **JavaScript**: abre uma tela de **Console** com o que o `console.log` imprime e os erros.

Para fechar, toque na **logo do vsx**, embaixo à direita, ou use o voltar do celular. O que
o programa guarda no `localStorage` vale só durante a execução, e módulos que importam
outros arquivos (`import ... from "./arquivo.js"`) não funcionam nela: para isso, publique o
site. Com o Codespace ligado, o botão some nos repositórios (use o terminal) e continua em **Local**.

### Sua conta

Clique no seu nome, no canto da barra superior:

- **Ter o meu próprio vsx**: faz um fork do vsx na sua conta do GitHub e o publica no
  GitHub Pages, em `https://seu-usuario.github.io/vsx/`. Ele funciona sem configurar nada (o
  login passa pelo vsx original, que pede a sua confirmação) e você pode mudar o que quiser.
  Se o fork já existe, o vsx só confere a publicação.
- **Manual do aluno**: abre o manual, para ler na tela ou baixar em PDF.
- **Sair**: desconecta a sua conta do GitHub deste navegador.

### Criar um repositório

No painel **Repositórios**, clique em **＋**. Escreva o nome (espaços viram hífen), escolha
**Público** ou **Privado** e clique em **Criar**. Ele já nasce com um README e abre no editor.

### Publicar o site no GitHub Pages

Com o repositório aberto, clique em **Publicar**, na barra superior, ao lado de **Salvar** e
**Sincronizar** (no celular, o ícone de globo). Ele fica verde quando o site está no ar:

- **Quem pode ver**: **Público** (qualquer pessoa vê o código) ou **Privado** (só você e
  quem você convidar). O vsx pede confirmação antes de mudar.
- **Site no GitHub Pages**: **Publicar no GitHub Pages** põe o site no ar em cerca de um
  minuto, num endereço como `https://seu-usuario.github.io/nome-do-repositorio/`. Depois
  aparecem **Abrir**, **Copiar link** e **Compartilhar** (no celular, abre o menu de
  compartilhar do aparelho). Cada **Commit & Push** atualiza o site sozinho. **Tirar do ar**
  desliga o site sem apagar o código.
- O site abre pelo `index.html` da raiz do repositório.
- No plano gratuito do GitHub, só repositórios **públicos** podem ter site.
- Repositório de outra conta, em que você só colabora: o GitHub não deixa publicar nem
  mudar quem pode ver. Clique em **Passo a passo para o dono do repositório** e mostre ao
  dono: ele ensina a tornar o repositório público e a publicar o site no GitHub Pages, com
  um link para cada página do GitHub.

## 3. Ligar o terminal e a IA

1. No passo 3, ao abrir o vsx, ou no botão **Ligar o Codespace**, no topo, a janela vem com
   o **OpenCode** já escolhido: clique em **Ligar**. Quer outra IA? Abra **Escolher outra IA**: Claude Code,
   Gemini CLI, Codex, GitHub Copilot CLI ou só o terminal.
2. O vsx liga o seu Codespace, um computador na nuvem da sua conta do GitHub: você não
   instala nada no seu aparelho. Na primeira vez ele é criado, o que leva alguns minutos;
   depois liga em menos de um minuto. Enquanto isso o botão do topo mostra **Codespace:
   ligando…**, e você pode continuar editando.
3. Quando o Codespace liga, o vsx digita sozinho, no terminal, o comando que instala a IA
   escolhida (só na primeira vez) e a abre. Com o OpenCode, a aba **OpenCode** abre quando
   ele fica pronto.
4. Na aba **Terminal**, embaixo, você tem um terminal de verdade, como o do VS Code. Rode
   `git status`, `npm install`, `npm test`... No celular, enquanto a aba Terminal está à
   vista, uma barra com Esc, Tab, Ctrl+C e as setas fica presa embaixo da tela, acima do
   teclado.

## 4. Usar o OpenCode

1. Se precisar instalar à mão, o comando é:

   ```bash
   curl -fsSL https://opencode.ai/v2/install | bash
   ```

2. Abra o seu repositório e use o OpenCode de um destes jeitos:
   - na aba **OpenCode**, escrevendo o que quer, por exemplo
     `Leia o README.md e resuma em 3 pontos.` ou `Corrija o erro de digitação no index.html.`
     Quando ele pedir permissão para alguma ação, aprove ou recuse;
   - ou digitando `opencode` no terminal, para a tela do próprio OpenCode.
3. O OpenCode já funciona com modelos gratuitos. Para usar a sua conta de IA, clique em
   **IA**, na aba OpenCode:
   - **GitHub Copilot** (gratuito para quem tem o GitHub Education): clique em
     **Entrar com o GitHub Copilot**, abra a página indicada e cole o código que aparece.
   - Outros provedores: escolha na lista e cole a sua chave de API.

As alterações aparecem no editor e na lista **Alterações**. Para enviar, use
**Commit & Push**.

## 5. Ao terminar

Clique em **Codespace: ligado** → **Desligar o Codespace**. Se você esquecer, ele desliga
sozinho depois de 30 minutos parado. O plano gratuito do GitHub dá cerca de 60 horas por
mês de Codespace, então vale desligar. O que você instalou (o OpenCode, por exemplo)
continua lá na próxima vez.

## Problemas comuns

| O que aconteceu | O que fazer |
| --- | --- |
| “ainda não tem permissão para Codespaces” | Clique no seu nome → **Sair**, conecte de novo e aceite a permissão Codespaces |
| “a ponte não respondeu” | Abra o Codespace, confira na aba **Ports** se a 4173 está **Public** e rode `bash .devcontainer/start.sh restart` |
| “O OpenCode ainda não está instalado” | Na aba **Terminal**, digite `curl -fsSL https://opencode.ai/v2/install \| bash` |
| “O OpenCode parou antes de terminar” | Ele parou sozinho (o motivo aparece depois dos dois-pontos, quando ele diz). Mande a mensagem de novo; se repetir, troque o modelo ou toque em **＋** para uma sessão nova |
| A lista de modelos da aba OpenCode está vazia | Clique em **IA**, na aba OpenCode, e conecte uma conta |
| “Esta ponte pertence a outra conta” | Você entrou no vsx com outra conta do GitHub. Saia e entre com a sua |
