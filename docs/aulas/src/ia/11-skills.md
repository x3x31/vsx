---
aula: 11
titulo: Skills
sub: Procedimentos guardados em pastas, que o agente só carrega quando a tarefa pede, com arquivos de apoio, permissões e chamada direta.
exemplo: skills.ts | .opencode/skills/testes/SKILL.md | .opencode/skills/testes/references/padrao.md | .opencode/skills/commit/SKILL.md
roda: sim
espera: Lista: 8 tokens\nSem skills: 25 tokens\ntestes: \+15 tokens\ncommit: \+10 tokens\nNenhuma skill
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **skill** e quando usá-la no lugar do AGENTS.md.
2. Criar uma skill no OpenCode: **pasta**, **SKILL.md**, cabeçalho e **arquivos de apoio**.
3. Entender o **carregamento sob demanda**: o que entra no contexto, e quando.
4. Controlar skills com **permissões** e chamá-las você mesmo, com `@`.

# Explicação
## O problema do AGENTS.md grande
O AGENTS.md (aula 3) entra em **todo** pedido. Se você põe nele como escrever testes, como fazer commit, como criar uma migração do banco, como publicar uma versão... ele cresce, gasta **tokens** em todo pedido e dilui a atenção do modelo.

Mas o passo a passo dos testes só importa quando o agente **escreve testes**. O resto do tempo, é ruído.
||| >
> [!goal] A ideia
> No AGENTS.md, as regras que valem **sempre**. Os procedimentos de um **tipo de tarefa** vão para uma **skill**, que entra só quando essa tarefa aparece.

## O que é uma skill
Uma **skill** (habilidade) é uma **pasta** com um arquivo `SKILL.md`: o **procedimento** para um tipo de tarefa. É como um manual numa estante: o agente vê a **lombada** de todos (o nome e a descrição) e só abre o que precisa.

A pasta pode ter **arquivos de apoio**: modelos, exemplos, scripts.
||| >>
<img class="shot" src="img/skills.svg" alt="Três camadas: sempre no contexto, o id e a descrição de cada skill; ao usar, o corpo do SKILL.md, pela ferramenta skill; se o corpo mandar, os arquivos de apoio em references e scripts">

## Onde ficam as skills
No projeto, em `.opencode/skills/`: cada pasta é uma skill, e o **nome da pasta** é o **id** dela. A pasta `testes` cria a skill `testes`.

Para usar em todos os projetos, a pasta global é `~/.config/opencode/skills/`. O OpenCode também lê `.claude/skills/` e `.agents/skills/`, pastas usadas por outras ferramentas.
||| >
```text
.opencode/
  skills/
    testes/
      SKILL.md
      references/
        padrao.md
    commit/
      SKILL.md
```

> [!tip] O id
> Use letras **minúsculas** e **hífens** (o chamado *kebab-case*): `testes`, `git-release`.

## O cabeçalho do SKILL.md
Como nos agentes (aula 10), o cabeçalho em **YAML** fica entre as linhas `---`:
- **name**: o nome que aparece;
- **description**: o que a skill faz e **quando usar**. É por ela que o agente decide abrir a skill. **Sem description, a skill não aparece** para o modelo.

O `>-` do YAML junta as linhas seguintes numa só: a descrição fica legível, sem uma linha enorme.
||| >>
{{codigo:.opencode/skills/testes/SKILL.md:1-7}}

## O corpo do SKILL.md
Depois do cabeçalho vem o **corpo**: o procedimento, em Markdown. Como no AGENTS.md, instruções **curtas** e **verificáveis**: passos numerados e o que **não** fazer.

O passo 1 manda ler um **arquivo de apoio**. Caminhos escritos na skill são **relativos à pasta dela**: `references/padrao.md` é o da pasta `testes/`.
||| >>
{{codigo:.opencode/skills/testes/SKILL.md:9-20}}

## Arquivos de apoio
O `padrao.md` mostra **como** os testes do projeto são escritos: o nome do teste diz a regra, um `assert` por teste. Um exemplo vale mais que um parágrafo de regras.

Os arquivos de apoio **não** entram no contexto sozinhos: o agente os lê quando o corpo manda. Assim, um modelo grande só gasta tokens quando é usado.
||| >>
{{codigo:.opencode/skills/testes/references/padrao.md:7-14}}

