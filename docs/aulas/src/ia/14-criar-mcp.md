---
aula: 14
titulo: MCP · criar um servidor
sub: Como um servidor MCP conversa, como criar o seu com o SDK oficial em TypeScript e como protegê-lo, testá-lo e ligá-lo ao OpenCode.
exemplo: protocolo.ts | mcp/servidor.ts | mcp/banco.ts | agenda.sql | package.json
roda: sim
espera: 1 ← escola 1\.0\.0\n2 ← provas\n3 ← dias 3 e 12\n4 ← nenhuma prova\n5 ← isError: dias: inteiro de 1 a 60\n6 ← erro: método desconhecido
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar como um servidor MCP conversa: **JSON-RPC** pelo **stdio**.
2. Criar um servidor com o **SDK oficial**: `registerTool`, **zod** e o transporte stdio.
3. **Proteger** o servidor: entrada conferida, só leitura, parâmetros e limites.
4. **Testar** com o MCP Inspector e ligar o servidor ao OpenCode.

# Explicação
## Pedidos e respostas
O MCP usa o **JSON-RPC**: um jeito padrão de pedir, em JSON, que outro programa rode algo.
- O **pedido** tem um **id**, o **método** e os **parâmetros**;
- A **resposta** traz o **mesmo id** e o resultado, ou um erro.

Os métodos principais: `initialize` (a apresentação), `tools/list` (que ferramentas há) e `tools/call` (rode esta).
||| >
```json
{ "id": 3,
  "method": "tools/call",
  "params": {
    "name": "provas",
    "arguments": {
      "materia": "matemática",
      "dias": 30 } } }
```
```json
{ "id": 3,
  "result": {
    "content": [{ "type": "text",
      "text": "dias 3 e 12" }] } }
```

## O stdio
Um servidor **local** conversa pelo **stdio**, os canais de todo programa de terminal:
- **stdin** (entrada padrão): os **pedidos**;
- **stdout** (saída padrão): as **respostas**;
- **stderr** (saída de erro): o **log**.

Por isso, **nunca** use `console.log` num servidor stdio: ele mistura texto com as respostas. Use `console.error`.
||| >>
<img class="shot" src="img/stdio.svg" alt="O OpenCode manda os pedidos JSON ao servidor pelo stdin e recebe as respostas pelo stdout; o log do servidor sai pelo stderr, com console.error; um console.log no meio das respostas quebra o JSON e o cliente se perde">

## O projeto do servidor
O **SDK** (kit de desenvolvimento) oficial em TypeScript faz o JSON-RPC por você: você só descreve as ferramentas.

O `package.json` precisa de `"type": "module"`. O Node 22.18 ou mais novo roda o `.ts` direto. O banco é o **SQLite** que já vem no Node (`node:sqlite`).
||| >
```bash
npm install \
  @modelcontextprotocol/server zod
# cria o agenda.db
npm run banco
# liga o servidor (o OpenCode
# faz isso sozinho)
npm run mcp
```

## O servidor (1/8) · As importações
- **McpServer**: o servidor;
- **StdioServerTransport**: o **transporte**, que conversa pelo stdio;
- **z**: o **zod**, que descreve e confere a entrada;
- **DatabaseSync**: o SQLite do Node.
||| >>
{{codigo:mcp/servidor.ts:1-10}}

## O servidor (2/8) · Banco e nome
O banco abre com **`readOnly`**: só leitura. Mesmo que algo dê errado, o servidor **não consegue** apagar nem mudar dados. É o **menor privilégio**.

O caminho vem da variável `BANCO`, do `opencode.jsonc` da aula 13. O `??` usa `agenda.db` se ela não existir.
||| >>
{{codigo:mcp/servidor.ts:12-22}}

## O servidor (3/8) · A entrada com zod
O **zod** descreve a entrada com **limites**: a matéria é um texto de até 30 caracteres; os dias, um número **inteiro** de 1 a 60.

O SDK transforma isso no **JSON Schema** que o cliente vê (aula 12) e **confere** cada chamada antes de rodar a sua função.
||| >>
{{codigo:mcp/servidor.ts:24-28}}

## O servidor (4/8) · A consulta
A consulta é **preparada** uma vez, com `?` no lugar dos valores: os **parâmetros** (aula 9). A matéria nunca vira parte do SQL.

O `LIMIT 20` impede uma resposta enorme, que gastaria o contexto do modelo.
||| >>
{{codigo:mcp/servidor.ts:30-37}}

