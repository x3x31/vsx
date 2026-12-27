---
aula: 13
titulo: GROUP BY e HAVING
sub: Fazer um resumo para cada grupo de registros, como a média por disciplina, e filtrar os grupos com HAVING.
exemplo: medias.sql
roda: sim
espera: Banco      │     6 │   7\.2\nWeb        │     4 │   7\.5\n2 linha\(s\)[\s\S]*Rui   │ Web        │     7\n6 linha\(s\)\naluno │ media\n─+┼─+\nRui   │   4\.5\n1 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Separar os registros em **grupos** com **`GROUP BY`**.
2. Calcular uma **agregação por grupo**: a média por disciplina, o total por vendedor.
3. Filtrar **grupos** com **`HAVING`** e saber a diferença para o `WHERE`.
4. Conhecer a **ordem** em que o banco faz cada parte do `SELECT`.

# Explicação
## GROUP BY: um resumo por grupo
Na aula passada, a agregação resumia **todos** os registros numa linha. **`GROUP BY coluna`** (agrupar por) separa os registros em **grupos**, um para cada valor da coluna, e faz o resumo de **cada grupo**.

Aqui, um grupo para `Banco` e outro para `Web`: uma linha de resultado por disciplina.
||| >>
```sql
SELECT disciplina,
       COUNT(*) AS notas,
       round(AVG(valor), 1) AS media
FROM nota
GROUP BY disciplina;
```
```term
disciplina │ notas │ media
───────────┼───────┼──────
Banco      │     6 │   7.2
Web        │     4 │   7.5
2 linha(s)
```

## Como o banco agrupa
Pense em **montes**: o banco separa as notas em um monte por disciplina e depois aplica o `COUNT` e o `AVG` a **cada monte**.

O resultado tem **uma linha por grupo**, não por registro. Dez notas viraram duas linhas.
||| >
| disciplina | valores do grupo |
|---|---|
| **Banco** | 8, 5, 10, 7, 4, 9 |
| **Web** | 9, 7, 6, 8 |

## A regra das colunas
No `SELECT` de uma consulta com `GROUP BY`, cada coluna precisa ser: uma coluna do **`GROUP BY`** ou uma **agregação**.

Uma coluna comum, como `aluno`, teria vários valores no mesmo grupo: qual mostrar? Os outros SGBDs dão erro. O SQLite deixa passar e mostra um valor qualquer do grupo: **não confie** nesse atalho.
||| >>
```sql
-- certo
SELECT disciplina, AVG(valor)
FROM nota GROUP BY disciplina;
-- errado: aluno não está no GROUP BY
SELECT disciplina, aluno, AVG(valor)
FROM nota GROUP BY disciplina;
```

## Agrupar por duas colunas
Com **duas colunas** no `GROUP BY`, cada grupo é uma **combinação**: Ana em Banco, Ana em Web, Lia em Banco...

O **`ORDER BY`** organiza o resultado: sem ele, a ordem dos grupos não é garantida.
||| >>
```sql
SELECT aluno, disciplina,
       round(AVG(valor), 1) AS media
FROM nota
GROUP BY aluno, disciplina
ORDER BY aluno, disciplina;
```
```term
aluno │ disciplina │ media
──────┼────────────┼──────
Ana   │ Banco      │   7.5
Ana   │ Web        │   8.5
Lia   │ Banco      │   9.5
...
```

## HAVING: filtrar os grupos
O `WHERE` filtra **registros**, antes de agrupar. Para filtrar **grupos** pelo resultado da agregação, use **`HAVING`** (tendo), que vem **depois** do `GROUP BY`.

Aqui: só as notas de Banco (`WHERE`), agrupadas por aluno, e só os alunos com média abaixo de 7 (`HAVING`).
||| >>
```sql
SELECT aluno, round(AVG(valor), 1)
         AS media
FROM nota
WHERE disciplina = 'Banco'
GROUP BY aluno
HAVING AVG(valor) < 7;
```
```term
aluno │ media
──────┼──────
Rui   │   4.5
1 linha(s)
```

## Agregação no WHERE dá erro
O `WHERE` roda **antes** dos grupos existirem: ainda não há média para comparar. Por isso uma agregação no `WHERE` dá **erro**.

Regra prática: condição sobre **uma coluna** vai no `WHERE`; condição sobre **uma agregação** (`COUNT`, `AVG`...) vai no `HAVING`.
||| >>
```sql
SELECT aluno FROM nota
WHERE AVG(valor) < 7
GROUP BY aluno;

SELECT aluno, COUNT(*) AS n
FROM nota GROUP BY aluno
HAVING COUNT(*) >= 4;
```
```term
Erro na linha 2: misuse of
aggregate: AVG()
```

## A ordem das partes
Escrevemos o `SELECT` primeiro, mas o banco faz as partes **nesta ordem**. Ela explica as regras da aula: o `WHERE` não vê agregações; o `ORDER BY` já pode usar os apelidos.

