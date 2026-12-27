---
aula: 21
titulo: "Índices: CREATE INDEX e DROP INDEX"
sub: Criar índices para o banco achar os registros sem ler a tabela inteira, e conferir com EXPLAIN QUERY PLAN.
exemplo: cadastro.sql
roda: sim
espera: SCAN cliente\n1 linha\(s\)\nCREATE INDEX: feito[\s\S]*SEARCH cliente USING INDEX idx_cliente_cidade \(cidade=\?\)\n1 linha\(s\)[\s\S]*UNIQUE constraint failed: cliente\.email
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **índice** e por que ele deixa a busca mais **rápida**.
2. Criar e apagar índices com **`CREATE INDEX`** e **`DROP INDEX`**.
3. Ver se a consulta usa o índice com **`EXPLAIN QUERY PLAN`**: **`SCAN`** x **`SEARCH`**.
4. Usar o **índice único** e o de **várias colunas**, e saber quando **não** criar índice.

# Explicação
## O que é um índice
Pense no **índice remissivo** do fim de um livro: para achar "fotossíntese", você não lê o livro inteiro; vai ao índice, em ordem alfabética, e ele diz a **página**.

No banco é igual. Um **índice** é uma estrutura **à parte**, com os valores de uma coluna **em ordem** e onde está cada registro. Sem ele, o banco lê **todas** as linhas; com ele, vai direto às que interessam.
||| >
| Sem índice | Com índice |
|---|---|
| lê linha por linha | vai direto ao valor |
| 1 milhão de linhas: lê 1 milhão | 1 milhão: umas 20 consultas |
| nada a mais no banco | ocupa espaço e atualiza a cada gravação |

## SCAN: ler a tabela inteira
**`EXPLAIN QUERY PLAN`** (explique o plano da consulta), antes de um `SELECT`, não traz os dados: mostra **como** o banco vai buscá-los. A coluna que importa é a **`detail`**.

**`SCAN cliente`** (varrer) quer dizer: ler a tabela **inteira**, linha por linha. Com 4 clientes, tanto faz; com 1 milhão, é lento.
||| >>
```sql
EXPLAIN QUERY PLAN
SELECT nome FROM cliente
WHERE cidade = 'Natal';
```
```term
... │ detail
... │ SCAN cliente
1 linha(s)
```

## CREATE INDEX
**`CREATE INDEX nome ON tabela (coluna)`** cria o índice. Um costume para o nome: **`idx_`**, a tabela e a coluna, como `idx_cliente_cidade`.

Crie índice nas colunas que aparecem muito no **`WHERE`**, no **`JOIN ... ON`** e no **`ORDER BY`**: são elas que o banco precisa achar rápido.
||| >>
```sql
CREATE INDEX idx_cliente_cidade
  ON cliente (cidade);
```
```term
CREATE INDEX: feito
```

## SEARCH: usar o índice
Com o índice criado, a mesma consulta muda de plano: **`SEARCH ... USING INDEX`** (buscar usando o índice). O banco vai direto às linhas com `cidade = 'Natal'`.

A consulta é **a mesma**: quem escolhe usar o índice é o banco. Você só cria o índice; o resultado não muda, só a velocidade.
||| >>
```sql
EXPLAIN QUERY PLAN
SELECT nome FROM cliente
WHERE cidade = 'Natal';
```
```term
... │ detail
... │ SEARCH cliente USING INDEX
      idx_cliente_cidade (cidade=?)
```

## A chave primária já é um índice
A **chave primária** já vem com índice: buscar por `id` dá `SEARCH ... USING INTEGER PRIMARY KEY`. Não crie outro índice para ela.

As colunas **`UNIQUE`** também ganham um índice automático: é com ele que o banco confere se o valor já existe.
||| >>
```sql
EXPLAIN QUERY PLAN
SELECT nome FROM cliente
WHERE id = 3;
```
```term
... │ detail
... │ SEARCH cliente USING INTEGER
      PRIMARY KEY (rowid=?)
```

## Índice único
**`CREATE UNIQUE INDEX`** cria um índice que **não aceita valores repetidos**, como a restrição `UNIQUE` da aula 3. Serve para pôr a regra numa tabela **que já existe**.

Aqui, dois clientes não podem ter o mesmo e-mail: o segundo `ana@ex.com` dá erro.
||| >>
```sql
CREATE UNIQUE INDEX idx_cliente_email
  ON cliente (email);
INSERT INTO cliente (nome, email)
VALUES ('Ana 2', 'ana@ex.com');
```
```term
Erro na linha 3: UNIQUE
constraint failed: cliente.email
```

## Índice de várias colunas
Um índice pode ter **várias colunas**: `(cidade, nome)` guarda em ordem de cidade e, dentro de cada cidade, de nome. Serve para `WHERE cidade = ...` com `ORDER BY nome`.

A **ordem** das colunas importa, como numa lista telefônica por sobrenome e nome: ela ajuda a achar pelo **sobrenome**, mas não só pelo **nome**. Com `WHERE nome = 'Ana'`, o banco volta ao `SCAN`.
||| >>
```sql
CREATE INDEX idx_cid_nome
  ON cliente (cidade, nome);

-- usa: começa pela cidade
SELECT nome FROM cliente
WHERE cidade = 'Natal'
ORDER BY nome;
-- não usa bem: só o nome
SELECT nome FROM cliente
WHERE nome = 'Ana';
```

