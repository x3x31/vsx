---
aula: 10
titulo: Agentes especializados e orquestração
sub: Agentes próprios no OpenCode, cada um com função, contexto e permissões, e os padrões para orquestrar vários deles, com comandos que viram atalhos.
exemplo: orquestra.ts | .opencode/agents/planejador.md | .opencode/agents/implementador.md | .opencode/agents/revisor.md | .opencode/commands/revisar.md
roda: sim
espera: Plano: 2 tarefas\n✘ T1 média: falta o teste\n✔ T1 média \(código \+ teste\)\n✘ T2 situação: falta o teste\n✔ T2 situação \(código \+ teste\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar por que dividir o trabalho entre **agentes especializados**.
2. Criar agentes no OpenCode com **descrição**, **modo**, **permissões** e **instruções**.
3. Usar os padrões de **orquestração**: sequência, paralelo e implementador com revisor.
4. Criar **comandos** que viram atalhos para pedidos repetidos.

# Explicação
## Por que especializar
Um agente só, fazendo tudo, acumula **contexto**: a spec, o plano, o código, os testes, a revisão. A atenção se dilui (aula 3), e quem escreveu o código é quem o revisa, o que esconde os próprios erros.

Um **agente especializado** tem **uma função**, **instruções** próprias, **permissões** próprias (menor privilégio, aula 5) e um **contexto limpo** a cada chamada.
||| >>
<img class="shot" src="img/orquestra.svg" alt="Você fala com o orquestrador, que chama três subagentes, planejador, implementador e revisor, cada um com contexto e permissões próprios; a passagem de trabalho é por arquivos e pelo git diff">

## Um agente é um arquivo
No OpenCode, cada agente do projeto é um arquivo Markdown em `.opencode/agents/`. O **nome do arquivo** é o nome do agente: `revisor.md` cria o agente `revisor`.

O **cabeçalho** (entre as linhas `---`, no formato YAML) traz a configuração; o **texto** depois dele são as **instruções** do agente, o que ele recebe no início de cada trabalho.
||| >>
{{codigo:.opencode/agents/revisor.md:19-25}}

## O cabeçalho do agente (1/2)
- **description**: o que o agente faz. É por ela que o orquestrador **escolhe** quem chamar: seja claro;
- **mode**: `primary` (conversa com você), `subagent` (chamado por outro agente) ou `all` (os dois).
||| >>
{{codigo:.opencode/agents/revisor.md:1-4}}

## O cabeçalho do agente (2/2)
- **steps**: o máximo de **passos** do modelo; no último, ele para e resume;
- **permissions**: as regras da aula 5, só para este agente.

Há também **model**, para o agente usar um modelo próprio.
||| >>
{{codigo:.opencode/agents/revisor.md:5-11}}

## Três agentes para a agenda (1/3)
O **planejador** transforma a spec em plano e tarefas. Ele não edita nada, **menos** a pasta `specs/`: a última regra que combina vence. E não roda comandos.
||| >>
{{codigo:.opencode/agents/planejador.md:5-14}}

## Três agentes para a agenda (2/3)
As **instruções** do planejador: o que ler, o que escrever e o que **não** fazer. Instruções curtas e verificáveis, como no AGENTS.md.
||| >>
{{codigo:.opencode/agents/planejador.md:16-21}}

## Três agentes para a agenda (3/3)
O **implementador** faz **uma** tarefa, com teste, e roda `npm test` sem perguntar. O **revisor** lê o diff, sem editar nada.

Cada um tem só as permissões da **sua** função: se o revisor for enganado por uma prompt injection, ele não consegue editar nem rodar comandos perigosos.
||| >>
{{codigo:.opencode/agents/implementador.md:5-14}}

## Chamar um subagente
O agente principal chama um subagente pela ferramenta de **subagente**, numa **sessão filha**: um contexto novo, que começa vazio. Quando o filho termina, o principal recebe só o **relatório**.

Você pede em português: *Use o subagente revisor para revisar as mudanças*. A **description** de cada agente ajuda o principal a escolher. A permissão `subagent` controla quem ele pode chamar.
||| >
> [!goal] Contexto limpo
> O revisor **não viu** a conversa em que o código nasceu. Ele lê o diff com olhos novos, como um colega.

> [!tip] A passagem é por arquivo
> Quem precisa saber algo do anterior lê um **arquivo**: `specs/tarefas.md`, o diff, o relatório.

## Padrões de orquestração
**Orquestração** é coordenar vários agentes para uma tarefa maior. Três padrões resolvem quase tudo:
- **Sequência**: um depois do outro, cada um usando o resultado do anterior (planejar → implementar → revisar);
- **Paralelo**: vários ao mesmo tempo, em partes independentes (explorar três pastas de uma vez);
- **Implementador e revisor**: um faz, o outro confere, e volta até aprovar, com um **limite** de voltas.
||| >
> [!fora] Mais agentes, mais custo
> Cada agente gasta tokens e tempo, e cada passagem pode perder informação. Comece com **um** agente; divida quando houver um motivo.

## O orquestrador
O **orquestrador** é o agente principal que divide o trabalho, chama os subagentes, **confere** o que voltou e decide o próximo passo. No OpenCode, pode ser o próprio **Build**, com um pedido como:

*Para a T2 de @specs/tarefas.md: use o implementador; depois o revisor; se reprovar, volte ao implementador com a nota, até 3 vezes.*

Você continua sendo o **último revisor**: lê o relatório final e o diff.
||| >
> [!goal] O ciclo do exemplo
> 1. **Planejador**: spec → tarefas
> 2. Para cada tarefa: **implementador** → **revisor**
> 3. Reprovou? Volta com a **nota**
> 4. Aprovou, ou chegou ao **limite**: próxima

## Comandos
Um **comando** é um pedido salvo, que vira atalho: o arquivo `revisar.md`, na pasta `.opencode/commands/`, cria o comando `/revisar`. O texto é o **modelo** do pedido.

`$ARGUMENTS` vira o que você digitar depois do comando. `agent` escolhe o agente; `subagent: true` roda numa sessão filha. Com `!` e crases, a **saída de um comando** entra no pedido: aqui, o `git diff`.
||| >>
{{codigo:.opencode/commands/revisar.md}}
```text
/revisar segurança do login
```

## Cuidados com comandos e agentes
O `!` dos comandos roda **na hora**, **fora** das permissões do agente: só use com comandos de **leitura**, como `git diff` e `git status`.

Os arquivos de `.opencode/` vão para o **Git**: a equipe inteira usa os mesmos agentes. Revise-os como código: uma linha a mais nas instruções muda o comportamento de todos.
||| >
> [!fora] Nunca num comando
> - `!` com algo que apaga, instala ou envia
> - Segredos nas instruções de um agente
> - Permissões amplas "para não perguntar"

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Agente especializado** | uma função, instruções e permissões próprias |
| **Cabeçalho YAML** | a configuração entre as linhas `---` |
| **description** | o que o agente faz; guia a escolha do orquestrador |
| **mode** | `primary`, `subagent` ou `all` |
| **steps** | o máximo de passos do modelo |
| **Sessão filha** | o contexto novo em que um subagente trabalha |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Orquestração** | coordenar vários agentes numa tarefa |
| **Orquestrador** | o agente que divide, chama e confere |
| **Sequência / paralelo** | um depois do outro / ao mesmo tempo |
| **Implementador e revisor** | um faz, outro confere, até aprovar |
| **Comando** | pedido salvo que vira atalho: `/revisar` |
| **$ARGUMENTS** | o que você digita depois do comando |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Agentes especializados
Por quê | contexto limpo | menor privilégio ;; Arquivo | .opencode/agents/nome.md | cabeçalho + instruções ;; Cabeçalho | description, mode | steps, permissions
Planejador | só specs/ ;; Implementador | uma tarefa | npm test livre ;; Revisor | só lê | aprova ou reprova
```

## A aula em um slide (2/2)
```scheme
= Orquestração e comandos
Sequência | um após o outro ;; Paralelo | partes independentes ;; Implementador e revisor | volta até aprovar | com limite
Passagem | por arquivos | não pela conversa ;; Comando | .opencode/commands | $ARGUMENTS ;; Cuidado | ! roda fora das permissões | só leitura
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/5)
Uma **simulação** da orquestração. O planejador transforma cada requisito numa tarefa numerada: `T1 média`, `T2 situação`.
||| >>
{{codigo:5-10}}

