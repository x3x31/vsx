---
aula: 14
titulo: INNER JOIN
sub: Juntar duas tabelas numa consulta só, ligando a chave estrangeira de uma à chave primária da outra.
exemplo: escola.sql
roda: sim
espera: Ana  │ 1A   │ manhã\nRui  │ 1B   │ tarde\nLia  │ 1A   │ manhã\nEdu  │ 1B   │ tarde\n4 linha\(s\)\naluno │ turma\n─+┼─+\nEdu   │ 1B\nRui   │ 1B\n2 linha\(s\)\nturma │ alunos\n─+┼─+\n1A    │      2\n1B    │      2
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar **por que** os dados ficam em várias tabelas e precisam ser **juntados**.
2. Juntar duas tabelas com **`INNER JOIN ... ON`**.
3. Usar o **nome da tabela** e **apelidos** para dizer de onde vem cada coluna.
4. Saber **quais registros somem** num `INNER JOIN` e combinar o `JOIN` com `WHERE`, `ORDER BY` e `GROUP BY`.

# Explicação
## Por que juntar tabelas
Na aula 2, separamos os dados em tabelas ligadas por **chaves**: o aluno guarda só o **número** da turma (`turma_id`), uma **chave estrangeira** que aponta para o `id` da turma.

Assim o nome da turma é escrito **uma vez só**. Mas, para mostrar o aluno com o nome da turma, é preciso **juntar** as duas tabelas: é o **`JOIN`** (junção).
||| >
| aluno.nome | aluno.turma_id | → turma.nome |
|---|---|---|
| Ana | 1 | 1A |
| Rui | 2 | 1B |
| Lia | 1 | 1A |
| Bia | NULL | (nenhuma) |

## INNER JOIN ... ON
**`FROM aluno INNER JOIN turma`** junta as duas tabelas. O **`ON`** (sobre) diz **como** ligar: o `turma_id` do aluno igual ao `id` da turma.

Para cada aluno, o banco procura a turma com aquele `id` e monta **uma linha** com as colunas das duas.
||| >>
```sql
SELECT aluno.nome, turma.nome, turno
FROM aluno
INNER JOIN turma
  ON aluno.turma_id = turma.id;
```
```term
nome │ nome │ turno
─────┼──────┼──────
Ana  │ 1A   │ manhã
Rui  │ 1B   │ tarde
Lia  │ 1A   │ manhã
Edu  │ 1B   │ tarde
4 linha(s)
```

## Dizer de qual tabela é a coluna
As duas tabelas têm uma coluna **`nome`**. Escrito só `nome`, o banco não sabe qual: dá o erro **ambiguous column name** (nome de coluna ambíguo, que tem dois sentidos).

A solução é **qualificar** a coluna: `tabela.coluna`, como `aluno.nome`. Uma coluna que só existe numa tabela, como `turno`, pode ir sem o nome da tabela.
||| >>
```sql
SELECT nome
FROM aluno
JOIN turma
  ON aluno.turma_id = turma.id;
```
```term
Erro na linha 1: ambiguous
column name: nome
```

## Apelidos para as tabelas
Escrever `aluno.` e `turma.` em todo lugar cansa. **`FROM aluno AS a`** dá à tabela um **apelido** curto (o `AS` pode ser omitido: `FROM turma t`).

`a.nome AS aluno` dá apelido à coluna. Só **`JOIN`** é o mesmo que `INNER JOIN`.
||| >>
```sql
SELECT a.nome AS aluno,
       t.nome AS turma
FROM aluno AS a
JOIN turma AS t ON a.turma_id = t.id
ORDER BY a.nome;
```
```term
aluno │ turma
──────┼──────
Ana   │ 1A
Edu   │ 1B
Lia   │ 1A
Rui   │ 1B
```

## Quem some no INNER JOIN
**`INNER`** quer dizer **interno**: só entram os pares que **combinam** dos dois lados.

- **Bia** tem `turma_id` `NULL`: não combina com nenhuma turma e **some**.
- A turma **2A** não tem aluno: também **some**.

Para manter quem não combina, existe o `LEFT JOIN`, da próxima aula.
||| >
| Registro | Combina? | No resultado |
|---|---|---|
| Ana → 1A | sim | entra |
| Edu → 1B | sim | entra |
| Bia → NULL | não | some |
| turma 2A | sem aluno | some |

## JOIN com WHERE e ORDER BY
Depois do `JOIN`, a consulta continua como antes: o **`WHERE`** filtra as linhas juntadas, e pode usar colunas das **duas** tabelas; o **`ORDER BY`** ordena.

Aqui, só os alunos do turno da **tarde**, em ordem de nome.
||| >>
```sql
SELECT a.nome AS aluno,
       t.nome AS turma
FROM aluno AS a
JOIN turma AS t ON a.turma_id = t.id
WHERE t.turno = 'tarde'
ORDER BY a.nome;
```
```term
aluno │ turma
──────┼──────
Edu   │ 1B
Rui   │ 1B
2 linha(s)
```

## JOIN com GROUP BY
O `GROUP BY` também funciona sobre as linhas juntadas: um grupo por turma, e o **`COUNT(*)`** conta os alunos de cada uma.

A turma 2A não aparece: sem aluno, ela sumiu no `INNER JOIN` **antes** de agrupar.
||| >>
```sql
SELECT t.nome AS turma,
       COUNT(*) AS alunos
FROM turma t
JOIN aluno a ON a.turma_id = t.id
GROUP BY t.nome;
```
```term
turma │ alunos
──────┼───────
1A    │      2
1B    │      2
2 linha(s)
```

