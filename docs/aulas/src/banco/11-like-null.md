---
aula: 11
titulo: LIKE, curingas e IS NULL
sub: Procurar por pedaços de texto com LIKE e os curingas % e _, e achar os campos sem valor com IS NULL.
exemplo: contatos.sql
roda: sim
espera: nome\n─+\nAna Lima\n1 linha\(s\)\nnome\n─+\nAna Lima\nmariana\n2 linha\(s\)\nnome\n─+\nLia Souza\n1 linha\(s\)[\s\S]*Lia Souza │ NULL\n2 linha\(s\)[\s\S]*Bruno Sá │ \(sem e-mail\)\nmariana  │ mari@mail\.com\n2 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Procurar textos por **padrão** com **`LIKE`**.
2. Usar os **curingas** `%` (qualquer quantidade de letras) e `_` (uma letra).
3. Achar campos **sem valor** com **`IS NULL`** e `IS NOT NULL`.
4. Mostrar um valor no lugar do `NULL` com **`IFNULL`** e **`COALESCE`**.

# Explicação
## LIKE: procurar por padrão
O `=` só acha o texto **inteiro e exato**. Para procurar por **pedaços** (quem começa com "Ana", quem tem "@escola"), use **`LIKE`** (como).

O `LIKE` compara o texto com um **padrão**, que pode ter **curingas**: símbolos que valem por outras letras, como o curinga de um jogo de cartas.
||| >
| Curinga | Vale por | Exemplo |
|---|---|---|
| **`%`** | zero ou mais letras | `'ana%'` |
| **`_`** | exatamente uma letra | `'_ia%'` |

## % no fim: começa com
**`'ana%'`**: o texto **começa** com `ana` e depois vem **qualquer coisa**, até nada.

No SQLite, o `LIKE` **não diferencia** maiúsculas de minúsculas nas letras sem acento: `'ana%'` achou `Ana Lima`. O `mariana` ficou de fora porque não **começa** com `ana`.
||| >
```sql
SELECT nome FROM contato
WHERE nome LIKE 'ana%';
```
```term
nome
────────
Ana Lima
1 linha(s)
```

## % dos dois lados: contém
**`'%ana%'`**: qualquer coisa antes, `ana`, qualquer coisa depois. Ou seja: o texto **contém** `ana` em qualquer lugar.

E **`'%@escola.br'`**: o texto **termina** com `@escola.br`. O lugar do `%` decide: começa com, termina com ou contém.
||| >
```sql
SELECT nome FROM contato
WHERE nome LIKE '%ana%';
```
```term
nome
────────
Ana Lima
mariana
2 linha(s)
```

## _: uma letra exata
**`_`** (sublinhado) vale por **uma letra**, qualquer uma. `'_ia%'` quer dizer: uma letra, depois `ia`, depois qualquer coisa.

`Lia Souza` combina (L + ia + resto). Para três letras exatas, `'___'`, com três sublinhados.
||| >
```sql
SELECT nome FROM contato
WHERE nome LIKE '_ia%';
```
```term
nome
─────────
Lia Souza
1 linha(s)
```

## Maiúsculas, acentos e NOT LIKE
A regra de não diferenciar maiúsculas vale só para as letras **sem acento**: `'%sá%'` acha `Bruno Sá`, mas `'%SÁ%'` não. E `a` não é `á`.

**`NOT LIKE`** pega o que **não** combina com o padrão.
||| >>
```sql
SELECT nome FROM contato
WHERE nome LIKE '%sá%';    -- acha
SELECT nome FROM contato
WHERE nome LIKE '%SÁ%';    -- não acha
SELECT nome FROM contato
WHERE email NOT LIKE '%@escola.br';
```

## Procurar o próprio % ou _
E para procurar um `_` **de verdade**, como em `caio_2`? O `'%_%'` não serve: o `_` é curinga e combina com qualquer letra.

**`ESCAPE '\'`** escolhe um caractere de **escape**: o curinga que vem **depois** dele passa a valer como ele mesmo. Assim `'\_'` é um sublinhado comum.
||| >>
```sql
SELECT email FROM contato
WHERE email LIKE '%\_%' ESCAPE '\';
```
```term
email
───────────────
caio_2@mail.com
1 linha(s)
```

## GLOB: diferencia maiúsculas
O SQLite tem também o **`GLOB`**, que **diferencia** maiúsculas e usa os curingas dos nomes de arquivo: **`*`** (qualquer quantidade) e **`?`** (uma letra).

`'*ana*'` acha só `mariana`: em `Ana Lima` o "A" é maiúsculo. O `GLOB` não existe nos outros SGBDs; lá se usa o `LIKE` com uma regra de comparação.
||| >
```sql
SELECT nome FROM contato
WHERE nome GLOB '*ana*';
```
```term
nome
───────
mariana
1 linha(s)
```

## IS NULL: sem valor
Como vimos, `fone = NULL` **nunca** é verdadeiro. Para achar quem está sem valor, use **`IS NULL`** (é nulo); para quem tem algum valor, **`IS NOT NULL`**.