## O servidor (5/8) · A ferramenta
`registerTool` recebe o **nome** e a configuração: a **descrição** e a **entrada** (`inputSchema`), o zod do slide anterior.

Como sempre, a descrição diz o que a ferramenta faz, com os limites.
||| >>
{{codigo:mcp/servidor.ts:39-46}}

## O servidor (6/8) · A função
Depois da configuração, a **função** que roda a cada chamada. Ela recebe a entrada **já conferida**, separada em `materia` e `dias`, e roda a consulta.

O `as Linha[]` diz ao TypeScript o formato de cada linha do resultado.
||| >>
{{codigo:mcp/servidor.ts:47-53}}

## O servidor (7/8) · A resposta
A função devolve **content**: uma lista de **blocos**. Aqui, um bloco de texto. Há outros tipos, como imagens.
||| >>
{{codigo:mcp/servidor.ts:54-60}}

## O servidor (8/8) · Ligar
`connect` liga o servidor ao transporte stdio: daí em diante, ele espera os pedidos.

O aviso *escola: no ar* vai pelo **stderr**, com `console.error`. O `await` no topo do arquivo funciona porque o projeto é um **módulo** (`"type": "module"`).
||| >>
{{codigo:mcp/servidor.ts:62-67}}

## Testar com o Inspector
O **MCP Inspector** é uma página que faz o papel do cliente: lista as ferramentas e deixa você chamá-las à mão.
1. Rode o comando ao lado;
2. Na página que abrir, clique em **Connect**;
3. Na aba **Tools**, escolha `provas`, preencha e rode.

Teste também o que **não** deve passar: `dias` 0, uma matéria enorme.
||| >
```bash
npx @modelcontextprotocol/inspector \
  node mcp/servidor.ts
```

> [!goal] Depois, no OpenCode
> Com o `escola` no `opencode.jsonc` (aula 13), rode `opencode mcp list` e pergunte: *Quais provas de matemática tenho?*

## Um erro que o modelo lê
Com `dias` 0, o SDK **recusa** antes de a sua função rodar e devolve a resposta com **`isError: true`** e o motivo. O modelo lê e corrige, como na aula 12.

Dentro da sua função, faça o mesmo: um problema esperado (*matéria sem provas*) é um **texto claro**, não uma exceção.
||| >
```json
{ "content": [{ "type": "text",
    "text": "Input validation
      error: ... dias: Too
      small: expected number
      to be >=1" }],
  "isError": true }
```

## A tentativa de injeção
Testamos o servidor com a matéria `x'; DROP TABLE provas;--`. Com parâmetros, ela é só um **texto** a comparar: a resposta é *nenhuma prova*, e a tabela continua lá.

E, mesmo sem parâmetros, o `readOnly` impediria o `DROP`. São **camadas**: uma falha não basta para o estrago.
||| >
> [!goal] As camadas do servidor
> 1. **zod**: tipo e tamanho
> 2. **Parâmetros**: o texto não vira SQL
> 3. **readOnly**: não muda nada
> 4. **LIMIT**: resposta pequena

## Segurança do servidor
- **Menor privilégio**: só leitura, só as tabelas de que precisa;
- **Entrada conferida**: tipos, tamanhos e limites no zod;
- **Respostas**: sem dados pessoais nem segredos; erros sem detalhes internos;
- **Log** no stderr, sem dados pessoais;
- **Dependências** com versão definida no `package.json`.
||| >
> [!fora] Um servidor remoto
> Na internet, qualquer um pode chamar o servidor: precisa de **HTTPS**, **login** (OAuth) e **limite** de pedidos. Comece pelo local.

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **JSON-RPC** | pedir em JSON que outro programa rode algo |
| **id** | liga a resposta ao seu pedido |
| **stdin / stdout** | entrada e saída padrão de um programa |
| **stderr** | saída de erro: onde vai o log |
| **SDK** | kit de desenvolvimento: aqui, o do MCP |
| **Transporte** | por onde as mensagens passam: stdio ou HTTP |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **registerTool** | registra uma ferramenta no servidor |
| **zod** | descreve e confere dados em TypeScript |
| **readOnly** | o banco abre só para leitura |
| **Consulta preparada** | SQL com `?`, valores à parte |
| **isError** | a resposta é um erro que o modelo lê |
| **MCP Inspector** | página para testar um servidor à mão |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Como conversa
JSON-RPC | id, method, params | a resposta com o mesmo id ;; Métodos | initialize | tools/list, tools/call ;; stdio | stdin: pedidos | stdout: respostas
Log | stderr | console.error ;; Nunca | console.log | quebra o JSON ;; SDK | @modelcontextprotocol/server | faz o JSON-RPC
```

## A aula em um slide (2/2)
```scheme
= Criar e proteger
registerTool | nome, descrição | inputSchema com zod ;; Resposta | content | isError ;; Ligar | connect | StdioServerTransport
Camadas | zod, parâmetros | readOnly, LIMIT ;; Testar | MCP Inspector | o que não deve passar ;; Remoto | HTTPS, OAuth | limite de pedidos
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/8)
Uma **simulação** do que o SDK faz por você. Primeiro, a conferência da matéria: um **texto** de até 30 caracteres.
||| >>
{{codigo:11-17}}

