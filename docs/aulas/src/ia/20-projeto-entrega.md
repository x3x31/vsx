---
aula: 20
titulo: Projeto · construção e entrega
sub: O projeto final pronto: uma tarefa por vez com o agente, revisão do diff, pull request, CI verde, teste de aceite, README, demonstração e retrospectiva.
exemplo: aceite.ts | src/repositorio.ts | src/biblioteca.ts | tests/biblioteca.test.ts | specs/tarefas.md | .github/pull_request_template.md | .github/workflows/testes.yml | README.md | docs/entrega.md | package.json | tsconfig.json
roda: sim
espera: ✔ C1 emprestar\n✔ C3 já emprestado\n✔ C2 limite de 2\n✔ C4 devolver\n✔ C5 atrasados\nA\.S\.: Dom Casmurro\nAceite: 5 de 5
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. **Construir** o projeto com o agente, uma tarefa por vez, em **branches**.
2. **Revisar** o que o agente fez e abrir um **pull request** com o CI verde.
3. Fechar com o **teste de aceite**: cada critério da spec, de ponta a ponta.
4. **Entregar**: README, demonstração e **retrospectiva**.

# Explicação
## Do plano ao código
Na aula 19, o projeto ganhou spec, plano, tarefas e ADR. Agora, cada tarefa de `specs/tarefas.md` vira código, **uma por vez**, sempre no mesmo ciclo.

O agente escreve; **você** revisa; o **CI** confere; no fim, o **aceite** diz se a spec foi cumprida.
||| >>
<img class="shot" src="img/entrega.svg" alt="Para cada tarefa: a tarefa, uma branch, o agente escreve código e teste, você revisa o diff, abre o pull request, o CI roda tipos e testes e, verde, faz o merge na main e marca a tarefa; a seta tracejada volta para a próxima. Com todas marcadas: aceite 5 de 5, README e demonstração, retrospectiva">

## Uma tarefa, uma branch
Uma **branch** (ramo) é uma linha de trabalho separada da `main`. Se a tarefa der errado, a `main` continua limpa: é só apagar a branch.

No OpenCode, com o agente **Build**: *Faça a T4 de @specs/tarefas.md, com teste. Rode npm test.* Depois, os comandos ao lado.
||| >>
```bash
# antes: uma branch para a tarefa
git switch -c t4-atrasados
# depois do agente: confira
npm test
git diff main
# tudo certo? guarde
git add -A
git commit -m "T4 atrasados (C5)"
git push -u origin t4-atrasados
```

## Manual ou em laço?
Duas formas de construir, e as duas usam o mesmo ciclo:
- **Manual**: você pede cada tarefa e acompanha. Melhor no começo e nas tarefas difíceis;
- **Em laço** (aula 18): o `loop.sh` faz as tarefas sozinho, com testes de fora e limite de voltas.

No laço, a revisão continua sua: **antes** do merge, você lê tudo o que ele fez.
||| >
> [!fora] Nunca no projeto
> - Pedir *faça o projeto todo*
> - Aceitar teste mudado para passar
> - Merge sem ler o diff

## As regras no código (1/2)
O agente seguiu o **plano**: as regras só falam com o `Repositorio`, uma **interface** (aula 7). Ela diz **o que** guardar, não **onde**.

Hoje, os dados ficam na memória (o ADR 0001). Amanhã, num banco: as regras não mudam.
||| >>
{{codigo:src/repositorio.ts:4-15}}

## As regras no código (2/2)
Cada regra cita o **critério** que cumpre: dá para seguir o fio da spec até a linha. Quem lê `// C3` sabe **por que** aquela linha existe.
||| >>
{{codigo:src/biblioteca.ts:9-21}}

## Os limites e o prazo
O limite usa a constante `MAXIMO`, e o prazo, `PRAZO`: sem **números mágicos** (aula 7), um número solto no meio do código, sem nome.

O campo `vence` guarda o **dia** do prazo, como decidido no plano: datas como número do dia, sem fuso horário.
||| >>
{{codigo:src/biblioteca.ts:22-31}}

## Devolver
Devolver remove o empréstimo e libera o livro (C4). Devolver um livro que não está emprestado é um erro, com mensagem própria: `não emprestado`.
||| >>
{{codigo:src/biblioteca.ts:33-42}}

## Os atrasados (1/2)
O C5 mostra só as **iniciais** do aluno: a **LGPD** (aula 9) no código.

`split` quebra o nome nos espaços; `map` pega a primeira letra de cada parte; `join` junta tudo.
||| >>
{{codigo:src/biblioteca.ts:44-50}}

## Os atrasados (2/2)
Atrasados são os que venceram **antes** de hoje: `filter` fica só com eles, e `map` troca o nome pelas iniciais.
||| >>
{{codigo:src/biblioteca.ts:52-59}}

