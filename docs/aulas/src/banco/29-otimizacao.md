---
aula: 29
titulo: Otimização de consultas e índices
sub: Ler o plano da consulta, escrever condições que aproveitam o índice e escolher os índices certos para WHERE, JOIN e ORDER BY.
exemplo: otimizar.sql
roda: sim
espera: SCAN pedido\n1 linha\(s\)[\s\S]*SEARCH pedido USING INDEX idx_pedido_data \(data>\? AND data<\?\)\n1 linha\(s\)\ncliente │ data\n─+┼─+\nRui     │ 2026-02-10\nLia     │ 2026-02-11\n2 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Seguir o método **medir, mudar, medir de novo** com o `EXPLAIN QUERY PLAN`.
2. Ler as palavras do plano: **`SCAN`**, **`SEARCH`**, **`COVERING INDEX`** e **`TEMP B-TREE`**.
3. Reescrever condições para que **aproveitem o índice**, sem mudar o resultado.
4. Escolher índices para **`JOIN`**, **`ORDER BY`** e índices **compostos**.

# Explicação
## Otimizar é medir
**Otimizar** uma consulta é fazê-la dar o **mesmo resultado** gastando **menos trabalho** do banco. Não se otimiza no chute: primeiro se **mede**.

A medida é o **`EXPLAIN QUERY PLAN`** (aula 21): ele mostra **o plano**, o caminho que o banco escolheu para buscar os dados. O método tem três passos.
||| >
1. **Medir**: rodar o `EXPLAIN QUERY PLAN` e ler a coluna `detail`.
2. **Mudar**: reescrever a consulta ou criar um índice.
3. **Medir de novo**: o plano melhorou? O resultado é o **mesmo**?

## As palavras do plano
Cada linha da coluna **`detail`** diz o que o banco faz com uma tabela. As que mais aparecem estão ao lado.

`SCAN` numa tabela **grande** é o primeiro sinal de que falta um índice ou de que a condição o **esconde**.
||| >
| No `detail` | O banco |
|---|---|
| `SCAN` | lê a tabela inteira |
| `SEARCH ... INDEX` | vai pelo índice |
| `COVERING INDEX` | nem abre a tabela |
| `INTEGER PRIMARY KEY` | busca pela chave |
| `TEMP B-TREE` | monta rascunho para ordenar |

## A função esconde a coluna
Há um índice na `data`, mas com **`substr(data, 1, 7)`** (o mês, como texto) o plano é `SCAN`: o índice guarda a **data**, não o pedaço dela que a função calcula.

Como na aula 21 com o `lower`, a função **em volta da coluna** impede o banco de ir direto ao índice.
||| >>
```sql
CREATE INDEX idx_pedido_data
  ON pedido (data);

EXPLAIN QUERY PLAN
SELECT * FROM pedido
WHERE substr(data, 1, 7) = '2026-02';
```
```term
... │ detail
... │ SCAN pedido
```

## Reescreva como intervalo
O mesmo filtro, "pedidos de fevereiro", vira um **intervalo** na coluna **sozinha**: `data >= '2026-02-01' AND data < '2026-03-01'`.

Agora o plano é `SEARCH ... (data>? AND data<?)`. A regra: deixe a coluna **limpa** de um lado e faça a conta do **outro lado**. Uma condição assim, que aproveita o índice, é chamada de **sargável** (do inglês *SARGable*).
||| >>
```sql
EXPLAIN QUERY PLAN
SELECT * FROM pedido
WHERE data >= '2026-02-01'
  AND data <  '2026-03-01';
```
```term
... │ detail
... │ SEARCH pedido USING INDEX
      idx_pedido_data
      (data>? AND data<?)
```

## Mais reescritas
A mesma ideia vale para contas: em vez de mexer na coluna, mexa no **valor** do outro lado.

As duas colunas do quadro dão o **mesmo resultado**; só a da direita deixa o banco usar o índice da coluna. No `lower`, a troca vale se a cidade for **gravada sempre igual**.
||| >>
| Esconde o índice | Aproveita o índice |
|---|---|
| `total * 2 > 100` | `total > 50` |
| `total / 2 < 30` | `total < 60` |
| `lower(cidade) = 'natal'` | `cidade = 'Natal'` |
| `total + 0 > 100` | `total > 100` |

