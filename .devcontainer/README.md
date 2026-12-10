# Codespace do vsx

É deste `.devcontainer/` que nasce o Codespace de cada aluno, quando ele clica em
**Codespace: desligado → Ligar o Codespace** no vsx. Ninguém precisa abrir este repositório.

- A imagem é a padrão do GitHub Codespaces (`universal:2`), que fica em cache nos servidores
  do GitHub e por isso cria o Codespace mais rápido. Ela já traz Node.js, Python, git e o
  GitHub CLI. Nada é instalado na criação: o aluno instala o OpenCode no terminal do vsx.
- `start.sh` roda a cada vez que o Codespace liga: atualiza esta cópia do vsx
  (`git pull --ff-only`), sobe a ponte (`server/index.js`) na porta 4173 e inicia o vigia
  `public-port.sh`.
- O Codespace encerra o que o `start.sh` deixa rodando quando ele termina; por isso a
  ponte e o vigia sobem com `nohup setsid`. O `node` vem do nvm da imagem e é procurado
  pelo caminho completo.
- `public-port.sh` mantém a porta 4173 pública: o Codespace às vezes a volta para privada
  minutos depois (visto quando o OpenCode abre a porta dele), e o terminal cairia. Ele
  confere a cada 15 s e corrige.

A porta é pública para o vsx (no GitHub Pages) alcançá-la, mas a ponte só atende quem
mandar o token do GitHub do **dono do Codespace**. O log fica em `/tmp/vsx.log`.

Se o vsx disser que a ponte não respondeu: abra o Codespace no navegador, confira na
aba **Ports** se a 4173 está como **Public** e rode `bash .devcontainer/start.sh restart`.
