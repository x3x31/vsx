---
aula: 4
titulo: ALTER TABLE, DROP TABLE e TRUNCATE TABLE
sub: Mudar uma tabela que já tem dados, apagar a tabela inteira e esvaziar todos os registros de uma vez.
exemplo: contatos.sql
roda: sim
espera: id │ nome │ telefone  │ email │ ativo[\s\S]*telefone\nativo\n4 linha\(s\)\nDELETE: 2 linha\(s\)[\s\S]*0 linha\(s\)[\s\S]*1 │ Bia\n1 linha\(s\)\nDROP TABLE: feito\nname\n─+\n0 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Mudar uma tabela com **`ALTER TABLE`**: acrescentar, renomear e apagar colunas, e renomear a tabela.
2. Apagar uma tabela inteira com **`DROP TABLE`**.
3. Esvaziar uma tabela: **`TRUNCATE TABLE`** nos servidores e **`DELETE`** sem `WHERE` no SQLite.
4. Mudar o **tipo** de uma coluna no SQLite, recriando a tabela.

# Explicação
## A tabela muda com o sistema
Um sistema cresce: o cadastro de contatos precisa de um e-mail, o nome `fone` vira `telefone`, uma coluna deixa de ser usada.

Apagar e criar de novo **perderia os dados**. **`ALTER TABLE`** (alterar tabela) muda a estrutura e **mantém** os registros que já estão lá.

`ALTER` faz parte da **DDL**, o grupo que define a estrutura.
||| >
| Comando | Faz |
|---|---|
| `ADD COLUMN` | acrescenta uma coluna |
| `RENAME COLUMN a TO b` | troca o nome da coluna |
| `RENAME TO novo` | troca o nome da tabela |
| `DROP COLUMN` | apaga a coluna e os dados dela |

## ADD COLUMN
**`ADD COLUMN`** acrescenta uma coluna **no fim** da tabela. Nos registros que já existem, ela fica `NULL`, ou com o valor do `DEFAULT`.

Por isso uma coluna nova `NOT NULL` precisa de um `DEFAULT`: senão os registros antigos ficariam vazios, e o SQLite recusa.
||| >>
```sql
ALTER TABLE contato
  ADD COLUMN email TEXT;
ALTER TABLE contato
  ADD COLUMN ativo INTEGER DEFAULT 1;
-- sem DEFAULT, não dá:
ALTER TABLE contato
  ADD COLUMN cpf TEXT NOT NULL;
```
```term
Erro na linha 6: Cannot add a NOT NULL
column with default value NULL
```

## RENAME: novos nomes
**`RENAME COLUMN antigo TO novo`** troca o nome de uma coluna; **`RENAME TO novo`** troca o nome da tabela. Os dados continuam todos lá.

O SQLite também corrige o nome dentro das **views**, dos **gatilhos** e das chaves estrangeiras que usam a tabela ou a coluna.
||| >>
```sql
ALTER TABLE contato
  RENAME COLUMN fone TO telefone;
ALTER TABLE contato RENAME TO cliente;
SELECT * FROM cliente;
```
```term
id │ nome │ telefone  │ email │ ativo
───┼──────┼───────────┼───────┼──────
 1 │ Ana  │ 9999-0001 │ NULL  │     1
 2 │ Rui  │ 9999-0002 │ NULL  │     1
2 linha(s)
```

## DROP COLUMN
**`DROP COLUMN`** apaga a coluna **e todos os dados** que estavam nela. Não há como desfazer.

Depois do comando, o desenho da tabela já não tem a coluna `email`.
||| >>
```sql
ALTER TABLE cliente DROP COLUMN email;
SELECT name
FROM pragma_table_info('cliente');
```
```term
name
────────
id
nome
telefone
ativo
4 linha(s)
```

## Colunas que não saem
O SQLite recusa apagar uma coluna que é **chave primária**, que tem `UNIQUE` ou que é usada por um índice, uma view ou uma chave estrangeira.

Primeiro se apaga o que depende da coluna; a chave primária só muda recriando a tabela.
||| >>
```sql
ALTER TABLE cliente DROP COLUMN id;
```
```term
Erro na linha 1: cannot drop PRIMARY
KEY column: "id"
```

