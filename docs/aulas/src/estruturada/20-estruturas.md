---
aula: 20
titulo: Listas, pilhas e filas
sub: Três jeitos de organizar dados num vetor, cada um com suas regras de entrada e saída.
exemplo: atendimento.por
roda: sim
entradas: Ana | Bruno | - | Carla | - | fim
espera: Fila: \[Ana, Bruno\][\s\S]*Atendido: Ana[\s\S]*Fila: \[Bruno, Carla\][\s\S]*do último ao primeiro:\n  Bruno\n  Ana
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Usar um vetor com um **contador** como uma **lista** que cresce e diminui.
2. Montar uma **pilha**: o último a entrar é o primeiro a sair.
3. Montar uma **fila**: o primeiro a entrar é o primeiro a sair.
4. Tratar os casos de estrutura **cheia** e **vazia**.

# Explicação
## Vetor + contador = lista
O vetor tem tamanho **fixo**, mas nem sempre está cheio. Com uma variável que conta **quantos** elementos estão em uso, ele vira uma **lista**.

Com `qtd = 2`, só as posições **0 e 1** valem. As outras ainda estão livres.
||| >
<div class="memory tight"><div class="cell"><span class="label">[0]</span><div class="val">Ana</div></div><div class="cell"><span class="label">[1]</span><div class="val">Bia</div></div><div class="cell"><span class="label">[2]</span><div class="val">–</div></div><div class="cell"><span class="label">[3]</span><div class="val">–</div></div></div>

```portugol
const inteiro MAX = 10
cadeia lista[MAX]
inteiro qtd = 0  // começa vazia

lista[qtd] = "Ana"  // insere no fim
qtd++
```

## Remover do meio
Para tirar o elemento da posição `p`, cada um depois dele **anda uma casa** para a esquerda, e `qtd` diminui.

Removendo a posição 0 de `[Ana, Bia]`: `Bia` vai para a posição 0 e `qtd` vira 1.
||| >>
```portugol
para (inteiro i = p; i < qtd - 1; i++) {
  lista[i] = lista[i + 1]
}
qtd--
```

## Pilha: o último sai primeiro
Uma **pilha** só mexe numa ponta, o **topo**, como uma pilha de pratos: o último colocado é o primeiro retirado. Em inglês, **LIFO** (*last in, first out*).

```portugol small
// empilhar
p[topo] = valor
topo++
// desempilhar
topo--
valor = p[topo]
```
|||
```scheme
# Onde aparecem pilhas
Desfazer | Ctrl+Z desfaz a última ação ;; Voltar | o botão voltar do navegador ;; Chamadas | a pilha de chamadas da aula 16
```

> [!goal] Pilha vazia
> Desempilhar com `topo == 0` daria índice −1. Sempre confira antes.

## Fila: o primeiro sai primeiro
Uma **fila** entra pelo **fim** e sai pelo **começo**, como a fila do lanche. Em inglês, **FIFO** (*first in, first out*).

Quem sai é sempre `f[0]`; depois, todos andam uma casa.
||| >>
```portugol
// enfileirar: no fim
f[qtd] = valor
qtd++
// desenfileirar: sai f[0], todos andam
primeiro = f[0]
para (inteiro i = 0; i < qtd - 1; i++) {
  f[i] = f[i + 1]
}
qtd--
```

## Onde aparecem filas
```scheme
= Filas | quem chega primeiro é atendido primeiro
Impressora | os documentos saem na ordem de envio ;; Senhas | caixas, suporte, lanchonete ;; Mensagens | entregues na ordem em que chegaram
```

> [!note] Andar a fila
> Mover todos a cada saída é simples, mas trabalhoso em filas grandes. Há versões mais rápidas, que guardam onde a fila começa.

## Cheia e vazia
Toda estrutura em vetor tem dois limites, que o programa precisa **conferir antes** de operar:

| Situação | Teste | O que fazer |
|---|---|---|
| **Cheia** | `qtd == MAX` | recusar a entrada |
| **Vazia** | `qtd == 0` | não há o que tirar |

O contador vai por **referência** (`&qtd`): a função precisa mudar o original.
|||
```portugol
funcao enfileirar(cadeia f[],
    inteiro &qtd, cadeia nome) {
  se (qtd == MAX) {
    escreva("Fila cheia!\n")
  } senao {
    f[qtd] = nome
    qtd++
  }
}
```

## Comparando as três
| | Lista | Pilha | Fila |
|---|---|---|---|
| Entra | em qualquer posição | no topo | no fim |
| Sai | de qualquer posição | do topo | do começo |
| Regra | livre | LIFO | FIFO |
| Controle | `qtd` | `topo` | `qtd` (e o começo) |
|||
> [!tip] As três são vetores
> A diferença está nas **regras** de entrada e saída, escritas como funções. Quem usa a pilha só chama `empilhar` e `desempilhar`.

