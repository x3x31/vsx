---
aula: 10
titulo: Matrizes: vetores com linhas e colunas
sub: Uma tabela de valores do mesmo tipo, com dois índices: a linha e a coluna.
exemplo: sala.por
roda: sim
entradas: 2 | 3
espera: F1  \. \. X \. \.[\s\S]*F2  \. \. X \. \.[\s\S]*F3  \. \. \. \. X[\s\S]*Lugares livres: 12
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **matriz** e quando ela é melhor que um vetor.
2. Declarar matrizes com **linhas** e **colunas**.
3. Acessar uma posição pelos **dois índices**: `m[linha][coluna]`.
4. Percorrer uma matriz com **laços aninhados**, um dentro do outro.

# Explicação
## Do vetor para a tabela
Um vetor é uma **fila** de valores. Mas muitos dados são **tabelas**: lugares de uma sala, notas por bimestre, um tabuleiro.

Uma **matriz** é um vetor com **duas dimensões**: **linhas** e **colunas**. Cada posição é uma **célula**.
|||
```scheme
= sala[3][5] | 3 linhas (filas) × 5 colunas (cadeiras) = 15 posições
Linha | o **primeiro** índice | `sala[0]` é a 1ª fila ;; Coluna | o **segundo** índice | `sala[0][2]` é a 3ª cadeira
```

> [!note] Mesmo tipo
> Como no vetor, todas as posições têm **o mesmo tipo**.

## Declarando uma matriz
Primeiro o número de **linhas**, depois o de **colunas**:

```portugol
// 2 linhas, 3 colunas
inteiro m[2][3]
// 15 lugares
caracter sala[3][5]
real notas[2][4] = {
  // linha 0
  {7.0, 8.5, 6.0, 9.0},
  // linha 1
  {5.5, 6.0, 7.5, 8.0}
}
```
|||
Na inicialização, cada **linha** vai entre suas próprias chaves `{ }`.

> [!tip] Constantes de novo
> `const inteiro FILAS = 3` e `CADEIRAS = 5` deixam claro o que cada índice quer dizer.

> [!note] Sem valores
> Como no vetor, a matriz começa com **zeros** ou textos vazios.

## Dois índices: linha e coluna
`m[linha][coluna]`: os dois começam em **0**.

```portugol
notas[0][0]        // 7.0
notas[1][3]        // 8.0
notas[1][0] = 6.5  // muda a célula
sala[f - 1][c - 1] = 'X'
```
||| <
Numa matriz `[3][5]`, as linhas vão de **0 a 2** e as colunas de **0 a 4**.

<div class="memory tight"><div class="cell"><span class="label">[0][0]</span><div class="val">.</div></div><div class="cell"><span class="label">[0][1]</span><div class="val">.</div></div><div class="cell"><span class="label">[0][2]</span><div class="val">X</div></div><div class="cell"><span class="label">[0][3]</span><div class="val">.</div></div></div>

> [!goal] Fora da matriz
> `sala[3][0]` não existe: o vsx avisa *A posição 3 não existe em "sala" (vai de 0 a 2)*.

## Laços aninhados
Para percorrer a tabela, um `para` anda pelas **linhas** e, **dentro** dele, outro anda pelas **colunas**. São **laços aninhados**.

O `para` de dentro ficou em duas linhas para caber: o Portugol lê as duas como uma só.
||| >>
```portugol
para (inteiro f = 0; f < FILAS; f++) {
  para (inteiro c = 0;
        c < CADEIRAS; c++) {
    sala[f][c] = '.'
  }
}
```

## A ordem das células
Para cada linha `f`, o laço de dentro passa por **todas** as colunas. Só depois o de fora avança para a próxima linha.

> [!tip] Mostrar como tabela
> Escreva `"\n"` depois do laço de dentro: cada linha da matriz vira uma linha na tela.
||| >
Ordem das células visitadas:

```term
[0][0] [0][1] [0][2] [0][3] [0][4]
[1][0] [1][1] … [1][4]
[2][0] [2][1] … [2][4]
```

## Somando linhas e colunas
Muitas perguntas sobre tabelas são **totais**: total de cada linha, de cada coluna, ou de tudo.

O **acumulador** `soma` zera a cada linha, porque é declarado **dentro** do primeiro laço.

> [!note] Tamanho da matriz
> A biblioteca Util tem `u.numero_linhas(m)` e `u.numero_colunas(m)`.
||| >
```portugol
para (inteiro a = 0; a < 2; a++) {
  real soma = 0.0
  para (inteiro b = 0; b < 4; b++) {
    soma += notas[a][b]
  }
  escreva("Média: ", soma / 4, "\n")
}
```

## Total de uma coluna
Para somar uma **coluna**, troque a ordem: o laço de **fora** anda nas colunas e o de **dentro**, nas linhas.