## Os testes: um por critério (1/2)
Os testes usam o `node:test`, o testador que já vem com o Node: `test` cria um teste e `assert` confere o resultado. O `npm test` roda todos.

Cada teste começa **do zero**, com o `novo()`: um teste não depende de outro.
||| >>
{{codigo:tests/biblioteca.test.ts:11-23}}

## Os testes: um por critério (2/2)
O C5 testa a **borda**: no dia 9, atrasado; no dia 8, ainda no prazo. É na borda que o erro se esconde: `<` ou `<=`?

Se o agente mudar um teste, a revisão pergunta: a **spec** mudou, ou ele só queria passar?
||| >>
{{codigo:tests/biblioteca.test.ts:51-60}}

## Revisar o que o agente fez
O agente **erra com confiança**. Leia todo o `git diff main` e pergunte:
- Faz **só** o que a tarefa pede?
- Os testes **testam** mesmo, ou só passam?
- Nome de aluno em log, segredo, dependência nova (aula 9)?
- Dá para entender sem o agente explicar?

Para uma segunda opinião, o `/revisar` da aula 10 chama o **revisor**, que lê o diff sem editar.
||| >
> [!tip] Se não entendeu
> Não faça o merge. Peça: *explique a linha 25 de @src/biblioteca.ts*. Se ninguém explica, ninguém mantém.

## O pull request (1/2)
Um **pull request** (PR, pedido de integração) pede para juntar a branch na `main`. É onde a mudança é **revisada** e o CI roda, antes de entrar.

O **modelo** de PR, ao lado, fica na pasta `.github` e já abre preenchido em todo PR: o quê, e como testar.
||| >>
{{codigo:.github/pull_request_template.md:1-7}}

## O pull request (2/2)
O modelo pede para dizer o que foi **feito com IA** e o que você revisou: é honestidade com quem vai revisar, e com o professor.

Para abrir o PR pelo terminal: `gh pr create --fill`. O `gh` é a ferramenta de linha de comando do GitHub.
||| >>
{{codigo:.github/pull_request_template.md:9-16}}

## O CI no pull request
O mesmo CI da aula 17 roda em **cada PR**: instala, confere os **tipos** e roda os **testes**, numa máquina limpa.

✔ verde: pode fazer o **merge** (juntar na `main`). ✘ vermelho: corrija na mesma branch; o CI roda de novo a cada push.
||| >>
{{codigo:.github/workflows/testes.yml:13-24}}

## O teste de aceite
Os testes de unidade conferem cada regra **sozinha**. O **teste de aceite** confere a spec num **cenário de uso**, do começo ao fim: a Ana empresta, o Rui tenta, ela devolve, o tempo passa.

Ele responde à pergunta de quem pediu o projeto: *ficou pronto?* Só com **5 de 5**.
||| >
> [!goal] Pronto é
> - Todas as tarefas `[x]`
> - `npm test` e CI verdes
> - Aceite **5 de 5**
> - README que outra pessoa segue

## O README (1/3)
O **README** é a porta do projeto: quem chega lê primeiro. Comece pelo que é e **como rodar**, com os comandos exatos.

Teste: alguém de fora clona o repositório e roda, só lendo o README?
||| >>
{{codigo:README.md:1-11}}

## O README (2/3)
Depois, **o que faz**, cada item ligado ao seu **critério** da spec, em linguagem de quem usa.
||| >>
{{codigo:README.md:13-18}}

## O README (3/3)
Conte **como foi feito** e termine com os **limites**: dizer o que não faz é parte de entregar bem.
||| >>
{{codigo:README.md:20-27}}

## A entrega
O `docs/entrega.md` junta a **lista de conferência** e o roteiro da **demonstração**. Confira cada item antes de entregar: nada de *acho que está*.
||| >>
{{codigo:docs/entrega.md:1-10}}

## A demonstração
Cinco minutos, com o programa **rodando**: o problema, a spec, o aceite e o CI.

Mostre também **um commit feito com o agente** e o que a sua revisão mudou nele. Isso mostra que você conduziu o agente, e não o contrário.
||| >>
{{codigo:docs/entrega.md:12-20}}

## A retrospectiva
A **retrospectiva** olha para trás para fazer melhor da próxima vez. Não procura culpados: procura o que **mudar**.

A pergunta mais importante da disciplina: *o que o agente errou, e como você percebeu?* Quem sabe responder está no controle.
||| >>
{{codigo:docs/entrega.md:22-27}}

