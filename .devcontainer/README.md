# Codespace do vsx

É deste `.devcontainer/` que nasce o Codespace de cada aluno, quando ele clica em
**OpenCode → No meu Codespace** no vsx. Ninguém precisa abrir este repositório.

- `setup.sh` roda uma vez, na criação, e instala o OpenCode (`OPENCODE_VERSION`).
- `start.sh` roda a cada vez que o Codespace liga: sobe a ponte (`server/index.js`) na
  porta 4173 e torna essa porta pública.

A porta é pública para o vsx (no GitHub Pages) alcançá-la, mas a ponte só atende quem
mandar o token do GitHub do **dono do Codespace**. O log fica em `/tmp/vsx.log`.

Se o vsx disser que a ponte não respondeu: abra o Codespace no navegador, confira na
aba **Ports** se a 4173 está como **Public** e rode `bash .devcontainer/start.sh`.
