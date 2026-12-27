---
aula: 19
titulo: CASE WHEN
sub: Decidir dentro da consulta, como um se/senão: classificar, traduzir valores e contar por condição.
exemplo: boletim.sql
roda: sim
espera: Ana  │  9\.5 │ aprovado\nRui  │    4 │ reprovado\nLia  │    7 │ aprovado\nEdu  │  5\.5 │ recuperação\nBia  │ NULL │ sem nota\n5 linha\(s\)[\s\S]*Edu  │ uma\nBia  │ nenhuma\n5 linha\(s\)\naprovados │ outros\n─+┼─+\n        2 │      2
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Escrever um **`CASE WHEN`**, o "se/senão" do SQL, para criar uma coluna calculada.
2. Saber a ordem das condições, o **`ELSE`** e o que acontece **sem** ele.
3. Usar a forma **simples**, `CASE coluna WHEN valor`, para traduzir códigos.
4. Usar o `CASE` no **`ORDER BY`**, no **`UPDATE`** e para **contar** por condição com `SUM`.

# Explicação
## CASE: o se/senão do SQL
No Portugol, o **se/senão** escolhia o que fazer. No SQL, o **`CASE`** (caso) escolhe **um valor** para cada linha: ele é uma **expressão** e pode ir onde vai uma coluna.

**`WHEN condição THEN valor`** (quando... então...) testa uma condição; **`ELSE`** (senão) dá o valor quando nenhuma serve; **`END`** fecha.
||| >>
```sql
SELECT nome, nota,
  CASE
    WHEN nota >= 7 THEN 'aprovado'
    ELSE 'outros'
  END AS situacao
FROM aluno;
```

## Do Portugol para o SQL
Cada parte do se/senão tem o seu par no `CASE`. A diferença: o `CASE` não **executa** comandos, ele **devolve um valor**, que vira a coluna `situacao` de cada linha.
||| >
| Portugol | SQL |
|---|---|
| `se (nota >= 7)` | `WHEN nota >= 7` |
| `entao` | `THEN 'aprovado'` |
| `senao` | `ELSE 'outros'` |
| `fimse` | `END` |

## Várias condições, de cima para baixo
O `CASE` testa os `WHEN` **em ordem** e para no **primeiro** verdadeiro. Por isso a ordem importa: a nota 9,5 também é `>= 5`, mas já parou no `>= 7`.
||| >>
```sql
SELECT nome, nota,
  CASE
    WHEN nota IS NULL THEN 'sem nota'
    WHEN nota >= 7 THEN 'aprovado'
    WHEN nota >= 5 THEN 'recuperação'
    ELSE 'reprovado'
  END AS situacao
FROM aluno;
```

## O NULL primeiro
O **`NULL`** vem primeiro: comparar `NULL >= 7` dá **desconhecido**, nem verdadeiro nem falso, e Bia cairia no `ELSE` como "reprovado".

Com o `IS NULL` no topo, cada aluno recebe a situação certa.
||| >>
```term
nome │ nota │ situacao
─────┼──────┼────────────
Ana  │  9.5 │ aprovado
Rui  │    4 │ reprovado
Lia  │    7 │ aprovado
Edu  │  5.5 │ recuperação
Bia  │ NULL │ sem nota
5 linha(s)
```

## Sem ELSE, vem NULL
O **`ELSE`** é opcional. Sem ele, a linha que não cai em nenhum `WHEN` recebe **`NULL`**.

Às vezes é o que se quer (marcar só alguns); na maioria das vezes, escreva o `ELSE` para não aparecer `NULL` sem querer.
||| >>
```sql
SELECT nome,
  CASE WHEN nota >= 7
       THEN 'ok' END AS s
FROM aluno;
```
```term
nome │ s
─────┼─────
Ana  │ ok
Rui  │ NULL
Lia  │ ok
Edu  │ NULL
Bia  │ NULL
```