## O que você aprendeu
Em 20 aulas, o caminho todo:
- **Entender**: evolução, LLM, agente, contexto (1 a 3);
- **Organizar**: pastas, permissões, spec (4 a 6);
- **Qualidade**: clean code, testes, segurança (7 a 9);
- **Ampliar**: agentes, skills, ferramentas, MCP, RAG (10 a 16);
- **Automatizar**: CI e laço (17 e 18);
- **Entregar**: o projeto (19 e 20).
||| >
> [!goal] A ideia de toda a disciplina
> A IA escreve rápido; **você** decide o quê, confere se está certo e responde pelo resultado.

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Branch** | uma linha de trabalho separada da main |
| **Diff** | as linhas que mudaram |
| **Pull request** | pedido para juntar a branch na main |
| **Merge** | juntar a branch na main |
| **Modelo de PR** | texto que abre preenchido em todo PR |
| **gh** | a linha de comando do GitHub |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Teste de aceite** | confere a spec num cenário de uso |
| **Borda** | o valor no limite, onde o erro se esconde |
| **node:test** | o testador que vem com o Node |
| **README** | a porta do projeto: o que é e como rodar |
| **Demonstração** | mostrar o projeto rodando |
| **Retrospectiva** | o que funcionou, o que mudar |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Construir
Tarefa | uma por vez | em uma branch ;; Agente | código + teste | Build ou laço ;; Código | cita o critério | sem números mágicos
Revisão | todo o diff | só a tarefa? ;; Testes | um por critério | e as bordas ;; Nunca | merge sem ler | teste mudado para passar
```

## A aula em um slide (2/2)
```scheme
= Entregar
PR | modelo preenchido | o que foi com IA ;; CI | tipos e testes | verde para o merge ;; Aceite | cenário de uso | 5 de 5
README | como rodar | limites ;; Demo | rodando, 5 min | um commit do agente ;; Retrospectiva | o que mudar | o que o agente errou
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
O **teste de aceite** do projeto. Primeiro, o acervo e os dois alunos do cenário. A função `confere` mostra ✔ ou ✘ e conta os acertos.
||| >>
{{codigo:11-23}}

## O coração do exemplo (2/4)
Dia 1: a Ana leva *Iracema* (C1). O Rui quer o mesmo livro e não consegue (C3).
||| >>
{{codigo:25-32}}

## O coração do exemplo (3/4)
A Ana leva o segundo livro; o terceiro, não (C2). No dia 3, ela devolve *Iracema*, e o Rui consegue levar (C4).
||| >>
{{codigo:33-41}}

## O coração do exemplo (4/4)
No dia 10, *Dom Casmurro* está atrasado: venceu no dia 8. A lista mostra só as iniciais (C5). No fim: **5 de 5**.
||| >>
{{codigo:42-47}}

# Exercício
## Parte 1 · Revise a entrega (1/2)
Responda:

- a) Por que fazer cada tarefa numa **branch**, e não direto na `main`? ___
- b) O agente mudou o teste do C2 para *no máximo 3*, e passou. O que você faz? ___
- c) Qual a diferença entre os testes de `tests/` e o `aceite.ts`? ___
||| >
> [!goal] Lembre
> Quem responde pelo código é **você**, não o agente.

## Parte 1 · Revise a entrega (2/2)
Continue:

- d) O CI ficou vermelho no PR, e no seu computador passa. O que pode ser? ___
- e) O que falta neste README: *Rode o programa.* ___
- f) Na retrospectiva, alguém diz *o agente é ruim*. Como virar algo a mudar? ___
||| >
> [!tip] Atenção
> Em **d)**, lembre: o CI roda numa máquina **limpa**, com `npm ci`.

## Parte 2 · Construa e entregue
No seu projeto da aula 19: faça cada tarefa numa branch, com o agente, revisão e PR com o CI verde. Escreva o aceite, o README e o `docs/entrega.md`.

Apresente a demonstração para a turma e faça a retrospectiva.
||| >>
```md
## Aula 20 · Entrega
- Aceite: _ de _
- PRs abertos: ___
- O agente errou: ___
- Percebi porque: ___
- Da próxima vez: ___
```

# Desafio
## Um critério novo: renovar
A bibliotecária pede um **C6**: *renovar estende o prazo em 7 dias, uma vez só, e não renova livro atrasado*.

Siga o ciclo todo: o critério na spec, a tarefa, o teste, a função `renovar` e o aceite, que agora dá **6 de 6**.

### Antes de entregar, confira
- [ ] Os testes cobrem a **segunda** renovação e o livro **atrasado**?
||| >
> [!tip] Pense
> - O que o `Emprestimo` precisa guardar para saber se já renovou?
> - Atrasado é `vence < hoje`, como no C5
> - Mudou o tipo? Os testes antigos ainda passam?

{{proxima}}
