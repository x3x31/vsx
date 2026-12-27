---
aula: 5
titulo: INSERT INTO
sub: Gravar registros de todas as formas: uma linha, várias linhas, só algumas colunas, copiando de outra tabela e atualizando o que já existe.
exemplo: turma.sql
roda: sim
espera: 5 │ Joana D'Arc │   10 │ 1A\n5 linha\(s\)\nid │ nome │ turma\n─+┼─+┼─+\n 6 │ Davi │ 1A[\s\S]*INSERT: 2 linha\(s\)[\s\S]*Joana D'Arc │   10\n2 linha\(s\)\nINSERT: 1 linha\(s\)[\s\S]*2 │ Rui  │  8\.5
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Gravar registros com **`INSERT INTO ... VALUES`**, com e sem a lista de colunas.
2. Gravar **vários registros** num comando só e escrever textos com **apóstrofo**.
3. **Copiar** registros de outra tabela com `INSERT INTO ... SELECT`.
4. Ver o que foi gravado com **`RETURNING`** e atualizar o que já existe com **UPSERT**.

# Explicação
## INSERT: gravar um registro
**`INSERT INTO tabela VALUES (...)`** grava um registro novo. `INSERT` faz parte da **DML**, o grupo que mexe nos dados.

Sem a lista de colunas, os valores vão **na ordem** em que as colunas foram criadas, e é preciso dar **todos**. Faltou um, dá erro.
||| >>
```sql
CREATE TABLE aluno (
  id INTEGER PRIMARY KEY, nome TEXT,
  nota REAL, turma TEXT DEFAULT '1A'
);
INSERT INTO aluno
VALUES (1, 'Ana', 9, '1B');
INSERT INTO aluno VALUES ('Leo', 7);
```
```term
Erro na linha 7: table aluno has 4
columns but 2 values were supplied
```

## Escolher as colunas
Depois do nome da tabela, entre parênteses, vai a **lista das colunas** que você vai preencher. Os valores seguem **essa** ordem.

As colunas de fora ganham o `DEFAULT` ou ficam `NULL`; o `id` é numerado. É a forma **recomendada**: o comando continua certo mesmo se a tabela ganhar colunas novas.
||| >>
```sql
INSERT INTO aluno (nome, nota)
VALUES ('Rui', 7.5);

-- a lista e os valores têm de bater
INSERT INTO aluno (nome, nota, turma)
VALUES ('Leo', 7);
```
```term
INSERT: 1 linha(s)
Erro na linha 5: 2 values for
3 columns
```

## Vários registros de uma vez
Um `INSERT` pode gravar **vários registros**: cada um entre parênteses, separados por **vírgula**. É mais rápido que vários comandos.

O vsx mostra quantas linhas o comando gravou.
||| >>
```sql
INSERT INTO aluno (nome, nota, turma)
VALUES ('Lia', 8, '1B'),
       ('Caio', 5.5, '1A'),
       ('Joana D''Arc', 10, '1A');
```
```term
INSERT: 3 linha(s)
```

## Textos e o apóstrofo
Textos vão entre **aspas simples**: `'Ana'`. Números vão **sem** aspas: `7.5`, com **ponto** no lugar da vírgula. `NULL` também vai sem aspas.

Um apóstrofo **dentro** do texto fecharia as aspas antes da hora. Para escrevê-lo, use **dois** apóstrofos seguidos: `'D''Arc'` grava `D'Arc`.
||| >>
```sql
INSERT INTO aluno (nome)
VALUES ('D'Arc');      -- errado
INSERT INTO aluno (nome)
VALUES ('D''Arc');     -- certo
```
```term
Erro na linha 2: near "Arc":
syntax error
```

## DEFAULT VALUES
**`INSERT INTO tabela DEFAULT VALUES`** grava um registro **só com os padrões**: cada coluna ganha o seu `DEFAULT`, ou `NULL`.

