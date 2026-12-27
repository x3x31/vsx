---
aula: 15
titulo: LEFT JOIN e RIGHT JOIN
sub: Juntar tabelas sem perder os registros que não têm par, como os clientes que nunca compraram.
exemplo: clientes.sql
roda: sim
espera: Ana  │    80\nAna  │   120\nRui  │    45\nLia  │  NULL\nEdu  │  NULL\n5 linha\(s\)\nnome\n─+\nLia\nEdu\n2 linha\(s\)[\s\S]*Lia  │       0\nEdu  │       0\n4 linha\(s\)[\s\S]* 4 │    30 │ NULL\n4 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Manter **todos** os registros de uma tabela com **`LEFT JOIN`**, mesmo os sem par.
2. Encontrar quem **não tem par**, como os clientes que nunca compraram.
3. Contar com **zero** usando `LEFT JOIN` e `COUNT(coluna)`.
4. Usar **`RIGHT JOIN`** e **`FULL JOIN`**, e saber a diferença entre condição no `ON` e no `WHERE`.

# Explicação
## O problema do INNER JOIN
Na aula passada, o **`INNER JOIN`** mostrava só os pares que **combinam**. Quem não tinha par sumia.

Às vezes queremos o contrário: a lista de **todos** os clientes, inclusive **Lia** e **Edu**, que nunca fizeram pedido. Eles sumiriam no `INNER JOIN`.
||| >
| cliente | pedidos |
|---|---|
| Ana | 120, 80 |
| Rui | 45 |
| Lia | (nenhum) |
| Edu | (nenhum) |
| (sem cliente) | 30 |

## LEFT JOIN: todos da esquerda
**`LEFT JOIN`** (junção à esquerda) mantém **todos** os registros da tabela da **esquerda**, a que vem no `FROM`. Os que têm par recebem as colunas da direita; os que não têm recebem **`NULL`** nelas.

Também se escreve `LEFT OUTER JOIN`: **`OUTER`** (externa) quer dizer que entram os registros de fora dos pares.
||| >>
```sql
SELECT c.nome, p.valor
FROM cliente c LEFT JOIN pedido p
  ON p.cliente_id = c.id
ORDER BY c.id, p.valor;
```
```term
nome │ valor
─────┼──────
Ana  │    80
Ana  │   120
Rui  │    45
Lia  │  NULL
Edu  │  NULL
```

## Esquerda e direita
**Esquerda** é a tabela escrita **antes** do `JOIN`; **direita**, a escrita **depois**. Trocar a ordem muda o resultado.

O pedido de R$ 30 não tem cliente (`cliente_id` `NULL`): no `LEFT JOIN` a partir de `cliente`, ele **some**, porque está na tabela da direita.
||| >
| Junção | Quem fica |
|---|---|
| `INNER JOIN` | só os pares |
| `LEFT JOIN` | pares + todos da esquerda |
| `RIGHT JOIN` | pares + todos da direita |
| `FULL JOIN` | pares + todos dos dois lados |

## Quem não tem par
Depois do `LEFT JOIN`, quem não tem pedido fica com **`NULL`** nas colunas do pedido. Basta filtrar com **`WHERE p.id IS NULL`**.

Use uma coluna que **nunca** é `NULL` num pedido de verdade, como a chave primária `id`. É o jeito de achar o que **falta**: clientes sem compra, alunos sem nota.
||| >>
```sql
SELECT c.nome
FROM cliente AS c
LEFT JOIN pedido AS p
  ON p.cliente_id = c.id
WHERE p.id IS NULL;
```
```term
nome
────
Lia
Edu
2 linha(s)
```

## Contar com zero
Para contar os pedidos de cada cliente, inclusive os que têm **zero**, use `LEFT JOIN` e **`COUNT(p.id)`**.

`COUNT(*)` contaria **linhas**: Lia tem uma linha, com `NULL`, e apareceria com 1. **`COUNT(coluna)`** ignora os `NULL` e dá o 0 certo.
||| >>
```sql
SELECT c.nome,
       COUNT(p.id) AS pedidos
FROM cliente c LEFT JOIN pedido p
  ON p.cliente_id = c.id
GROUP BY c.id ORDER BY c.id;
```
```term
nome │ pedidos
─────┼────────
Ana  │       2
Rui  │       1
Lia  │       0
Edu  │       0
```

## RIGHT JOIN: todos da direita
**`RIGHT JOIN`** (junção à direita) é o espelho: mantém **todos** da tabela da **direita**. Aqui, todos os pedidos, até o de R$ 30, que não tem cliente.

O mesmo resultado sai de um `LEFT JOIN` com as tabelas trocadas: `FROM pedido LEFT JOIN cliente`. O SQLite tem `RIGHT JOIN` desde a versão 3.39 (2022).
||| >>
```sql
SELECT p.id, p.valor, c.nome
FROM cliente c RIGHT JOIN pedido p
  ON p.cliente_id = c.id
ORDER BY p.id;
```
```term
id │ valor │ nome
───┼───────┼─────
 1 │   120 │ Ana
 2 │    45 │ Rui
 3 │    80 │ Ana
 4 │    30 │ NULL
4 linha(s)
```

## FULL JOIN: todos dos dois lados
**`FULL JOIN`** (junção completa, ou `FULL OUTER JOIN`) junta o `LEFT` e o `RIGHT`: os pares, os clientes sem pedido **e** o pedido sem cliente.