## Como o agente usa uma skill
1. A cada passo, o modelo recebe a **lista** das skills permitidas: **id**, **nome** e **descrição**, sem o corpo.
2. O pedido combina com uma descrição? Ele chama a **ferramenta `skill`** com o id.
3. O OpenCode confere a **permissão** e entrega o **corpo** e os arquivos da pasta.
4. O agente segue os passos e lê o apoio que o corpo pedir.
||| >
> [!goal] Divulgação progressiva
> Mostrar **pouco** de início e **mais** só quando é preciso. A lista custa poucos tokens; o corpo, só quando usado.

## Você mesmo chama uma skill
Para garantir que o agente use uma skill, cite o id com `@` no pedido:

*@testes crie os testes de `src/situacao.ts`*

Há skills que você quer **só** chamar você mesmo, nunca o modelo por conta própria, como a de publicar uma versão. No cabeçalho, `disable-model-invocation: true` a tira da lista do modelo; `@` continua funcionando.
||| >>
```md
---
name: publicar
description: >-
  Publica uma nova versão.
disable-model-invocation: true
---
```

## Permissões das skills
Carregar uma skill é uma **ação** com permissão, como na aula 5: a ação é `skill` e o recurso é o **id**. A **última** regra que combina vence.
- **allow**: aparece na lista e carrega sem perguntar;
- **ask**: aparece, mas pergunta antes de carregar;
- **deny**: some da lista e não carrega.
||| >>
```jsonc
{
  "permissions": [
    { "action": "skill",
      "resource": "*",
      "effect": "allow" },
    { "action": "skill",
      "resource": "publicar",
      "effect": "ask" }
  ]
}
```

## AGENTS.md, skill, comando ou agente?
- **AGENTS.md**: regras que valem **sempre**, em todo pedido;
- **Skill**: o procedimento de um **tipo de tarefa**, que o agente abre **quando precisa**;
- **Comando** (aula 10): um pedido que **você** dispara com `/`;
- **Agente** (aula 10): uma **função**, com contexto e permissões próprios.

Eles se combinam: o comando `/revisar` chama o agente revisor, que usa a skill `testes` para conferir os testes.
||| >
> [!tip] Pergunte
> - Vale **sempre**? AGENTS.md.
> - É um **passo a passo** de uma tarefa? Skill.
> - Você quer um **atalho**? Comando.
> - Precisa de **outro contexto** ou outras permissões? Agente.

## Uma boa descrição
A descrição decide **se** a skill é usada. Diga **o que** ela faz e **quando** usar, com as palavras que aparecem nos pedidos.
- Ruim: *Ajuda com testes.*
- Boa: *Escreve testes com node:test para as funções de src/. Use ao criar ou mudar uma função.*

Descrições parecidas confundem: duas skills de "testes" fazem o agente escolher errado.
||| >
> [!fora] Skills dos outros
> Uma skill baixada da internet é **instrução** para o seu agente, e pode trazer scripts. Leia **tudo** antes de usar: é o caminho perfeito para uma prompt injection (aula 9).

## Compartilhar skills
As skills do projeto vão para o **Git**, como os agentes: a equipe inteira segue o mesmo procedimento. Revise-as como código.

Para usar skills de outra pasta ou de um catálogo na web, a configuração `skills` do `opencode.jsonc` recebe uma lista de caminhos ou endereços.
||| >>
```jsonc
{
  "skills": [
    "../skills-da-escola",
    "~/minhas-skills"
  ]
}
```

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Skill** | pasta com o procedimento de um tipo de tarefa |
| **SKILL.md** | o arquivo da skill: cabeçalho + corpo |
| **id** | o nome da pasta, que identifica a skill |
| **description** | o que a skill faz e quando usar |
| **Corpo** | os passos, que só entram quando a skill é usada |
| **Arquivos de apoio** | modelos, exemplos e scripts da pasta |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Ferramenta skill** | o que o modelo chama para abrir uma skill |
| **Divulgação progressiva** | mostrar pouco e abrir mais só quando preciso |
| **@id** | você chama a skill direto no pedido |
| **disable-model-invocation** | só você chama; o modelo não a vê |
| **kebab-case** | minúsculas com hífens: `git-release` |
| **>-** | no YAML, junta as linhas seguintes numa só |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= O que é
Skill | pasta + SKILL.md | um tipo de tarefa ;; Onde | .opencode/skills/id | ~/.config/opencode/skills ;; Cabeçalho | name, description | sem description: invisível
Corpo | passos curtos | o que não fazer ;; Apoio | references/, scripts/ | lidos quando o corpo manda ;; Id | nome da pasta | kebab-case
```

## A aula em um slide (2/2)
```scheme
= Como usar
Lista | id + descrição | sempre, poucos tokens ;; Ferramenta skill | abre o corpo | quando o pedido combina ;; Você | @testes | disable-model-invocation
Permissão | ação skill | allow, ask, deny ;; Escolha | sempre: AGENTS.md | tarefa: skill ;; Cuidado | skill de fora é instrução | leia tudo
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/8)
Uma **simulação** do carregamento sob demanda. Cada skill tem o **id**, a **descrição** (o que vai na lista) e o **corpo** (o que só entra quando é usada).
||| >>
{{codigo:5-9}}

