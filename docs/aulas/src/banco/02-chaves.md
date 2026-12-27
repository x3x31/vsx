---
aula: 2
titulo: PRIMARY KEY, FOREIGN KEY e AUTO_INCREMENT/IDENTITY
sub: Identificar cada registro com a chave primária, ligar tabelas com a chave estrangeira e deixar o banco numerar sozinho.
exemplo: escola.sql
roda: sim
espera: 3 │ Carla │        2\n3 linha\(s\)[\s\S]*novo_id\n─+\n +4\n[\s\S]*5 │ Elisa\n1 linha\(s\)\nErro na linha 50: FOREIGN KEY constraint failed
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Definir a **chave primária** (`PRIMARY KEY`) de uma tabela.
2. Deixar o banco **numerar** os registros: `AUTOINCREMENT` no SQLite, `AUTO_INCREMENT` e `IDENTITY` nos outros.
3. Ligar duas tabelas com a **chave estrangeira** (`FOREIGN KEY`).
4. Escolher o que acontece com os filhos quando o pai é apagado (`ON DELETE`).

# Explicação
## A chave primária
A **chave primária** (`PRIMARY KEY`) é a coluna que **identifica** cada registro: não se repete e não fica vazia. É como o número de matrícula de um aluno.

Nomes repetem (duas Anas na escola); por isso a chave costuma ser um número, o `id`.

Gravar uma chave que já existe dá erro.
||| >
```sql
CREATE TABLE turma (
  id   INTEGER PRIMARY KEY,
  nome TEXT
);
INSERT INTO turma VALUES (1, '1A');
INSERT INTO turma VALUES (1, '1B');
```
```term
Erro na linha 6: UNIQUE constraint
failed: turma.id
```

## INTEGER PRIMARY KEY numera sozinho
Todo registro do SQLite tem um número escondido, o **`rowid`** (número da linha). Uma coluna **`INTEGER PRIMARY KEY`** vira um outro nome para ele.

Se o `INSERT` não disser o `id`, o SQLite usa o **maior id + 1**. Para não dizer o `id`, liste só as outras colunas depois do nome da tabela.
||| >
```sql
INSERT INTO turma (nome)
VALUES ('1A'), ('1B');
SELECT * FROM turma;
```
```term
id │ nome
───┼─────
 1 │ 1A
 2 │ 1B
2 linha(s)
```

## AUTOINCREMENT: nunca repetir
Sem `AUTOINCREMENT`, se o **último** registro for apagado, o número dele pode **voltar** a ser usado.

Com **`AUTOINCREMENT`** (aumento automático), o SQLite guarda o maior número já usado e **nunca** o repete. Use quando um id antigo não pode ser confundido com um novo, como num número de pedido.
||| >
```sql
-- sem AUTOINCREMENT
INSERT INTO t (n)
VALUES ('a'), ('b'), ('c');
DELETE FROM t WHERE id = 3;
INSERT INTO t (n) VALUES ('d');
SELECT * FROM t;
```
```term
 3 │ d      ← o 3 voltou
```

## AUTO_INCREMENT e IDENTITY
Cada SGBD escreve a numeração automática do seu jeito. A ideia é a mesma: o banco escolhe o próximo número.

**`IDENTITY(1, 1)`** quer dizer: começa em 1 e soma 1. O `GENERATED ... AS IDENTITY` é a forma do padrão SQL, aceita no PostgreSQL.
||| >
```sql
-- MySQL
id INT PRIMARY KEY AUTO_INCREMENT
-- SQL Server
id INT PRIMARY KEY IDENTITY(1, 1)
-- PostgreSQL
id SERIAL PRIMARY KEY
id INT GENERATED ALWAYS
       AS IDENTITY PRIMARY KEY
-- SQLite
id INTEGER PRIMARY KEY AUTOINCREMENT
```

## O id que acabou de ser gerado
Depois de um `INSERT` sem o id, o programa muitas vezes precisa saber **qual número** o banco escolheu, para gravar algo ligado a ele.

