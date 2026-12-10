# Guia do aluno: vsx

O vsx é um mini VS Code no navegador: editor dos seus repositórios do GitHub, um terminal
de verdade e o **OpenCode** (um assistente de IA). Tudo roda no seu Codespace, na nuvem:
você não precisa instalar nada no seu aparelho.

## 1. Entrar

1. Abra <https://x3x31.github.io/vsx/>.
2. Clique em **Conectar com GitHub** e depois em **Authorize** no GitHub.
   O vsx pede duas permissões: seus repositórios (para editar) e Codespaces (para ligar o
   OpenCode para você).
3. Você volta para o vsx com o seu nome no topo e a lista dos seus repositórios.

## 2. Editar sem o OpenCode

1. Clique num repositório e depois num arquivo.
2. Edite e salve com **Ctrl+S** (ou o botão **Salvar**).
3. Clique em **Commit & Push**, escreva o que mudou e clique em **Enviar**.

## 3. Ligar o Codespace e usar o terminal

1. Clique em **Codespace: desligado**, no topo, e depois em **Ligar o Codespace**. O
   Codespace é um computador na nuvem da sua conta do GitHub: você não instala nada no seu
   aparelho. Na primeira vez o vsx cria o Codespace, o que leva alguns minutos; depois ele
   só liga o que já existe. Espere aparecer **Codespace: ligado**.
2. Na aba **Terminal**, embaixo, você tem um terminal de verdade, como o do VS Code. Rode
   `git status`, `npm install`, `npm test`... No celular aparece uma barra com Esc, Tab,
   Ctrl+C e as setas.

## 4. Instalar e usar o OpenCode

1. No terminal, digite:

   ```bash
   curl -fsSL https://opencode.ai/v2/install | bash
   ```

   e espere terminar (cerca de um minuto). Só na primeira vez.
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
| “ainda não tem permissão para Codespaces” | Clique em **Sair**, conecte de novo e aceite a permissão Codespaces |
| “a ponte não respondeu” | Abra o Codespace, confira na aba **Ports** se a 4173 está **Public** e rode `bash .devcontainer/start.sh restart` |
| “O OpenCode ainda não está instalado” | Na aba **Terminal**, digite `curl -fsSL https://opencode.ai/v2/install \| bash` |
| A lista de modelos da aba OpenCode está vazia | Clique em **IA**, na aba OpenCode, e conecte uma conta |
| “Esta ponte pertence a outra conta” | Você entrou no vsx com outra conta do GitHub. Saia e entre com a sua |
