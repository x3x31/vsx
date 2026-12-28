---
aula: 6
titulo: Spec, plano e tarefas
sub: Desenvolvimento guiado por especificação, do requisito ao critério de aceitação, com o plano e as tarefas que o agente segue uma de cada vez.
exemplo: criterios.ts | specs/spec.md | specs/plano.md | specs/tarefas.md
roda: sim
espera: ✔ C1: 75\.0% regular\n✔ C2: 70\.0% em risco\n✔ C3: erro\n✔ C4: erro\n4 de 4
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Escrever **requisitos** e **critérios de aceitação** que dá para conferir.
2. Montar a **spec** de uma funcionalidade, com o que fica **fora do escopo**.
3. Transformar a spec em **plano** e em **tarefas** pequenas.
4. Seguir o fluxo do **spec-driven development** com o OpenCode.

# Explicação
## Do pedido ao contrato
Na aula 1, o vibe coding pediu "faz um sistema de notas aí" e recebeu uma média de 293. O pedido vago obriga o agente a **adivinhar**, e cada adivinhação é uma chance de erro.

No **spec-driven development** (SDD, desenvolvimento guiado por especificação), a pessoa escreve **antes** o que o sistema deve fazer e como saber se está certo. A **spec** vira o **contrato**: o agente implementa a partir dela, e a pessoa confere contra ela.
||| >>
<img class="shot" src="img/sdd.svg" alt="Fluxo do spec-driven development: spec, plano, tarefas, implementar uma tarefa, verificar os critérios e voltar para a próxima tarefa; se o requisito mudar, a spec muda primeiro">

## Requisitos
Um **requisito** é uma coisa que o sistema **deve** fazer ou respeitar. Os **funcionais** dizem o que ele faz: "calcular a frequência". Os **não funcionais** dizem **como** ele deve ser: rápido, seguro, acessível.

Um bom requisito é **curto**, tem **um assunto** só e recebe um **número** (R1, R2), para ser citado no plano, nas tarefas e nos pedidos ao agente.
||| >
> [!fora] Requisito ruim
> "O sistema deve ser bom e fácil de usar."

> [!goal] Requisito bom
> "R2. Abaixo de 75%, a situação é **em risco**; senão, **regular**."

## Critérios de aceitação
Um **critério de aceitação** é um **exemplo concreto** com o resultado esperado: com tal entrada, deve sair tal saída. Ele diz como **saber** se o requisito foi cumprido.

Um formato muito usado é **Dado, Quando, Então**: o que já existe, o que acontece e o resultado. Cada critério vira um **teste**: é o que o exemplo desta aula faz.
||| >
```text
C2.
Dado    14 presenças em 20 aulas
Quando  calculo a frequência
Então   aparece 70.0% em risco
```
> [!tip] Inclua os casos de erro
> Zero aulas, valores negativos, dados faltando: é onde o agente mais erra.

## A spec
A **spec** (especificação) junta tudo num arquivo Markdown em `specs/`, **uma por funcionalidade**: o **objetivo** (para quem e por quê), os **requisitos**, os **critérios** e o que fica **fora do escopo**.

Ela diz **o quê**, nunca **como**: nada de nomes de arquivos ou de funções. O como é o plano.
||| >>
{{codigo:specs/spec.md:1-13}}

## Fora do escopo
**Escopo** é o que entra no trabalho. A seção **fora do escopo** diz o que **não** fazer agora, mesmo parecendo uma boa ideia.

Sem ela, o agente costuma fazer **a mais**: inventa a justificativa de faltas, mexe no banco, muda telas. Cada coisa a mais é código que ninguém pediu e que alguém vai ter de conferir.
||| >>
{{codigo:specs/spec.md:15-23}}

## O plano (1/2)
O **plano** diz **como** a spec será feita: os **arquivos**, as **funções**, as **decisões** técnicas e os **riscos**.

É aqui que o agente mais ajuda: no **Plan**, peça para ler a spec e o projeto e **propor** o plano. Você revisa: respeita o AGENTS.md? Mexe só no necessário?
||| >>
{{codigo:specs/plano.md:1-9}}

## O plano (2/2)
As **decisões** registram as escolhas, para o agente não escolher outra coisa na próxima sessão. Os **riscos** são o que pode dar errado, anotado **antes**: aqui, um arredondamento que engana a regra.
||| >>
{{codigo:specs/plano.md:11-19}}

## As tarefas
As **tarefas** quebram o plano em passos **pequenos** e **ordenados**, cada um com a sua **verificação**: como saber que terminou.

Uma tarefa boa cabe num pedido ao agente e num commit. A checklist mostra o progresso, e o arquivo, ao contrário da conversa, **não é esquecido** entre sessões.
||| >>
{{codigo:specs/tarefas.md}}

## O fluxo com o OpenCode
1. Você escreve a **spec**.
2. No **Plan**: *Leia @specs/spec.md e proponha o plano*. Revise.
3. O Plan **não grava** arquivos: passe ao **Build** e peça para salvar o plano e as tarefas.
4. No Build, **uma tarefa por vez**: *Faça a T1 de @specs/tarefas.md*.
5. **Verifique** os critérios, faça o commit e marque `[x]`.
||| >
> [!goal] Cite os números
> "Faça a T2, que atende o R2; confira com o C1 e o C2." O agente sabe **o que** fazer e **como** conferir.

> [!tip] A spec é viva
> Mudou o requisito? Mude a **spec primeiro**, depois o plano, as tarefas e o código.

