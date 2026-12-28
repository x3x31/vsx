---
aula: 13
titulo: MCP · usar servidores
sub: O protocolo que liga agentes a ferramentas de outros programas: servidores locais e remotos no OpenCode, nomes, permissões, custo de contexto e uma política para o projeto.
exemplo: mcp.ts | opencode.jsonc | docs/mcp.md
roda: sim
espera: Ferramenta: escola_provas\nFerramenta: escola_faltas\nescola_provas → dia 5\nescola_faltas: pergunta\nescola_faltas → Ana: 3 faltas
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é o **MCP** e o problema que ele resolve.
2. Distinguir **cliente** e **servidor**, e o que um servidor oferece.
3. Configurar servidores **locais** e **remotos** no OpenCode.
4. Controlar servidores com **permissões** e uma **política** no projeto.

# Explicação
## O problema das integrações
Na aula 12, a ferramenta `escola_provas` vive num plugin do **OpenCode**. E se você usar outro editor? Ou um chatbot? Teria de refazer a ferramenta para cada um.

Com 3 programas de IA e 3 serviços, são 9 integrações. Com 10 e 10, são 100.
||| >
> [!goal] A solução
> Um **padrão**: cada serviço é feito **uma vez**, e qualquer programa que conheça o padrão usa. É a ideia de uma tomada ou de uma porta USB.

## O que é o MCP
O **MCP** (*Model Context Protocol*) é um **padrão aberto** que liga programas de IA a ferramentas e dados.
- O **cliente** é o programa do agente: o OpenCode;
- O **servidor** é o programa que oferece ferramentas: a escola, a documentação, o GitHub.

Eles conversam com **mensagens JSON**: *que ferramentas você tem?* (`tools/list`), *rode esta* (`tools/call`).
||| >>
<img class="shot" src="img/mcp.svg" alt="Três clientes, OpenCode, outro editor e um chatbot, ligados pelo MCP a três servidores: escola, local; context7, remoto, de documentação; e github, remoto, de issues e PRs. Um servidor feito uma vez serve a qualquer cliente">

## O que um servidor oferece
- **Ferramentas** (*tools*): ações que o modelo chama, como na aula 12;
- **Recursos** (*resources*): dados para **ler**, cada um com um endereço (URI), como um arquivo ou uma tabela;
- **Prompts**: modelos de pedido. No OpenCode, viram **comandos**: o prompt `revisar` do servidor `escola` vira `/escola:revisar`.
||| >
> [!tip] Na prática
> A maioria dos servidores oferece só **ferramentas**. É delas que esta aula trata.

## Local ou remoto
Um servidor **local** é um programa que roda **no seu computador**: o OpenCode o inicia e conversa com ele pela entrada e saída do programa.

Um servidor **remoto** roda **na internet**: o OpenCode conversa com ele por **HTTP**, como um site. Muitos pedem **login**.
||| >
> [!goal] Compare
> - **Local**: vê os seus arquivos; você instala e atualiza
> - **Remoto**: nada para instalar; os seus pedidos **saem** do computador

## Configurar um servidor local
Os servidores ficam no `opencode.jsonc`, em **`mcp.servers`**. Cada um tem um **nome** (aqui, `escola`) e:
- **type** `local`;
- **command**: o programa e os seus argumentos, numa lista;
- **environment**: variáveis de ambiente para o servidor.

A próxima aula cria esse `mcp/servidor.ts`.
||| >>
{{codigo:opencode.jsonc:1-13}}

## Configurar um servidor remoto
- **type** `remote` e a **url** do servidor;
- **headers**: cabeçalhos HTTP, como uma **chave** de acesso.

`{env:CONTEXT7_API_KEY}` lê a chave de uma variável de ambiente: o segredo fica no `.env`, **nunca** no arquivo de configuração (aula 9).
||| >>
{{codigo:opencode.jsonc:14-23}}

## Pela linha de comando
O OpenCode também acrescenta servidores pelo terminal, e mostra se estão conectados. Para servidores com **login** (OAuth), `opencode mcp auth` abre o navegador.

