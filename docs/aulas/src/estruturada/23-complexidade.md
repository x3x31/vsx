---
aula: 23
titulo: Noções de complexidade de algoritmos
sub: Como o número de passos de um algoritmo cresce quando a entrada cresce, e por que isso importa.
exemplo: passos.por
roda: sim
entradas: 1000
espera: O\(1\):     1 passo[\s\S]*O\(log n\): 9 passos[\s\S]*O\(n\):     1000 passos[\s\S]*O\(n²\):    1000000 passos
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é a **complexidade** de um algoritmo.
2. Contar **passos** em vez de medir segundos.
3. Reconhecer as ordens **O(1)**, **O(log n)**, **O(n)** e **O(n²)** no código.
4. Escolher o algoritmo pelo **crescimento**, retomando busca e ordenação.

# Explicação
## Rápido para quem?
Dois programas que resolvem o mesmo problema podem levar **milissegundos** ou **horas**, dependendo de quantos dados recebem.

**Complexidade** é a medida de **como o trabalho cresce** quando a entrada cresce. A entrada tem um tamanho, que se chama **n**: quantos elementos no vetor, quantos alunos, quantos números.
|||
```scheme
Entrada | o tamanho **n**
v
Algoritmo | quantos passos para esse **n**?
v
Complexidade | como os passos **crescem** quando **n** cresce
```

## Passos, não segundos
> [!note] Por que não medir em segundos?
> O tempo muda de aparelho para aparelho. O número de **passos** (comparações, trocas, voltas de laço) não muda.

Por isso a complexidade conta **passos**: o mesmo programa, com a mesma entrada, dá o mesmo número de passos em qualquer aparelho.
|||
```term
celular antigo:  3 segundos
computador novo: 0,1 segundo
nos dois:        1 000 passos
```

## Contando passos
Para medir a complexidade, conte as operações que mais se repetem, como as **voltas de laço**.

Neste trecho, o laço dá **uma volta por elemento**: com 10 elementos, 10 voltas; com 1 000, 1 000 voltas. O trabalho cresce **junto com n**.
||| >
```portugol
// n voltas: cresce junto com n
para (inteiro i = 0; i < n; i++) {
  soma += v[i]
}
```

## Laço dentro de laço
Aqui, para **cada** volta do laço de fora, o de dentro dá **n** voltas: são **n × n** voltas no total.

O trecho procura valores repetidos: compara cada elemento com todos os outros.
||| >
```portugol
// n × n voltas: laço dentro de laço
para (inteiro i = 0; i < n; i++) {
  para (inteiro j = 0; j < n; j++) {
    se (v[i] == v[j] e i != j) {
      rep++
    }
  }
}
```

## Notação O
> [!tip] Notação O
> Escrevemos **O(n)** e **O(n²)**, lido "ó de n" e "ó de n ao quadrado". O "O" quer dizer **ordem de crescimento**: o que importa é a forma, não o número exato.

Repare na tabela: quando **n** fica 10 vezes maior, o 1º trecho fica 10 vezes mais longo; o 2º, **100 vezes**.
|||
| n | 1º trecho | 2º trecho |
|---|---|---|
| 10 | 10 | 100 |
| 100 | 100 | 10 000 |
| 1 000 | 1 000 | 1 000 000 |

## As ordens mais comuns
```scheme
O(1) · constante | igual para qualquer n: `v[5]` ;; O(log n) · logarítmica | divide ao meio: pesquisa binária
O(n) · linear | uma vez cada: pesquisa sequencial ;; O(n²) · quadrática | laço em laço: bolha, seleção
O(2ⁿ) · exponencial | dobra a cada elemento a mais: Torre de Hanói
```
|||
| Ordem | n = 1 000 | n = 1 000 000 |
|---|---|---|
| O(1) | 1 | 1 |
| O(log n) | 10 | 20 |
| O(n) | 1 000 | 1 milhão |
| O(n²) | 1 milhão | 1 trilhão |

> [!goal] O salto do n²
> Com 1 milhão de elementos, a bolha faria cerca de **1 trilhão** de comparações. A pesquisa binária faz **20**.

## Melhor, pior e médio caso
O número de passos pode depender **dos dados**, não só do tamanho:

| Caso | Pesquisa sequencial |
|---|---|
| **Melhor** | o valor está na 1ª posição: 1 passo |
| **Pior** | o valor não está: n passos |
| **Médio** | em algum lugar do meio: cerca de n/2 |
|||
Quando se fala em complexidade sem dizer qual, é o **pior caso**: a garantia de que **nunca** será mais lento que aquilo.

> [!tip] Bolha esperta
> A bolha com `trocou` (aula 18) tem melhor caso **O(n)** (vetor já ordenado: uma passada) e pior caso **O(n²)**.

> [!note] Memória também conta
> Além do tempo, há a complexidade de **espaço**: quanta memória o algoritmo usa. A recursão, por exemplo, gasta uma chamada na pilha por nível.

