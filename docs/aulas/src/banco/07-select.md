---
aula: 7
titulo: SELECT e SELECT DISTINCT
sub: Consultar os dados: escolher colunas, calcular, dar apelidos e mostrar cada valor uma vez só.
exemplo: consultas.sql
roda: sim
espera: 5 │ Bia  │ NULL   │ 1A    │    5\n5 linha\(s\)[\s\S]*Ana \(1A\) │     85[\s\S]*cidade\n─+\nNatal\nCaicó\nNULL\n3 linha\(s\)[\s\S]*1A    │ NULL\n4 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Consultar uma tabela com **`SELECT ... FROM`**, com todas ou algumas colunas.
2. Calcular colunas com **operadores** e juntar textos com **`||`**.
3. Dar **apelidos** às colunas com **`AS`**.
4. Mostrar cada valor **uma vez só** com **`DISTINCT`**.

# Explicação
## SELECT: consultar
**`SELECT colunas FROM tabela`** (selecionar, de) **consulta** os dados e devolve uma tabela de resultado. Ele **não muda** nada no banco: pode rodar quantas vezes quiser.

O `SELECT` forma sozinho o grupo **DQL**, o de consulta, e é o comando mais usado do SQL. As próximas aulas acrescentam partes a ele.
||| >
```sql
SELECT nome, nota FROM aluno;
```
```term
nome │ nota
─────┼─────
Ana  │  8.5
Rui  │    6
Lia  │    9
Edu  │  7.5
Bia  │    5
5 linha(s)
```

## O asterisco
**`SELECT *`** (asterisco) traz **todas** as colunas, na ordem em que foram criadas. É prático para dar uma olhada na tabela.

Nos programas, prefira **listar** as colunas: o resultado fica menor, mais claro, e não muda se a tabela ganhar colunas novas.
||| >>
```sql
SELECT * FROM aluno;
```
```term
id │ nome │ cidade │ turma │ nota
───┼──────┼────────┼───────┼─────
 1 │ Ana  │ Natal  │ 1A    │  8.5
 2 │ Rui  │ Caicó  │ 1B    │    6
 3 │ Lia  │ Natal  │ 1A    │    9
 4 │ Edu  │ Natal  │ 1B    │  7.5
 5 │ Bia  │ NULL   │ 1A    │    5
5 linha(s)
```

## Escolher e ordenar as colunas
As colunas aparecem na **ordem da lista**, não na ordem da tabela. A mesma coluna pode aparecer mais de uma vez.

O resultado tem **uma linha por registro**: a lista escolhe **as colunas**; quais **registros** aparecem é assunto do `WHERE`, na próxima aula.
||| >
```sql
SELECT nota, nome, nota FROM aluno;
```
```term
nota │ nome │ nota
─────┼──────┼─────
 8.5 │ Ana  │  8.5
...
```

## Calcular no SELECT
Uma coluna do resultado pode ser uma **conta**: `+`, `-`, `*`, `/` e **`%`**, o **resto da divisão** (módulo).

Atenção: entre **inteiros**, `/` dá a divisão **inteira** (`7 / 2` é `3`). Para ter a vírgula, um dos lados precisa ser real: `7 / 2.0`.

O `SELECT` funciona até **sem `FROM`**, como calculadora.
||| >>
```sql
SELECT 2 + 3 AS soma, 7 / 2 AS div,
       7 / 2.0 AS real, 7 % 2 AS resto;
```
```term
soma │ div │ real │ resto
─────┼─────┼──────┼──────
   5 │   3 │  3.5 │     1
1 linha(s)
```

## Juntar textos com ||
**`||`** (duas barras) **junta** textos: é a **concatenação** do SQL. Números também podem entrar, e viram texto.

Cuidado com **`NULL`**: qualquer conta ou junção com `NULL` dá `NULL`. `NULL * 10` não é zero; é "não sei".

No MySQL, junta-se com `CONCAT(a, b)`, que o SQLite também tem.
||| >>
```sql
SELECT 'oi' || ' mundo' AS frase,
       NULL * 10 AS nulo,
       'Ana' || NULL AS junta;
```
```term
frase    │ nulo │ junta
─────────┼──────┼──────
oi mundo │ NULL │ NULL
1 linha(s)
```

## Apelidos com AS
**`AS apelido`** dá um **nome** à coluna do resultado. Sem ele, a coluna calculada ficaria com o nome da conta inteira.

Apelidos com **espaço** ou maiúsculas vão entre **aspas duplas**. Lembre: aspas **simples** são para textos (valores); aspas **duplas**, para nomes.
||| >>
```sql
SELECT nome AS "Nome do aluno",
       nota AS "nota final"
FROM aluno;
```
```term
Nome do aluno │ nota final
──────────────┼───────────
Ana           │        8.5
...
```

## DISTINCT: sem repetição
**`SELECT DISTINCT`** (distinto) tira as **linhas repetidas** do resultado: cada valor aparece **uma vez só**. A tabela não muda.

Serve para perguntas como "de quais cidades vêm os alunos?". O `NULL` também aparece, uma vez.
||| >
```sql
SELECT DISTINCT cidade FROM aluno;
```
```term
cidade
──────
Natal
Caicó
NULL
3 linha(s)
```

