---
aula: 8
titulo: WHERE, operadores relacionais e lógicos
sub: Escolher quais registros aparecem com o WHERE, comparando valores e juntando condições com AND, OR e NOT.
exemplo: notas.sql
roda: sim
espera: Edu  │    7\n3 linha\(s\)[\s\S]*Caio │ 1B\n3 linha\(s\)\nnome\n─+\nAna\nLia\nEdu\nCaio\n4 linha\(s\)\nnome\n─+\nRui\nBia\n2 linha\(s\)[\s\S]*Bia  │ 1A\n3 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Filtrar os registros de uma consulta com **`WHERE`**.
2. Comparar valores com os operadores **relacionais**: `=`, `<>`, `<`, `>`, `<=`, `>=`.
3. Juntar condições com os operadores **lógicos** `AND`, `OR` e `NOT`.
4. Usar **parênteses** para decidir a ordem das condições.

# Explicação
## WHERE: quais registros
**`WHERE condição`** (onde), depois do `FROM`, escolhe **quais registros** aparecem: só os que tornam a condição **verdadeira**.

O `SELECT` escolhe as **colunas**; o `WHERE` escolhe as **linhas**. É o mesmo `WHERE` do `UPDATE` e do `DELETE` da aula 6.
||| >
```sql
SELECT nome, nota FROM aluno
WHERE nota >= 7;
```
```term
nome │ nota
─────┼─────
Ana  │  8.5
Lia  │  9.5
Edu  │    7
3 linha(s)
```

## Os operadores relacionais
Os operadores **relacionais** comparam dois valores e dão **verdadeiro** (1) ou **falso** (0).

**Diferente** escreve-se `<>`, a forma do padrão SQL; o SQLite também aceita `!=`. A **igualdade** é um `=` só (não `==`, como em outras linguagens, embora o SQLite aceite os dois).
||| >
| Operador | Quer dizer |
|---|---|
| `=` | igual |
| `<>` ou `!=` | diferente |
| `<` / `>` | menor / maior |
| `<=` | menor ou igual |
| `>=` | maior ou igual |

## Comparar textos
Textos também se comparam: `=` e `<>` conferem se são **iguais**, e `<` / `>` seguem a **ordem alfabética** (a do dicionário, letra a letra).

O `=` diferencia **maiúsculas**: `'1a'` não é `'1A'`. Por isso a consulta não achou ninguém. (O `LIKE`, da aula 11, não diferencia.)
||| >>
```sql
SELECT nome FROM aluno
WHERE turma = '1a';
SELECT nome FROM aluno
WHERE nome < 'C';
```
```term
nome
────
0 linha(s)
nome
────
Ana
Bia
```

## Condições com contas
A condição pode ter **contas** e usar colunas que **não aparecem** no `SELECT`: aqui, a nota vezes 10 decide, mas só o nome é mostrado.
||| >>
```sql
SELECT nome FROM aluno
WHERE nota * 10 >= 90;
```
```term
nome
────
Lia
1 linha(s)
```

## Uma coluna 0/1 como condição
Uma coluna que guarda 0 ou 1 pode ser a condição sozinha: **`WHERE bolsista`** vale como `bolsista = 1`, porque 0 é falso e qualquer outro número é verdadeiro.

Para os que **não** são bolsistas: `WHERE NOT bolsista`.
||| >>
```sql
SELECT nome FROM aluno
WHERE bolsista;
```
```term
nome
────
Ana
Edu
2 linha(s)
```

## AND: as duas
**`AND`** (e) junta duas condições: o registro aparece só se **as duas** forem verdadeiras.

Aqui: aprovado com nota a partir de 6 **e** no máximo 10 faltas. O Rui (nota 5,5) e a Bia (15 faltas) ficam de fora.
||| >
```sql
SELECT nome FROM aluno
WHERE nota >= 6 AND faltas <= 10;
```
```term
nome
────
Ana
Lia
Edu
Caio
4 linha(s)
```

## OR: pelo menos uma
**`OR`** (ou) aparece se **pelo menos uma** das condições for verdadeira (ou as duas).

Aqui: em risco por nota baixa **ou** por faltas demais. Basta um dos motivos.
||| >
```sql
SELECT nome FROM aluno
WHERE nota < 5 OR faltas > 10;
```
```term
nome
────
Rui
Bia
2 linha(s)
```

## A tabela verdade
A **tabela verdade** mostra o resultado de `AND` e `OR` para cada combinação. **`NOT`** (não) inverte: `NOT verdadeiro` é falso.

Para lembrar: `AND` é exigente (precisa de todos); `OR` é tolerante (basta um).
||| >
| A | B | A `AND` B | A `OR` B |
|---|---|---|---|
| V | V | V | V |
| V | F | F | V |
| F | V | F | V |
| F | F | F | F |

## Parênteses: quem vem primeiro
O **`AND` é feito antes do `OR`**, como a multiplicação antes da soma. Sem parênteses, a primeira consulta lê: "da `1A`" **ou** "da `1B` com nota a partir de 7", e a Bia (nota 4) entra.

Com **parênteses**, o `OR` é feito primeiro: das duas turmas **e** nota a partir de 7. Na dúvida, use parênteses.
||| >>
```sql
SELECT nome FROM aluno
WHERE turma = '1A' OR turma = '1B'
  AND nota >= 7;
-- Ana, Lia, Edu, Bia
SELECT nome FROM aluno
WHERE (turma = '1A' OR turma = '1B')
  AND nota >= 7;
-- Ana, Lia, Edu
```

