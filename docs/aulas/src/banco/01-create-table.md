---
aula: 1
titulo: CREATE DATABASE, CREATE TABLE e tipos de dados
sub: Criar o banco e a primeira tabela, escolhendo o tipo de cada coluna, e entender como o SQLite guarda cada valor.
exemplo: loja.sql
roda: sim
espera: DROP TABLE: feito\nCREATE TABLE: feito\nINSERT: 2 linha\(s\)[\s\S]*integer │ text │ real  │ null[\s\S]*7 │ integer │ 7 │ text[\s\S]*cadastro │ TEXT\n5 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **banco de dados**, um **SGBD** e a linguagem **SQL**.
2. Criar um banco: com **`CREATE DATABASE`** nos servidores e com **`.open`** no SQLite.
3. Criar uma tabela com **`CREATE TABLE`**, dando nome e tipo a cada coluna.
4. Reconhecer as **cinco classes** de valor do SQLite e a **afinidade** das colunas.

# Explicação
## Banco de dados e SGBD
Um **banco de dados** é um conjunto **organizado** de dados guardados para consulta: os alunos de uma escola, os produtos de uma loja.

Quem cuida dele é o **SGBD** (Sistema Gerenciador de Banco de Dados): o programa que grava, procura, protege e devolve os dados.

Nos bancos **relacionais**, os dados ficam em **tabelas**: cada **linha** (registro) é um item e cada **coluna** (campo) é uma informação dele.
||| >
| SGBD | Onde se usa |
|---|---|
| **SQLite** | celulares, apps, o vsx |
| **MySQL** | sites e sistemas web |
| **PostgreSQL** | sistemas grandes |
| **SQL Server** | empresas (Microsoft) |

## A linguagem SQL
**SQL** (Structured Query Language, linguagem estruturada de consulta) é a língua comum dos bancos relacionais: o mesmo `SELECT` funciona no SQLite, no MySQL e no PostgreSQL, com pequenas diferenças.

Os comandos se dividem em grupos, e esta disciplina passa por todos eles. Cada **comando** termina com **ponto e vírgula**.
||| >
| Grupo | Para quê | Comandos |
|---|---|---|
| **DDL** | definir a estrutura | `CREATE`, `ALTER`, `DROP` |
| **DML** | mexer nos dados | `INSERT`, `UPDATE`, `DELETE` |
| **DQL** | consultar | `SELECT` |
| **DCL** | dar permissões | `GRANT`, `REVOKE` |
| **TCL** | controlar transações | `BEGIN`, `COMMIT` |

## CREATE DATABASE nos servidores
No MySQL, no PostgreSQL e no SQL Server, o SGBD é um **servidor**: um programa que fica ligado e guarda **vários bancos**.

Lá, **`CREATE DATABASE`** cria um banco novo e vazio. No MySQL, **`USE`** escolhe o banco em que os próximos comandos vão agir; no PostgreSQL, você se conecta a ele.

Esses comandos **não existem** no SQLite.
||| >
```sql
-- MySQL (não roda no SQLite)
CREATE DATABASE escola;
USE escola;

-- PostgreSQL
CREATE DATABASE escola;
-- e se conecta: \c escola

-- apagar o banco inteiro
DROP DATABASE escola;
```

## No SQLite, o banco é um arquivo
O **SQLite** não tem servidor: o banco inteiro é **um arquivo** (`.db`, `.sqlite`). Criar o banco é criar o arquivo.

O comando **`.open`** abre o arquivo e, se ele não existir, cria. Ele é do programa `sqlite3` e também vale no vsx. Comandos com ponto não são SQL: não levam `;`.

Sem `.open`, o banco fica só na **memória** e começa vazio a cada execução.
||| >
```sql
-- no vsx: cria banco/loja.db
-- dentro da pasta do projeto
.open banco/loja.db
```
```term
$ sqlite3 loja.db
sqlite> .tables
```

## CREATE TABLE
**`CREATE TABLE`** cria uma tabela: depois do nome, entre parênteses, vem a lista de **colunas** separadas por vírgula.

Cada coluna tem um **nome** e um **tipo**, que diz que tipo de valor ela guarda. Nomes sem acento e sem espaço evitam problemas.

**`IF NOT EXISTS`** (se não existir) não dá erro quando a tabela já está lá.
||| >
```sql
CREATE TABLE produto (
  id       INTEGER,
  nome     TEXT,
  preco    REAL,
  foto     BLOB,
  cadastro TEXT
);

CREATE TABLE IF NOT EXISTS
  cliente (nome TEXT);
```

