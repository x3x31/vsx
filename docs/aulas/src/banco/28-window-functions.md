---
aula: 28
titulo: "Funções de janela: OVER e PARTITION BY"
sub: Calcular posições, totais e comparações sem juntar as linhas, com ROW_NUMBER, RANK, SUM e LAG sobre uma janela.
exemplo: ranking.sql
roda: sim
espera: jogador │ pontos │ pos\n─+┼─+┼─+\nAna     │     30 │   1\nLia     │     30 │   1\nBia     │     25 │   3\nRui     │     20 │   4\nTéo     │     15 │   5\n5 linha\(s\)\njogador │ equipe │ pontos │ da_equipe\n─+┼─+┼─+┼─+\nAna     │ azul   │     30 │        65
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **função de janela** e a diferença para o `GROUP BY`.
2. Numerar e classificar linhas com **`ROW_NUMBER`**, **`RANK`** e **`DENSE_RANK`**.
3. Separar a janela em grupos com **`PARTITION BY`** e somar com **total acumulado**.
4. Comparar uma linha com a anterior usando **`LAG`** e **`LEAD`**.

# Explicação
## GROUP BY junta as linhas
O **`GROUP BY`** (aula 13) **junta** as linhas de cada grupo numa só: a soma da equipe aparece, mas os jogadores **somem** do resultado.

Às vezes queremos as **duas coisas**: cada jogador na sua linha **e**, ao lado, a soma da equipe ou a sua posição no ranking.
||| >>
```sql
SELECT equipe, SUM(pontos) AS total
FROM jogo
GROUP BY equipe;
```
```term
equipe │ total
───────┼──────
azul   │    65
verde  │    55
```

## Função de janela
Uma **função de janela** (*window function*) calcula sobre um **conjunto de linhas**, a **janela**, mas **não junta** as linhas: cada uma continua no resultado, com o cálculo ao lado.

Quem transforma uma função em função de janela é o **`OVER`** (sobre). Aqui, o `SUM` com `OVER` e **`PARTITION BY equipe`** (divide por equipe) soma os pontos da equipe de cada jogador.
||| >>
```sql
SELECT jogador, equipe, pontos,
  SUM(pontos) OVER (
    PARTITION BY equipe) AS da_equipe
FROM jogo;
```
```term
jogador │ equipe │ pontos │ da_equipe
────────┼────────┼────────┼──────────
Ana     │ azul   │     30 │        65
Rui     │ azul   │     20 │        65
Téo     │ azul   │     15 │        65
Lia     │ verde  │     30 │        55
Bia     │ verde  │     25 │        55
```

## As partes do OVER
Dentro do `OVER` vão duas partes, as duas opcionais:

- **`PARTITION BY`**: divide as linhas em **grupos**; a função recomeça em cada um. Sem ele, a janela é a tabela inteira.
- **`ORDER BY`**: a **ordem** dentro da janela: quem é o 1º, o 2º...
||| >
| Dentro do `OVER` | A janela |
|---|---|
| `()` | todas as linhas |
| `(PARTITION BY equipe)` | as da equipe |
| `(ORDER BY pontos DESC)` | todas, em ordem |
| os dois juntos | as da equipe, em ordem |

## Numerar e classificar
Três funções dão a **posição** de cada linha na ordem do `OVER`. Elas só se diferenciam no **empate**:

- **`ROW_NUMBER`** (número da linha): numera 1, 2, 3... e **desempata** do seu jeito;
- **`RANK`** (classificação): empatados ficam iguais e **pula** o número seguinte;
- **`DENSE_RANK`** (classificação densa): empatados iguais, **sem pular**.
||| >>
```sql
SELECT jogador, pontos,
  ROW_NUMBER() OVER (
    ORDER BY pontos DESC) AS lin,
  RANK() OVER (
    ORDER BY pontos DESC) AS rk,
  DENSE_RANK() OVER (
    ORDER BY pontos DESC) AS dr
FROM jogo;
```

## O empate
Ana e Lia têm **30** cada. O `ROW_NUMBER` dá 1 e 2 mesmo assim; `RANK` e `DENSE_RANK` dão **1** às duas.

Depois delas, a Bia: o `RANK` dá **3** (há duas na frente) e o `DENSE_RANK` dá **2** (é o segundo valor).
||| >
```term
jogador │ pontos │ lin │ rk │ dr
────────┼────────┼─────┼────┼───
Ana     │     30 │   1 │  1 │  1
Lia     │     30 │   2 │  1 │  1
Bia     │     25 │   3 │  3 │  2
Rui     │     20 │   4 │  4 │  3
Téo     │     15 │   5 │  5 │  4
```

## A posição dentro de cada grupo
Com **`PARTITION BY`** e **`ORDER BY`** juntos, a numeração **recomeça** em cada equipe: Ana é a 1ª da azul e Lia, a 1ª da verde.

É assim que se monta o "melhor de cada grupo", que veremos no fim da explicação.
||| >>
```sql
SELECT jogador, equipe,
  ROW_NUMBER() OVER (PARTITION BY
    equipe ORDER BY pontos DESC) AS n
FROM jogo ORDER BY equipe, n;
```
```term
jogador │ equipe │ n
────────┼────────┼──
Ana     │ azul   │ 1
Rui     │ azul   │ 2
Téo     │ azul   │ 3
Lia     │ verde  │ 1
Bia     │ verde  │ 2
```

## Total acumulado
Um **`SUM`** com **`ORDER BY`** no `OVER` soma **da primeira linha até a atual**: é o **total acumulado**, como o saldo de um extrato.

