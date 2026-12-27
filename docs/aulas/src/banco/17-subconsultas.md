---
aula: 17
titulo: Subconsultas, EXISTS e NOT EXISTS
sub: Usar o resultado de uma consulta dentro de outra, e perguntar se existe ou não um registro ligado.
exemplo: produtos.sql
roda: sim
espera: Mochila │    90\n1 linha\(s\)\nnome\n─+\nCaneta\nCaderno\nMochila\n3 linha\(s\)\nnome\n─+\nRégua\nEstojo\n2 linha\(s\)\nnome    │ total\n─+┼─+\nCaneta  │    15\nCaderno │     5\nMochila │     1\nRégua   │     0\nEstojo  │     0
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Escrever uma **subconsulta**: um `SELECT` dentro de outro.
2. Usar subconsultas no **`WHERE`**, com `=`, `>` e **`IN`**, no **`FROM`** e no **`SELECT`**.
3. Perguntar se **existe** um registro ligado com **`EXISTS`** e **`NOT EXISTS`**.
4. Evitar a armadilha do **`NOT IN`** com `NULL`.

# Explicação
## O que é uma subconsulta
Uma **subconsulta** (ou consulta aninhada) é um **`SELECT` entre parênteses** dentro de outro comando. O banco roda a de **dentro** primeiro e usa o resultado na de **fora**.

Exemplo: os produtos com preço **acima da média**. A média não é um número fixo: a subconsulta a calcula (28) e o `WHERE` compara.
||| >>
```sql
SELECT nome, preco FROM produto
WHERE preco > (
  SELECT AVG(preco) FROM produto
);
```
```term
nome    │ preco
────────┼──────
Mochila │    90
1 linha(s)
```

## Subconsulta de um valor só
Com **`=`**, **`>`**, **`<`**, a subconsulta precisa dar **um valor só** (uma linha, uma coluna): é a **subconsulta escalar** (escalar = um único valor).

Se ela der várias linhas, o PostgreSQL e o MySQL dão **erro**; o SQLite usa só a primeira, sem avisar. Garanta um valor só com uma agregação (`AVG`, `MAX`...) ou com `LIMIT 1`.
||| >>
```sql
-- o produto mais caro
SELECT nome FROM produto
WHERE preco = (
  SELECT MAX(preco) FROM produto
);
-- quanto cada um passa da média
SELECT nome, preco - (
  SELECT AVG(preco) FROM produto
) AS dif
FROM produto;
```

## IN com subconsulta
Na aula 10, o **`IN`** recebia uma lista escrita à mão: `IN (1, 2, 3)`. Ele também aceita uma **subconsulta** que devolve **uma coluna** com vários valores.

Aqui: os produtos cujo `id` aparece na tabela de vendas, ou seja, que **já venderam**. O `IN` ignora as repetições.
||| >>
```sql
SELECT nome FROM produto
WHERE id IN (
  SELECT produto_id FROM venda
);
```
```term
nome
───────
Caneta
Caderno
Mochila
3 linha(s)
```

## EXISTS: existe algum?
**`EXISTS (subconsulta)`** (existe) é **verdadeiro** se a subconsulta devolve **pelo menos uma linha**. Não importa o que ela devolve: por isso se escreve **`SELECT 1`**.

**`NOT EXISTS`** é o contrário: verdadeiro se **não há nenhuma** linha. Aqui: os produtos sem **nenhuma** venda.
||| >>
```sql
SELECT nome FROM produto AS p
WHERE NOT EXISTS (
  SELECT 1 FROM venda AS v
  WHERE v.produto_id = p.id
);
```
```term
nome
──────
Régua
Estojo
2 linha(s)
```

## Subconsulta correlacionada
No `NOT EXISTS`, a subconsulta usa **`p.id`**, uma coluna da consulta de **fora**. É uma **subconsulta correlacionada** (ligada à de fora): ela roda de novo **para cada produto**.

Na Régua, a pergunta vira "há venda com `produto_id` 4?". Não há: o `NOT EXISTS` é verdadeiro e a Régua entra.
||| >
| Produto (p.id) | Vendas com esse id | `NOT EXISTS` |
|---|---|---|
| Caneta (1) | 2 | falso |
| Caderno (2) | 2 | falso |
| Mochila (3) | 1 | falso |
| Régua (4) | 0 | **verdadeiro** |
| Estojo (5) | 0 | **verdadeiro** |

## A armadilha do NOT IN
O **`NOT IN`** parece fazer o mesmo que o `NOT EXISTS`, mas tem uma armadilha: se a lista tiver um **`NULL`**, o resultado fica **vazio**.

O banco não sabe se `3` é diferente de `NULL` (desconhecido), e o `WHERE` só aceita verdadeiro. Por isso, para "não tem", prefira **`NOT EXISTS`**.
||| >>
```sql
-- sem o NULL: Mochila, Régua, Estojo
SELECT nome FROM produto
WHERE id NOT IN (1, 2);
-- com um NULL na lista: nada
SELECT nome FROM produto
WHERE id NOT IN (1, 2, NULL);
```
```term
nome
────
0 linha(s)
```

## Subconsulta no SELECT
Uma subconsulta escalar também pode ser uma **coluna**: para cada produto, ela soma a quantidade vendida.