> [!note] Estruturas de dados
> Listas, pilhas e filas são **estruturas de dados**: jeitos organizados de guardar e acessar informações.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Estrutura de dados** | jeito organizado de guardar e acessar dados |
| **Lista** | elementos em sequência; entra e sai de qualquer posição |
| **Pilha** (LIFO) | o último a entrar é o primeiro a sair; mexe só no topo |
| **Fila** (FIFO) | o primeiro a entrar é o primeiro a sair |
| **Topo** | a ponta da pilha onde se empilha e desempilha |
| **Empilhar / desempilhar** | pôr no topo / tirar do topo (em inglês, *push* e *pop*) |
| **Enfileirar / desenfileirar** | entrar no fim / sair do começo da fila |
| **Cheia / vazia** | sem espaço para entrar / sem nada para sair |

# Resumo esquematizado
## A aula em um slide
```scheme
= Estruturas em vetor | vetor + **contador** + **regras** de entrada e saída
Lista | entra e sai de qualquer posição | `qtd` e deslocamento ;; Pilha · LIFO | último a entrar sai primeiro | `p[topo] = x` · `topo--` ;; Fila · FIFO | entra no fim, sai do começo | `f[qtd] = x` · sai `f[0]`
Cheia | recusar entrada | `qtd == MAX` ;; Vazia | não há o que tirar | `qtd == 0` ;; Funções | o contador por referência | `enfileirar(f, &qtd, x)`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida:3-9}}

## O que aparece na tela
Cada `-` atende quem está no **começo** da fila: primeiro Ana, depois Bruno. Quem chegou por último espera mais.

> [!tip] Experimente
> Digite `-` com a fila vazia. E coloque 11 nomes seguidos.
|||
{{saida:10-15}}

## O coração do exemplo (1/4)
{{codigo:8-19}}
||| <
Uma **fila** é um vetor com uma regra: entra no **fim** e sai do **começo**.

`qtd` diz quantos estão na fila. Ele vem por referência (`&`) para a mudança valer fora da função.

## O coração do exemplo (2/4)
{{codigo:21-31}}
||| <
Sair da fila é pelo **começo**: guarda o primeiro e todos andam uma posição para a frente.

`qtd--` diminui o tamanho da fila.

## O coração do exemplo (3/4)
{{codigo:33-40}}
||| <
Uma **pilha** entra e sai pelo **topo**, como uma pilha de pratos.

`topo` é a próxima posição livre: empilhar guarda ali e sobe 1.

## O coração do exemplo (4/4)
{{codigo:79-82}}
||| <<
Para desempilhar, desce o topo e pega quem está lá: o último que entrou sai primeiro.

A **fila** atende na ordem de chegada; o **histórico** é uma **pilha**: mostra primeiro quem foi atendido por último.

# Exercício
## Parte 1 · Acompanhe as operações
Começando **vazias**, uma pilha `P` e uma fila `F` recebem a mesma sequência:

```term
entra 5
entra 8
entra 2
sai
entra 7
sai
```
|||
- a) o 1º valor que sai da pilha ___
- b) o 2º valor que sai da pilha ___
- c) o que sobra na pilha (de baixo para cima) ___
- d) o 1º valor que sai da fila ___
- e) o 2º valor que sai da fila ___
- f) o que sobra na fila (do começo ao fim) ___

## Parte 2 · Desfazer
Crie no vsx o arquivo `desfazer.por`, um editor de frases com **Ctrl+Z**. Cada palavra digitada é **empilhada**; o comando `<` **desfaz** a última; `fim` mostra a frase.
|||
```term
> ⟦Eu⟧
> ⟦gosto⟧
> ⟦não⟧
> ⟦<⟧
Desfeito: não
> ⟦de⟧
> ⟦programar⟧
> ⟦fim⟧
Eu gosto de programar
```

> [!tip] A frase
> Para mostrar, percorra a pilha de **baixo** (`0`) até o **topo**.

# Desafio
## Parênteses equilibrados
Leia uma expressão e diga se os sinais `( )`, `[ ]` e `{ }` estão **equilibrados**: cada um que abre fecha, na ordem certa.

Use uma **pilha** de caracteres: empilhe ao abrir; ao fechar, o topo precisa ser o par correspondente.
|||
```term
Expressão: ⟦{[a + b] * (c - d)}⟧
Equilibrada!
Expressão: ⟦(a + b]⟧
Não equilibrada.
```

> [!tip] No fim
> A pilha também precisa terminar **vazia**: `((a)` sobra um `(`.

{{proxima}}