**`last_insert_rowid()`** devolve o id do último registro gravado. No MySQL é `LAST_INSERT_ID()`; no SQL Server, `SCOPE_IDENTITY()`.
||| >
```sql
INSERT INTO aluno (nome, turma_id)
VALUES ('Davi', 2);
SELECT last_insert_rowid() AS novo_id;
```
```term
novo_id
───────
      4
1 linha(s)
```

## A chave estrangeira
Uma **chave estrangeira** (`FOREIGN KEY`) é uma coluna que guarda a **chave primária de outra tabela**: o `turma_id` do aluno aponta para o `id` da turma.

**`REFERENCES turma (id)`** diz para onde ela aponta. Assim o banco **recusa** um aluno numa turma que não existe.

A tabela apontada (`turma`) é a **mãe**; a que aponta (`aluno`), a **filha**.
||| >
```sql
CREATE TABLE aluno (
  id       INTEGER PRIMARY KEY,
  nome     TEXT,
  turma_id INTEGER
           REFERENCES turma (id)
);
```

## Ligar a conferência no SQLite
Por compatibilidade com bancos antigos, o SQLite **só confere** as chaves estrangeiras com **`PRAGMA foreign_keys = ON`**. Um **`PRAGMA`** é um comando de configuração do SQLite.

O PRAGMA vale para a conexão: rode no **começo de cada script**. Nos outros SGBDs a conferência já vem ligada.
||| >
```sql
PRAGMA foreign_keys = ON;

INSERT INTO aluno (nome, turma_id)
VALUES ('Fábio', 9);
```
```term
PRAGMA: feito
Erro na linha 3: FOREIGN KEY
constraint failed
```

## A forma com FOREIGN KEY
A chave estrangeira também pode ser escrita **no fim** do `CREATE TABLE`, com **`FOREIGN KEY (coluna)`**. É a forma que todos os SGBDs aceitam.

No fim também se escreve a **chave composta**: uma chave primária de **duas colunas**, quando só a dupla não se repete (álbum 1, faixa 2).
||| >
```sql
CREATE TABLE faixa (
  album_id INTEGER,
  numero   INTEGER,
  nome     TEXT,
  PRIMARY KEY (album_id, numero),
  FOREIGN KEY (album_id)
    REFERENCES album (id)
);
```

## Apagar a mãe: ON DELETE
Por padrão, apagar uma turma que ainda tem alunos dá erro: os filhos ficariam apontando para o nada.

**`ON DELETE`** escolhe outra regra: **`CASCADE`** (em cascata) apaga os filhos junto; **`SET NULL`** deixa a coluna dos filhos vazia; **`RESTRICT`** recusa, como o padrão.
||| >
```sql
album_id INTEGER
  REFERENCES album (id)
  ON DELETE CASCADE

DELETE FROM album WHERE id = 1;
SELECT * FROM faixa;
```
```term
album_id │ numero │ nome
─────────┼────────┼─────
       2 │      1 │ C
1 linha(s)
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Chave primária** | `PRIMARY KEY`: identifica cada registro, sem repetir |
| **`rowid`** | o número escondido de cada linha no SQLite |
| **`AUTOINCREMENT`** | numeração que nunca repete um número usado |
| **`AUTO_INCREMENT` / `IDENTITY`** | a numeração automática no MySQL / SQL Server |
| **Chave estrangeira** | `FOREIGN KEY`: guarda a chave de outra tabela |
| **`REFERENCES`** | diz a tabela e a coluna para onde a chave aponta |
| **Mãe e filha** | a tabela apontada e a que aponta |
| **`PRAGMA`** | comando de configuração do SQLite |
| **Chave composta** | chave primária de duas ou mais colunas |
| **`ON DELETE CASCADE`** | apagar a mãe apaga os filhos |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Chave primária | identifica cada registro
`PRIMARY KEY` | não repete, não fica vazia | erro se repetir ;; Numerar | `INTEGER PRIMARY KEY` | maior id + 1 ;; Nunca repetir | `AUTOINCREMENT` | nem depois de apagar
Outros SGBDs | `AUTO_INCREMENT`, `IDENTITY` | MySQL, SQL Server ;; Id gerado | `last_insert_rowid()` | depois do INSERT ;; Composta | `PRIMARY KEY (a, b)` | a dupla não repete
```