## O que o SQLite não muda
Nos outros SGBDs, o `ALTER TABLE` também muda o **tipo** de uma coluna e acrescenta restrições. Cada um escreve de um jeito.

O SQLite **não** tem essas formas: o comando dá erro de sintaxe. Para isso, a tabela é **recriada**, como no próximo slide.
||| >>
```sql
-- MySQL
ALTER TABLE cliente
  MODIFY nome VARCHAR(80);
-- PostgreSQL
ALTER TABLE cliente
  ALTER COLUMN nome TYPE VARCHAR(80);
```
```term
Erro na linha 2: near "MODIFY":
syntax error
```

## Mudar o tipo: recriar a tabela
O caminho do SQLite tem quatro passos, de preferência dentro de uma **transação** (aula 22), para não perder nada no meio:

1. Criar a tabela nova, já com o tipo certo.
2. Copiar os dados com `INSERT INTO ... SELECT` (aula 5).
3. Apagar a tabela antiga.
4. Dar à nova o nome da antiga.
||| >>
```sql
CREATE TABLE cliente_novo (
  id   INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  fone TEXT
) STRICT;
INSERT INTO cliente_novo
  SELECT id, nome, fone FROM cliente;
DROP TABLE cliente;
ALTER TABLE cliente_novo
  RENAME TO cliente;
```

## DROP TABLE
**`DROP TABLE`** apaga a tabela **inteira**: a estrutura, os registros, os índices e os gatilhos dela. Não há lixeira.

Apagar uma tabela que não existe dá erro; com **`IF EXISTS`**, o comando só age se ela existir.

`sqlite_master` é a tabela do SQLite que lista as tabelas do banco: depois do `DROP`, a `cliente` sumiu de lá.
||| >>
```sql
DROP TABLE cliente;
SELECT name FROM sqlite_master
WHERE name = 'cliente';
DROP TABLE cliente;
```
```term
DROP TABLE: feito
name
────
0 linha(s)
Erro na linha 4: no such table:
cliente
```

## TRUNCATE TABLE
Nos servidores, **`TRUNCATE TABLE`** (truncar) **esvazia** a tabela de uma vez: apaga todos os registros e mantém a estrutura. É mais rápido que apagar um por um e, no MySQL, também **zera** a numeração do `AUTO_INCREMENT`.

O SQLite **não** tem `TRUNCATE`: o comando dá erro de sintaxe.
||| >>
```sql
-- MySQL, PostgreSQL, SQL Server
TRUNCATE TABLE cliente;
```
```term
Erro na linha 2: near "TRUNCATE":
syntax error
```

## O TRUNCATE do SQLite
No SQLite, **`DELETE FROM tabela`**, sem `WHERE`, apaga todos os registros. O SQLite percebe e esvazia a tabela de uma vez, como o `TRUNCATE`.

A numeração do `AUTOINCREMENT` continua de onde parou. Ela fica guardada em **`sqlite_sequence`**: apagar a linha da tabela lá faz a contagem **recomeçar** do 1.
||| >>
```sql
DELETE FROM cliente;
DELETE FROM sqlite_sequence
WHERE name = 'cliente';
INSERT INTO cliente (nome)
VALUES ('Bia');
SELECT id, nome FROM cliente;
```
```term
id │ nome
───┼─────
 1 │ Bia
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`ALTER TABLE`** | muda a estrutura e mantém os dados |
| **`ADD COLUMN`** | acrescenta uma coluna no fim |
| **`RENAME COLUMN` / `RENAME TO`** | troca o nome da coluna / da tabela |
| **`DROP COLUMN`** | apaga a coluna e os dados dela |
| **`DROP TABLE`** | apaga a tabela inteira |
| **`TRUNCATE TABLE`** | esvazia a tabela (não existe no SQLite) |
| **`DELETE FROM t`** | sem `WHERE`, apaga todos os registros |
| **`sqlite_master`** | a lista das tabelas do banco |
| **`sqlite_sequence`** | onde o SQLite guarda a numeração do `AUTOINCREMENT` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= ALTER TABLE | muda e mantém os dados
`ADD COLUMN` | no fim | `NOT NULL` pede `DEFAULT` ;; `RENAME COLUMN a TO b` | outro nome | dados ficam ;; `RENAME TO` | renomeia a tabela | views corrigidas
`DROP COLUMN` | some com os dados | não em chave ;; Mudar o tipo | não há no SQLite | recriar a tabela ;; Recriar | criar, copiar, apagar, renomear | numa transação
```

