---
aula: 10
titulo: BETWEEN, IN e NOT IN
sub: Filtrar por uma faixa de valores com BETWEEN e por uma lista de valores com IN e NOT IN, e a armadilha do NULL.
exemplo: pedidos.sql
roda: sim
espera: 6 │    60\n4 linha\(s\)[\s\S]*6 │ 2026-03-10\n4 linha\(s\)\nid │ cidade\n─+┼─+\n 2 │ Caicó\n 4 │ Assu\n2 linha\(s\)\nid │ cidade\n─+┼─+\n 2 │ Caicó\n 6 │ Mossoró\n2 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Filtrar uma **faixa** de valores com **`BETWEEN`**, incluindo as duas pontas.
2. Usar `BETWEEN` com **datas** e textos.
3. Filtrar por uma **lista** de valores com **`IN`** e **`NOT IN`**.
4. Evitar a armadilha do **`NULL`** no `NOT IN`.

# Explicação
## BETWEEN: uma faixa
**`coluna BETWEEN a AND b`** (entre) é verdadeiro quando o valor está **de `a` até `b`**, com as **duas pontas incluídas**.

É o mesmo que `valor >= 60 AND valor <= 150`, mais curto e mais fácil de ler. O 60 e o 150 entraram.
||| >
```sql
SELECT id, valor FROM pedido
WHERE valor BETWEEN 60 AND 150;
```
```term
id │ valor
───┼──────
 1 │    80
 2 │   150
 5 │   120
 6 │    60
4 linha(s)
```

## O menor vem primeiro
No `BETWEEN`, o **menor** valor vem antes do `AND`. Ao contrário (`BETWEEN 150 AND 60`), nenhum número é ao mesmo tempo maior que 150 e menor que 60, e o resultado fica **vazio**, sem erro.

**`NOT BETWEEN`** pega o que está **fora** da faixa.
||| >>
```sql
SELECT id, valor FROM pedido
WHERE valor BETWEEN 150 AND 60;
SELECT id, valor FROM pedido
WHERE valor NOT BETWEEN 60 AND 150;
```
```term
id │ valor
───┼──────
0 linha(s)
id │ valor
───┼──────
 3 │    45
 4 │   200
```

## BETWEEN com datas
Datas no formato **`'AAAA-MM-DD'`** (ano, mês e dia, com zeros) ficam na **ordem certa** também como texto: `'2026-03-10'` vem antes de `'2026-03-15'`.

Por isso o `BETWEEN` acha os pedidos de um mês. Num outro formato, como `'10/03/2026'`, a comparação de textos daria errado: guarde sempre como `'AAAA-MM-DD'`.
||| >>
```sql
SELECT id, data FROM pedido
WHERE data BETWEEN '2026-03-01'
               AND '2026-03-31';
```
```term
id │ data
───┼───────────
 1 │ 2026-03-02
 2 │ 2026-03-15
 4 │ 2026-03-31
 6 │ 2026-03-10
4 linha(s)
```

## BETWEEN com textos
Com textos, vale a **ordem alfabética**. Mas atenção à ponta de cima: `'Mossoró'` vem **depois** de `'M'`, porque tem mais letras, e ficou de fora.

Para "começa com A até L", prefira `BETWEEN 'A' AND 'L'` e confira o resultado, ou use o `LIKE` da próxima aula.
||| >
```sql
SELECT id, cidade FROM pedido
WHERE cidade BETWEEN 'A' AND 'M';
```
```term
id │ cidade
───┼───────
 2 │ Caicó
 4 │ Assu
2 linha(s)
```

## IN: um dos valores da lista
**`coluna IN (a, b, c)`** (em) é verdadeiro quando o valor é **igual a um** dos itens da lista.

É o mesmo que vários `=` ligados por `OR`, bem mais curto quando a lista cresce. A lista pode ter números ou textos.
||| >>
```sql
SELECT id, cidade FROM pedido
WHERE cidade IN ('Assu', 'Caicó');
-- o mesmo que:
WHERE cidade = 'Assu'
   OR cidade = 'Caicó';
```
```term
id │ cidade
───┼───────
 2 │ Caicó
 4 │ Assu
```

## NOT IN: nenhum da lista
**`NOT IN`** é verdadeiro quando o valor **não é nenhum** dos itens: os pedidos que não são de Natal nem de Assu.

Repare: o pedido 5, **sem cidade**, também não é de Natal nem de Assu, mas **não apareceu**. Comparar `NULL` dá "não sei", e o `WHERE` só aceita verdadeiro.
||| >>
```sql
SELECT id, cidade FROM pedido
WHERE cidade NOT IN ('Natal', 'Assu');
```
```term
id │ cidade
───┼────────
 2 │ Caicó
 6 │ Mossoró
2 linha(s)
```

## A armadilha do NULL na lista
Pior ainda: se a **lista** do `NOT IN` tiver um `NULL`, o resultado fica **sempre vazio**. Para cada pedido, o banco não sabe se a cidade é diferente do `NULL`.