## O coração do exemplo (2/5)
O implementador recebe a tarefa e a **nota** do revisor. Na simulação, a primeira entrega sempre vem sem teste, um erro comum de agentes.
||| >>
{{codigo:12-22}}

## O coração do exemplo (3/5)
O revisor só vê a **entrega**: não sabe nada da conversa. Devolve `""` para aprovar ou o motivo da reprovação.
||| >>
{{codigo:24-30}}

## O coração do exemplo (4/5)
O orquestrador começa pelo **planejador** e mostra quantas tarefas vieram. O `LIMITE` garante que nenhuma tarefa fica em volta para sempre.
||| >>
{{codigo:32-38}}

## O coração do exemplo (5/5)
Para cada tarefa (`for` de fora), até 3 voltas: implementa, revisa e, se reprovar, **volta com a nota**. Aprovou: `break`.
||| >>
{{codigo:40-51}}

# Exercício
## Parte 1 · Que agente ou padrão? (1/2)
Diga o agente (planejador, implementador ou revisor) ou o padrão de orquestração:

- a) Ler o diff e listar problemas, sem editar ___
- b) Procurar, ao mesmo tempo, usos de `media` em `src/`, `tests/` e `docs/` ___
- c) Escrever `specs/tarefas.md` a partir da spec ___
||| >
> [!goal] Pergunte
> - Ele precisa **editar**?
> - As partes **dependem** uma da outra?

## Parte 1 · Que agente ou padrão? (2/2)
Continue:

- d) Fazer a T3 e rodar `npm test` ___
- e) O revisor reprova, o implementador corrige, até aprovar ___
- f) Qual permissão falta ao revisor do exemplo para ele ver o histórico com `git log`? ___
||| >
> [!tip] Atenção
> Em **f)**, lembre: a **última** regra que combina vence.

## Parte 2 · Os agentes do seu projeto
No seu repositório, crie os três agentes e o comando `revisar`, a partir do exemplo, nas mesmas pastas. Faça o commit.

No OpenCode, peça ao Build: *Use o implementador para a próxima tarefa de @specs/tarefas.md*. Depois rode `/revisar`. Anote no diário o que o revisor apontou.
||| >>
```md
## Aula 10 · Agentes
- O implementador fez a tarefa?
- O revisor aprovou? O que apontou?
- Algum agente pediu permissão
  que não devia?
```

# Desafio
## O agente de segurança
Crie o agente `seguranca`: um **subagente** que revisa o diff contra `docs/seguranca.md` (aula 9), **sem editar** e sem rodar comandos, exceto `git diff`.

Crie o comando `/seguranca`, que o chama com o diff. No exemplo do vsx, acrescente ao orquestrador a função `seguranca`, chamada **depois** do revisor.

### Antes de entregar, confira
- [ ] A **description** diz claramente quando chamá-lo?
||| >
> [!tip] Pense
> - Que permissões ele precisa, em que **ordem**?
> - O que ele deve procurar? Use a lista da aula 9.
> - Se ele reprovar, quem corrige?

{{proxima}}
