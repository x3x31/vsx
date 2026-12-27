---
aula: 3
titulo: NOT NULL, UNIQUE, DEFAULT e CHECK
sub: Regras que o próprio banco confere a cada gravação: campo obrigatório, valor sem repetição, valor padrão e condição.
exemplo: cadastro.sql
roda: sim
espera: Ana  │    16 │ gratis │     1\nRui  │  NULL │ pro    │     1\n2 linha\(s\)\nINSERT: 0 linha\(s\)\nINSERT: 0 linha\(s\)\nINSERT: 0 linha\(s\)[\s\S]*Erro na linha 43: CHECK constraint failed: idade_minima
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **restrição** e por que deixar o banco conferir.
2. Usar **`NOT NULL`** e **`UNIQUE`** para campos obrigatórios e sem repetição.
3. Dar um valor **padrão** com **`DEFAULT`**.
4. Escrever condições com **`CHECK`** e dar **nome** às restrições.

# Explicação
## Restrições: o banco confere
Uma **restrição** (em inglês, *constraint*) é uma **regra** escrita no `CREATE TABLE` que o banco confere **a cada gravação**.

Se o valor fere a regra, o banco **recusa** o `INSERT` (ou o `UPDATE`) e avisa qual regra foi. Assim nenhum programa consegue gravar um dado errado, nem por engano.

A chave primária, da aula passada, já é uma restrição.
||| >
| Restrição | Garante que |
|---|---|
| **`NOT NULL`** | o campo não fica vazio |
| **`UNIQUE`** | o valor não se repete |
| **`DEFAULT`** | há um valor quando ninguém diz |
| **`CHECK`** | a condição é verdadeira |
| **`PRIMARY KEY`** | `NOT NULL` + `UNIQUE` |

## NULL: a falta de valor
**`NULL`** quer dizer **sem valor**: não é zero nem texto vazio, é "não informado".

Uma coluna que **não aparece** no `INSERT` fica `NULL`, a não ser que tenha `DEFAULT`. A idade do Rui não foi dita e ficou `NULL`.
||| >>
```sql
INSERT INTO usuario (email, nome, plano)
VALUES ('rui@x.com', 'Rui', 'pro');
SELECT nome, idade FROM usuario;
```
```term
nome │ idade
─────┼──────
Rui  │  NULL
```

## NOT NULL: obrigatório
**`NOT NULL`** (não nulo) torna o campo **obrigatório**: gravar sem ele dá erro.

A mensagem diz a tabela e a coluna: `u.nome`. Use em tudo que o sistema não funciona sem: nome, e-mail, preço.
||| >
```sql
CREATE TABLE u (
  email TEXT NOT NULL,
  nome  TEXT NOT NULL
);
INSERT INTO u (email) VALUES ('x');
```
```term
Erro na linha 5: NOT NULL
constraint failed: u.nome
```

## UNIQUE: sem repetição
**`UNIQUE`** (único) impede que dois registros tenham o **mesmo valor** naquela coluna: dois usuários com o mesmo e-mail, dois alunos com o mesmo CPF.

Diferente da chave primária, uma tabela pode ter **várias** colunas `UNIQUE`. E `NULL` não conta como repetição: vários registros podem ficar sem CPF.
||| >
```sql
CREATE TABLE u (
  email TEXT NOT NULL UNIQUE,
  cpf   TEXT UNIQUE
);
INSERT INTO u (email)
VALUES ('a'), ('a');
```
```term
Erro na linha 5: UNIQUE constraint
failed: u.email
```

## UNIQUE de duas colunas
No fim do `CREATE TABLE`, **`UNIQUE (a, b)`** impede que a **dupla** se repita, mas deixa cada valor se repetir sozinho.

Na sala de aula, a mesma cadeira aparece em várias salas e a mesma sala tem várias cadeiras; o que não pode é a mesma cadeira na mesma sala duas vezes.
||| >
```sql
CREATE TABLE lugar (
  sala    TEXT,
  cadeira INTEGER,
  aluno   TEXT,
  UNIQUE (sala, cadeira)
);
```

## DEFAULT: o valor padrão
**`DEFAULT`** (padrão) diz o valor que a coluna recebe quando o `INSERT` **não diz** nada sobre ela.

O padrão pode ser um valor fixo (`'gratis'`, `1`) ou, entre parênteses, uma expressão calculada na hora, como a data de hoje: `DEFAULT (date('now'))`. `CURRENT_DATE` também dá a data.
||| >
```sql
CREATE TABLE usuario (
  plano  TEXT DEFAULT 'gratis',
  ativo  INTEGER DEFAULT 1,
  criado TEXT DEFAULT (date('now'))
);
```

## CHECK: uma condição
**`CHECK (condição)`** (conferir) só aceita o registro se a condição for **verdadeira**. Na condição valem as comparações `>=`, `<`, `=` e as palavras `AND` e `OR`.

Atenção: se a coluna estiver `NULL`, o `CHECK` **passa**. Para obrigar, junte com `NOT NULL`.
||| >
```sql
plano TEXT NOT NULL DEFAULT 'gratis'
  CHECK (plano = 'gratis'
         OR plano = 'pro')
```
```term
Erro na linha 2: CHECK constraint
failed: plano = 'gratis' OR
plano = 'pro'
```

## Dar nome à restrição
**`CONSTRAINT nome`** antes da regra dá um **nome** a ela. A mensagem de erro passa a dizer o nome, que é mais claro que a condição inteira.

Nomes de restrição ajudam também a apagar ou mudar a regra nos SGBDs que permitem (`ALTER TABLE ... DROP CONSTRAINT`).
||| >>
```sql
idade INTEGER
  CONSTRAINT idade_minima
  CHECK (idade >= 13)

INSERT INTO usuario (email, nome, idade)
VALUES ('leo@x.com', 'Leo', 9);
```
```term
Erro na linha 5: CHECK constraint
failed: idade_minima
```