## O coração do exemplo (2/8)
A skill `testes`: o corpo resume os passos do `SKILL.md`. O `+` junta os pedaços do texto, para nenhuma linha ficar longa.
||| >>
{{codigo:11-18}}

## O coração do exemplo (3/8)
A skill `commit`, do mesmo jeito. Repare que as **descrições** são curtas e diferentes: cada uma diz **uma** coisa.
||| >>
{{codigo:19-25}}

## O coração do exemplo (4/8)
Para contar, cada **palavra** vale um token: é só uma aproximação (aula 2). A **lista** soma o id e a descrição de todas as skills: é o que vai em **todo** pedido.
||| >>
{{codigo:27-39}}

## O coração do exemplo (5/8)
Sem skills, todos os corpos estariam no AGENTS.md: **25** tokens em todo pedido, contra **8** da lista.

Com dez skills de verdade, a diferença é bem maior.
||| >>
{{codigo:41-47}}

## O coração do exemplo (6/8)
O modelo escolhe pela **descrição**. Na simulação, uma palavra do pedido (com mais de 3 letras) que apareça na descrição. O modelo real entende o **sentido**, mas a ideia é a mesma: descrição ruim, escolha ruim.
||| >>
{{codigo:49-57}}

## O coração do exemplo (7/8)
Três pedidos, como os que você faria ao agente. Os dois primeiros têm uma palavra das descrições; o terceiro, não.
||| >>
{{codigo:59-63}}

## O coração do exemplo (8/8)
Para cada pedido, só o corpo da skill escolhida entra. *Mude a cor do menu* não combina com nenhuma: **nada** é carregado.

O `continue` pula para o próximo pedido.
||| >>
{{codigo:64-72}}

# Exercício
## Parte 1 · Onde fica? (1/2)
Diga onde cada instrução deve ficar: **AGENTS.md**, **skill**, **comando** ou **agente**.

- a) *O projeto usa TypeScript, e os testes ficam em tests/* ___
- b) *Passo a passo para criar uma migração do banco, com um arquivo modelo* ___
- c) *Revisar o diff com contexto limpo e sem poder editar* ___
||| >
> [!goal] Pergunte
> - Vale **sempre**?
> - É um **procedimento**?
> - Precisa de **outro contexto**?

## Parte 1 · Onde fica? (2/2)
Continue:

- d) *Um atalho `/diario` que você dispara no fim da aula* ___
- e) *Como publicar uma versão, que só você deve pedir* ___
- f) Você criou a skill `banco`, mas o agente nunca a usa. Diga **duas** causas possíveis ___
||| >
> [!tip] Atenção
> Em **e)**, lembre do campo que tira a skill da lista do modelo.

## Parte 2 · As skills do seu projeto
No seu repositório, crie as skills `testes` e `commit` do exemplo, com o `references/padrao.md`. Faça o commit.

No OpenCode, peça: *@testes crie os testes de src/situacao.ts*. Depois, só *faça o commit*, sem `@`, e veja se o agente abre a skill `commit` sozinho. Anote no diário.
||| >>
```md
## Aula 11 · Skills
- O agente seguiu os passos
  da skill testes?
- Abriu a skill commit sem @?
- O que mudou na descrição
  para ele acertar?
```

# Desafio
## A skill de decisões
Crie a skill `adr`, que registra uma **decisão de arquitetura** em `docs/adr/`, num arquivo numerado: `0001-banco-sqlite.md`. Ela usa um **arquivo de apoio** com o modelo: contexto, decisão e consequências.

No exemplo do vsx, acrescente a skill `adr` e o pedido *registre a decisão do banco*.

### Antes de entregar, confira
- [ ] A **description** diz **quando** usar?
||| >
> [!tip] Pense
> - Que palavra dos pedidos deve estar na descrição?
> - Como o agente descobre o próximo **número**?
> - O que a skill **não** deve fazer?

{{proxima}}