## CASE simples: traduzir valores
Quando todas as condições comparam **a mesma coluna** com `=`, há uma forma curta: **`CASE coluna WHEN valor THEN ...`**.

Serve para **traduzir códigos**: 0 vira "nenhuma", 1 vira "uma", `'M'` vira "manhã". Ela só testa **igualdade**: para `>`, `<` ou `IS NULL`, use a forma completa.
||| >>
```sql
SELECT nome, CASE faltas
  WHEN 0 THEN 'nenhuma'
  WHEN 1 THEN 'uma'
  ELSE 'várias' END AS faltas
FROM aluno;
```
```term
nome │ faltas
─────┼────────
Ana  │ várias
...
Edu  │ uma
Bia  │ nenhuma
```

## Contar por condição: SUM(CASE)
Um truque muito usado: **`SUM(CASE WHEN ... THEN 1 ELSE 0 END)`**. Cada linha vale 1 se a condição é verdadeira, 0 se não; a soma é a **contagem**.

Assim, numa linha só, várias contagens lado a lado. Repare: Bia (`NULL`) não entra em nenhuma das duas, porque `NULL < 7` também é desconhecido: 2 + 2 = 4 de 5 alunos.
||| >>
```sql
SELECT
  SUM(CASE WHEN nota >= 7
      THEN 1 ELSE 0 END) AS aprovados,
  SUM(CASE WHEN nota < 7
      THEN 1 ELSE 0 END) AS outros
FROM aluno;
```
```term
aprovados │ outros
──────────┼───────
        2 │      2
1 linha(s)
```

## CASE no GROUP BY
O `CASE` também pode **criar os grupos**: o apelido `grupo` vai no `GROUP BY`, e cada linha cai no grupo que o `CASE` escolheu.

Aqui, Bia vai para "outros", porque o `ELSE` pega tudo o que não é `>= 7`, até o `NULL`.
||| >>
```sql
SELECT
  CASE WHEN nota >= 7
       THEN 'aprovado'
       ELSE 'outros' END AS grupo,
  COUNT(*) AS n
FROM aluno
GROUP BY grupo;
```
```term
grupo    │ n
─────────┼──
aprovado │ 2
outros   │ 3
```

## CASE no ORDER BY e no UPDATE
No **`ORDER BY`**, o `CASE` cria uma ordem própria: aqui, quem tem nota primeiro (0) e os `NULL` no fim (1).

No **`UPDATE`**, ele muda cada linha de um jeito: soma 1 ponto só em quem tem nota abaixo de 5; os outros ficam com a própria nota (`ELSE nota`).
||| >>
```sql
SELECT nome, nota FROM aluno
ORDER BY
  CASE WHEN nota IS NULL
       THEN 1 ELSE 0 END,
  nota DESC;

UPDATE aluno
SET nota = CASE
  WHEN nota < 5 THEN nota + 1
  ELSE nota END;
```

## iif: o CASE curto
Para um se/senão com **uma condição só**, o SQLite tem **`iif(condição, se verdadeiro, se falso)`**, a mesma ideia do `CASE WHEN ... THEN ... ELSE ... END`.

O SQL Server também tem `iif`; o MySQL usa `IF(...)`. O `CASE` funciona em **todos** os bancos: prefira-o quando o código for para outro banco.
||| >>
```sql
SELECT nome,
  iif(faltas > 10, 'risco', 'ok')
    AS freq
FROM aluno;
```
```term
nome │ freq
─────┼──────
Ana  │ ok
Rui  │ risco
Lia  │ ok
...
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`CASE ... END`** | escolhe um valor para cada linha, como o se/senão |
| **`WHEN ... THEN`** | quando a condição é verdadeira, então este valor |
| **`ELSE`** | senão: o valor quando nenhum `WHEN` serve |
| **Expressão** | algo que dá um valor e pode ir onde vai uma coluna |
| **CASE simples** | `CASE coluna WHEN valor`: só testa igualdade |
| **`SUM(CASE ...)`** | conta as linhas que cumprem a condição |
| **`iif(c, a, b)`** | o `CASE` curto do SQLite: se `c`, `a`; senão, `b` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= CASE | o se/senão do SQL
`WHEN c THEN v` | quando, então | um por condição ;; Ordem | de cima para baixo | para no primeiro ;; `NULL` | teste primeiro | `IS NULL`
`ELSE` | senão | sem ele, `NULL` ;; `END` | fecha | com `AS nome` ;; Simples | `CASE col WHEN 0` | só igualdade
```

