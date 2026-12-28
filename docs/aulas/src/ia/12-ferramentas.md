---
aula: 12
titulo: Ferramentas próprias
sub: Como o modelo usa ferramentas e como criar a sua num plugin do OpenCode, com nome, descrição, entrada conferida e erros que ajudam o modelo a corrigir.
exemplo: ferramenta.ts | .opencode/plugins/escola.ts
roda: sim
espera: → matemática: dia 3 e 12\nErro: falta "dias"\nErro: "dias" não é number\n→ nenhuma prova
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **ferramenta** e como o modelo a usa.
2. Descrever uma ferramenta: **nome**, **descrição** e **entrada** em JSON Schema.
3. Criar uma ferramenta própria num **plugin** do OpenCode.
4. **Conferir** a entrada e devolver **erros** que o modelo entende.

# Explicação
## O modelo só escreve texto
O modelo não lê arquivos nem roda comandos: ele só **escreve texto** (aula 2). Uma **ferramenta** (*tool*) é o jeito de ele agir: ele escreve um **pedido de chamada**, com o nome da ferramenta e a entrada em **JSON**; o OpenCode confere, **executa** e devolve o resultado como texto.

`read`, `edit`, `shell` e `grep` são ferramentas que já vêm no OpenCode.
||| >>
<img class="shot" src="img/ferramenta.svg" alt="O modelo escreve a chamada escola_provas com matéria e dias em JSON; o OpenCode confere a entrada e a permissão; se a entrada estiver errada, o erro volta e o modelo corrige; se estiver certa, o seu código roda e o resultado, dia 5, volta para o modelo">

## Por que criar uma ferramenta
Com o `shell`, o agente pode quase tudo, e precisa **montar** um comando a cada vez: mais tokens, mais erros e mais risco.

Uma ferramenta **própria** faz **uma** coisa, do jeito certo:
- **menor privilégio**: só consulta as provas, nada mais;
- **entrada conferida**: campos e tipos certos, antes de rodar;
- **resultado previsível**: o mesmo formato, sempre.
||| >
> [!goal] Exemplo
> Em vez de o agente montar `sqlite3 agenda.db "SELECT ..."`, ele chama `escola_provas` com a matéria e os dias.

## As três partes de uma ferramenta
- **Nome**: como o modelo a chama: `escola_provas`;
- **Descrição**: o que ela faz e **quando usar**. Como nas skills (aula 11), é por ela que o modelo decide;
- **Entrada**: os **campos** que ela recebe e o **tipo** de cada um.

E o **código** que roda: no OpenCode, a função `execute`.
||| >>
{{codigo:.opencode/plugins/escola.ts:11-15}}

## A entrada em JSON Schema
O **JSON Schema** é um jeito padrão de descrever o formato de um JSON:
- **type** `object`: a entrada é um objeto;
- **properties**: cada campo e o seu tipo;
- **required**: os campos obrigatórios;
- **additionalProperties** `false`: nenhum campo além desses.
||| >>
{{codigo:.opencode/plugins/escola.ts:17-26}}

## O que a ferramenta faz
`executar` recebe a entrada (`input`) e devolve um objeto com **content**: o texto que volta para o modelo.

O `as Entrada` diz ao TypeScript o formato do `input`: o OpenCode já conferiu a entrada pelo schema.
||| >>
{{codigo:.opencode/plugins/escola.ts:34-46}}

## O plugin (1/3)
Um **plugin** é um arquivo de código que acrescenta coisas ao OpenCode. Arquivos `.ts` em `.opencode/plugins/` são carregados **sozinhos**, e mudanças são recarregadas.

`Plugin.define` cria o plugin: o **id** e a função **setup**, que roda quando ele é carregado.
||| >>
{{codigo:.opencode/plugins/escola.ts:1-3}}
{{codigo:.opencode/plugins/escola.ts:48-51}}

## O plugin (2/3)
`ctx.tool.transform` registra as ferramentas; `ed` é o **editor** de ferramentas que ele entrega.

`ed.namespace` cria um **grupo** de ferramentas: a escola, com a sua descrição.
||| >>
{{codigo:.opencode/plugins/escola.ts:51-55}}

## O plugin (3/3)
`ed.add` acrescenta a ferramenta, com nome, descrição, entrada e `execute`, no grupo `escola`.

O nome final junta o grupo e o nome: `escola` + `provas` = **`escola_provas`**.
||| >>
{{codigo:.opencode/plugins/escola.ts:56-67}}

## Erros que ajudam
A entrada veio errada? A ferramenta **não roda**, e o modelo recebe o **erro** como resposta. Uma mensagem clara, como *falta "dias"*, faz o modelo **corrigir** e chamar de novo.

Dentro do `execute`, devolva também textos claros: *nenhuma prova* é melhor que uma lista vazia ou um erro técnico.
||| >
> [!tip] Bom erro
> Diz **o que** está errado e **como** acertar: *"dias" deve ser um número de 1 a 60*.

> [!fora] Mau erro
> *TypeError: cannot read properties of undefined*: o modelo não sabe o que fazer com isso.

## Permissão para ações sensíveis
Uma ferramenta que **muda** algo (publica, apaga, envia) deve pedir permissão. Dentro do `execute`, `ctx.permission.assert` passa por regras com a sua **ação**, como `deploy`.

Uma regra **deny** recusa, e o modelo recebe o motivo; **ask** pergunta a você antes.
||| >>
```ts
await ctx.permission.assert({
  sessionID: context.sessionID,
  agent: context.agent,
  source: { type: "tool",
    messageID: context.messageID,
    id: context.id },
  action: "deploy",
  resources: [input.ambiente],
});
```

