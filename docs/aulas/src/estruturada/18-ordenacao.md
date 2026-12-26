---
aula: 18
titulo: Ordenação
sub: Colocar os elementos de um vetor em ordem com dois métodos clássicos: bolha e seleção.
exemplo: bolha.por
roda: sim
entradas: 29 | 10 | 14 | 37 | 13 | 5
espera: Passada 1: 10 14 29 13 5 37[\s\S]*Passada 5: 5 10 13 14 29 37[\s\S]*Ordenado com 10 trocas\.
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar para que serve **ordenar** um vetor.
2. Ordenar com o **método da bolha** (*bubble sort*).
3. Ordenar com o **método da seleção** (*selection sort*).
4. Mudar a ordem (**crescente** ou **decrescente**) e ordenar **vetores paralelos**.

# Explicação
## Por que ordenar?
**Ordenar** é rearranjar os elementos em **ordem crescente** (do menor para o maior) ou **decrescente**.

Dados ordenados são mais fáceis de usar:

- a **pesquisa binária** da aula passada só funciona assim;
- rankings, listas de chamada, relatórios;
- achar o menor, o maior e repetidos fica imediato.
|||
```scheme
Antes | `29 10 14 37 13 5` -> ordenar | crescente -> Depois | `5 10 13 14 29 37`
```

## Tudo é troca
Os métodos simples usam a mesma peça: **comparar** dois elementos e **trocar** quando estão fora de ordem. A troca usa a variável auxiliar da aula 09.

`aux` guarda o valor de `v[a]` antes de ele ser apagado; depois, esse valor vai para `v[b]`.
|||
```portugol
inteiro aux = v[a]
v[a] = v[b]
v[b] = aux
```

## Método da bolha: a ideia
A **bolha** percorre o vetor comparando **vizinhos**: se `v[i] > v[i + 1]`, troca.

Ao fim de uma **passada**, o **maior** elemento chegou ao final, como uma bolha que sobe. A próxima passada não precisa olhar o último.
|||
Primeira passada em `29 10 14 37 13 5`:

```term small
29 10 → troca   10 29 14 37 13 5
29 14 → troca   10 14 29 37 13 5
29 37 → ok      10 14 29 37 13 5
37 13 → troca   10 14 29 13 37 5
37  5 → troca   10 14 29 13 5 37
```

> [!tip] Quantas passadas?
> Com `n` elementos, no máximo **n − 1** passadas: a cada uma, mais um elemento fica no lugar.

## Método da bolha: o código
Dois laços **aninhados**: o de fora conta as passadas, o de dentro compara os vizinhos.

`i < n - p`: a cada passada, o fim do vetor já está pronto e não precisa ser comparado.
||| >>
```portugol
para (inteiro p = 1; p < n; p++) {
  para (inteiro i = 0; i < n - p; i++) {
    se (v[i] > v[i + 1]) {
      trocar(v, i, i + 1)
    }
  }
}
```

## Bolha: limite e ordem
> [!goal] Cuidado com o limite
> Com `i < n`, o `v[i + 1]` da última volta sai do vetor: *A posição 6 não existe…*

> [!tip] Decrescente
> Troque `>` por `<` na comparação. Só isso.
|||
```portugol
// decrescente: < no lugar de >
se (v[i] < v[i + 1]) {
  trocar(v, i, i + 1)
}
```

## Método da seleção
A **seleção** procura o **menor** elemento e o coloca na **primeira** posição. Depois procura o menor do resto e coloca na segunda. E assim por diante.

> [!note] Poucas trocas
> A seleção faz no máximo **uma troca por passada**. A bolha pode trocar muito mais.
||| >>
```portugol
para (inteiro i = 0; i < n - 1; i++) {
  inteiro menor = i
  para (inteiro j = i + 1; j < n; j++) {
    se (v[j] < v[menor]) {
      menor = j
    }
  }
  trocar(v, i, menor)
}
```

## Seleção passo a passo
A cada passada, o **menor do resto** vai para a próxima posição.

Na 2ª passada, o menor do resto já é o 10, que está no lugar: não há troca.

Depois de 5 passadas, as 6 posições estão em ordem.
||| >
```term
29 10 14 37 13 5  → 5 troca com 29
 5 10 14 37 13 29 → 10 fica
 5 10 14 37 13 29 → 13 troca com 14
 5 10 13 37 14 29 → 14 troca com 37
 5 10 13 14 37 29 → 29 troca com 37
 5 10 13 14 29 37
```

## Comparando e ordenando paralelos
| | Bolha | Seleção |
|---|---|---|
| Ideia | troca vizinhos | escolhe o menor |
| Comparações | cerca de n²/2 | cerca de n²/2 |
| Trocas | muitas | até n − 1 |
| Já ordenado | pode parar cedo | compara tudo |
|||
Com **vetores paralelos** (nomes e notas), cada troca deve mexer nos **dois** vetores, senão o nome se separa da nota:

```portugol small
se (notas[i] < notas[i + 1]) {
  trocar_real(notas, i, i + 1)
  trocar_cadeia(nomes, i, i + 1)
}
```

> [!tip] n²
> Com 1 000 elementos, cerca de 500 mil comparações. Métodos mais rápidos (como o *quicksort*) ficam para depois.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Ordenar** | rearranjar os elementos em ordem |
| **Crescente / decrescente** | do menor para o maior / do maior para o menor |
| **Método da bolha** (bubble sort) | compara vizinhos e troca; o maior sobe para o fim |
| **Método da seleção** (selection sort) | escolhe o menor do resto e o põe na posição certa |
| **Passada** | uma volta completa do laço de fora |
| **Troca** | dois elementos mudam de lugar, com uma variável auxiliar |
| **Algoritmo** | sequência de passos para resolver um problema |
| **n²** | "n ao quadrado": o número de comparações cresce muito com o tamanho |

# Resumo esquematizado
## A aula em um slide
```scheme
= Ordenação | **comparar** e **trocar** até tudo ficar em ordem
Bolha | vizinhos fora de ordem trocam | `se (v[i] > v[i + 1])` ;; Seleção | acha o menor e põe na frente | `se (v[j] < v[menor])` ;; Troca | variável auxiliar | `aux = v[a]; v[a] = v[b]; v[b] = aux`
Decrescente | inverte a comparação | `>` vira `<` ;; Paralelos | troca nos **dois** vetores | nome junto da nota ;; Cuidado | limite do laço de dentro | `i < n - p`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida:1-6}}

## O que aparece na tela
Cada passada leva o **maior** número que sobrou para o fim: primeiro o 37, depois o 29, e assim por diante.

> [!tip] Experimente
> Digite 1 2 3 4 5 6, já em ordem. Quantas trocas?
||| >
{{saida:7-13}}

## O coração do exemplo (1/4)
{{codigo:21-28}}
||| <
O **método da bolha** compara **vizinhos**: `v[i]` com `v[i + 1]`.

A cada **passada**, o maior que ainda está fora do lugar "sobe" até o fim, como bolha na água.

## O coração do exemplo (2/4)
{{codigo:29-34}}
||| <
Se o da esquerda é maior, os dois estão fora de ordem: `trocar` inverte e `trocas` conta.

O laço de dentro vai só até `TAM - passada`: o fim já está ordenado.

## O coração do exemplo (3/4)
{{codigo:14-19}}
||| <<
`trocar` usa uma variável **auxiliar**.

Sem `aux`, o valor de `v[a]` se perderia ao receber `v[b]`.

## O coração do exemplo (4/4)
{{codigo:35-38}}

{{codigo:47-50}}
||| <<
Depois de cada passada, o vetor é mostrado: dá para ver os maiores chegando ao fim.

A função devolve quantas trocas fez.

# Exercício
## Parte 1 · Teste de mesa
Ordene `{7, 3, 9, 1}` em ordem crescente. Escreva o vetor ao fim de cada passada:
|||
- a) bolha, passada 1 ___
- b) bolha, passada 2 ___
- c) bolha, passada 3 ___
- d) seleção, passada 1 ___
- e) seleção, passada 2 ___
- f) trocas: bolha × seleção ___

## Parte 2 · Ranking do campeonato
Crie no vsx o arquivo `ranking.por` com dois vetores paralelos:

```portugol
cadeia times[5] = {
  "Leões", "Águias", "Tubarões",
  "Lobos", "Falcões"}
inteiro pontos[5] =
  {12, 18, 9, 18, 15}
```

Ordene pela pontuação, do **maior** para o **menor**, com o método da **seleção**, e mostre a classificação.
|||
```term
Classificação:
1º Águias - 18
2º Lobos - 18
3º Falcões - 15
4º Leões - 12
5º Tubarões - 9
```

> [!tip] Lembre
> Cada troca mexe em `pontos` **e** em `times`.

# Desafio
## Bolha esperta
Se uma passada inteira acontece **sem nenhuma troca**, o vetor já está ordenado e as passadas seguintes são inúteis.

Melhore a bolha com uma variável `logico trocou` e mostre quantas passadas foram feitas.
|||
```term
Digite 6 números: ⟦1⟧ ⟦2⟧ ⟦3⟧ ⟦5⟧ ⟦4⟧ ⟦6⟧
Ordenado: 1 2 3 4 5 6
Passadas: 2
```

> [!tip] Troque o para
> Um `enquanto (trocou)` combina melhor que o `para` das passadas.

{{proxima}}