## Quando não criar índice
Índice não é de graça:

- ocupa **espaço** no banco;
- todo `INSERT`, `UPDATE` e `DELETE` atualiza **todos** os índices: gravar fica **mais lento**;
- em tabela **pequena**, ler tudo já é rápido;
- com uma **função** na coluna, como `lower(cidade)`, o índice não é usado.
||| >>
```sql
-- volta ao SCAN: a função
-- esconde a coluna do índice
EXPLAIN QUERY PLAN
SELECT nome FROM cliente
WHERE lower(cidade) = 'natal';
```
```term
... │ detail
... │ SCAN cliente
```

## DROP INDEX e a lista de índices
**`DROP INDEX nome`** apaga o índice. Os **dados não mudam**: só as buscas voltam a ser feitas lendo a tabela. Com `IF EXISTS`, não dá erro se ele não existir.

Os índices aparecem na **`sqlite_schema`** com `type = 'index'` e, no vsx, embaixo da tabela na árvore de Tabelas.
||| >>
```sql
SELECT name, tbl_name
FROM sqlite_schema
WHERE type = 'index';

DROP INDEX IF EXISTS idx_cid_nome;
```
```term
name         │ tbl_name
─────────────┼─────────
idx_cid_nome │ cliente
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Índice** | estrutura à parte, com os valores em ordem, para achar rápido |
| **`CREATE INDEX`** | cria um índice: `ON tabela (coluna)` |
| **`DROP INDEX`** | apaga o índice; os dados ficam |
| **`EXPLAIN QUERY PLAN`** | mostra como o banco vai buscar, sem trazer dados |
| **`SCAN`** | varrer: ler a tabela inteira |
| **`SEARCH`** | buscar direto, usando um índice ou a chave |
| **Índice único** | `CREATE UNIQUE INDEX`: não aceita repetidos |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Índice | achar sem ler tudo
Ideia | índice do livro | vai direto à página ;; Criar | `CREATE INDEX idx ON t (c)` | colunas do `WHERE` ;; Quem usa | o banco escolhe | a consulta não muda
Conferir | `EXPLAIN QUERY PLAN` | coluna `detail` ;; `SCAN` | lê a tabela toda | lento se grande ;; `SEARCH` | usa o índice | direto ao valor
```

## A aula em um slide (2/2)
```scheme
= Tipos e cuidados | nem tudo precisa de índice
Chave primária | já tem índice | `UNIQUE` também ;; Único | `CREATE UNIQUE INDEX` | sem repetidos ;; Várias colunas | `(cidade, nome)` | a ordem importa
Custo | espaço e gravação lenta | todo `INSERT` atualiza ;; Função | `lower(c)` | não usa o índice ;; Apagar | `DROP INDEX` | dados ficam
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
```term
... │ detail
... │ SCAN cliente
CREATE INDEX: feito
... │ detail
... │ SEARCH cliente USING INDEX
      idx_cliente_cidade (cidade=?)
CREATE UNIQUE: feito
Erro na linha 36: UNIQUE
constraint failed: cliente.email
```

## O coração do exemplo (1/5)
O `.open` grava o banco em `banco/cadastro.db`, que abre no editor de SQLite. A tabela dos clientes.
||| >>
{{codigo:1-10}}

## O coração do exemplo (2/5)
Quatro clientes, dois de Natal.
||| >>
{{codigo:11-17}}

## O coração do exemplo (3/5)
Sem índice, o plano é `SCAN`: ler a tabela toda.
||| >>
{{codigo:19-22}}

## O coração do exemplo (4/5)
Com o índice na `cidade`, a mesma consulta vira `SEARCH`.
||| >>
{{codigo:24-31}}

## O coração do exemplo (5/5)
O índice único barra o e-mail repetido: o erro é de propósito.
||| >>
{{codigo:33-37}}

# Exercício
## Parte 1 · Vale um índice?
Para cada caso, diga se criaria um índice e em qual coluna.

- a) busca por `matricula` o dia todo ___
- b) tabela de 10 estados, lida inteira ___
- c) `JOIN ... ON pedido.cliente_id = cliente.id` ___
- d) mil `INSERT` por segundo, quase sem consulta ___
||| >
```sql
CREATE INDEX idx___
  ON ___ (___);
```

## Parte 2 · Os pedidos
Crie no vsx o arquivo `pedidos.sql` com `pedido` (`id`, `cliente_id`, `data`, `valor`) e alguns pedidos.

1. Mostre o plano de `SELECT * FROM pedido WHERE cliente_id = 2`.
2. Crie o índice certo e mostre o plano de novo.
||| >
```term
... │ detail
... │ SCAN pedido
CREATE INDEX: feito
... │ detail
... │ SEARCH pedido USING INDEX
      idx_pedido_cliente
      (cliente_id=?)
```

# Desafio
## A placa única
Crie `frota.sql` com `carro` (`id`, `placa`, `modelo`) e três carros.

Crie um **índice único** na placa, mostre a lista de índices da tabela pela `sqlite_schema` e, por fim, tente cadastrar uma placa repetida.

### Antes de entregar, confira
- [ ] O erro aparece por causa do índice único, e o carro repetido não entrou?
||| >
```term
name
───────────────
idx_carro_placa
1 linha(s)
Erro na linha 25: UNIQUE
constraint failed: carro.placa
```

{{proxima}}
