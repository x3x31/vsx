---
aula: 18
titulo: Loop engineering
sub: Um agente que trabalha sozinho, em voltas: uma tarefa por vez, contexto novo a cada volta, testes de fora conferindo, memória em arquivo, limites e uma cerca de permissões.
exemplo: loop.ts | loop.sh | prompt.md | specs/tarefas.md | specs/progresso.md | opencode.jsonc
roda: sim
espera: 1: T1 média ✔\n2: T2 situação ✘\n3: T2 situação ✔\n4: T3 relatório ✔\nPronto em 4 voltas
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **loop engineering** e quando ele vale a pena.
2. Montar um **laço** com `opencode run`: uma tarefa por volta, com contexto novo.
3. Fazer o laço **aprender** com um arquivo de progresso e **parar** na hora certa.
4. Pôr uma **cerca** em volta do laço: permissões, limites, branch e revisão.

# Explicação
## Da conversa ao laço
Até aqui, você conversa com o agente: pede, lê, aprova, pede de novo. Você é o **laço**.

Em **loop engineering** (engenharia de laços), quem repete é um **script**: ele chama o agente, confere o resultado e chama de novo, **sem você**, até acabar. O seu trabalho passa a ser **desenhar** o laço: as tarefas, a verificação, a memória e as paradas.
||| >>
<img class="shot" src="img/laco.svg" alt="O laço: 1, há tarefa aberta no tarefas.md? 2, um agente novo com opencode run faz uma; 3, npm test confere. Se passar, commit e a tarefa fica feita; se falhar, desfaz e anota o porquê. Os dois escrevem no progresso.md, a memória entre as voltas, e começa a próxima volta. Para quando não há mais tarefas, quando chega ao limite de voltas ou quando você interrompe">

## As peças do laço
- **Tarefas** pequenas e verificáveis: as de `specs/tarefas.md` (aula 6);
- **Um agente novo** a cada volta, com o mesmo **prompt**;
- **Verificação de fora**: os testes, rodados pelo script, não pelo agente;
- **Memória em arquivo**: o `progresso.md`;
- **Paradas**: acabou, limite de voltas ou você interrompe.
||| >
> [!goal] Quando vale
> - Muitas tarefas parecidas e bem especificadas
> - Testes que dizem, sozinhos, se está certo
>
> **Não** vale para o que exige decisão sua a cada passo.

## Contexto novo a cada volta
Numa conversa longa, o contexto enche e a atenção se dilui (aula 3). No laço, **cada volta** é um agente **novo**, com o contexto vazio: só o prompt e os arquivos que ele lê.

É como uma troca de turno: quem chega não lembra de nada, então tudo o que importa precisa estar **escrito**.
||| >
> [!tip] O que passa de uma volta para a outra
> - O **código**, no Git
> - As **tarefas** marcadas: `- [x]`
> - O **progresso.md**: o que foi feito e o que deu errado

## O prompt de cada volta (1/2)
O mesmo prompt em **toda** volta, num arquivo: `prompt.md`. Primeiro, o agente sabe que está num **laço**, lê as specs e o progresso e escolhe a primeira tarefa aberta.
||| >>
{{codigo:prompt.md:1-8}}

## O prompt de cada volta (2/2)
Depois: fazer **uma** tarefa, com teste, marcar e **anotar** o que aprendeu.

Uma tarefa por volta: se der errado, só **uma** coisa se perde.
||| >>
{{codigo:prompt.md:9-16}}

## O script (1/4) · Acabou?
O laço é um script **bash** (o terminal do Linux e do Codespace). `set -euo pipefail` faz o script parar no primeiro erro inesperado.

A cada volta, `grep` procura uma tarefa **aberta** (`- [ ]`). Nenhuma? `exit 0`: acabou, com sucesso.
||| >>
{{codigo:loop.sh:1-13}}

## O script (2/4) · Um agente novo
`opencode run` manda o prompt **sem abrir** a conversa: o agente trabalha e termina.
- `--agent build`: o agente que edita;
- `--auto`: aprova sozinho tudo o que **não** for `deny`. Sem você para responder, é preciso;
- `--archived`: a sessão não enche a sua lista de conversas.
||| >>
{{codigo:loop.sh:14-17}}

## O script (3/4) · A verificação de fora
Quem confere é o **script**, com `npm test`. O agente pode **dizer** que terminou; o teste **mostra**.
- ✔: commit da volta;
- ✘: desfaz a volta (próximo slide).

`saida=$(...)` guarda o que o teste escreveu, para usar depois.
||| >>
{{codigo:loop.sh:18-22}}

## O script (4/4) · Quando falha
`git reset --hard` e `git clean` **desfazem** a volta: os arquivos voltam ao último commit. As últimas 3 linhas da saída do teste (`tail -n 3`) vão para o `progresso.md`, e a falha vira um commit.
||| >>
{{codigo:loop.sh:23-33}}

## A memória: progresso.md
A volta que falhou foi **desfeita**, mas o **porquê** ficou anotado. O agente da próxima volta lê o progresso e sabe: *nota 6 é aprovado*.

É assim que o laço **aprende** sem memória: tudo o que uma volta descobre vira **texto** para a próxima.
||| >>
{{codigo:specs/progresso.md}}

## Paradas e custo
Um laço sem parada é um **laço infinito**: gasta tokens (e dinheiro) a noite toda. Toda volta tem um **custo**.
- **Fim**: não há tarefa aberta (`exit 0`);
- **Limite** de voltas: `LIMITE=10` (`exit 1`);
- **Você**: Ctrl+C interrompe a qualquer hora.