## Índice para o JOIN
No `JOIN`, o banco pega cada pedido e procura os **itens** dele por `item.pedido_id`. Sem índice nessa coluna, ele faz **`SCAN i`**: lê a tabela de itens inteira.

A chave estrangeira (aula 2) **não** cria índice sozinha no SQLite. Crie um nela: com o índice na `cidade` já criado, o plano vira **`SEARCH`** nas duas tabelas.
||| >>
```sql
CREATE INDEX idx_item_pedido
  ON item (pedido_id);
EXPLAIN QUERY PLAN
SELECT p.cliente, i.produto
FROM pedido AS p
JOIN item AS i ON i.pedido_id = p.id
WHERE p.cidade = 'Natal';
```
```term
... │ SEARCH p USING INDEX
      idx_pedido_cidade (cidade=?)
... │ SEARCH i USING INDEX
      idx_item_pedido (pedido_id=?)
```

## Índice para o ORDER BY
Para ordenar por uma coluna **sem índice**, o banco lê tudo e monta um **rascunho temporário**: **`USE TEMP B-TREE FOR ORDER BY`** (*B-tree* é a árvore em que o banco guarda dados em ordem).

Com índice na coluna do `ORDER BY`, as linhas já saem **em ordem** pelo índice e o rascunho some.
||| >>
```sql
-- total sem índice: rascunho
EXPLAIN QUERY PLAN
SELECT * FROM pedido ORDER BY total;

-- data com índice: já em ordem
EXPLAIN QUERY PLAN
SELECT * FROM pedido ORDER BY data;
```
```term
... │ SCAN pedido
... │ USE TEMP B-TREE FOR ORDER BY
... │ SCAN pedido USING INDEX
      idx_pedido_data
```

## Índice composto: igualdade primeiro
Num índice de várias colunas, ponha **primeiro** a coluna comparada com **`=`** e **depois** a de **intervalo** (`>=`, `<`, `BETWEEN`).

Com `(cidade, data)`, o banco vai à cidade e, **dentro dela**, ao intervalo de datas: o plano usa as duas, `(cidade=? AND data>?)`.
||| >>
```sql
CREATE INDEX idx_cidade_data
  ON pedido (cidade, data);

EXPLAIN QUERY PLAN
SELECT * FROM pedido
WHERE cidade = 'Natal'
  AND data >= '2026-02-01';
```
```term
... │ SEARCH pedido USING INDEX
      idx_cidade_data
      (cidade=? AND data>?)
```

## Índice de cobertura
Se o índice já tem **todas as colunas** que a consulta pede, o banco responde **só com o índice**, sem abrir a tabela: é o **índice de cobertura** (*covering index*).

Por isso, evite **`SELECT *`**: peça só as colunas que vai usar. Com `*`, o banco precisa abrir a tabela para buscar as outras.
||| >>
```sql
EXPLAIN QUERY PLAN
SELECT cidade, data
FROM pedido
WHERE cidade = 'Natal';
```
```term
... │ SEARCH pedido USING
      COVERING INDEX idx_cidade_data
      (cidade=?)
```

## ANALYZE e o bom senso
**`ANALYZE`** (analise) conta quantas linhas e valores diferentes cada índice tem e guarda na tabela **`sqlite_stat1`**. Com essas **estatísticas**, o banco escolhe melhor entre dois índices.