## As cinco classes do SQLite
Todo valor guardado no SQLite pertence a uma de **cinco classes** de armazenamento.

A função **`typeof(valor)`** mostra a classe de um valor: é a melhor forma de conferir o que foi gravado.
||| >
| Classe | Guarda | Exemplo |
|---|---|---|
| **NULL** | a falta de valor | `NULL` |
| **INTEGER** | número inteiro | `42`, `-7` |
| **REAL** | número com vírgula | `18.9` |
| **TEXT** | texto, entre aspas simples | `'Ana'` |
| **BLOB** | bytes (foto, arquivo) | `x'FF00'` |

## Os tipos de outros SGBDs
O SQLite aceita os tipos dos outros bancos, como `VARCHAR(50)` ou `DECIMAL`. Ele olha o **nome** do tipo e escolhe uma **afinidade**: a classe que a coluna prefere.

Não existe tipo próprio para **data** nem para **verdadeiro/falso**: datas são `TEXT` no formato `'AAAA-MM-DD'` e lógicos são `0` e `1`.
||| >
| Tipo escrito | Afinidade |
|---|---|
| `INT`, `INTEGER`, `BIGINT` | INTEGER |
| `VARCHAR(50)`, `CHAR`, `TEXT` | TEXT |
| `REAL`, `DOUBLE`, `FLOAT` | REAL |
| `DECIMAL`, `DATE`, `BOOLEAN` | NUMERIC |
| `BLOB` | BLOB |

## Afinidade: o SQLite converte
**Afinidade** quer dizer: a coluna **tenta converter** o valor para a sua classe. O texto `'7'` numa coluna `INTEGER` vira o número `7`; o número `7` numa coluna `TEXT` vira o texto `'7'`.

Se não der para converter (`'sete'`), o valor fica como veio. E `VARCHAR(5)` **não limita** o tamanho: o SQLite guarda o texto inteiro.
||| >>
```sql
CREATE TABLE teste (n INTEGER, t TEXT);
INSERT INTO teste VALUES ('7', 7);
SELECT n, typeof(n) AS tn,
       t, typeof(t) AS tt
FROM teste;
```
```term
n │ tn      │ t │ tt
──┼─────────┼───┼─────
7 │ integer │ 7 │ text
```

## STRICT: tipos de verdade
No fim do `CREATE TABLE`, a palavra **`STRICT`** (rígida) faz a tabela **recusar** o valor que não é do tipo da coluna, como nos outros SGBDs.

Numa tabela `STRICT`, os tipos permitidos são `INTEGER` (ou `INT`), `REAL`, `TEXT`, `BLOB` e `ANY` (qualquer um).
||| >
```sql
CREATE TABLE s (
  n INTEGER,
  t TEXT
) STRICT;
INSERT INTO s VALUES ('7', 7);   -- ok
INSERT INTO s VALUES ('sete', 7);
```
```term
INSERT: 1 linha(s)
Erro na linha 6: cannot store TEXT
value in INTEGER column s.n
```

## Executar de novo
Com `.open`, o banco **continua** no arquivo: na segunda execução a tabela já existe, e um novo `CREATE TABLE` dá erro.

**`DROP TABLE IF EXISTS`** apaga a tabela antes, se ela existir: o script recomeça do zero. Use nos exemplos e exercícios; num banco de verdade, apagar perde os dados.
||| >
```sql
DROP TABLE IF EXISTS produto;
CREATE TABLE produto (
  id   INTEGER,
  nome TEXT
);
```
```term
DROP TABLE: feito
CREATE TABLE: feito
```

## Conferir o desenho da tabela
**`pragma_table_info('tabela')`** devolve uma linha por coluna: o nome (`name`), o tipo (`type`) e mais detalhes.