Comece com um limite **baixo**, acompanhe as primeiras voltas e só então aumente.
||| >
> [!fora] Sinais de problema
> - A mesma tarefa falha volta após volta
> - O progresso.md cresce sem a tarefa andar
> - O agente muda testes para passar

## A cerca do laço
Com `--auto`, tudo o que não é `deny` é aprovado. As regras `deny` são a **cerca**: nada de `git push`, de `rm`, de ler o `.env` ou de buscar na web (onde mora a prompt injection, aula 9).

E mais: rode o laço numa **branch** própria, no **Codespace** (um computador descartável), e **revise** tudo antes do merge.
||| >>
{{codigo:opencode.jsonc:1-11}}

## Você continua no comando
O laço faz o trabalho repetitivo; as decisões continuam suas:
- **antes**: a spec, as tarefas pequenas e os testes;
- **durante**: acompanhar as primeiras voltas;
- **depois**: ler o diff, rodar, revisar com o revisor (aula 10) e abrir o pull request, que passa pelo CI (aula 17).
||| >
> [!goal] A regra de ouro
> O laço é tão bom quanto a **verificação**. Sem testes bons, ele só produz código errado mais rápido.

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Loop engineering** | desenhar laços em que o agente trabalha sozinho |
| **Volta** | uma passagem do laço: uma tarefa |
| **opencode run** | manda um pedido sem abrir a conversa |
| **--auto** | aprova tudo o que não é deny |
| **--archived** | a sessão não aparece na lista |
| **Verificação de fora** | quem confere é o script, não o agente |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **progresso.md** | a memória entre as voltas |
| **bash** | a linguagem do terminal do Linux |
| **set -euo pipefail** | o script para no primeiro erro |
| **exit 0 / exit 1** | terminou bem / terminou com problema |
| **git reset --hard** | volta os arquivos ao último commit |
| **Cerca** | as regras deny que limitam o laço |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= O laço
Ideia | o script repete | você desenha ;; Peças | tarefas pequenas | agente novo por volta ;; Contexto | novo a cada volta | tudo escrito
Prompt | uma tarefa | marca e anota ;; Verificação | npm test no script | não no agente ;; Falhou | desfaz | anota o porquê
```

## A aula em um slide (2/2)
```scheme
= Com segurança
Memória | progresso.md | o porquê das falhas ;; Paradas | sem tarefa, limite | Ctrl+C ;; Custo | cada volta gasta | limite baixo no início
Cerca | --auto + deny | push, rm, .env, web ;; Lugar | branch própria | Codespace ;; Você | spec e testes antes | revisão depois
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/5)
Uma **simulação** do laço. As tarefas, cada uma com a **dica**: o que o agente precisa saber para acertar. A T2 só sai certa se o agente souber que *nota 6 é aprovado*.
||| >>
{{codigo:8-19}}

## O coração do exemplo (2/5)
O **progresso** começa vazio. O agente simulado acerta se a tarefa não precisa de dica, ou se a dica já está no progresso: é a **memória** entre as voltas.
||| >>
{{codigo:21-29}}

## O coração do exemplo (3/5)
O laço, com o **limite**: pega a primeira tarefa aberta (`find`); nenhuma, `break`: acabou.
||| >>
{{codigo:31-38}}

## O coração do exemplo (4/5)
Uma volta: o agente tenta, e a verificação diz se passou. Se falhou, a dica vai para o **progresso**: a próxima volta acerta.
||| >>
{{codigo:39-49}}

## O coração do exemplo (5/5)
No fim: acabou, ou parou no **limite**? Veja na saída: a T2 falha na volta 2, a dica vai para o progresso, e a volta 3 acerta.
||| >>
{{codigo:50-54}}

# Exercício
## Parte 1 · Leia o laço (1/2)
Com o exemplo do vsx e o `loop.sh`:

- a) No vsx, mude `LIMITE` para 3. O que a saída mostra? ___
- b) Por que o laço usa um agente **novo** a cada volta, e não uma conversa só? ___
- c) Quem roda o `npm test`: o agente ou o script? Por quê? ___
||| >
> [!goal] Lembre
> O agente pode **dizer** que passou; o teste **mostra**.

## Parte 1 · Leia o laço (2/2)
Continue:

- d) Sem o `git reset --hard`, o que a próxima volta encontraria? ___
- e) O agente tenta `git push origin main`. O que acontece? ___
- f) Dê **duas** tarefas boas para um laço e uma que não é ___
||| >
> [!tip] Atenção
> Em **e)**, olhe o `opencode.jsonc`.

## Parte 2 · Um laço no seu projeto
No **Codespace**, numa **branch** nova, copie `loop.sh`, `prompt.md` e as regras do `opencode.jsonc`. Escreva **duas** tarefas pequenas em `specs/tarefas.md`, com testes possíveis.

Rode `bash loop.sh` com `LIMITE=3` e acompanhe. Depois, leia o diff e o `progresso.md`. Anote no diário.
||| >>
```md
## Aula 18 · Laço
- Quantas voltas levou?
- Alguma falhou? Por quê?
- O progresso.md ajudou a
  volta seguinte?
- Eu faria o merge?
```

# Desafio
## Três tentativas por tarefa
Se a mesma tarefa falha muitas vezes, insistir só gasta. No exemplo do vsx, conte as **tentativas** de cada tarefa: na **terceira** falha, ela fica **bloqueada** (precisa de você), e o laço segue para a próxima.

Teste com uma tarefa cuja dica nunca é aprendida.

### Antes de entregar, confira
- [ ] O laço **termina** mesmo com a tarefa bloqueada?
||| >
> [!tip] Pense
> - Onde guardar as tentativas: na tarefa?
> - O `find` precisa pular as bloqueadas
> - A mensagem final diz **quais** precisam de você?

{{proxima}}