## NULL não se compara com =
Qualquer comparação com **`NULL`** dá `NULL` (não sei), nem verdadeiro nem falso. Nem `NULL = NULL` é verdadeiro.

Por isso **`WHERE cidade = NULL` nunca acha nada**. O certo é **`IS NULL`** e **`IS NOT NULL`**, assunto da aula 11.
||| >>
```sql
SELECT 5 = NULL AS a,
       NULL = NULL AS b,
       5 > 3 AS c, 2 > 3 AS d;
```
```term
a    │ b    │ c │ d
─────┼──────┼───┼──
NULL │ NULL │ 1 │ 0
1 linha(s)
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`WHERE`** | escolhe os registros que tornam a condição verdadeira |
| **Relacional** | operador que compara: `= <> < > <= >=` |
| **`<>`** | diferente (o SQLite aceita também `!=`) |
| **Lógico** | operador que junta condições: `AND`, `OR`, `NOT` |
| **`AND`** | as duas condições precisam ser verdadeiras |
| **`OR`** | basta uma ser verdadeira |
| **`NOT`** | inverte a condição |
| **Tabela verdade** | o resultado de cada combinação de V e F |
| **Precedência** | `AND` antes de `OR`; parênteses mudam a ordem |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= WHERE | escolhe as linhas
Filtrar | `WHERE nota >= 7` | só os verdadeiros ;; Comparar | `= <> < > <= >=` | dá 1 ou 0 ;; Textos | `'1a'` não é `'1A'` | ordem alfabética
Contas | `WHERE nota * 10 >= 90` | colunas fora do SELECT ;; Coluna 0/1 | `WHERE bolsista` | 0 é falso ;; Mesmo `WHERE` | `UPDATE` e `DELETE` | aula 6
```

## A aula em um slide (2/2)
```scheme
= Lógicos | juntar condições
`AND` | as duas | exigente ;; `OR` | pelo menos uma | tolerante ;; `NOT` | inverte | `NOT bolsista = 1`
Ordem | `AND` antes de `OR` | como `*` antes de `+` ;; Parênteses | `(a OR b) AND c` | na dúvida, use ;; `= NULL` | nunca é verdadeiro | use `IS NULL`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-14}}

## O coração do exemplo (1/6)
O `.open` grava o banco em `banco/notas.db`, que abre no editor de SQLite. A tabela `aluno`; `bolsista` guarda 0 ou 1.
||| >>
{{codigo:1-11}}

## O coração do exemplo (2/6)
Seis alunos de duas turmas.
||| >>
{{codigo:13-19}}

## O coração do exemplo (3/6)
Dois filtros com um operador relacional: notas a partir de 7 e quem não é da `1A`.
||| >>
{{codigo:21-26}}

## O coração do exemplo (4/6)
`AND`: nota a partir de 6 **e** até 10 faltas.
||| >>
{{codigo:28-30}}

## O coração do exemplo (5/6)
`OR`: nota abaixo de 5 **ou** mais de 10 faltas.
||| >>
{{codigo:32-34}}

## O coração do exemplo (6/6)
Quem não é bolsista **e**, ao mesmo tempo, é da `1A` ou tem nota abaixo de 6.
||| >>
{{codigo:36-39}}

# Exercício
## Parte 1 · Quem aparece?
Use os seis alunos da aula: Ana (1A, 8,5, 2 faltas, bolsista), Rui (1B, 5,5, 12), Lia (1A, 9,5, 0), Edu (1B, 7, 4, bolsista), Bia (1A, 4, 15) e Caio (1B, 6, 1).

- a) ___
- b) ___
- c) ___
- d) ___
||| >>
```sql
-- a)
WHERE turma = '1B' AND nota > 6
-- b)
WHERE faltas = 0 OR bolsista = 1
-- c)
WHERE NOT turma = '1A'
-- d)
WHERE nota > 5 AND nota < 7
```

## Parte 2 · Os imóveis
Crie no vsx o arquivo `imoveis.sql` com a tabela `imovel` (`codigo`, `bairro`, `quartos`, `preco`, `garagem` 0 ou 1) e seis imóveis.

1. Os imóveis de até R$ 300 mil.
2. Os de 3 quartos ou mais **com** garagem.
3. Os que **não** são do bairro `'Centro'` e custam menos de R$ 250 mil.
||| >
```term
codigo │ bairro │  preco
───────┼────────┼───────
     1 │ Centro │ 250000
     2 │ Lagoa  │ 180000
...
codigo │ quartos
───────┼────────
     3 │       3
     6 │       4
2 linha(s)
...
```

# Desafio
## As vagas de estágio
Crie `vagas.sql` com `candidato` (`nome`, `idade`, `media`, `curso`, `ingles` 0 ou 1) e oito candidatos.

A vaga pede: idade de 16 a 24, média a partir de 7 **e**, além disso, curso de `'Informática'` **ou** inglês. Escreva a consulta com os parênteses certos e mostre quem passa.

### Antes de entregar, confira
- [ ] Sem os parênteses, o resultado muda?
||| >
```term
nome │ idade │ media │ curso
─────┼───────┼───────┼────────────
Ana  │    17 │   8.5 │ Informática
Davi │    22 │     7 │ Eletrônica
Iris │    19 │   9.1 │ Informática
3 linha(s)
```

{{proxima}}