## OR IGNORE: pular sem parar
No vsx, como no programa `sqlite3`, um erro **para o script**: os comandos de baixo não rodam.

**`INSERT OR IGNORE`** (ou ignore) pula o registro que fere uma regra e **segue**: a mensagem mostra `0 linha(s)`. Isso vale para `NOT NULL`, `UNIQUE`, `CHECK` e a chave primária, mas **não** para a chave estrangeira.
||| >
```sql
INSERT OR IGNORE INTO usuario
  (email, nome)
VALUES ('ana@x.com', 'Outra Ana');
```
```term
INSERT: 0 linha(s)
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Restrição** | regra que o banco confere a cada gravação (*constraint*) |
| **`NULL`** | sem valor: não informado |
| **`NOT NULL`** | o campo é obrigatório |
| **`UNIQUE`** | o valor (ou a dupla) não se repete |
| **`DEFAULT`** | valor usado quando o INSERT não diz |
| **`CHECK`** | só aceita se a condição for verdadeira |
| **`CONSTRAINT nome`** | dá nome à restrição |
| **`OR IGNORE`** | pula o registro que fere a regra e segue |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Restrições | o banco confere cada gravação
`NOT NULL` | obrigatório | erro se faltar ;; `UNIQUE` | sem repetição | `NULL` pode repetir ;; `UNIQUE (a, b)` | a dupla não repete | no fim da tabela
`DEFAULT 'x'` | valor fixo | quando ninguém diz ;; `DEFAULT (date('now'))` | calculado | entre parênteses ;; `PRIMARY KEY` | `NOT NULL` + `UNIQUE` | identifica
```

## A aula em um slide (2/2)
```scheme
= CHECK e nomes | condições
`CHECK (idade >= 13)` | condição verdadeira | senão, erro ;; Com `NULL` | o `CHECK` passa | junte `NOT NULL` ;; `CONSTRAINT nome` | nome na mensagem | mais claro
Erro | para o script | no vsx e no `sqlite3` ;; `INSERT OR IGNORE` | pula e segue | `0 linha(s)` ;; Chave estrangeira | não é ignorada | sempre para
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:3-12}}

## O coração do exemplo (1/5)
O `.open` grava o banco em `banco/cadastro.db`, que abre no editor de SQLite. `email` é obrigatório e único; `nome`, obrigatório.
||| >>
{{codigo:1-9}}

## O coração do exemplo (2/5)
`idade` tem um `CHECK` com nome; `plano` tem padrão e só aceita dois valores; `ativo` começa em 1.
||| >>
{{codigo:10-17}}

## O coração do exemplo (3/5)
Quem não diz o plano ganha `'gratis'`; o Rui não disse a idade e ficou `NULL`.
||| >>
{{codigo:19-26}}

## O coração do exemplo (4/5)
E-mail repetido, nome faltando e plano `'ouro'`: os três são pulados.
||| >>
{{codigo:28-39}}

## O coração do exemplo (5/5)
Sem `OR IGNORE`, a idade 9 para o script, e a mensagem diz o nome da regra.
||| >>
{{codigo:41-44}}

# Exercício
## Parte 1 · Passa ou não?
A tabela já tem o produto de código `'A1'`. Diga se cada `INSERT` **passa** ou **é recusado**, e por qual regra.

- a) ___
- b) ___
- c) ___
- d) ___
- e) ___
||| >>
```sql
CREATE TABLE produto (
  codigo TEXT NOT NULL UNIQUE,
  nome   TEXT NOT NULL,
  preco  REAL CHECK (preco > 0),
  qtd    INTEGER DEFAULT 0
);
-- a) ('A2', 'Lápis', 2, NULL)
-- b) ('A1', 'Borracha', 1, 5)
-- c) ('A3', NULL, 4, 1)
-- d) ('A4', 'Cola', 0, 3)
-- e) ('A5', 'Tinta', NULL, 2)
```

## Parte 2 · O estoque
Crie no vsx o arquivo `produtos.sql`.

1. Crie `produto` com `codigo` obrigatório e único, `nome` obrigatório, `preco` maior que zero (restrição `preco_positivo`) e `qtd` com padrão 0.
2. Grave dois produtos, um deles sem `qtd`, e mostre todos.
3. Use `OR IGNORE` com um código repetido.
4. Por último, grave um preço negativo.
||| >
```term
codigo │ nome  │ preco │ qtd
───────┼───────┼───────┼────
A1     │ Lápis │   2.5 │  10
A2     │ Cola  │     4 │   0
2 linha(s)
INSERT: 0 linha(s)
Erro na linha 24: CHECK
constraint failed:
preco_positivo
```

# Desafio
## As inscrições
Crie `inscricoes.sql` para as inscrições de um campeonato. Cada inscrição tem `aluno`, `modalidade` (só `'futsal'`, `'volei'` ou `'xadrez'`), `idade` (de 12 a 17) e `pago` (0 ou 1, padrão 0).

O mesmo aluno pode jogar várias modalidades, mas **não** a mesma duas vezes. Teste cada regra com `OR IGNORE` e mostre o que entrou.

### Antes de entregar, confira
- [ ] Cada regra recusou um registro (`0 linha(s)`)?
||| >
```term
INSERT: 3 linha(s)
INSERT: 0 linha(s)   ← 4 vezes
aluno │ modalidade │ idade │ pago
──────┼────────────┼───────┼─────
Ana   │ futsal     │    14 │    1
Ana   │ xadrez     │    14 │    0
Bia   │ volei      │    16 │    0
3 linha(s)
```

{{proxima}}