## Cuidados
A ferramenta roda **no seu computador**, com os **seus** poderes. E a entrada vem do modelo, que pode ter lido uma prompt injection (aula 9).
- Confira a entrada: tipos, limites, caminhos;
- Nunca monte SQL ou comandos com o texto da entrada: use **parâmetros** (aula 9);
- Devolva só o **necessário**: sem dados pessoais, sem textos enormes.
||| >
> [!fora] Nunca numa ferramenta
> - `shell` com o texto da entrada
> - Segredos no `content`
> - Caminhos fora do projeto

## Ferramenta, skill ou MCP?
- **Skill** (aula 11): **instruções**, que o agente lê e segue;
- **Ferramenta**: **código** que roda quando o modelo chama;
- **MCP** (próxima aula): ferramentas de **outro programa**, que vários agentes e editores podem usar.

Comece pela skill. Se o passo exige código confiável, crie uma ferramenta. Se várias ferramentas precisam usá-la, crie um servidor MCP.
||| >
> [!goal] Pergunte
> - Basta **explicar**? Skill.
> - Precisa **rodar** código? Ferramenta.
> - Outros programas vão usar? MCP.

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Ferramenta (tool)** | o que o modelo chama para agir |
| **Chamada** | o nome da ferramenta e a entrada, em JSON |
| **JSON Schema** | descreve o formato de um JSON |
| **properties / required** | os campos e os obrigatórios |
| **additionalProperties** | se aceita campos a mais |
| **content** | o texto que volta para o modelo |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Plugin** | código que acrescenta coisas ao OpenCode |
| **Plugin.define** | cria o plugin: id e setup |
| **setup** | roda quando o plugin é carregado |
| **namespace** | grupo de ferramentas: `escola` |
| **execute** | a função que a ferramenta roda |
| **permission.assert** | pede permissão para uma ação |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Ferramentas
Modelo | só escreve texto | pede a chamada ;; OpenCode | confere | executa ;; Volta | content | texto para o modelo
Por quê | menor privilégio | entrada conferida ;; Partes | nome, descrição | entrada ;; Entrada | JSON Schema | required
```

## A aula em um slide (2/2)
```scheme
= No OpenCode
Plugin | .opencode/plugins | carrega sozinho ;; Plugin.define | id | setup(ctx) ;; ctx.tool.transform | ed.namespace | ed.add
Erros | claros | o modelo corrige ;; Sensível | permission.assert | deny, ask ;; Cuidado | entrada é suspeita | nada de shell
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/6)
Uma **simulação** do que o OpenCode faz. Primeiro, os dados: as provas, cada uma com a matéria e o dia.
||| >>
{{codigo:6-14}}

## O coração do exemplo (2/6)
O formato da entrada, simplificado: cada campo e o seu tipo. O `any` aceita qualquer formato: aqui, um objeto com nomes e tipos.
||| >>
{{codigo:16-20}}

## O coração do exemplo (3/6)
A **conferência**, que o OpenCode faz com o JSON Schema: para cada campo, ele existe (`in`)? O tipo é o certo (`typeof`)? O primeiro problema vira a mensagem de erro.
||| >>
{{codigo:22-34}}

## O coração do exemplo (4/6)
O `execute`: filtra as provas da matéria até o dia pedido. Sem nenhuma, um texto claro. O `join` junta os dias num texto só.
||| >>
{{codigo:36-48}}

## O coração do exemplo (5/6)
As **chamadas** chegam em JSON, como o modelo as escreve: uma certa, duas com a entrada errada e uma sem provas.
||| >>
{{codigo:50-56}}

## O coração do exemplo (6/6)
`JSON.parse` transforma cada texto JSON num objeto. Com erro, a ferramenta **não roda**: o erro é a resposta. Sem erro, `executar`.
||| >>
{{codigo:57-65}}

# Exercício
## Parte 1 · O que volta? (1/2)
Com as provas do exemplo, diga o que volta para o modelo em cada chamada, ao lado.

Siga a ordem: a **conferência** passa? Se passar, que provas o **filtro** acha?
||| >
```text
a) {"materia":"história",
    "dias":10}

b) {"dias":10}

c) {"materia":"matemática",
    "dias":2}
```

## Parte 1 · O que volta? (2/2)
- d) A chamada ao lado, no vsx e no plugin. Compare o `validar` com o `additionalProperties` ___
- e) Que campo do JSON Schema torna um campo obrigatório? ___
- f) Por que não deixar o agente consultar o banco com `sqlite3` pelo `shell`? ___
||| >
```text
d) {"materia":"história",
    "dias":10,
    "sala":"3"}
```

## Parte 2 · A ferramenta no seu projeto
No seu repositório, crie o plugin `escola.ts` do exemplo, em `.opencode/plugins/`, com as provas da sua turma. Faça o commit.

No OpenCode, pergunte: *Quais provas de matemática tenho nos próximos 15 dias?* Confira na conversa se ele chamou `escola_provas` ou tentou outro caminho. Anote no diário.
||| >>
```md
## Aula 12 · Ferramentas
- Ele chamou escola_provas?
- Errou a entrada alguma vez?
  O erro ajudou a corrigir?
- O que mudou na descrição?
```

# Desafio
## Dias com limite
Uma consulta de 5000 dias não faz sentido. Faça a conferência recusar `dias` fora de **1 a 60**, com uma mensagem clara, e acrescente uma chamada com `dias` 0 ao exemplo do vsx.

No plugin, use os campos `minimum` e `maximum` do JSON Schema.

### Antes de entregar, confira
- [ ] O erro diz **como** acertar?
||| >
> [!tip] Pense
> - Onde entra o teste do limite: antes ou depois do `typeof`?
> - Os limites ficam no formato da entrada ou no código?

{{proxima}}