## A aula em um slide (2/2)
```scheme
= Apagar e esvaziar | sem desfazer
`DROP TABLE t` | a tabela inteira | estrutura e dados ;; `IF EXISTS` | só se existir | sem erro ;; `sqlite_master` | lista as tabelas | conferir
`TRUNCATE TABLE` | esvazia | servidores ;; SQLite | `DELETE FROM t;` | sem `WHERE` ;; Recomeçar o id | `sqlite_sequence` | apagar a linha
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:9-13}}

## O coração do exemplo (1/6)
O `.open` grava o banco em `banco/contatos.db`, que abre no editor de SQLite. As duas tabelas do exemplo são apagadas, se existirem: dá para executar de novo.
||| >>
{{codigo:1-5}}

## O coração do exemplo (2/6)
A tabela `contato` começa com dois registros.
||| >>
{{codigo:7-15}}

## O coração do exemplo (3/6)
Duas colunas novas. Nos registros antigos, `email` fica `NULL` e `ativo` ganha o padrão 1.
||| >>
{{codigo:17-21}}

## O coração do exemplo (4/6)
`fone` vira `telefone` e a tabela vira `cliente`. Os dados ficam.
||| >>
{{codigo:23-30}}

## O coração do exemplo (5/6)
A coluna `email` sai; o `DELETE` sem `WHERE` esvazia a tabela.
||| >>
{{codigo:32-40}}

## O coração do exemplo (6/6)
Zerada a numeração, a Bia ganha o id 1. No fim, a tabela some.
||| >>
{{codigo:42-52}}

# Exercício
## Parte 1 · O que sobra?
Os comandos rodam em ordem, num SQLite. Responda:

- a) As colunas no fim? ___
- b) Quantos registros? ___
- c) O `id` do próximo `INSERT`? ___
- d) E um `TRUNCATE TABLE item;`? ___
||| >>
```sql
CREATE TABLE item (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT, preco REAL
);
INSERT INTO item (nome, preco)
VALUES ('a', 1), ('b', 2), ('c', 3);
ALTER TABLE item ADD COLUMN qtd INTEGER;
ALTER TABLE item DROP COLUMN preco;
ALTER TABLE item
  RENAME COLUMN nome TO n;
DELETE FROM item;
```

## Parte 2 · O estoque muda
Crie no vsx o arquivo `estoque.sql`.

1. Crie `peca` (`id`, `nome`, `qtd`) e grave três peças.
2. Acrescente `minimo` (padrão 5), renomeie `qtd` para `quantidade` e a tabela para `item`.
3. Mostre os registros e o desenho da tabela.
4. Esvazie a tabela e mostre que ficou vazia.
||| >
```term
id │ nome     │ quantidade │ minimo
───┼──────────┼────────────┼───────
 1 │ Parafuso │        120 │      5
 2 │ Porca    │         80 │      5
 3 │ Arruela  │          3 │      5
3 linha(s)
...
DELETE: 3 linha(s)
id │ nome │ quantidade │ minimo
───┼──────┼────────────┼───────
0 linha(s)
```

# Desafio
## A migração
A tabela `aluno` foi criada com `nota TEXT` e sem regras. Crie `migracao.sql` que **recria** a tabela com `nota REAL CHECK (nota >= 0 AND nota <= 10)` e `nome NOT NULL`, sem perder os três alunos.

Mostre os tipos antes e depois (`typeof`) e, por último, tente gravar a nota 11.

### Antes de entregar, confira
- [ ] Os alunos continuam lá, com as mesmas notas?
||| >
```term
nome │ nota │ tipo
─────┼──────┼─────
Ana  │  8.5 │ real
Rui  │    7 │ real
Lia  │  9.5 │ real
3 linha(s)
Erro na linha 34: CHECK constraint
failed: nota >= 0 AND nota <= 10
```

{{proxima}}