## Juntar três tabelas
Cada **`JOIN`** a mais traz outra tabela, com o seu próprio `ON`. Aqui, uma tabela `nota` aponta para o aluno, e o aluno aponta para a turma.

O banco junta da esquerda para a direita: nota com aluno, e o resultado com turma.
||| >>
```sql
SELECT a.nome, t.nome AS turma,
       n.valor
FROM nota AS n
JOIN aluno AS a
  ON n.aluno_id = a.id
JOIN turma AS t
  ON a.turma_id = t.id;
```

## Outras formas de escrever
**Vírgula + WHERE**: a forma antiga põe as tabelas separadas por vírgula e a ligação no `WHERE`. Dá o mesmo resultado, mas mistura ligação com filtro: prefira o `JOIN ... ON`.

**`USING (coluna)`** (usando): quando a coluna tem o **mesmo nome** nas duas tabelas, `USING (curso_id)` troca o `ON a.curso_id = c.curso_id`.
||| >>
```sql
-- forma antiga
SELECT aluno.nome, turma.nome
FROM aluno, turma
WHERE aluno.turma_id = turma.id;

-- USING: mesmo nome dos 2 lados
SELECT a.nome, c.titulo
FROM aluno a
JOIN curso c USING (curso_id);
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`JOIN`** | junção: junta registros de duas tabelas numa linha |
| **`INNER JOIN`** | só os pares que combinam dos dois lados |
| **`ON`** | a condição que liga as tabelas, como `a.turma_id = t.id` |
| **Qualificar** | escrever `tabela.coluna` para dizer de onde vem a coluna |
| **Ambiguous column name** | erro: a coluna existe nas duas tabelas |
| **Apelido de tabela** | nome curto: `FROM aluno AS a` |
| **`USING`** | liga pela coluna de mesmo nome nos dois lados |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= INNER JOIN | juntar duas tabelas
Por quê | dados em tabelas separadas | ligadas por chave ;; Como | `FROM a JOIN b ON ...` | FK = PK ;; `INNER` | só o que combina | `JOIN` sozinho é igual
Mesma coluna | `tabela.coluna` | senão, ambiguous ;; Apelido | `FROM aluno AS a` | `a.nome` ;; Quem some | sem par dos dois lados | NULL e turma vazia
```

## A aula em um slide (2/2)
```scheme
= Junto com o resto | depois do JOIN, tudo vale
`WHERE` | filtra as linhas juntadas | colunas das duas ;; `ORDER BY` | ordena | como antes ;; `GROUP BY` | agrupa o que sobrou | `COUNT` por turma
Três tabelas | um `JOIN` + `ON` por tabela | da esquerda à direita ;; Vírgula + `WHERE` | forma antiga | prefira `ON` ;; `USING (col)` | mesmo nome | nos dois lados
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:7-13}}

## O coração do exemplo (1/5)
O `.open` grava o banco em `banco/escola.db`, que abre no editor de SQLite. A tabela das turmas.
||| >>
{{codigo:1-10}}

## O coração do exemplo (2/5)
O aluno aponta para a turma pela chave estrangeira `turma_id`.
||| >>
{{codigo:11-15}}

## O coração do exemplo (3/5)
Três turmas e cinco alunos: Bia sem turma, e a 2A sem aluno.
||| >>
{{codigo:17-23}}

## O coração do exemplo (4/5)
O `INNER JOIN` liga cada aluno à sua turma.
||| >>
{{codigo:25-29}}

## O coração do exemplo (5/5)
Com apelidos, `WHERE` e `ORDER BY`; depois, o `JOIN` com `GROUP BY` conta os alunos por turma.
||| >>
{{codigo:31-43}}

# Exercício
## Parte 1 · Complete o JOIN
As tabelas são `livro (id, titulo, autor_id)` e `autor (id, nome)`. Complete as lacunas.

- a) `SELECT livro.titulo, autor.___`
- b) `FROM livro JOIN autor ___ livro.autor_id = autor.___`
- c) Um livro com `autor_id` `NULL` aparece no resultado? ___
- d) Reescreva com os apelidos `l` e `au` ___
||| >
```sql
SELECT livro.titulo, autor.___
FROM livro
JOIN autor
  ___ livro.autor_id = autor.___;
```

## Parte 2 · Os produtos
Crie no vsx o arquivo `loja.sql` com `categoria` (`id`, `nome`) e `produto` (`id`, `nome`, `preco`, `categoria_id`).

1. Cada produto com o nome da categoria, em ordem de produto.
2. Por categoria: quantos produtos e o preço médio.
||| >
```term
produto │ categoria
────────┼───────────
Caderno │ papelaria
Caneta  │ papelaria
Fone    │ eletrônico
Mouse   │ eletrônico
4 linha(s)
categoria  │ itens │ media
───────────┼───────┼──────
eletrônico │     2 │    65
papelaria  │     2 │    11
2 linha(s)
```

# Desafio
## As matrículas
Crie `matriculas.sql` com `aluno` (`id`, `nome`), `curso` (`id`, `titulo`) e `matricula` (`aluno_id`, `curso_id`), ligando alunos a cursos.

Junte as **três** tabelas e mostre quantos alunos tem cada curso, do maior para o menor.

### Antes de entregar, confira
- [ ] Há um `JOIN` e um `ON` para cada tabela?
||| >
```term
curso  │ alunos
───────┼───────
SQL    │      3
Python │      2
Web    │      1
3 linha(s)
```

{{proxima}}