Na escrita, as partes também têm ordem fixa: `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`.
||| >
| Passo | Parte | Faz |
|---|---|---|
| 1 | `FROM` | pega a tabela |
| 2 | `WHERE` | filtra os registros |
| 3 | `GROUP BY` | monta os grupos |
| 4 | `HAVING` | filtra os grupos |
| 5 | `SELECT` | calcula as colunas |
| 6 | `ORDER BY` | ordena |
| 7 | `LIMIT` | corta |

## Ordenar e juntar os valores
O `ORDER BY` pode usar a **agregação** ou o **apelido**: as maiores notas de cada bimestre, da maior para a menor.

**`group_concat(coluna, ', ')`** junta os valores do grupo num texto só: todas as notas de cada aluno. É do SQLite e do MySQL; o PostgreSQL usa `string_agg`.
||| >>
```sql
SELECT aluno,
  group_concat(valor, ', ') AS notas
FROM nota
GROUP BY aluno;
```
```term
aluno │ notas
──────┼───────────────────
Ana   │ 8.0, 9.0, 7.0, 8.0
Lia   │ 10.0, 6.0, 9.0
Rui   │ 5.0, 7.0, 4.0
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`GROUP BY`** | separa os registros em grupos e resume cada um |
| **Grupo** | os registros com o mesmo valor nas colunas do `GROUP BY` |
| **`HAVING`** | filtra os grupos pelo resultado da agregação |
| **`WHERE` x `HAVING`** | registros antes de agrupar x grupos depois |
| **Ordem das partes** | `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, `LIMIT` |
| **`group_concat`** | junta os valores do grupo num texto |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= GROUP BY | um resumo por grupo
Agrupar | `GROUP BY disciplina` | uma linha por valor ;; Duas colunas | `GROUP BY aluno, disciplina` | cada combinação ;; Regra | coluna do grupo ou agregação | o resto é erro
Montes | separa e resume | `COUNT`, `AVG` por grupo ;; Ordem dos grupos | `ORDER BY` | senão, não garantida ;; Juntar | `group_concat(v, ', ')` | SQLite e MySQL
```

## A aula em um slide (2/2)
```scheme
= HAVING | filtra os grupos
`WHERE` | registros, antes | colunas ;; `HAVING` | grupos, depois | agregações ;; `WHERE AVG(...)` | erro | use `HAVING`
Ordem do banco | `FROM`, `WHERE`, `GROUP BY` | depois `HAVING` ;; Depois | `SELECT`, `ORDER BY` | e `LIMIT` ;; Apelido | vale no `ORDER BY` | já existe lá
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-8}}

## O coração do exemplo (1/5)
O `.open` grava o banco em `banco/boletim.db`, que abre no editor de SQLite. A tabela de notas.
||| >>
{{codigo:1-10}}

## O coração do exemplo (2/5)
Dez notas de três alunos, em duas disciplinas e dois bimestres.
||| >>
{{codigo:12-22}}

## O coração do exemplo (3/5)
Um grupo por disciplina: quantas notas e a média de cada uma.
||| >>
{{codigo:24-29}}

## O coração do exemplo (4/5)
Um grupo por combinação de aluno e disciplina, em ordem.
||| >>
{{codigo:31-36}}

## O coração do exemplo (5/5)
O `WHERE` pega só as notas de Banco; o `HAVING` deixa só os alunos com média abaixo de 7.
||| >>
{{codigo:38-45}}

# Exercício
## Parte 1 · Onde vai a condição?
Para cada pedido, diga se a condição vai no **`WHERE`** ou no **`HAVING`**, e escreva-a.

- a) só as vendas de 2026 ___
- b) só os vendedores com mais de 10 vendas ___
- c) só os produtos com preço acima de 50 ___
- d) só as cidades cuja soma de vendas passa de 1000 ___
||| >
```sql
SELECT vendedor,
       COUNT(*), SUM(valor)
FROM venda
-- WHERE ... ?
GROUP BY vendedor
-- HAVING ... ?
;
```

## Parte 2 · Os pedidos
Crie no vsx o arquivo `pedidos.sql` com a tabela `pedido` (`cliente`, `cidade`, `valor`) e oito pedidos de três cidades.

1. Por cidade: quantos pedidos e o total, do maior total para o menor.
2. Por cliente: a média dos pedidos, só dos clientes com **2 pedidos ou mais**.
||| >
```term
cidade  │ pedidos │ total
────────┼─────────┼──────
Natal   │       4 │   610
Caicó   │       2 │   330
Mossoró │       2 │   140
3 linha(s)
cliente │ media
────────┼──────
Ana     │   150
Rui     │    95
2 linha(s)
```

# Desafio
## Os empréstimos da biblioteca
Crie `biblioteca.sql` com `emprestimo` (`leitor`, `genero`, `dias`, `devolvido` 0 ou 1) e doze empréstimos.

Mostre, por gênero, quantos empréstimos e a média de dias, só dos livros **devolvidos**, e só dos gêneros com média **acima de 7 dias**, do mais emprestado para o menos.

### Antes de entregar, confira
- [ ] O `devolvido` está no `WHERE` e a média no `HAVING`?
||| >
```term
genero   │ emprestimos │ media
─────────┼─────────────┼──────
romance  │           4 │   9.5
aventura │           3 │   8.3
2 linha(s)
```

{{proxima}}
