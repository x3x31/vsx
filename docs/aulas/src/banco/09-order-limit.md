---
aula: 9
titulo: ORDER BY, LIMIT/TOP
sub: Ordenar o resultado, desempatar por outra coluna e mostrar só os primeiros registros ou uma página deles.
exemplo: ranking.sql
roda: sim
espera: Bia   │   NULL\nCaio  │     80[\s\S]*Lia   │    120 │       12\nbruno │     95 │        8[\s\S]*Lia  │    120\n3 linha\(s\)\nnome\n─+\nbruno\nCaio\n2 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Ordenar o resultado com **`ORDER BY`**, em ordem crescente (`ASC`) ou decrescente (`DESC`).
2. **Desempatar** a ordem com uma segunda coluna.
3. Mostrar só os primeiros registros com **`LIMIT`** (o `TOP` do SQL Server).
4. Dividir o resultado em **páginas** com **`OFFSET`**.

# Explicação
## Sem ORDER BY, sem ordem
O banco **não garante** a ordem dos registros de um `SELECT`. Muitas vezes eles saem na ordem em que foram gravados, mas isso pode mudar com um índice, um `UPDATE` ou outro SGBD.

Quando a ordem importa (um ranking, uma lista alfabética), ela precisa ser **pedida** com **`ORDER BY`** (ordenar por).
||| >
```sql
SELECT colunas
FROM tabela
WHERE condição
ORDER BY coluna
LIMIT quantidade;
```

## ORDER BY: crescente
**`ORDER BY coluna`** ordena o resultado por aquela coluna. O padrão é **`ASC`** (*ascending*, crescente): do menor para o maior, de A a Z, da data mais antiga para a mais nova.

No SQLite, o **`NULL`** vem **antes** de todos na ordem crescente: a Bia, sem pontos, ficou em primeiro.
||| >
```sql
SELECT nome, pontos FROM jogador
ORDER BY pontos;
```
```term
nome  │ pontos
──────┼───────
Bia   │   NULL
Caio  │     80
bruno │     95
Ana   │    120
Lia   │    120
Edu   │    150
```

## DESC e o desempate
**`DESC`** (*descending*, decrescente) inverte: do maior para o menor. Cada coluna do `ORDER BY` tem o seu `ASC` ou `DESC`.

Depois de uma vírgula vem o **desempate**: Ana e Lia têm 120 pontos, e quem jogou **menos partidas** fica na frente. A segunda coluna só é olhada quando a primeira empata.
||| >>
```sql
SELECT nome, pontos, partidas
FROM jogador
ORDER BY pontos DESC, partidas;
```
```term
nome  │ pontos │ partidas
──────┼────────┼─────────
Edu   │    150 │       10
Ana   │    120 │       10
Lia   │    120 │       12
bruno │     95 │        8
Caio  │     80 │        9
Bia   │   NULL │        2
```

## Onde fica o NULL
**`NULLS LAST`** (nulos por último) põe os `NULL` no **fim**, e **`NULLS FIRST`**, no começo, seja a ordem crescente ou decrescente.

Assim, quem não tem pontos não aparece no topo de uma lista em ordem crescente.
||| >
```sql
SELECT nome, pontos FROM jogador
ORDER BY pontos NULLS LAST;
```
```term
nome  │ pontos
──────┼───────
Caio  │     80
bruno │     95
Ana   │    120
Lia   │    120
Edu   │    150
Bia   │   NULL
```

## Ordenar textos
Textos seguem a ordem dos **códigos** das letras: todas as **maiúsculas vêm antes** das minúsculas, e o `bruno`, escrito em minúscula, foi para o fim.

**`COLLATE NOCASE`** (sem diferenciar maiúsculas) ordena como no dicionário. Um **collate** é a regra de comparação dos textos.
||| >
```sql
SELECT nome FROM jogador
ORDER BY nome;
-- Ana Bia Caio Edu Lia bruno

SELECT nome FROM jogador
ORDER BY nome COLLATE NOCASE;
-- Ana Bia bruno Caio Edu Lia
```

## Ordenar por uma conta
O `ORDER BY` aceita uma **conta** ou o **apelido** de uma coluna calculada: aqui, a média de pontos por partida, com uma casa (`round`, aula 16).

Também aceita o **número** da coluna no `SELECT` (`ORDER BY 2`), mas o nome deixa a consulta mais clara.
||| >>
```sql
SELECT nome, round(pontos * 1.0
         / partidas, 1) AS media
FROM jogador
ORDER BY media DESC;
```
```term
nome  │ media
──────┼──────
Edu   │    15
Ana   │    12
bruno │  11.9
Lia   │    10
...
```

## LIMIT: só os primeiros
**`LIMIT n`** (limite) mostra só os **n primeiros** registros do resultado, **depois** de ordenar. Com `ORDER BY ... DESC`, dá o pódio, os mais vendidos, os mais recentes.

Sem `ORDER BY`, o `LIMIT` pega registros quaisquer: quase sempre os dois andam juntos.
||| >
```sql
SELECT nome, pontos FROM jogador
ORDER BY pontos DESC
LIMIT 3;
```
```term
nome │ pontos
─────┼───────
Edu  │    150
Ana  │    120
Lia  │    120
3 linha(s)
```

## LIMIT, TOP e FETCH
Cada SGBD escreve o limite do seu jeito. O **`TOP`** do SQL Server vem logo depois do `SELECT`.