Na conversa, `/mcps` mostra os servidores e conecta, desconecta ou faz o login.
||| >
```bash
# remoto
opencode mcp add context7 \
  --url https://mcp.context7.com/mcp
# local: o comando depois do --
opencode mcp add escola \
  -- node mcp/servidor.ts
# quais estão ligados
opencode mcp list
# login no servidor
opencode mcp auth github
```

## O nome das ferramentas
O OpenCode junta o nome do **servidor** e o da **ferramenta**: `provas`, do servidor `escola`, vira **`escola_provas`**. Assim, duas ferramentas `buscar` de servidores diferentes não se confundem.

Por padrão, o modelo chama as ferramentas de um servidor **por código** (o *Code Mode*), em vez de ver todas numa lista. `"codemode": false` mostra as ferramentas direto na lista.
||| >
> [!tip] Caracteres
> Espaços e pontos viram `_`: o servidor `context 7` vira `context_7`.

## Permissões
Cada ferramenta de MCP é uma **ação** com o nome final: `escola_faltas`. O `*` pega todas as de um servidor: `escola_*`. A **última** regra que combina vence.

Aqui, a escola é liberada, **menos** as faltas, que são dado pessoal: o OpenCode pergunta antes. Uma regra **deny** esconde a ferramenta **sem desconectar** o servidor.
||| >>
{{codigo:opencode.jsonc:26-36}}

## Cada servidor custa contexto
O nome, a descrição e o formato da entrada de **cada** ferramenta vão para o modelo. Um servidor com 40 ferramentas gasta tokens em todo pedido e confunde a escolha (aula 3).

Acrescente só os servidores de que **precisa**. Para desligar um sem apagar a configuração: `"disabled": true`.
||| >
> [!fora] Menos é mais
> - Um servidor por necessidade **real**
> - Nada de "pode ser útil um dia"
> - O OpenCode já lê arquivos e roda comandos: não precisa de servidor para isso

## Segurança
Um servidor MCP é **código de terceiros**: o local roda no seu computador; o remoto recebe os seus pedidos. E o texto que uma ferramenta devolve pode trazer uma **prompt injection** (aula 9).
- Use servidores de fontes **confiáveis** e com o código aberto;
- Dê o **menor privilégio**: chaves só de leitura, `ask` para o que for sensível;
- Segredos só por `{env:...}`.
||| >
> [!fora] Nunca
> - Instalar um servidor só porque apareceu numa lista
> - Chave com poder de apagar "para não dar erro"
> - Mandar dados pessoais a um remoto sem saber para onde vão

## Uma política no projeto (1/2)
Como na aula 9, escreva a regra: o arquivo `docs/mcp.md` diz **quais** servidores o projeto usa, **por quê** e **que dados** eles recebem.

Um servidor novo entra por **revisão**, como código.
||| >>
{{codigo:docs/mcp.md:1-11}}

## Uma política no projeto (2/2)
O remoto diz o que **sai** do computador. E a lista dos **recusados** evita que a mesma discussão volte a cada semana.
||| >>
{{codigo:docs/mcp.md:13-23}}

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **MCP** | padrão que liga programas de IA a ferramentas |
| **Cliente** | o programa do agente: o OpenCode |
| **Servidor** | o programa que oferece ferramentas |
| **Recurso (resource)** | dado para ler, com um endereço (URI) |
| **Prompt do servidor** | modelo de pedido: vira comando |
| **Code Mode** | o modelo usa as ferramentas por código |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Local** | roda no seu computador |
| **Remoto** | roda na internet, por HTTP |
| **mcp.servers** | onde ficam os servidores na configuração |
| **{env:NOME}** | lê uma variável de ambiente |
| **OAuth** | login num serviço sem passar a senha |
| **servidor_ferramenta** | o nome final: `escola_provas` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= O protocolo
Problema | cada programa, cada integração | N × M ;; MCP | padrão aberto | feito uma vez ;; Cliente e servidor | tools/list | tools/call
Oferece | ferramentas | recursos e prompts ;; Local | no seu computador | command ;; Remoto | na internet | url, headers
```

## A aula em um slide (2/2)
```scheme
= No OpenCode
Configuração | mcp.servers | {env:CHAVE} ;; Terminal | opencode mcp add | list, auth ;; Nome | servidor_ferramenta | escola_provas
Permissões | escola_* | ask no sensível ;; Contexto | cada ferramenta custa | disabled: true ;; Política | docs/mcp.md | revisão
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/7)
Uma **simulação** do MCP. O **servidor** é uma função que recebe um pedido com o **método** e responde. Para `tools/list`, a lista das ferramentas.
||| >>
{{codigo:5-17}}

