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
2. Escolha **No meu Codespace**. Na primeira vez o vsx cria um Codespace na sua conta e isso
   leva alguns minutos; depois ele só liga o que já existe. Espere aparecer
   **OpenCode: ligado**.
3. **Só na primeira vez**, entre com a sua conta de IA:
   1. Na janela do OpenCode, clique em **Abrir o Codespace no navegador**.
   2. No terminal que aparece embaixo, rode:

      ```bash
      opencode auth login
      ```

      e siga as instruções. Quem tem o GitHub Education pode escolher **GitHub Copilot**,
      que é gratuito para estudantes.
   3. Depois rode `bash .devcontainer/start.sh restart` e feche a aba do Codespace.
4. De volta ao vsx, abra o seu repositório e escreva no terminal, por exemplo:
   - `Leia o README.md e resuma em 3 pontos.`
   - `Corrija o erro de digitação no index.html.`

   Quando o OpenCode pedir permissão para alguma ação, aprove ou recuse. As alterações
   aparecem no editor e na lista **Alterações**. Para enviar, use **Commit & Push**.

## 4. Ao terminar

Clique em **OpenCode: ligado** → **Desligar o Codespace**. Se você esquecer, ele desliga
sozinho depois de 30 minutos parado. O plano gratuito do GitHub dá cerca de 60 horas por
mês de Codespace, então vale desligar.

## Usar no seu próprio computador (opcional)

Se você já tem Node.js 20+, git e o OpenCode instalados:

```bash
npx -y github:x3x31/vsx
```

Deixe o terminal aberto e, no vsx, escolha **OpenCode → Neste computador**. Se o navegador
perguntar se o site pode acessar dispositivos da rede local, permita.

## Problemas comuns

| O que aconteceu | O que fazer |
| --- | --- |
| “ainda não tem permissão para Codespaces” | Clique em **Sair**, conecte de novo e aceite a permissão Codespaces |
| “a ponte não respondeu” | Abra o Codespace, confira na aba **Ports** se a 4173 está **Public** e rode `bash .devcontainer/start.sh restart` |
| A lista de modelos do terminal está vazia | Falta o `opencode auth login` (passo 3.3) |
| “Esta ponte pertence a outra conta” | Você entrou no vsx com outra conta do GitHub. Saia e entre com a sua |