O MySQL não tem; o SQLite e o PostgreSQL têm.
||| >>
```sql
SELECT c.nome, p.valor
FROM cliente c FULL JOIN pedido p
  ON p.cliente_id = c.id ORDER BY c.id;
```
```term
nome │ valor
─────┼──────
NULL │    30
Ana  │   120
Ana  │    80
Rui  │    45
Lia  │  NULL
Edu  │  NULL
```

## Condição no ON ou no WHERE?
No `LEFT JOIN`, isso **muda o resultado**:

- no **`ON`**, a condição escolhe **quais pedidos** se juntam; todos os clientes **continuam**;
- no **`WHERE`**, ela filtra **depois**: as linhas com `NULL` falham e os clientes sem par **somem**, como num `INNER JOIN`.

**`coalesce(valor, 0)`** troca o `NULL` por 0.
||| >>
```sql
-- ON: todos os clientes ficam
SELECT c.nome,
  coalesce(p.valor, 0) AS valor
FROM cliente c
LEFT JOIN pedido p
  ON p.cliente_id = c.id
  AND p.valor > 50;
-- WHERE: só Ana fica
SELECT c.nome, p.valor
FROM cliente c
LEFT JOIN pedido p
  ON p.cliente_id = c.id
WHERE p.valor > 50;
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`LEFT JOIN`** | pares + todos da tabela da esquerda |
| **`RIGHT JOIN`** | pares + todos da tabela da direita |
| **`FULL JOIN`** | pares + todos dos dois lados |
| **`OUTER`** | externa: inclui os registros sem par |
| **Esquerda / direita** | a tabela antes / depois do `JOIN` |
| **`IS NULL` após `LEFT JOIN`** | acha quem não tem par |
| **`COUNT(coluna)`** | conta sem os `NULL`: dá o zero certo |
| **`coalesce(a, b)`** | o primeiro valor que não é `NULL` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= LEFT JOIN | ninguém da esquerda some
`LEFT JOIN` | todos da esquerda | sem par: `NULL` ;; Esquerda | tabela antes do `JOIN` | a do `FROM` ;; `OUTER` | entra quem não tem par | `LEFT OUTER JOIN`
Sem par | `WHERE p.id IS NULL` | clientes sem compra ;; Contar o zero | `COUNT(p.id)` | não `COUNT(*)` ;; `coalesce` | troca o `NULL` | `coalesce(v, 0)`
```

## A aula em um slide (2/2)
```scheme
= RIGHT e FULL | os outros lados
`RIGHT JOIN` | todos da direita | = `LEFT` invertido ;; `FULL JOIN` | todos dos dois lados | MySQL não tem ;; SQLite | `RIGHT` e `FULL` | desde 3.39
`ON` | escolhe os pares | todos ficam ;; `WHERE` | filtra depois | sem par some ;; `INNER` | só os pares | aula passada
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:7-14}}

## O coração do exemplo (1/7)
O `.open` grava o banco em `banco/clientes.db`, que abre no editor de SQLite. A tabela dos clientes.
||| >>
{{codigo:1-9}}

## O coração do exemplo (2/7)
O pedido aponta para o cliente pela chave estrangeira `cliente_id`.
||| >>
{{codigo:10-15}}

## O coração do exemplo (3/7)
Quatro clientes e quatro pedidos: Lia e Edu sem pedido, e um pedido sem cliente.
||| >>
{{codigo:17-22}}

## O coração do exemplo (4/7)
O `LEFT JOIN` mantém todos os clientes.
||| >>
{{codigo:24-29}}

## O coração do exemplo (5/7)
Quem nunca comprou: o `LEFT JOIN` e o `IS NULL`.
||| >>
{{codigo:31-36}}

## O coração do exemplo (6/7)
A contagem com o zero, por `COUNT(p.id)`.
||| >>
{{codigo:38-45}}

## O coração do exemplo (7/7)
O `RIGHT JOIN` mantém todos os pedidos.
||| >>
{{codigo:47-52}}

# Exercício
## Parte 1 · Quantas linhas?
Tabelas: `aluno` com Ana, Rui e Lia; `nota` com duas notas da Ana, uma do Rui e uma sem aluno (`aluno_id` `NULL`). Diga quantas linhas saem.

- a) `aluno INNER JOIN nota` ___
- b) `aluno LEFT JOIN nota` ___
- c) `aluno RIGHT JOIN nota` ___
- d) `aluno FULL JOIN nota` ___
||| >
```sql
SELECT a.nome, n.valor
FROM aluno AS a
___ JOIN nota AS n
  ON n.aluno_id = a.id;
```

## Parte 2 · Os livros
Crie no vsx o arquivo `biblioteca.sql` com `leitor` (`id`, `nome`) e `emprestimo` (`id`, `leitor_id`, `livro`).

1. Quantos empréstimos cada leitor fez, inclusive **zero**.
2. Os leitores que **nunca** pegaram livro.
||| >
```term
nome │ emprestimos
─────┼────────────
Ana  │           2
Bia  │           0
Rui  │           1
Téo  │           0
4 linha(s)
nome
────
Bia
Téo
2 linha(s)
```

# Desafio
## As duas listas
Crie `presenca.sql` com `inscrito` (`nome`) e `presente` (`nome`): quem se inscreveu e quem foi ao evento.

Com um **`FULL JOIN`** pelo nome, mostre lado a lado quem se inscreveu e quem foi, em ordem de nome. Depois, só as pessoas que estão em **uma lista só**.

### Antes de entregar, confira
- [ ] Ordenou por `coalesce(i.nome, p.nome)`?
||| >
```term
inscrito │ presente
─────────┼─────────
Ana      │ Ana
Bia      │ NULL
NULL     │ Caio
Rui      │ Rui
Téo      │ NULL
5 linha(s)
```

{{proxima}}