## O coração do exemplo (2/7)
Para `tools/call`, o servidor olha o **nome** da ferramenta e os **argumentos**, e devolve o texto.
||| >>
{{codigo:18-28}}

## O coração do exemplo (3/7)
O **cliente** pergunta o que há e dá a cada ferramenta o nome com o do servidor: `escola_provas`.
||| >>
{{codigo:30-40}}

## O coração do exemplo (4/7)
As **permissões**, simplificadas: as faltas pedem `ask`, porque são dado pessoal; o resto, `allow`.
||| >>
{{codigo:42-48}}

## O coração do exemplo (5/7)
As duas chamadas que o modelo pede: as provas, sem argumentos, e as faltas da Ana.
||| >>
{{codigo:50-56}}

## O coração do exemplo (6/7)
Para cada chamada, o cliente confere a permissão. Com `ask`, o OpenCode pergunta a você; aqui, a resposta é sempre "sim".
||| >>
{{codigo:57-63}}

## O coração do exemplo (7/7)
Permitida a chamada, o cliente manda o `tools/call` ao servidor, com o nome e os argumentos, e mostra a resposta.
||| >>
{{codigo:64-72}}

# Exercício
## Parte 1 · MCP na prática (1/2)
Responda:

- a) Ferramenta, recurso ou prompt: *a tabela de turmas, só para ler* ___
- b) Local ou remoto: *um servidor que lê o banco `agenda.db` do projeto* ___
- c) O nome final da ferramenta `issues` do servidor `github` ___
||| >
> [!goal] Lembre
> - Ferramenta **age**; recurso é **lido**
> - Onde estão os **dados**?

## Parte 1 · MCP na prática (2/2)
Continue:

- d) Com as permissões do exemplo: `escola_provas`? E `escola_faltas`? ___
- e) Onde fica a chave do context7? Por que não no `opencode.jsonc`? ___
- f) Um colega quer 5 servidores "para ter". Dois motivos contra ___
||| >
> [!tip] Atenção
> Em **d)**, a **última** regra que combina vence.

## Parte 2 · Um servidor no seu projeto
No seu repositório, acrescente o servidor **context7** ao `opencode.jsonc` (com o `remote` do exemplo) e crie o `docs/mcp.md`. Faça o commit.

No OpenCode, rode `opencode mcp list` e pergunte algo sobre uma biblioteca do projeto. Veja se ele chamou uma ferramenta `context7_`. Anote no diário.
||| >>
```md
## Aula 13 · MCP
- O context7 conectou?
- Que ferramenta foi chamada?
- A resposta citou a versão
  certa da biblioteca?
```

# Desafio
## Notas: só com permissão negada
O servidor da escola ganhou a ferramenta `notas`, com as notas de cada aluno. A política do projeto diz que o agente **nunca** pode ver notas.

No exemplo do vsx, acrescente `notas` ao servidor e uma regra **deny** para ela: o cliente não pode nem chamar o servidor. No `opencode.jsonc`, acrescente a regra.

### Antes de entregar, confira
- [ ] Com **deny**, o servidor **não** recebe o pedido?
||| >
> [!tip] Pense
> - Em que **posição** a regra entra na lista?
> - O que o modelo recebe no lugar da resposta?
> - O que muda no `docs/mcp.md`?

{{proxima}}