## A aula em um slide (2/2)
```scheme
= Onde usar | em qualquer lugar de valor
Contar | `SUM(CASE ... 1 ELSE 0 END)` | várias lado a lado ;; Agrupar | `GROUP BY grupo` | o `CASE` cria os grupos ;; Ordenar | `ORDER BY CASE ...` | ordem própria
Atualizar | `SET x = CASE ...` | cada linha de um jeito ;; `iif` | uma condição só | SQLite e SQL Server ;; Portável | `CASE` | em todos os bancos
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-11}}

## O coração do exemplo (1/5)
O `.open` grava o banco em `banco/boletim.db`, que abre no editor de SQLite. A tabela dos alunos.
||| >>
{{codigo:1-9}}

## O coração do exemplo (2/5)
Cinco alunos; Bia ainda sem nota.
||| >>
{{codigo:10-13}}

## O coração do exemplo (3/5)
O `CASE` com quatro caminhos, o `NULL` primeiro.
||| >>
{{codigo:15-23}}

## O coração do exemplo (4/5)
A forma simples traduz o número de faltas.
||| >>
{{codigo:25-32}}

## O coração do exemplo (5/5)
`SUM(CASE ...)` conta os aprovados e os outros numa linha só.
||| >>
{{codigo:34-40}}

# Exercício
## Parte 1 · Qual valor sai?
Para `CASE WHEN x > 10 THEN 'alto' WHEN x > 5 THEN 'médio' ELSE 'baixo' END`, diga o valor de cada `x`.

- a) `x = 12` ___
- b) `x = 10` ___
- c) `x = 3` ___
- d) `x = NULL` ___
||| >
```sql
CASE
  WHEN x > 10 THEN 'alto'
  WHEN x > 5  THEN 'médio'
  ELSE 'baixo'
END
```

## Parte 2 · O frete
Crie no vsx o arquivo `frete.sql` com `pedido` (`cliente`, `uf`, `valor`).

1. Mostre o frete de cada pedido: **grátis** acima de 200; **R$ 10** no RN; **R$ 25** nos outros estados.
2. Conte, numa linha só, quantos pedidos são do **RN** e quantos são de **fora**.
||| >
```term
cliente │ valor │ frete
────────┼───────┼───────
Ana     │   250 │ grátis
Rui     │    80 │ R$ 10
Lia     │   120 │ R$ 25
Edu     │    40 │ R$ 10
4 linha(s)
rn │ fora
───┼─────
 2 │    2
1 linha(s)
```

# Desafio
## As faixas etárias
Crie `idades.sql` com `pessoa` (`nome`, `idade`) e oito pessoas.

Agrupe por faixa com um `CASE` no `GROUP BY`: **criança** (até 11), **adolescente** (12 a 17), **adulto** (18 a 59) e **idoso** (60 ou mais). Mostre a faixa e quantas pessoas, na ordem das idades.

### Antes de entregar, confira
- [ ] A ordem saiu por idade e não alfabética? Use um `CASE` também no `ORDER BY`, ou `MIN(idade)`.
||| >
```term
faixa       │ pessoas
────────────┼────────
criança     │       2
adolescente │       1
adulto      │       3
idoso       │       2
4 linha(s)
```

{{proxima}}