Isso acontece muito quando a lista vem de uma subconsulta (aula 17). Para incluir quem está sem valor, junte **`OR cidade IS NULL`** (aula 11).
||| >>
```sql
SELECT id FROM pedido
WHERE cidade NOT IN ('Natal', NULL);
```
```term
id
──
0 linha(s)
```

## Juntando com o que já sabe
`BETWEEN` e `IN` são condições como as outras: juntam-se com `AND`, `OR` e `NOT`, e valem no `UPDATE` e no `DELETE`.

Aqui: pedidos de março, de Assu ou de Caicó, a partir de 100 reais.
||| >>
```sql
SELECT id FROM pedido
WHERE data BETWEEN '2026-03-01'
               AND '2026-03-31'
  AND cidade IN ('Assu', 'Caicó')
  AND valor >= 100;
-- 2 e 4
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`BETWEEN a AND b`** | de `a` até `b`, com as duas pontas |
| **`NOT BETWEEN`** | fora da faixa |
| **`'AAAA-MM-DD'`** | o formato de data que fica em ordem como texto |
| **`IN (...)`** | igual a um dos itens da lista |
| **`NOT IN (...)`** | nenhum dos itens da lista |
| **Armadilha do `NULL`** | valores `NULL` somem; um `NULL` na lista esvazia o `NOT IN` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= BETWEEN | uma faixa
`BETWEEN 60 AND 150` | com as pontas | `>= 60 AND <= 150` ;; Ao contrário | `BETWEEN 150 AND 60` | vazio, sem erro ;; Fora | `NOT BETWEEN` | o resto
Datas | `'AAAA-MM-DD'` | ordem certa como texto ;; Um mês | `BETWEEN '2026-03-01' AND '2026-03-31'` | inclui o dia 31 ;; Textos | ordem alfabética | `'Mossoró'` > `'M'`
```

## A aula em um slide (2/2)
```scheme
= IN | uma lista
`IN ('Assu', 'Caicó')` | um dos itens | vários `OR` ;; `NOT IN` | nenhum dos itens | o `NULL` some ;; `NULL` na lista | `NOT IN` vazio | sempre
Incluir os `NULL` | `OR cidade IS NULL` | aula 11 ;; Juntar | `AND`, `OR`, `NOT` | como as outras ;; Também | `UPDATE` e `DELETE` | mesmo `WHERE`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-10}}

## O coração do exemplo (1/6)
O `.open` grava o banco em `banco/pedidos.db`, que abre no editor de SQLite. A data é texto no formato `'AAAA-MM-DD'`.
||| >>
{{codigo:1-10}}

## O coração do exemplo (2/6)
Seis pedidos; o pedido 5 está sem cidade.
||| >>
{{codigo:12-18}}

## O coração do exemplo (3/6)
Valores de 60 a 150, com as duas pontas.
||| >>
{{codigo:20-22}}

## O coração do exemplo (4/6)
Os pedidos de março: do dia 1 ao 31.
||| >>
{{codigo:24-27}}

## O coração do exemplo (5/6)
As cidades que estão na lista.
||| >>
{{codigo:29-31}}

## O coração do exemplo (6/6)
As cidades fora da lista: o pedido sem cidade não aparece.
||| >>
{{codigo:33-35}}

# Exercício
## Parte 1 · Quantos aparecem?
Use os seis pedidos da aula: valores 80, 150, 45, 200, 120 e 60; cidades Natal, Caicó, Natal, Assu, `NULL` e Mossoró.

- a) ___
- b) ___
- c) ___
- d) ___
||| >>
```sql
-- a)
WHERE valor BETWEEN 45 AND 80
-- b)
WHERE valor NOT IN (80, 120)
-- c)
WHERE cidade IN ('Natal', 'Recife')
-- d)
WHERE cidade NOT IN ('Natal')
   OR cidade IS NULL
```

## Parte 2 · As viagens
Crie no vsx o arquivo `viagens.sql` com a tabela `viagem` (`destino`, `estado`, `dias`, `saida` em `'AAAA-MM-DD'`) e seis viagens.

1. As viagens de 3 a 7 dias.
2. As que saem no segundo semestre de 2026.
3. As que **não** são para `'PE'` nem `'CE'`.
||| >
```term
destino │ dias
────────┼─────
Pipa    │    3
Recife  │    5
...
destino   │ saida
──────────┼───────────
Recife    │ 2026-08-20
Fortaleza │ 2026-07-12
...
```

# Desafio
## As entregas
Crie `entregas.sql` com `entrega` (`id`, `bairro`, `peso`, `prazo` em `'AAAA-MM-DD'`) e oito entregas, duas **sem bairro**.

Mostre as entregas com peso de 1 a 5 kg, prazo **fora** da primeira semana de maio de 2026 e bairro **fora** da lista `('Centro', 'Tirol')`, **incluindo** as sem bairro.

### Antes de entregar, confira
- [ ] As entregas sem bairro apareceram?
||| >
```term
id │ bairro │ peso │ prazo
───┼────────┼──────┼───────────
 2 │ Lagoa  │  2.5 │ 2026-05-12
 4 │ NULL   │    4 │ 2026-05-09
 7 │ Ponta  │    5 │ 2026-04-28
3 linha(s)
```

{{proxima}}