## A aula em um slide (2/2)
```scheme
= Chave estrangeira | liga duas tabelas
Apontar | `REFERENCES turma (id)` | a mãe tem de existir ;; No fim | `FOREIGN KEY (col)` | forma de todos ;; SQLite | `PRAGMA foreign_keys = ON` | no começo do script
Padrão | apagar a mãe com filhos | dá erro ;; `CASCADE` | apaga os filhos junto | cuidado ;; `SET NULL` | filhos sem mãe | coluna vazia
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:8-18}}

## O coração do exemplo (1/6)
O `.open` grava o banco em `banco/escola.db`, que abre no editor de SQLite. O PRAGMA liga a conferência das chaves estrangeiras. A filha é apagada antes da mãe.
||| >>
{{codigo:1-8}}

## O coração do exemplo (2/6)
A turma tem a chave primária `id`, numerada pelo SQLite.
||| >>
{{codigo:10-14}}

## O coração do exemplo (3/6)
O aluno tem o `id` com `AUTOINCREMENT` e o `turma_id`, que aponta para a turma.
||| >>
{{codigo:16-23}}

## O coração do exemplo (4/6)
Os `INSERT` não dizem o `id`: o SQLite numera 1, 2, 3.
||| >>
{{codigo:25-33}}

## O coração do exemplo (5/6)
O Davi ganha o id 4. Apagado o 4, a Elisa ganha o 5: o `AUTOINCREMENT` não repete.
||| >>
{{codigo:35-46}}

## O coração do exemplo (6/6)
A turma 9 não existe: a chave estrangeira recusa o aluno.
||| >>
{{codigo:48-51}}

# Exercício
## Parte 1 · Passa ou dá erro?
As chaves estrangeiras estão ligadas, a turma 1 existe e a 5 não. Diga se cada comando **passa** ou **dá erro**, e por quê.

- a) ___
- b) ___
- c) ___
- d) ___
||| >>
```sql
-- turma 1 existe; aluno 1 também
-- a)
INSERT INTO aluno (nome, turma_id)
VALUES ('Lia', 1);
-- b)
INSERT INTO aluno VALUES (1, 'Rui', 1);
-- c)
INSERT INTO aluno (nome, turma_id)
VALUES ('Leo', 5);
-- d)
DELETE FROM turma WHERE id = 1;
```

## Parte 2 · Clientes e pedidos
Crie no vsx o arquivo `pedidos.sql`.

1. Ligue o PRAGMA das chaves estrangeiras.
2. Crie `cliente` (`id` com `AUTOINCREMENT`, `nome`) e `pedido` (`id`, `cliente_id` apontando para o cliente, `total`).
3. Grave dois clientes e três pedidos e mostre os pedidos.
4. Por último, grave um pedido do cliente 7.
||| >
```term
id │ cliente_id │ total
───┼────────────┼──────
 1 │          1 │    50
 2 │          2 │  32.5
 3 │          1 │    18
3 linha(s)
Erro na linha 27: FOREIGN KEY
constraint failed
```

# Desafio
## As músicas
Crie `musica.sql` com `album` e `faixa`. A faixa tem **chave composta** (álbum e número) e é apagada **junto** com o álbum.

Grave dois álbuns com faixas e mostre as faixas. Apague um álbum e mostre de novo. Por último, tente repetir uma faixa.

### Antes de entregar, confira
- [ ] O PRAGMA está no começo?
- [ ] As faixas do álbum sumiram junto?
||| >
```term
...
5 linha(s)
DELETE: 1 linha(s)
album_id │ numero │ nome
─────────┼────────┼────────
       2 │      1 │ Noite
       2 │      2 │ Estrela
2 linha(s)
Erro na linha 36: UNIQUE constraint
failed: faixa.album_id, ...
```

{{proxima}}
