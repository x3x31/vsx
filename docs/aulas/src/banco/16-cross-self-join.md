---
aula: 16
titulo: CROSS JOIN e SELF JOIN
sub: Montar todas as combinações entre duas tabelas e juntar uma tabela com ela mesma, como o funcionário e o seu chefe.
exemplo: empresa.sql
roda: sim
espera: P     │ azul\nM     │ azul\nG     │ azul\nP     │ preta\nM     │ preta\nG     │ preta\n6 linha\(s\)[\s\S]*Rita        │ NULL\nCaio        │ Rita\nLia         │ Rita\nTéo         │ Caio\nBia         │ Caio\n5 linha\(s\)\nchefe │ equipe\n─+┼─+\nRita  │      2\nCaio  │      2
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Montar **todas as combinações** entre duas tabelas com **`CROSS JOIN`**.
2. Calcular quantas linhas um `CROSS JOIN` gera e evitar o **produto cartesiano** sem querer.
3. Juntar uma tabela com **ela mesma** (**self join**) usando dois apelidos.
4. Resolver casos clássicos: o **chefe** de cada funcionário e os **pares** de uma lista.

# Explicação
## CROSS JOIN: todas as combinações
**`CROSS JOIN`** (junção cruzada) junta **cada** registro da primeira tabela com **cada** registro da segunda. Não tem `ON`: não há condição, entram **todos** os pares.

Uma loja de camisetas com 3 tamanhos e 2 cores tem 3 × 2 = **6** produtos. O `CROSS JOIN` gera essa lista.
||| >>
```sql
SELECT t.sigla, c.nome AS cor
FROM tamanho t CROSS JOIN cor c
ORDER BY c.nome, t.rowid;
```
```term
sigla │ cor
──────┼──────
P     │ azul
M     │ azul
G     │ azul
P     │ preta
M     │ preta
G     │ preta
```

## O produto cartesiano
O resultado do `CROSS JOIN` tem um nome: **produto cartesiano**, da matemática, o conjunto de todos os pares possíveis.

O número de linhas é a **multiplicação**: 3 linhas × 2 linhas = 6. Com tabelas grandes, cresce rápido: 1.000 clientes × 1.000 pedidos = **um milhão** de linhas.
||| >
| tamanho \ cor | azul | preta |
|---|---|---|
| **P** | P azul | P preta |
| **M** | M azul | M preta |
| **G** | G azul | G preta |

## O CROSS JOIN sem querer
Escrever duas tabelas com **vírgula** e **esquecer** o `WHERE` que as liga dá um `CROSS JOIN` sem querer: cada cliente aparece com **todos** os pedidos.

É um erro comum. Se o resultado tiver linhas **demais**, confira se toda tabela tem a sua ligação no `ON` ou no `WHERE`.
||| >>
```sql
-- esqueceu a ligação: 3 x 2 = 6
SELECT COUNT(*) AS n
FROM tamanho, cor;
```
```term
n
─
6
1 linha(s)
```

## Juntar texto das combinações
O operador **`||`** (concatenação), visto na aula 7, junta textos: `t.sigla || '-' || c.nome` dá `P-azul`. Assim cada combinação vira um código de produto.

No MySQL a concatenação é a função `concat(...)`; o SQLite e o PostgreSQL usam o `||`.
||| >>
```sql
SELECT t.sigla || '-' || c.nome
         AS item
FROM tamanho t
CROSS JOIN cor c
LIMIT 3;
```
```term
item
───────
P-azul
P-preta
M-azul
3 linha(s)
```

## SELF JOIN: a tabela com ela mesma
Às vezes a chave estrangeira aponta para a **mesma tabela**: o `chefe_id` de um funcionário é o `id` de **outro funcionário**.

Para ligar, a tabela entra **duas vezes** no `FROM`, com **dois apelidos**: `f` (o funcionário) e `c` (o chefe). Isso é o **self join** (junção consigo mesma); não é uma palavra do SQL, é um `JOIN` comum.
||| >>
```sql
CREATE TABLE funcionario (
  id       INTEGER PRIMARY KEY,
  nome     TEXT,
  chefe_id INTEGER
    REFERENCES funcionario (id)
);
```
| id | nome | chefe_id |
|---|---|---|
| 1 | Rita | NULL |
| 2 | Caio | 1 |
| 4 | Téo | 2 |

## Cada funcionário e o seu chefe
O `ON f.chefe_id = c.id` liga o funcionário ao registro do chefe. Os apelidos dizem **qual papel** cada cópia faz.

O **`LEFT JOIN`** mantém a **Rita**, que não tem chefe (`NULL`). Com `INNER JOIN`, ela sumiria.
||| >>
```sql
SELECT f.nome AS funcionario,
       c.nome AS chefe
FROM funcionario AS f
LEFT JOIN funcionario AS c
  ON f.chefe_id = c.id ORDER BY f.id;
```
```term
funcionario │ chefe
────────────┼──────
Rita        │ NULL
Caio        │ Rita
Lia         │ Rita
Téo         │ Caio
```