## Quem escreve o quê
A **spec** é da **pessoa**: ela conhece o problema, conversa com quem vai usar o sistema e decide o que é certo. O agente pode **revisar** a spec, apontando casos esquecidos, mas não decide o que o sistema deve fazer.

O **plano** e as **tarefas** podem ser **propostos** pelo agente, sempre revisados. O **código** é do agente, conferido pelos **critérios**.
||| >
| Arquivo | Escreve | Revisa |
|---|---|---|
| spec.md | a pessoa | o agente aponta lacunas |
| plano.md | o agente propõe | a pessoa |
| tarefas.md | o agente propõe | a pessoa |
| código | o agente | os critérios e a pessoa |

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **SDD** | *spec-driven development*, guiado por especificação |
| **Spec** | o que o sistema faz e como saber se está certo |
| **Requisito** | o que o sistema deve fazer ou respeitar |
| **Funcional / não funcional** | o que faz / como deve ser (rápido, seguro) |
| **Critério de aceitação** | exemplo concreto com o resultado esperado |
| **Dado, Quando, Então** | formato de critério: situação, ação, resultado |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Escopo** | o que entra no trabalho |
| **Fora do escopo** | o que não fazer agora |
| **Plano** | como a spec será feita: arquivos, decisões, riscos |
| **Risco** | algo que pode dar errado, anotado antes |
| **Tarefa** | passo pequeno, com a sua verificação |
| **Contrato** | acordo escrito do que será entregue |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= A spec | o quê, nunca o como
Requisito | o que deve fazer | R1, R2 numerados ;; Critério | exemplo com o esperado | Dado, Quando, Então ;; Fora do escopo | o que não fazer | evita o a mais
Uma por funcionalidade | em specs/ ;; Escreve | a pessoa ;; Agente | aponta lacunas | não decide
```

## A aula em um slide (2/2)
```scheme
= Do plano ao código | uma tarefa por vez
Plano | arquivos, decisões, riscos | o Plan propõe ;; Tarefas | pequenas e ordenadas | cada uma com verificação ;; Build | uma tarefa | cite R e C
Verificar | os critérios | testes ;; Commit | e marca [x] ;; Mudou? | a spec primeiro
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

> [!tip] Leia a spec também
> Abra `specs/spec.md` e veja a prévia.

## O coração do exemplo (1/6)
O **R1** (a conta) e o **R3** (os erros). Os comentários citam os requisitos: quem lê sabe **por que** cada linha existe.
||| >>
{{codigo:2-14}}

## O coração do exemplo (2/6)
O **R2**: o limite de 75 numa constante, como o plano decidiu.
||| >>
{{codigo:16-22}}

## O coração do exemplo (3/6)
Os **critérios** da spec viram dados: cada um com as entradas e o resultado **esperado**.
||| >>
{{codigo:24-30}}

## O coração do exemplo (4/6)
Os quatro critérios, **iguais** aos da spec, do C1 ao C4.
||| >>
{{codigo:31-40}}

## O coração do exemplo (5/6)
`obter` roda as funções e descreve o resultado em texto; se houver erro, o `catch` devolve `"erro"`.
||| >>
{{codigo:42-52}}

## O coração do exemplo (6/6)
Para cada critério, compara o obtido com o **esperado** e conta os cumpridos. É o que um teste faz: a spec virou **verificação automática**.
||| >>
{{codigo:54-64}}

# Exercício
## Parte 1 · O que é cada frase? (1/2)
Diga se é **requisito**, **critério de aceitação**, **fora do escopo**, **plano** ou **tarefa**:

- a) "Com 18 presenças em 20 aulas, aparece 90.0% regular" ___
- b) "A situação é em risco abaixo de 75%" ___
- c) "Criar `src/frequencia.ts` com a função `frequencia`" ___
||| >
> [!goal] Pergunte
> - Diz **o quê** ou **como**?
> - Tem um **resultado esperado**?
> - É um **passo** a fazer?

## Parte 1 · O que é cada frase? (2/2)
Continue:

- d) "Enviar e-mail aos pais de quem está em risco" (agora não) ___
- e) "T3. Testes em `tests/`; confere: `npm test` passa" ___
- f) "O sistema deve ser rápido" ___
||| >
> [!tip] Atenção
> Uma delas é um requisito **ruim**: reescreva de um jeito que dê para conferir.

## Parte 2 · A spec da sua funcionalidade
No seu repositório, escreva `specs/spec.md` para a frequência, com **objetivo**, **requisitos** numerados, **quatro critérios** e **fora do escopo**.

No OpenCode, peça ao **Plan** o plano a partir da spec; revise. No **Build**, salve `specs/plano.md` e `specs/tarefas.md` e faça **só a T1**. Confira os critérios e anote no diário.
||| >>
```md
## Aula 06 · Spec
- O que o Plan propôs e eu mudei:
- A T1 cumpriu quais critérios?
- O agente fez algo fora do
  escopo? O quê?
```

# Desafio
## Um requisito novo
A escola decidiu: com frequência **de 50% ou menos**, a situação é **reprovado por falta**.

Faça como no SDD: primeiro mude a **spec** (um R4 e um critério C5), depois o **código** do exemplo, com o critério novo na lista. Todos os critérios devem passar.

### Antes de entregar, confira
- [ ] Os critérios antigos continuam ✔?
||| >
> [!tip] Pense
> - 10 de 20 aulas dá exatamente 50%: qual situação?
> - Em que **ordem** testar os limites dentro de `situacao`?
> - O plano precisa mudar? E as tarefas?

{{proxima}}