Cuidado: o **texto vazio** `''` **não** é `NULL`. A mariana tem o telefone `''`, um texto de tamanho zero, e não apareceu.
||| >
```sql
SELECT nome, fone FROM contato
WHERE fone IS NULL;
```
```term
nome      │ fone
──────────┼─────
Ana Lima  │ NULL
Lia Souza │ NULL
2 linha(s)
```

## IFNULL e COALESCE
**`IFNULL(a, b)`** devolve `a` e, se `a` for `NULL`, devolve `b`: serve para **mostrar** algo melhor que `NULL`. A tabela não muda.

**`COALESCE(a, b, c, ...)`** devolve o **primeiro que não é `NULL`**: o e-mail; se não tiver, o telefone; se não tiver nenhum, `'nada'`. É a forma do padrão SQL.
||| >>
```sql
SELECT nome,
  COALESCE(email, fone, 'nada')
    AS contato
FROM contato;
```
```term
nome      │ contato
──────────┼────────────────
Ana Lima  │ ana@escola.br
Bruno Sá  │ 84 9999-0001
mariana   │ mari@mail.com
...
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`LIKE`** | compara o texto com um padrão |
| **Curinga** | símbolo que vale por outras letras |
| **`%`** | zero ou mais letras |
| **`_`** | exatamente uma letra |
| **`ESCAPE`** | faz o curinga seguinte valer como ele mesmo |
| **`GLOB`** | padrão com `*` e `?` que diferencia maiúsculas |
| **`IS NULL`** | o campo está sem valor |
| **`''`** | texto vazio: um valor, não é `NULL` |
| **`IFNULL` / `COALESCE`** | trocam o `NULL` por outro valor ao mostrar |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= LIKE | padrões de texto
Começa com | `LIKE 'ana%'` | `%` no fim ;; Termina com | `LIKE '%@escola.br'` | `%` no começo ;; Contém | `LIKE '%ana%'` | `%` dos dois lados
Uma letra | `LIKE '_ia%'` | `_` ;; Maiúsculas | iguais no `LIKE` | só sem acento ;; Curinga literal | `'%\_%' ESCAPE '\'` | o próprio `_`
```

## A aula em um slide (2/2)
```scheme
= NULL | sem valor
Sem valor | `IS NULL` | nunca `= NULL` ;; Com valor | `IS NOT NULL` | qualquer valor ;; `''` | texto vazio | não é `NULL`
Mostrar outro | `IFNULL(email, '...')` | a tabela não muda ;; O primeiro | `COALESCE(a, b, 'nada')` | padrão SQL ;; `GLOB` | `*` e `?` | diferencia maiúsculas
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-12}}

## O coração do exemplo (1/6)
O `.open` grava o banco em `banco/contatos.db`, que abre no editor de SQLite. A tabela de contatos.
||| >>
{{codigo:1-10}}

## O coração do exemplo (2/6)
Cinco contatos: dois sem telefone (`NULL`), um sem e-mail e a mariana com o telefone vazio (`''`).
||| >>
{{codigo:12-18}}

## O coração do exemplo (3/6)
Começa com `ana` e contém `ana`: o `%` em lugares diferentes.
||| >>
{{codigo:20-26}}

## O coração do exemplo (4/6)
Uma letra qualquer antes de `ia`; os e-mails que terminam com `@escola.br`.
||| >>
{{codigo:28-34}}

## O coração do exemplo (5/6)
Os sem telefone: a mariana, com `''`, não entra.
||| >>
{{codigo:36-38}}

## O coração do exemplo (6/6)
`IFNULL` mostra `(sem e-mail)` no lugar do `NULL`.
||| >>
{{codigo:40-45}}

# Exercício
## Parte 1 · Combina ou não?
Para cada padrão, diga se o texto `'Maria Silva'` **combina** (no `LIKE` do SQLite).

- a) ___
- b) ___
- c) ___
- d) ___
- e) ___
||| >
```sql
-- a)
LIKE 'maria%'
-- b)
LIKE '%silva'
-- c)
LIKE '_aria%'
-- d)
LIKE 'M_ia%'
-- e)
GLOB 'maria*'
```

## Parte 2 · Os contatos
Crie no vsx o arquivo `agenda.sql` com a tabela `contato` (`nome`, `email`, `cidade`) e seis contatos, alguns sem e-mail.

1. Os contatos cujo nome começa com `'J'`.
2. Os e-mails que contêm `'mail'`.
3. Os sem e-mail, mostrando `'(pedir e-mail)'` no lugar.
||| >
```term
nome
─────
Joana
João
2 linha(s)
...
nome  │ email
──────┼───────────────
Paulo │ (pedir e-mail)
Rita  │ (pedir e-mail)
2 linha(s)
```

# Desafio
## Os e-mails
Crie `emails.sql` com `usuario` (`login`, `email`, `telefone`) e oito usuários.

Mostre os logins de **4 letras exatas**, os e-mails com `_` antes do `@` e quem está **sem contato** (sem e-mail e sem telefone; `''` conta como vazio).

### Antes de entregar, confira
- [ ] O `_` do e-mail foi procurado com `ESCAPE`?
||| >
```term
login
─────
lima
rosa
...
login
──────
pedro
marcos
```

{{proxima}}
