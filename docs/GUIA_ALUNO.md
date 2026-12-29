# Guia do aluno: vsx

O vsx é um mini VS Code no navegador. Você escreve e executa código no próprio aparelho, cria
bancos de dados e guarda tudo no GitHub. Se quiser, liga também um terminal de verdade e o
**OpenCode** (um assistente de IA), que rodam no seu Codespace, na nuvem.

Prefere com imagens? Veja o [manual do aluno em PDF](https://x3x31.github.io/vsx/docs/manual-do-aluno.pdf).

## 1. Entrar

1. Abra <https://x3x31.github.io/vsx/>.
2. Em **Repositórios**, toque em **Toque aqui para conectar ao GitHub**. Na janela do
   passo 1, toque em **Conectar com GitHub** e, no GitHub, em **Authorize**.
   O vsx pede duas permissões: seus repositórios (para editar) e Codespaces (para ligar o
   OpenCode para você).
3. De volta ao vsx, a janela do passo 2 mostra os seus repositórios: escolha um ou crie outro.
   O passo 3 é ligar o Codespace. Em **Agora não**, você pula o passo.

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

O botão **voltar** do celular fecha uma coisa de cada vez: primeiro a janela ou o menu aberto,
depois a tela de execução ou do banco de dados. Sem nada aberto, ele pergunta se você quer sair
do vsx. Só depois de sair é que volta para a página anterior.

Sem internet, editar, executar e usar o banco de dados continuam funcionando em **Local**. O que
precisa dela, como enviar, publicar e usar a IA, mostra um aviso.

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

1. Clique num repositório e depois num arquivo. Para renomear ou remover um arquivo ou uma
   pasta, segure o dedo sobre ele (no computador, clique com o botão direito).
2. Edite e salve com **Ctrl+S** (ou o botão **Salvar**, que fica laranja quando há algo
   para salvar).
3. Clique em **Commit & Push**, escreva o que mudou e clique em **Enviar**.

### Local: usar sem conta

O vsx abre direto, sem pedir nada: enquanto você não conecta ao GitHub, usa o **Local**, que funciona
sem conta e sem o Codespace. Dentro dele, cada pasta é um **projeto**: o `Projeto1` já vem com um
`index.html`, um `style.css` e um `script.js` de exemplo.

- **Criar um projeto**: o **＋** na linha **Local**.
- **Criar um arquivo**: o **＋** na linha do projeto (ou de uma pasta dele).
- **Criar uma pasta**: o ícone de pasta, no título de **Arquivos**; escolha onde ela fica.
- **Renomear ou remover**: segure o dedo sobre o arquivo ou a pasta.

Ao abrir um repositório, aparecem os arquivos dele, e os de **Local** ficam guardados. Toque no **✕** ao
lado do nome do repositório (ou em **Local**) para fechá-lo e ter os seus arquivos de volta.

Os arquivos de **Local** ficam só neste aparelho e somem se você limpar os dados do navegador.
Para guardá-los no GitHub, toque em **Commit & Push**: o vsx pede para conectar e envia
cada projeto para um repositório. Pastas vazias não vão: o GitHub só guarda pastas que têm algum arquivo.

### Executar

Com o Codespace desligado, o botão **Executar** aparece sobre o código. Ele roda o que está na
tela, mesmo sem salvar:

- **Páginas** (`.html`) abrem em tela cheia, com o CSS, o JavaScript e as imagens do projeto.
- **Programas** mostram o que imprimem e os erros. Se o programa pedir um valor, escreva e toque
  em **Enviar**. Se ele não terminar, toque em **Parar**.

Para fechar, toque na **logo do vsx**, embaixo à direita, ou use o voltar do celular. O que o
programa grava em arquivos fica guardado no projeto; o que uma página guarda no `localStorage`
vale só durante a execução. Com o Codespace ligado, o botão some nos repositórios (use o
terminal) e continua em **Local**.

### Linguagens

No menu da sua conta, **Linguagens** mostra o que dá para executar no próprio aparelho:

| | |
| --- | --- |
| Já vêm prontas | HTML, JavaScript, Portugol (Portugol Studio e VisuAlg) e SVG |
| Para instalar | Python, SQL, TypeScript e React, Lua, PHP e Ruby |
| No terminal do Codespace | Java, C, C++, C#, Go e Rust |

Você instala uma vez, e depois a linguagem funciona até sem internet. Se abrir um arquivo de uma
linguagem que falta, aparece **Instalar** no lugar do **Executar**.

### Exemplos

No mesmo menu, **Exemplos** tem projetos comentados em cada linguagem: condicionais, laços de
repetição, um projeto completo e banco de dados. Toque em **Baixar**: o projeto vai para
**Local**, já aberto. Baixar de novo cria outra pasta e não mexe no que você mudou.

### Banco de dados

Crie um arquivo com final `.db` (ou `.sqlite`), como `banco/escola.db`, e toque nele. A tela do
banco tem três painéis:

- **Tabelas**: toque numa tabela para ver os campos, e num campo para ver os detalhes. A chave
  dourada é a primária, e a roxa é a estrangeira. O **▷** mostra os registros.
- **SQL**: escreva os comandos e toque em **Executar** (ou **Ctrl+Enter**). O relógio traz de
  volta os 10 últimos scripts executados naquele banco.
- **Resultado**: diz se deu certo, quantas linhas mudaram, os registros do `SELECT` e, se houver
  erro, a linha e o motivo.

No celular, os três painéis ficam um embaixo do outro, como na tela principal. Ao rolar, o
nome do painel que passa por baixo da barra de cima vira um botão nela, e o painel que ainda está
mais abaixo aparece como botão na faixa do rodapé: toque para ir até ele. A árvore das tabelas
sai da tela quando você desce e volta quando você chega ao topo. O **Executar** sempre leva ao
**Resultado**, e abrir o teclado não muda o tamanho do SQL: a tela rola até o cursor.

O banco é guardado no projeto a cada execução. Se você usar `BEGIN`, só depois do `COMMIT`. Para
voltar ao vsx, toque na logo, embaixo à direita. Na primeira vez, a tela baixa o SQLite (400 KB).

### Sua conta

Clique no ícone da sua conta, no canto da barra superior. Além de **Linguagens** e **Exemplos**,
o menu tem:

- **Conectar no GitHub** ou **Desconectar do GitHub**: entra ou tira a sua conta deste aparelho.
- **Ligar o Codespace** ou **Desligar o Codespace**.
- **Ter o meu próprio vsx**: faz um fork do vsx na sua conta do GitHub e o publica no
  GitHub Pages, em `https://seu-usuario.github.io/vsx/`. Ele funciona sem configurar nada (o
  login passa pelo vsx original, que pede a sua confirmação) e você pode mudar o que quiser.
  Se o fork já existe, o vsx só confere a publicação.
- **Manual do aluno**: abre o manual, para ler na tela ou baixar em PDF.
- **Sair**: fecha o vsx. Se o Codespace estiver ligado, sugere desligá-lo; se o aparelho não é
  seu, marque também para desconectar a conta.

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

1. No passo 3, depois de escolher o repositório, ou no menu da sua conta (o ícone no topo),
   em **Ligar o Codespace**, a janela vem com
   o **OpenCode** já escolhido: clique em **Ligar**. Quer outra IA? Abra **Escolher outra IA**: Claude Code,
   Gemini CLI, Codex ou GitHub Copilot CLI. Para ter só o terminal, marque **Sem IA**.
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
| “ainda não tem permissão para Codespaces” | Clique no ícone da sua conta → **Desconectar do GitHub**, conecte de novo e aceite a permissão Codespaces |
| “a ponte não respondeu” | Abra o Codespace, confira na aba **Ports** se a 4173 está **Public** e rode `bash .devcontainer/start.sh restart` |
| “O OpenCode ainda não está instalado” | Na aba **Terminal**, digite `curl -fsSL https://opencode.ai/v2/install \| bash` |
| “O OpenCode parou antes de terminar” | Ele parou sozinho (o motivo aparece depois dos dois-pontos, quando ele diz). Mande a mensagem de novo; se repetir, troque o modelo ou toque em **＋** para uma sessão nova |
| A lista de modelos da aba OpenCode está vazia | Clique em **IA**, na aba OpenCode, e conecte uma conta |
| “Esta ponte pertence a outra conta” | Você entrou no vsx com outra conta do GitHub. Desconecte e entre com a sua |
| “Codespace com uma versão antiga do vsx” | Desligue o Codespace e ligue de novo: ele se atualiza ao ligar |
| O botão Executar não aparece | Num repositório, ele só aparece com o Codespace desligado. Com ele ligado, use o terminal |