No dia 2, o saldo é 100 − 30 = 70; no dia 3, 70 + 50 = 120.
||| >>
```sql
SELECT dia, valor,
  SUM(valor) OVER (
    ORDER BY dia) AS saldo
FROM caixa;
```
```term
dia │ valor │ saldo
────┼───────┼──────
  1 │   100 │   100
  2 │   -30 │    70
  3 │    50 │   120
  4 │   -20 │   100
```

## LAG e LEAD: a linha vizinha
**`LAG(coluna)`** (atraso) traz o valor da linha **anterior** na ordem do `OVER`; **`LEAD(coluna)`** (dianteira) traz o da **próxima**.

A primeira linha não tem anterior: o `LAG` dá **`NULL`**, e a conta com `NULL` também dá `NULL` (aula 11).
||| >>
```sql
SELECT dia, valor,
  LAG(valor) OVER (
    ORDER BY dia) AS antes
FROM caixa;
```
```term
dia │ valor │ antes
────┼───────┼──────
  1 │   100 │  NULL
  2 │   -30 │   100
  3 │    50 │   -30
  4 │   -20 │    50
```

## O melhor de cada grupo
A função de janela é calculada **depois** do `WHERE`, por isso **não pode** ir no `WHERE` da mesma consulta.

A saída: calcular a posição numa **CTE** (aula 27) e filtrar `n = 1` na consulta de fora.
||| >>
```sql
WITH r AS (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY equipe
    ORDER BY pontos DESC) AS n
  FROM jogo)
SELECT equipe, jogador, pontos
FROM r WHERE n = 1;
```
```term
equipe │ jogador │ pontos
───────┼─────────┼───────
azul   │ Ana     │     30
verde  │ Lia     │     30
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Função de janela** | calcula sobre várias linhas sem juntá-las |
| **Janela** | as linhas que entram no cálculo de cada linha |
| **`OVER (...)`** | diz que a função é de janela e qual é a janela |
| **`PARTITION BY`** | divide a janela em grupos |
| **`ROW_NUMBER` / `RANK` / `DENSE_RANK`** | numera / classifica pulando / sem pular |
| **Total acumulado** | soma da primeira linha até a atual |
| **`LAG` / `LEAD`** | o valor da linha anterior / da próxima |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Função de janela | calcula sem juntar
`GROUP BY` | junta as linhas | uma por grupo ;; `OVER` | mantém as linhas | cálculo ao lado ;; Janela | linhas do cálculo | `OVER ()` = todas
`PARTITION BY` | grupos | recomeça em cada ;; `ORDER BY` | ordem na janela | quem é o 1º ;; Filtrar | não no `WHERE` | CTE + `n = 1`
```

## A aula em um slide (2/2)
```scheme
= As funções | posição, soma, vizinha
`ROW_NUMBER` | 1, 2, 3 | sem empate ;; `RANK` | 1, 1, 3 | pula ;; `DENSE_RANK` | 1, 1, 2 | não pula
`SUM` + `ORDER BY` | acumulado | saldo do extrato ;; `LAG` | linha anterior | 1ª dá `NULL` ;; `LEAD` | próxima linha | última dá `NULL`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-11}}

## O coração do exemplo (1/4)
O `.open` grava o banco em `banco/ranking.db`, que abre no editor de SQLite. A tabela dos jogos.
||| >>
{{codigo:1-9}}

## O coração do exemplo (2/4)
Cinco jogadores em duas equipes; Ana e Lia empatam com 30.
||| >>
{{codigo:10-15}}

## O coração do exemplo (3/4)
O `RANK` dá a posição no geral: as duas empatadas ficam em 1º e ninguém fica em 2º.
||| >>
{{codigo:17-22}}

## O coração do exemplo (4/4)
O `SUM` com `PARTITION BY` põe o total da equipe ao lado de cada jogador.
||| >>
{{codigo:24-29}}

# Exercício
## Parte 1 · Qual é a posição?
Notas em ordem decrescente: **10, 9, 9, 8, 8, 7**.

Escreva a coluna que cada função dá:

- a) `ROW_NUMBER()` ___
- b) `RANK()` ___
- c) `DENSE_RANK()` ___
- d) `LAG(nota)` ___
||| >
```sql
SELECT nota,
  RANK() OVER (
    ORDER BY nota DESC) AS rk
FROM prova;
```

## Parte 2 · O extrato
Crie no vsx o arquivo `extrato.sql` com `movimento` (`dia`, `descricao`, `valor`): salário de 2000 e três gastos.

Mostre cada movimento com o **saldo acumulado** ao lado, em ordem de dia.
||| >
```term
dia │ descricao │ valor │ saldo
────┼───────────┼───────┼──────
  1 │ salário   │  2000 │  2000
  3 │ aluguel   │  -800 │  1200
  5 │ mercado   │  -350 │   850
  9 │ farmácia  │   -90 │   760
4 linha(s)
```

# Desafio
## O melhor aluno de cada turma
Crie `melhores.sql` com `aluno` (`nome`, `turma`, `nota`), duas turmas.

Mostre só o aluno de **maior nota de cada turma**, com `ROW_NUMBER` e `PARTITION BY` numa CTE.

### Antes de entregar, confira
- [ ] O filtro `n = 1` está fora da CTE?
||| >
```term
turma │ nome │ nota
──────┼──────┼─────
A     │ Ana  │    9
B     │ Bia  │    8
2 linha(s)
```

{{proxima}}