No vsx também dá para **tocar no arquivo** `banco/loja.db` na árvore: abre a tela do banco, com as tabelas, as colunas e um editor de SQL.
||| >
```sql
SELECT name, type
FROM pragma_table_info('produto');
```
```term
name     │ type
─────────┼────────
id       │ INTEGER
nome     │ TEXT
preco    │ REAL
foto     │ BLOB
cadastro │ TEXT
5 linha(s)
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Banco de dados** | conjunto organizado de dados para consulta |
| **SGBD** | o programa que grava, protege e devolve os dados |
| **SQL** | a linguagem dos bancos relacionais |
| **Tabela** | linhas (registros) e colunas (campos) |
| **`CREATE DATABASE`** | cria um banco num servidor (não existe no SQLite) |
| **`.open`** | abre ou cria o arquivo do banco no SQLite |
| **`CREATE TABLE`** | cria uma tabela com as suas colunas |
| **Classe** | NULL, INTEGER, REAL, TEXT ou BLOB |
| **Afinidade** | a classe que a coluna prefere e para a qual converte |
| **`STRICT`** | tabela que recusa o tipo errado |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Criar o banco | depende do SGBD
Servidor | `CREATE DATABASE x;` | MySQL e outros ;; SQLite | `.open loja.db` | o banco é um arquivo ;; Sem `.open` | na memória | começa vazio
Tabela | `CREATE TABLE t (...);` | nome e tipo ;; Recomeçar | `DROP TABLE IF EXISTS` | apaga antes ;; Conferir | `pragma_table_info` | colunas e tipos
```

## A aula em um slide (2/2)
```scheme
= Tipos no SQLite | cinco classes
Classes | NULL, INTEGER, REAL, TEXT, BLOB | `typeof(x)` mostra ;; Afinidade | `'7'` vira `7` em INTEGER | converte se der ;; `STRICT` | recusa o tipo errado | como os outros SGBDs
Data | TEXT `'AAAA-MM-DD'` | sem tipo DATE ;; Lógico | `0` e `1` | sem BOOLEAN ;; `VARCHAR(5)` | afinidade TEXT | não limita o tamanho
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:1-12}}

## O coração do exemplo (1/5)
O `.open` cria o arquivo `banco/loja.db` dentro da pasta do projeto.

`DROP TABLE IF EXISTS` deixa executar de novo.
||| >>
{{codigo:1-8}}

## O coração do exemplo (2/5)
A tabela `produto`: cada coluna com o seu tipo. A foto é `BLOB`; a data de cadastro, `TEXT`.
||| >>
{{codigo:10-18}}

## O coração do exemplo (3/5)
Dois produtos e a consulta deles. A foto ficou sem valor: `NULL`.
||| >>
{{codigo:20-25}}

## O coração do exemplo (4/5)
`typeof` mostra a classe de cada valor gravado.
||| >>
{{codigo:27-32}}

## O coração do exemplo (5/5)
A afinidade em ação: o texto `'7'` virou número e o número `7` virou texto. No fim, o desenho da tabela.
||| >>
{{codigo:34-45}}

# Exercício
## Parte 1 · Qual é a classe?
A tabela foi criada sem `STRICT`. Escreva o que `typeof` mostra para cada coluna depois do `INSERT`.

- a) `a` ___
- b) `b` ___
- c) `c` ___
- d) `d` ___
- e) `e` ___
||| >
```sql
CREATE TABLE x (
  a INTEGER,
  b TEXT,
  c REAL,
  d INTEGER,
  e VARCHAR(3)
);
INSERT INTO x
VALUES ('10', 10, '2.5',
        'dez', 'abcdef');
```

## Parte 2 · A biblioteca
Crie no vsx o arquivo `biblioteca.sql` com `.open banco/biblioteca.db`.

1. Crie a tabela `livro`: `codigo` inteiro, `titulo` texto, `autor` texto, `ano` inteiro, `preco` real e `emprestado` (0 ou 1).
2. Grave dois livros e mostre todos.
3. Mostre o desenho da tabela com `pragma_table_info`.
||| >
```term
codigo │ titulo       │  ano
───────┼──────────────┼─────
     1 │ Dom Casmurro │ 1899
     2 │ Vidas Secas  │ 1938
2 linha(s)
name       │ type
───────────┼────────
codigo     │ INTEGER
titulo     │ TEXT
...
emprestado │ INTEGER
6 linha(s)
```

# Desafio
## O cinema
Crie `cinema.sql` com duas tabelas `STRICT`: `filme` (código, título, duração em minutos, classificação) e `sessao` (código, filme, data, hora, preço).

Grave dois filmes e três sessões e mostre as sessões. Por último, grave um filme com duração `'duas horas'`: o erro aponta esse `INSERT`.

### Antes de entregar, confira
- [ ] As datas estão como `'AAAA-MM-DD'`?
- [ ] O erro vem só no último comando?
||| >
```term
codigo │ filme │ data       │ hora
───────┼───────┼────────────┼──────
     1 │     1 │ 2026-03-06 │ 19:00
     2 │     1 │ 2026-03-06 │ 21:30
     3 │     2 │ 2026-03-07 │ 15:00
3 linha(s)
Erro na linha 35: cannot store ...
```

{{proxima}}