O **`coalesce(..., 0)`** troca o `NULL` por 0: sem vendas, `SUM` dá `NULL`. Dá o mesmo que um `LEFT JOIN` com `GROUP BY`.
||| >>
```sql
SELECT nome,
  (SELECT coalesce(SUM(qtd), 0)
   FROM venda AS v
   WHERE v.produto_id = p.id) AS total
FROM produto AS p;
```
```term
nome    │ total
────────┼──────
Caneta  │    15
Caderno │     5
Mochila │     1
Régua   │     0
```

## Subconsulta no FROM
No **`FROM`**, a subconsulta vira uma **tabela temporária**, chamada **tabela derivada**: ela precisa de um **apelido** (`AS t`).

Serve para agregar **duas vezes**: primeiro o total de cada produto, depois a **média** desses totais: (15 + 5 + 1) ÷ 3 = 7.
||| >>
```sql
SELECT AVG(total) AS media
FROM (
  SELECT produto_id,
         SUM(qtd) AS total
  FROM venda
  GROUP BY produto_id
) AS t;
```
```term
media
─────
    7
1 linha(s)
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Subconsulta** | um `SELECT` entre parênteses dentro de outro comando |
| **Subconsulta escalar** | devolve um valor só: uma linha, uma coluna |
| **`IN (SELECT ...)`** | o valor está na coluna devolvida? |
| **`EXISTS`** | verdadeiro se a subconsulta devolve alguma linha |
| **`NOT EXISTS`** | verdadeiro se não devolve nenhuma |
| **Correlacionada** | usa colunas da consulta de fora; roda para cada linha |
| **Tabela derivada** | subconsulta no `FROM`, com apelido |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Subconsulta | um SELECT dentro de outro
Dentro primeiro | o resultado vai para fora | entre parênteses ;; Escalar | um valor só | com `=`, `>` ;; Vários valores | `IN (SELECT ...)` | uma coluna
No `SELECT` | vira coluna | um valor por linha ;; No `FROM` | tabela derivada | precisa de apelido ;; Duas agregações | total, depois média | `AVG` do `SUM`
```

## A aula em um slide (2/2)
```scheme
= EXISTS | existe ou não existe
`EXISTS` | alguma linha? | `SELECT 1` ;; `NOT EXISTS` | nenhuma linha? | o que falta ;; Correlacionada | usa `p.id` de fora | roda por linha
`NOT IN` + `NULL` | resultado vazio | armadilha ;; Prefira | `NOT EXISTS` | para "não tem" ;; Alternativa | `LEFT JOIN` + `IS NULL` | aula 15
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:7-16}}

## O coração do exemplo (1/7)
O `.open` grava o banco em `banco/produtos.db`, que abre no editor de SQLite. Os produtos.
||| >>
{{codigo:1-10}}

## O coração do exemplo (2/7)
Cada venda aponta para um produto.
||| >>
{{codigo:11-16}}

## O coração do exemplo (3/7)
Cinco produtos e cinco vendas; Régua e Estojo nunca venderam.
||| >>
{{codigo:18-24}}

## O coração do exemplo (4/7)
A subconsulta calcula a média; a de fora compara.
||| >>
{{codigo:26-30}}

## O coração do exemplo (5/7)
O `IN` com os `produto_id` das vendas.
||| >>
{{codigo:32-36}}

## O coração do exemplo (6/7)
O `NOT EXISTS` correlacionado: nenhuma venda com o `id` do produto.
||| >>
{{codigo:38-43}}

## O coração do exemplo (7/7)
A subconsulta no `SELECT` soma as vendas de cada produto.
||| >>
{{codigo:45-49}}

# Exercício
## Parte 1 · Escolha a ferramenta
Tabelas `aluno (id, nome, nota)` e `falta (aluno_id, dia)`. Escreva o `WHERE`:

- a) nota acima da média ___
- b) com **alguma** falta (`IN`) ___
- c) **sem** falta (`NOT EXISTS`) ___
- d) por que não `NOT IN` em c)? ___
||| >
```sql
SELECT nome FROM aluno
WHERE ___ (
  SELECT ___ FROM ___
);
```

## Parte 2 · O campeonato
Crie no vsx o arquivo `campeonato.sql` com `jogador` (`id`, `nome`) e `gol` (`jogador_id`, `rodada`).

1. Quem marcou na rodada **3**, com `IN` (Ana e Edu).
2. Quem **nunca** marcou, com `NOT EXISTS` (Rui).
3. Cada jogador e o total de gols, com subconsulta no `SELECT`.
||| >
```term
nome │ gols
─────┼─────
Ana  │    3
Edu  │    1
Lia  │    2
Rui  │    0
4 linha(s)
```

# Desafio
## Os melhores de cada turma
Crie `turmas.sql` com `aluno` (`nome`, `turma`, `nota`) e oito alunos de duas turmas.

Mostre os alunos com nota acima da média **da própria turma** (e não da escola), com uma subconsulta **correlacionada**, em ordem de turma e nome.

### Antes de entregar, confira
- [ ] A subconsulta usa a turma da consulta de fora (`WHERE a2.turma = a.turma`)?
||| >
```term
nome │ turma │ nota
─────┼───────┼─────
Ana  │ A     │  9.5
Lia  │ A     │    8
Bia  │ B     │  7.0
Téo  │ B     │  6.5
4 linha(s)
```

{{proxima}}