E o bom senso: em tabela **pequena**, `SCAN` é rápido; cada índice deixa a **gravação** mais lenta (aula 21). Otimize as consultas que **demoram** ou rodam **muito**, medindo com dados de verdade.
||| >>
```sql
ANALYZE;
SELECT * FROM sqlite_stat1;
```
```term
tbl    │ idx             │ stat
───────┼─────────────────┼──────
pedido │ idx_cidade_data │ 3 2 1
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Otimizar** | mesmo resultado, menos trabalho do banco |
| **Plano da consulta** | o caminho que o banco escolhe para buscar |
| **Sargável** | condição que aproveita o índice: coluna limpa de um lado |
| **Índice composto** | índice de várias colunas: `=` primeiro, intervalo depois |
| **Índice de cobertura** | já tem todas as colunas pedidas: nem abre a tabela |
| **`TEMP B-TREE`** | rascunho temporário que o banco monta para ordenar |
| **`ANALYZE`** | guarda estatísticas para o banco escolher o índice |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Otimizar | medir, mudar, medir de novo
`EXPLAIN QUERY PLAN` | mostra o plano | coluna `detail` ;; `SCAN` | tabela inteira | sinal de alerta ;; `SEARCH` | pelo índice | direto
Função na coluna | esconde o índice | `substr`, `lower` ;; Intervalo | coluna limpa | `>=` e `<` ;; Conta | do outro lado | `total > 50`
```

## A aula em um slide (2/2)
```scheme
= Índices certos | para cada parte
`JOIN` | índice na chave estrangeira | `SEARCH i` ;; `ORDER BY` | índice na coluna | sem `TEMP B-TREE` ;; Composto | `=` primeiro | intervalo depois
Cobertura | só o índice | evite `SELECT *` ;; `ANALYZE` | estatísticas | `sqlite_stat1` ;; Bom senso | tabela pequena | gravação mais lenta
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
```term
CREATE INDEX: feito
... │ detail
... │ SCAN pedido
... │ detail
... │ SEARCH pedido USING INDEX
      idx_pedido_data
      (data>? AND data<?)
cliente │ data
────────┼───────────
Rui     │ 2026-02-10
Lia     │ 2026-02-11
```

## O coração do exemplo (1/4)
O `.open` grava o banco em `banco/otimizar.db`, que abre no editor de SQLite. A tabela dos pedidos.
||| >>
{{codigo:1-11}}

## O coração do exemplo (2/4)
Três pedidos e o índice na `data`.
||| >>
{{codigo:12-19}}

## O coração do exemplo (3/4)
Com a função, o plano é `SCAN`; em intervalo, o mesmo filtro vira `SEARCH`.
||| >>
{{codigo:21-30}}

## O coração do exemplo (4/4)
O resultado do intervalo: os pedidos de fevereiro.
||| >>
{{codigo:32-35}}

# Exercício
## Parte 1 · Reescreva a condição
Há índice em `nascimento` (texto `AAAA-MM-DD`) e em `preco`. Reescreva cada condição ao lado para aproveitar o índice, **sem mudar o resultado**, como em `total * 2 > 100` → `total > 50`.

- a) ___ b) ___ c) ___
- d) dá para reescrever? ___
||| >
```sql
-- a)
substr(nascimento, 1, 4) = '2008'
-- b)
preco * 2 > 110
-- c)
preco - 10 >= 40
-- d) maio de qualquer ano
substr(nascimento, 6, 2) = '05'
```

## Parte 2 · Os itens do pedido
Crie no vsx o arquivo `itens.sql` com `pedido` e `item` (`pedido_id` aponta para o pedido).

Rode o `EXPLAIN QUERY PLAN` do `JOIN` que lista os produtos da cliente **Ana**, **antes** e **depois** de criar o índice em `item.pedido_id`.
||| >
```term
... │ SCAN i
... │ SEARCH p USING INTEGER
      PRIMARY KEY (rowid=?)
CREATE INDEX: feito
... │ SCAN p
... │ SEARCH i USING INDEX
      idx_item_pedido (pedido_id=?)
```

# Desafio
## A agenda sem rascunho
Crie `agenda.sql` com `consulta` (`medico`, `dia`, `paciente`).

Crie **um índice** para que a consulta `SELECT dia, paciente FROM consulta WHERE medico = 'Dra. Ana' ORDER BY dia` não tenha `TEMP B-TREE` e use **`COVERING INDEX`**.

### Antes de entregar, confira
- [ ] Que coluna vem primeiro no índice?
||| >
```term
... │ SEARCH consulta USING
      COVERING INDEX
      idx_consulta_agenda
      (medico=?)
```

{{proxima}}