## Escolhendo o algoritmo
```scheme
# Retomando a disciplina
Busca | muitas buscas no mesmo vetor: ordene uma vez e use a **binária**, O(log n) por busca
Ordenação | bolha e seleção, O(n²): ótimas para aprender e para vetores pequenos
Laços aninhados | desconfie quando o de dentro também vai até n: O(n²)
```
|||
> [!tip] Três perguntas
> 1. Qual é o **n** do meu problema?
> 2. Quantas **vezes** cada laço roda?
> 3. Há laço **dentro** de laço?

> [!note] Para continuar
> Algoritmos como o *mergesort* e o *quicksort* ordenam em **O(n log n)**: com 1 milhão de elementos, cerca de 20 milhões de passos, em vez de 1 trilhão.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Complexidade** | como o trabalho de um algoritmo cresce quando a entrada cresce |
| **n** | o tamanho da entrada: quantos elementos |
| **Passo** | uma operação básica: comparação, troca, volta de laço |
| **Notação O** (O grande) | a ordem de crescimento: O(1), O(log n), O(n), O(n²) |
| **Constante · linear · quadrática** | não cresce · cresce junto com n · cresce com n × n |
| **Logarítmica** | cresce muito devagar: dividir ao meio a cada passo |
| **Pior caso** | a entrada que exige mais passos; a garantia máxima |
| **Complexidade de espaço** | quanta memória o algoritmo usa |

# Resumo esquematizado
## A aula em um slide
```scheme
= Complexidade | como os **passos** crescem quando **n** cresce
O(1) | não cresce | `v[i]` ;; O(log n) | divide ao meio | pesquisa binária ;; O(n) | um laço até n | pesquisa sequencial
O(n²) | laço dentro de laço | bolha, seleção ;; Pior caso | a garantia | é o que se costuma informar ;; Escolher | pense no n real | 20 passos × 1 trilhão
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida}}

> [!tip] Experimente
> Rode com 10, 100, 1000 e 3000. Qual linha cresce mais rápido? Com 3000, o programa demora um pouco: são 9 milhões de passos.

## O coração do exemplo (1/4)
{{codigo:7-10}}
||| <<
A **complexidade** diz como o número de passos cresce quando a entrada `n` cresce. Lê-se **O** como "ó grande".

**O(1)**: um passo só, seja `n` 10 ou 1 milhão.

## O coração do exemplo (2/4)
{{codigo:12-21}}
||| <<
**O(log n)**: a função **divide** `n` ao meio a cada volta.

Com `n` = 1000, são só 9 passos.

## O coração do exemplo (3/4)
{{codigo:23-31}}
||| <
**O(n)**: uma volta por elemento.

Dobrou o `n`, dobram os passos.

## O coração do exemplo (4/4)
{{codigo:33-43}}
||| <<
**O(n²)**: um laço dentro do outro. Roda `n` voltas para **cada** uma das `n` voltas de fora.

Com `n` = 1000, são um milhão de passos.

# Exercício
## Parte 1 · Qual a complexidade?
Escreva O(1), O(log n), O(n) ou O(n²):

- a) `escreva(v[0])` ___
- b) somar todos os elementos de um vetor ___
- c) pesquisa binária ___
- d) bolha ___
- e) achar o maior elemento ___
|||
- f) comparar cada elemento com todos os outros ___
- g) `para (i = 0; i < n; i++)` seguido de outro igual, **depois** dele ___
- h) dividir `n` por 2 até chegar a 1 ___
- i) com n = 1 000, quantas vezes mais lento é O(n²) que O(n)? ___

## Parte 2 · Laço ou fórmula?
Crie no vsx o arquivo `soma.por`. Leia `n` e calcule a soma de 1 até `n` de dois jeitos:

1. com um **laço**, contando os passos: O(n);
2. com a **fórmula** `n * (n + 1) / 2`: O(1).

Mostre os dois resultados e os passos de cada um.
|||
```term
n: ⟦1000⟧
Laço:    500500 (1000 passos)
Fórmula: 500500 (1 passo)
```

> [!tip] Para pensar
> Com `n` = 1 milhão, quantos passos o laço faria? E a fórmula?

> [!note] Atenção ao tamanho
> Com `n` muito grande, o resultado passa do limite do `inteiro`. Teste até 10 000.

# Desafio
## A previsão
Meça os passos da sua bolha (aula 18) para vetores **em ordem decrescente** (o pior caso) de tamanho 10, 20, 40 e 80.

Monte uma tabela e responda: quando `n` **dobra**, o número de comparações fica multiplicado por quanto? E por quanto ficaria uma pesquisa sequencial?
|||
```term
n    comparações
10   45
20   190
40   ⟦…⟧
80   ⟦…⟧
```

> [!tip] Vetor decrescente
> Preencha com `v[i] = n - i` num laço.

{{proxima}}