É útil em tabelas que só registram que algo aconteceu, como uma visita, com a data e a hora como padrão.
||| >>
```sql
CREATE TABLE visita (
  id    INTEGER PRIMARY KEY,
  quando TEXT DEFAULT (datetime('now'))
);
INSERT INTO visita DEFAULT VALUES;
```
```term
INSERT: 1 linha(s)
```

## RETURNING: o que foi gravado
No fim do `INSERT`, **`RETURNING colunas`** (devolvendo) mostra o registro **como ficou gravado**: o `id` numerado, os valores padrão.

O vsx mostra o resultado como a tabela de um `SELECT`. O PostgreSQL também tem `RETURNING`; o SQL Server usa `OUTPUT`.
||| >>
```sql
INSERT INTO aluno (nome, nota)
VALUES ('Davi', 6)
RETURNING id, nome, turma;
```
```term
id │ nome │ turma
───┼──────┼──────
 6 │ Davi │ 1A
1 linha(s)
```

## Copiar com INSERT ... SELECT
No lugar do `VALUES`, um **`SELECT`** escolhe registros de outra tabela, e o `INSERT` grava todos eles de uma vez.

As colunas do `SELECT` vão para as colunas da lista, na ordem. O `WHERE` (aula 8) escolhe quais registros copiar: aqui, as notas a partir de 9.
||| >>
```sql
CREATE TABLE destaque (
  nome TEXT, nota REAL
);
INSERT INTO destaque (nome, nota)
  SELECT nome, nota FROM aluno
  WHERE nota >= 9;
SELECT * FROM destaque;
```
```term
nome        │ nota
────────────┼─────
Ana         │    9
Joana D'Arc │   10
```

## OR REPLACE: troca o registro
Gravar um `id` que já existe dá erro. **`INSERT OR REPLACE`** (ou substitua) **apaga** o registro antigo e grava o novo no lugar.

Cuidado: o registro é trocado **inteiro**. As colunas que o `INSERT` não disse voltam ao padrão: a turma da Ana era `'1B'` e virou `'1A'`.
||| >>
```sql
INSERT OR REPLACE
  INTO aluno (id, nome, nota)
VALUES (1, 'Ana Paula', 9.5);
SELECT * FROM aluno WHERE id = 1;
```
```term
id │ nome      │ nota │ turma
───┼───────────┼──────┼──────
 1 │ Ana Paula │  9.5 │ 1A
```

## UPSERT: grava ou atualiza
**UPSERT** junta *update* e *insert*: grava se não existe e **atualiza** se já existe. No SQLite e no PostgreSQL, escreve-se **`ON CONFLICT (coluna) DO UPDATE SET ...`**.

**`excluded`** é o registro que **tentou** entrar: `excluded.nota` é a nota nova. Só as colunas do `SET` mudam; a turma fica como estava.
||| >>
```sql
INSERT INTO aluno (id, nome, nota)
VALUES (2, 'Rui', 8.5)
ON CONFLICT (id) DO UPDATE
  SET nota = excluded.nota;
```
```term
INSERT: 1 linha(s)
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`INSERT INTO`** | grava registros novos (DML) |
| **Lista de colunas** | quais colunas o `INSERT` preenche, e em que ordem |
| **`VALUES`** | os valores, um registro por parênteses |
| **`''`** | dois apóstrofos: um apóstrofo dentro do texto |
| **`DEFAULT VALUES`** | grava um registro só com os padrões |
| **`RETURNING`** | mostra o registro como ficou gravado |
| **`INSERT ... SELECT`** | copia registros de uma consulta |
| **`OR REPLACE`** | apaga o registro antigo e grava o novo |
| **UPSERT** | grava ou atualiza: `ON CONFLICT DO UPDATE` |
| **`excluded`** | o registro que tentou entrar |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Gravar | INSERT INTO
Sem lista | `VALUES (1, 'Ana', 9, '1B')` | todas, na ordem ;; Com lista | `(nome, nota) VALUES (...)` | recomendado ;; Vários | `VALUES (...), (...)` | um comando só
Texto | `'Ana'` | aspas simples ;; Apóstrofo | `'D''Arc'` | dois seguidos ;; Só padrões | `DEFAULT VALUES` | cada coluna no `DEFAULT`
```