## Pares de uma lista
Outro uso do self join: montar **pares** da mesma tabela, como os jogos de um campeonato. A condição **`a.nome < b.nome`** evita o time contra ele mesmo e o par repetido (Azul x Roxo e Roxo x Azul).

Com **`<>`** (diferente), saem os dois sentidos: os jogos de ida e volta.
||| >>
```sql
SELECT a.nome AS casa,
       b.nome AS fora
FROM time AS a
JOIN time AS b
  ON a.nome < b.nome;
```
```term
casa │ fora
─────┼──────
Azul │ Roxo
Azul │ Verde
Roxo │ Verde
3 linha(s)
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`CROSS JOIN`** | junção cruzada: cada registro com cada registro |
| **Produto cartesiano** | todos os pares possíveis; linhas = A × B |
| **Self join** | uma tabela juntada com ela mesma, com dois apelidos |
| **Autorreferência** | chave estrangeira que aponta para a própria tabela |
| **`\|\|`** | concatenação: junta textos |
| **`rowid`** | número que o SQLite dá a cada linha, na ordem de inserção |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= CROSS JOIN | todas as combinações
Sem `ON` | cada um com cada um | 3 × 2 = 6 ;; Produto cartesiano | todos os pares | cresce rápido ;; Sem querer | vírgula sem `WHERE` | linhas demais
Uso | tamanhos × cores | grade de produtos ;; Juntar texto | `a \|\| '-' \|\| b` | `P-azul` ;; MySQL | `concat(...)` | no lugar do `\|\|`
```

## A aula em um slide (2/2)
```scheme
= SELF JOIN | a tabela com ela mesma
Autorreferência | `chefe_id` → `id` | mesma tabela ;; Dois apelidos | `f` e `c` | um papel cada ;; Sem chefe | `LEFT JOIN` | não some
Pares | `a.nome < b.nome` | sem repetir ;; Ida e volta | `a.nome <> b.nome` | os dois sentidos ;; Não é palavra | é um `JOIN` comum | com a mesma tabela
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:8-16}}

## O coração do exemplo (1/5)
O `.open` grava o banco em `banco/empresa.db`, que abre no editor de SQLite. Três tamanhos e duas cores.
||| >>
{{codigo:1-12}}

## O coração do exemplo (2/5)
O `CROSS JOIN` monta as seis camisetas. O **`rowid`** é o número que o SQLite dá a cada linha: ordena os tamanhos na ordem em que entraram.
||| >>
{{codigo:14-18}}

## O coração do exemplo (3/5)
O `chefe_id` aponta para a própria tabela. Rita não tem chefe; Caio e Lia respondem a ela; Téo e Bia, a Caio.
||| >>
{{codigo:20-29}}

## O coração do exemplo (4/5)
A tabela entra duas vezes: `f` é o funcionário, `c` é o chefe.
||| >>
{{codigo:31-37}}

## O coração do exemplo (5/5)
O mesmo self join, agrupado pelo chefe, conta a equipe de cada um.
||| >>
{{codigo:39-46}}

# Exercício
## Parte 1 · Quantas linhas?
Diga quantas linhas cada consulta gera.

- a) 4 pratos `CROSS JOIN` 3 bebidas ___
- b) 30 alunos, 8 disciplinas, vírgula **sem** `WHERE` ___
- c) 6 times, self join com `<` ___
- d) 6 times, self join com `<>` ___
||| >
```sql
SELECT COUNT(*)
FROM cardapio
CROSS JOIN bebida;
```

## Parte 2 · Os combos
Crie no vsx o arquivo `combos.sql` com `lanche` (`nome`, `preco`) e `bebida` (`nome`, `preco`).

Monte todos os combos com um `CROSS JOIN`: o nome do combo (`lanche + bebida`, com `||`) e o preço somado, do mais barato para o mais caro.
||| >
```term
combo             │ preco
──────────────────┼──────
Misto + Suco      │    13
Misto + Refri     │    14
X-Burguer + Suco  │    20
X-Burguer + Refri │    21
4 linha(s)
```

# Desafio
## A árvore genealógica
Crie `familia.sql` com `pessoa` (`id`, `nome`, `mae_id`), em que `mae_id` aponta para a própria tabela, com três gerações.

Mostre cada pessoa, a **mãe** e a **avó** (a mãe da mãe), com dois self joins, em ordem de `id`.

### Antes de entregar, confira
- [ ] Usou três apelidos da mesma tabela e `LEFT JOIN` para não perder ninguém?
||| >
```term
nome  │ mae   │ avo
──────┼───────┼──────
Maria │ NULL  │ NULL
Clara │ Maria │ NULL
Paulo │ Maria │ NULL
Júlia │ Clara │ Maria
4 linha(s)
```

{{proxima}}