## O coração do exemplo (2/8)
Depois, os dias: `Number.isInteger` confere se é um número **inteiro**; e os limites, de 1 a 60. Tudo certo: `""`.
||| >>
{{codigo:18-24}}

## O coração do exemplo (3/8)
A ferramenta **só lê**: filtra as provas e pega os dias. O `===` compara a matéria como **texto**, como o `?` do SQL.
||| >>
{{codigo:26-37}}

## O coração do exemplo (4/8)
O servidor responde **pelo método**. Na apresentação (`initialize`), o nome e a versão; no `tools/list`, as ferramentas.
||| >>
{{codigo:39-46}}

## O coração do exemplo (5/8)
No `tools/call`, confere a entrada **antes** de rodar; com problema, `isError`. Um método desconhecido é um **erro**.
||| >>
{{codigo:47-56}}

## O coração do exemplo (6/8)
O que chega pelo stdin: cada linha é um pedido JSON. O `+` junta os pedaços de cada linha, para caber na tela.
||| >>
{{codigo:58-70}}

## O coração do exemplo (7/8)
O pedido 4 é a tentativa de injeção; o 5, `dias` 0; o 6, um método que não existe.
||| >>
{{codigo:71-76}}

## O coração do exemplo (8/8)
Para cada linha: `JSON.parse`, a resposta e o **id**. O cliente usa o id para saber a que pedido cada resposta pertence.
||| >>
{{codigo:77-81}}

# Exercício
## Parte 1 · O servidor responde (1/2)
Com o exemplo do vsx, diga a resposta de cada `tools/call`:

- a) matemática, `dias` 10 ___
- b) história, `dias` 2.5 ___
- c) uma matéria com 40 letras, `dias` 10 ___
||| >
> [!goal] Siga a ordem
> 1. A matéria passa?
> 2. Os dias passam?
> 3. O que o filtro acha?

## Parte 1 · O servidor responde (2/2)
Continue:

- d) Um pedido com o método `tools/delete` ___
- e) Por que um `console.log("oi")` no servidor faz o OpenCode perder a conexão? ___
- f) A consulta já usa parâmetros. Por que abrir o banco com `readOnly`? ___
||| >
> [!tip] Atenção
> Em **f)**, pense em **camadas**.

## Parte 2 · O seu servidor
No seu repositório, crie `mcp/servidor.ts`, `mcp/banco.ts` e `agenda.sql` do exemplo, com as provas da sua turma. Instale as dependências e rode `npm run banco`.

Teste no **Inspector**, inclusive o que não deve passar. Depois, ligue o servidor ao OpenCode (aula 13) e pergunte pelas provas. Anote no diário.
||| >>
```md
## Aula 14 · Servidor MCP
- O Inspector listou provas?
- dias 0 deu isError?
- O OpenCode chamou
  escola_provas?
```

# Desafio
## A ferramenta materias
Acrescente ao servidor a ferramenta `materias`: **sem entrada**, ela devolve as matérias que têm prova, sem repetir e em ordem alfabética.

No exemplo do vsx, acrescente `materias` ao `tools/list` e uma chamada a ela. No `servidor.ts`, use `SELECT DISTINCT`.

### Antes de entregar, confira
- [ ] O `tools/list` mostra as **duas**?
||| >
> [!tip] Pense
> - Como o zod descreve uma entrada **vazia**?
> - A ferramenta precisa de `LIMIT`?
> - O `tools/call` agora precisa olhar o **nome**?

{{proxima}}