## A aula em um slide (2/2)
```scheme
= Mais formas | copiar, ver, atualizar
Copiar | `INSERT INTO t SELECT ...` | de outra tabela ;; Ver | `RETURNING id, nome` | o que ficou gravado ;; Trocar | `OR REPLACE` | o registro inteiro
UPSERT | `ON CONFLICT (id) DO UPDATE` | grava ou atualiza ;; Valor novo | `excluded.nota` | o que tentou entrar ;; Só o `SET` muda | o resto fica | diferente do `REPLACE`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-14}}

## O coração do exemplo (1/6)
O `.open` grava o banco em `banco/turma.db`, que abre no editor de SQLite. A tabela do exemplo: a turma tem padrão `'1A'`.
||| >>
{{codigo:1-11}}

## O coração do exemplo (2/6)
Sem lista, os quatro valores na ordem; com lista, só nome e nota, e o resto vem do padrão.
||| >>
{{codigo:13-19}}

## O coração do exemplo (3/6)
Três alunos num comando só; o apóstrofo vai dobrado.
||| >>
{{codigo:21-27}}

## O coração do exemplo (4/6)
`RETURNING` mostra o `id` numerado e a turma que veio do padrão.
||| >>
{{codigo:29-32}}

## O coração do exemplo (5/6)
Uma tabela nova recebe a cópia dos alunos com nota a partir de 9.
||| >>
{{codigo:34-43}}

## O coração do exemplo (6/6)
O id 2 já existe: o UPSERT só atualiza a nota do Rui.
||| >>
{{codigo:45-51}}

# Exercício
## Parte 1 · Passa ou dá erro? (1/2)
A tabela tem `id INTEGER PRIMARY KEY`, `nome TEXT NOT NULL` e `preco REAL`, e o id 1 já existe. O que acontece em cada comando?

- a) ___
- b) ___
- c) ___
||| >>
```sql
-- a)
INSERT INTO prato VALUES ('Sopa', 12);
-- b)
INSERT INTO prato (nome) VALUES ('Suco');
-- c)
INSERT INTO prato (nome, preco)
VALUES ('Pão d''água', 3);
```

## Parte 1 · Passa ou dá erro? (2/2)
A mesma tabela, com o id 1 já gravado. O que acontece agora?

- d) ___
- e) ___
||| >>
```sql
-- d)
INSERT INTO prato VALUES (1, 'Bolo', 8);
-- e)
INSERT OR REPLACE INTO prato
VALUES (1, 'Bolo', 8);
```

## Parte 2 · O cardápio
Crie no vsx o arquivo `cardapio.sql`.

1. Crie `prato` (`id`, `nome` obrigatório, `preco`, `categoria` com padrão `'principal'`).
2. Grave quatro pratos num `INSERT` só, um deles com apóstrofo no nome, e um quinto sem categoria, com `RETURNING`.
3. Mostre todos os pratos.
||| >
```term
INSERT: 4 linha(s)
id │ categoria
───┼──────────
 5 │ principal
1 linha(s)
id │ nome       │ preco
───┼────────────┼──────
 1 │ Arroz      │     6
 2 │ Feijão     │     5
 3 │ Pão d'água │     3
...
```

# Desafio
## A cópia de segurança
Crie `copia.sql` com a tabela `contato` (`id`, `nome`, `fone`) e três contatos. Crie `contato_copia` e **copie** os contatos para ela com `INSERT ... SELECT`.

Depois, com **UPSERT**, grave na cópia o contato 2 com um telefone novo e um contato 4 que não existia. Mostre a cópia.

### Antes de entregar, confira
- [ ] A tabela `contato` continua com os telefones antigos?
||| >
```term
INSERT: 3 linha(s)
INSERT: 2 linha(s)
id │ nome │ fone
───┼──────┼──────────
 1 │ Ana  │ 9999-0001
 2 │ Rui  │ 9888-7777
 3 │ Lia  │ 9999-0003
 4 │ Edu  │ 9999-0004
4 linha(s)
```

{{proxima}}
