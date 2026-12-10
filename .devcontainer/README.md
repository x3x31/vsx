# Codespace do vsx

É deste `.devcontainer/` que nasce o Codespace de cada aluno, quando ele clica em
**Codespace: desligado → Ligar o Codespace** no vsx. Ninguém precisa abrir este repositório.

- A imagem é a padrão do GitHub Codespaces (`universal:2`), que fica em cache nos servidores
  do GitHub e por isso cria o Codespace mais rápido. Ela já traz Node.js, Python, git e o
  GitHub CLI. Nada é instalado na criação: o aluno instala o OpenCode no terminal do vsx.
- `start.sh` roda a cada vez que o Codespace liga: atualiza esta cópia do vsx
  (`git pull --ff-only`), sobe a ponte (`server/index.js`) na porta 4173 e torna essa porta
  pública.

A porta é pública para o vsx (no GitHub Pages) alcançá-la, mas a ponte só atende quem
mandar o token do GitHub do **dono do Codespace**. O log fica em `/tmp/vsx.log`.

Se o vsx disser que a ponte não respondeu: abra o Codespace no navegador, confira na
aba **Ports** se a 4173 está como **Public** e rode `bash .devcontainer/start.sh restart`.