Agora `soma` zera a cada **coluna** e junta os valores de cima para baixo.
||| >
```portugol
para (inteiro b = 0; b < 4; b++) {
  real soma = 0.0
  para (inteiro a = 0; a < 2; a++) {
    soma += notas[a][b]
  }
  escreva("Total: ", soma, "\n")
}
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Matriz** | vetor com duas dimensões: linhas e colunas |
| **Dimensão** | cada "direção" da estrutura; o vetor tem 1, a matriz tem 2 |
| **Linha** | o primeiro índice: `m[linha][…]` |
| **Coluna** | o segundo índice: `m[…][coluna]` |
| **Célula** | uma posição da matriz, encontrada por linha e coluna |
| **Laços aninhados** | um laço dentro do outro; o de dentro roda inteiro a cada volta do de fora |
| **Inicialização** | dar valores na declaração, uma `{ }` por linha |
| **Tabuleiro, grade** | exemplos comuns de matriz: jogos, mapas, planilhas |

# Resumo esquematizado
## A aula em um slide
```scheme
= Matriz | **tabela** de valores do mesmo tipo: linhas × colunas
Declarar | linhas, depois colunas | `caracter sala[3][5]` · `{ {…}, {…} }` ;; Acessar | dois índices, ambos a partir de **0** | `sala[linha][coluna]` ;; Percorrer | laços **aninhados** | `para` das linhas › `para` das colunas
Totais | acumulador zerado a cada linha | `soma += m[a][b]` ;; Tamanho | biblioteca Util | `u.numero_linhas(m)` · `u.numero_colunas(m)` ;; Cuidado | linha ou coluna fora da faixa | `sala[3][0]` em `[3][5]`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida}}

> [!tip] Experimente
> Reserve a fila 1, cadeira 3: ela já está vendida. Como o programa poderia avisar isso?

## O coração do exemplo (1/4)
{{codigo:9-10}}

{{codigo:12-19}}
||| <<
A **matriz** tem linhas e colunas: `sala[f][c]` é a fila `f`, cadeira `c`.

Um laço passa pelas **linhas**; dentro dele, outro passa pelas **colunas**. Cada cadeira começa com `'.'` (livre).

## O coração do exemplo (2/4)
{{codigo:20-32}}
||| <
Uma posição muda com os **dois índices**: `sala[0][2]` é a fila 1, cadeira 3.

Quem usa o programa conta a partir de **1**, mas o índice começa em **0**: por isso o `- 1` na última linha.

## O coração do exemplo (3/4)
{{codigo:34-41}}
||| <<
Para mostrar, os mesmos dois laços.

O de fora escreve o nome da fila (`F1`, `F2`…); o de dentro escreve as cadeiras lado a lado.

## O coração do exemplo (4/4)
{{codigo:42-48}}
||| <<
No mesmo laço, cada `'.'` encontrado soma 1 em `livres`: é o **contador** da aula 08.

O `"\n"` no fim de cada fila pula para a próxima linha do mapa.

# Exercício
## Parte 1 · Acompanhe a matriz
```portugol
inteiro m[3][3] = {
  {1, 2, 3},
  {4, 5, 6},
  {7, 8, 9}
}
inteiro s = 0
para (inteiro i = 0; i < 3; i++) {
  s += m[i][i]
}
m[2][0] = m[0][2] * 10
```
||| <
- a) `m[1][2]` ___
- b) `m[2][1]` ___
- c) valor final de `s` ___
- d) valor final de `m[2][0]` ___
- e) quantas células tem `m`? ___
- f) qual o índice da última célula? ___

## Parte 2 · Vendas da equipe
Crie no vsx o arquivo `vendas.por` com esta matriz (3 vendedores × 4 semanas):

```portugol small
inteiro v[3][4] = {
  {12, 15, 9, 14},
  {8, 11, 13, 10},
  {16, 7, 12, 17}
}
```
|||
O programa deve mostrar:

1. o **total de cada vendedor** (soma da linha);
2. o **total de cada semana** (soma da coluna);
3. o **total geral** e o **vendedor campeão**.

```term small
Vendedor 1: 50
…
Semana 1: 36
…
Total geral: 144
Campeão: vendedor 3
```

# Desafio
## A diagonal e a transposta
Leia uma matriz **3 × 3** de inteiros e mostre:

1. a soma da **diagonal principal** (as células em que linha = coluna);
2. a matriz **transposta**: as linhas viram colunas.
|||
```term
Diagonal: 15
Transposta:
1 4 7
2 5 8
3 6 9
```

> [!tip] Sem outra matriz
> Para mostrar a transposta, basta trocar os índices: escreva `m[c][l]` em vez de `m[l][c]`.

{{proxima}}