O padrão SQL tem **`FETCH FIRST n ROWS ONLY`**, aceito no PostgreSQL e no SQL Server (com `OFFSET`). O SQLite e o MySQL usam `LIMIT`.
||| >>
```sql
-- SQLite, MySQL, PostgreSQL
SELECT nome FROM jogador
ORDER BY pontos DESC LIMIT 3;
-- SQL Server
SELECT TOP 3 nome FROM jogador
ORDER BY pontos DESC;
-- padrão SQL (PostgreSQL)
SELECT nome FROM jogador
ORDER BY pontos DESC
FETCH FIRST 3 ROWS ONLY;
```

## OFFSET: páginas de resultado
**`OFFSET n`** (deslocamento) **pula** os n primeiros registros. Junto com o `LIMIT`, divide o resultado em **páginas**, como numa loja virtual com 20 produtos por página.

Para a página `p` com `t` registros por página: `LIMIT t OFFSET (p - 1) * t`. A página 2, de 2 em 2, pula 2 e mostra 2.
||| >>
```sql
SELECT nome FROM jogador
ORDER BY nome COLLATE NOCASE
LIMIT 2 OFFSET 2;
```
```term
nome
─────
bruno
Caio
2 linha(s)
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`ORDER BY`** | ordena o resultado |
| **`ASC`** | crescente (o padrão) |
| **`DESC`** | decrescente |
| **Desempate** | a coluna seguinte do `ORDER BY`, olhada quando a anterior empata |
| **`NULLS LAST`** | os `NULL` no fim da ordem |
| **`COLLATE NOCASE`** | compara textos sem diferenciar maiúsculas |
| **`LIMIT`** | mostra só os primeiros registros |
| **`TOP`** | o `LIMIT` do SQL Server |
| **`OFFSET`** | pula registros: as páginas |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Ordenar | ORDER BY
Sem `ORDER BY` | ordem não garantida | peça sempre ;; Crescente | `ORDER BY pontos` | `ASC` é o padrão ;; Decrescente | `ORDER BY pontos DESC` | maior primeiro
Desempate | `pontos DESC, partidas` | só se empatar ;; `NULL` | vem antes no `ASC` | `NULLS LAST` ;; Textos | maiúsculas antes | `COLLATE NOCASE`
```

## A aula em um slide (2/2)
```scheme
= Limitar | os primeiros e as páginas
`LIMIT 3` | os 3 primeiros | depois de ordenar ;; `TOP 3` | SQL Server | logo após o SELECT ;; `FETCH FIRST` | padrão SQL | PostgreSQL
Páginas | `LIMIT t OFFSET (p-1)*t` | página p ;; Conta | `ORDER BY media DESC` | apelido vale ;; Ordem das partes | `WHERE`, `ORDER BY`, `LIMIT` | nessa ordem
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-11}}

## O coração do exemplo (1/6)
O `.open` grava o banco em `banco/ranking.db`, que abre no editor de SQLite. A tabela dos jogadores.
||| >>
{{codigo:1-10}}

## O coração do exemplo (2/6)
Seis jogadores: dois empatados com 120, um nome em minúscula e a Bia sem pontos.
||| >>
{{codigo:12-18}}

## O coração do exemplo (3/6)
Em ordem crescente, o `NULL` da Bia vem primeiro.
||| >>
{{codigo:20-22}}

## O coração do exemplo (4/6)
Decrescente por pontos; no empate, quem jogou menos partidas.
||| >>
{{codigo:24-28}}

## O coração do exemplo (5/6)
O pódio: ordena e fica com os três primeiros.
||| >>
{{codigo:30-33}}

## O coração do exemplo (6/6)
A segunda página, de dois em dois, em ordem de dicionário.
||| >>
{{codigo:35-38}}

# Exercício
## Parte 1 · Qual a ordem?
Use os seis jogadores da aula. Escreva os nomes na ordem do resultado.

- a) ___
- b) ___
- c) ___
- d) ___
||| >>
```sql
-- a)
ORDER BY partidas DESC, nome LIMIT 2
-- b)
ORDER BY equipe, pontos DESC, nome
-- c)
ORDER BY pontos DESC, partidas
LIMIT 2 OFFSET 1
-- d)
ORDER BY nome LIMIT 1 OFFSET 5
```

## Parte 2 · Os jogos
Crie no vsx o arquivo `jogos.sql` com a tabela `jogo` (`titulo`, `ano`, `nota`, `vendas` em milhões) e sete jogos.

1. Os jogos do mais novo para o mais antigo; no empate do ano, pela maior nota.
2. Os 3 mais vendidos.
3. O jogo com a **menor** nota.
||| >
```term
titulo  │  ano │ nota
────────┼──────┼─────
Estrela │ 2024 │  9.1
Mar     │ 2024 │  7.8
Quiz    │ 2023 │  7.2
...
titulo  │ vendas
────────┼───────
Bloco   │     30
...
3 linha(s)
```

# Desafio
## As páginas da loja
Crie `paginas.sql` com a tabela `produto` (`nome`, `preco`) e dez produtos. A loja mostra **3 produtos por página**, do mais barato para o mais caro, e os de mesmo preço em ordem alfabética.

Mostre as páginas 1, 2 e 4. Quantos produtos a página 4 tem?

### Antes de entregar, confira
- [ ] Cada página usa `OFFSET (p - 1) * 3`?
||| >
```term
nome     │ preco
─────────┼──────
Borracha │   1.5
...
nome    │ preco
────────┼──────
Mochila │   120
1 linha(s)
```

{{proxima}}
