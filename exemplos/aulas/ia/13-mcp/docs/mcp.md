# Servidores MCP do projeto

Antes de acrescentar um servidor,
responda aqui e peça revisão.

## escola (local)
- O que faz: provas e faltas da
  agenda, só leitura.
- Por quê: o agente consulta a
  agenda sem usar o shell.
- Dados pessoais: faltas (ask).

## context7 (remoto)
- O que faz: documentação atual de
  bibliotecas.
- Por quê: o modelo não conhece as
  versões novas.
- Envia: só o nome da biblioteca e
  a pergunta. Chave no .env.

## Recusados
- "filesystem" de terceiros: o
  OpenCode já lê os arquivos.
