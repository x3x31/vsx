# Guia do aluno: vsx

O vsx é um editor dos seus repositórios do GitHub que abre no navegador, com o **OpenCode**
(um assistente de IA) no terminal. Você não precisa instalar nada.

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

## 3. Ligar o OpenCode

1. Clique em **OpenCode: desligado**, no topo.
2. Clique em **Ligar o OpenCode**. Ele roda num Codespace, um computador na nuvem da sua
   conta do GitHub, e você não instala nada. Na primeira vez o vsx cria o Codespace e isso
   leva alguns minutos; depois ele só liga o que já existe. Espere aparecer
   **OpenCode: ligado**.
3. O OpenCode já funciona com modelos gratuitos. Se quiser usar a sua conta de IA, clique
   em **IA**, no terminal:
   - **GitHub Copilot** (gratuito para quem tem o GitHub Education): clique em
     **Entrar com o GitHub Copilot**, abra a página indicada e cole o código que aparece.
   - Outros provedores: escolha na lista e cole a sua chave de API.
4. Abra o seu repositório e escreva no terminal, por exemplo:
   - `Leia o README.md e resuma em 3 pontos.`
   - `Corrija o erro de digitação no index.html.`

   Quando o OpenCode pedir permissão para alguma ação, aprove ou recuse. As alterações
   aparecem no editor e na lista **Alterações**. Para enviar, use **Commit & Push**.

### Comandos no terminal

O terminal também roda comandos, como `git status`, `npm install` ou `npm test`. Eles rodam
no Codespace, na pasta do seu repositório, e não ocupam espaço no celular. Para um comando
que o vsx não reconhece, comece a linha com `$`.

## 4. Ao terminar

Clique em **OpenCode: ligado** → **Desligar o Codespace**. Se você esquecer, ele desliga
sozinho depois de 30 minutos parado. O plano gratuito do GitHub dá cerca de 60 horas por
mês de Codespace, então vale desligar.

## Problemas comuns

| O que aconteceu | O que fazer |
| --- | --- |
| “ainda não tem permissão para Codespaces” | Clique em **Sair**, conecte de novo e aceite a permissão Codespaces |
| “a ponte não respondeu” | Abra o Codespace, confira na aba **Ports** se a 4173 está **Public** e rode `bash .devcontainer/start.sh restart` |
| “O OpenCode não está instalado aqui” (raro: o Codespace já o instala) | Digite no terminal `curl -fsSL https://opencode.ai/v2/install \| bash` |
| A lista de modelos do terminal está vazia | Clique em **IA**, no terminal, e conecte uma conta |
| “Esta ponte pertence a outra conta” | Você entrou no vsx com outra conta do GitHub. Saia e entre com a sua |