## DISTINCT com várias colunas
Com várias colunas, o `DISTINCT` olha a **linha inteira**: o que não se repete é a **combinação** dos valores.

`1A` aparece duas vezes, mas com cidades diferentes; `1A | Natal`, que existia duas vezes, aparece uma.
||| >
```sql
SELECT DISTINCT turma, cidade
FROM aluno;
```
```term
turma │ cidade
──────┼───────
1A    │ Natal
1B    │ Caicó
1B    │ Natal
1A    │ NULL
4 linha(s)
```

## Comentários e maiúsculas
**`--`** comenta até o fim da linha; **`/* ... */`** comenta um trecho de várias linhas. O banco ignora os comentários.

As palavras do SQL valem em **maiúsculas ou minúsculas**: `select` é o mesmo que `SELECT`. Escrevê-las em maiúsculas é um costume que deixa a consulta mais fácil de ler. Os **valores** de texto, esses sim, diferenciam: `'Natal'` não é `'natal'`.
||| >
```sql
/* consulta
   de teste */
select nome   -- só o nome
from aluno;
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`SELECT`** | consulta e devolve uma tabela de resultado (DQL) |
| **`FROM`** | a tabela consultada |
| **`*`** | todas as colunas |
| **`%`** | resto da divisão (módulo) |
| **Divisão inteira** | `7 / 2` dá `3`; use `7 / 2.0` |
| **`\|\|`** | junta textos (concatenação) |
| **`AS`** | apelido da coluna; com espaço, entre aspas duplas |
| **`DISTINCT`** | tira as linhas repetidas do resultado |
| **Comentário** | `--` uma linha; `/* */` um trecho |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Consultar | SELECT ... FROM
Tudo | `SELECT * FROM t` | para olhar ;; Escolher | `SELECT nome, nota` | na ordem da lista ;; Sem `FROM` | `SELECT 2 + 3` | calculadora
Contas | `+ - * / %` | `%` é o resto ;; Inteiros | `7 / 2` dá `3` | use `2.0` ;; Juntar | `nome \|\| ' ' \|\| turma` | concatenação
```

## A aula em um slide (2/2)
```scheme
= Apelidos e repetição | o resultado
Apelido | `nota * 10 AS pontos` | nome da coluna ;; Com espaço | `AS "nota final"` | aspas duplas ;; `NULL` | em contas dá `NULL` | não é zero
`DISTINCT` | cada valor uma vez | a tabela não muda ;; Várias colunas | a combinação | a linha inteira ;; Comentários | `--` e `/* */` | ignorados
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-11}}

## O coração do exemplo (1/6)
O `.open` grava o banco em `banco/consultas.db`, que abre no editor de SQLite. A tabela `aluno`, com cidade, turma e nota.
||| >>
{{codigo:1-11}}

## O coração do exemplo (2/6)
Cinco alunos; a Bia está sem cidade (`NULL`).
||| >>
{{codigo:12-18}}

## O coração do exemplo (3/6)
Primeiro todas as colunas; depois só o nome e a nota.
||| >>
{{codigo:20-24}}

## O coração do exemplo (4/6)
Uma coluna junta o nome e a turma; a outra multiplica a nota por 10. Cada uma ganha um apelido.
||| >>
{{codigo:26-30}}

## O coração do exemplo (5/6)
As cidades sem repetir: três, contando o `NULL`.
||| >>
{{codigo:32-33}}

## O coração do exemplo (6/6)
As combinações de turma e cidade, cada uma uma vez.
||| >>
{{codigo:35-37}}

# Exercício
## Parte 1 · Qual é o resultado?
Use a tabela `aluno` da aula. Diga o resultado de cada consulta.

- a) quantas linhas? ___
- b) o valor da coluna? ___
- c) quantas linhas? ___
- d) o que aparece para a Bia? ___
||| >>
```sql
-- a)
SELECT DISTINCT turma FROM aluno;
-- b)
SELECT 10 / 4 AS x;
-- c)
SELECT nome FROM aluno;
-- d)
SELECT nome || ' - ' || cidade
FROM aluno;
```

## Parte 2 · Os filmes
Crie no vsx o arquivo `filmes.sql` com a tabela `filme` (`titulo`, `genero`, `ano`, `minutos`) e cinco filmes.

1. Mostre o título e a duração em **horas** (`minutos / 60.0`), com o apelido `horas`.
2. Mostre os gêneros **sem repetir**.
3. Mostre uma coluna `ficha` com `titulo (ano)`.
||| >
```term
titulo  │              horas
────────┼───────────────────
Robôs   │ 1.5833333333333333
...
genero
────────
animação
ação
drama
3 linha(s)
```

# Desafio
## As cidades dos clientes
Crie `cidades.sql` com `cliente` (`nome`, `cidade`, `estado`) e oito clientes, com cidades e estados repetidos.

Mostre: os estados sem repetir; as duplas cidade e estado sem repetir, numa coluna só `cidade/UF` com o apelido `"Cidade e UF"`.

### Antes de entregar, confira
- [ ] A coluna tem o nome com espaço?
||| >
```term
Cidade e UF
──────────────
Natal/RN
Mossoró/RN
João Pessoa/PB
Fortaleza/CE
4 linha(s)
```

{{proxima}}
