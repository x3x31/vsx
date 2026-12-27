---
aula: 12
titulo: "Funções de agregação: COUNT, SUM, AVG, MIN e MAX"
sub: Resumir muitos registros num número só: contar, somar, tirar a média e achar o menor e o maior.
exemplo: vendas.sql
roda: sim
espera: 6 │         5 │       3\n1 linha\(s\)\ntotal │ media\n─+┼─+\n 1250 │   250[\s\S]*50 │   900 │ 2026-05-02 │ 2026-05-28[\s\S]*3 │  1080\n1 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **função de agregação**.
2. **Contar** registros e valores com `COUNT(*)`, `COUNT(coluna)` e `COUNT(DISTINCT coluna)`.
3. **Somar** com `SUM`, tirar a **média** com `AVG` e achar o **menor** e o **maior** com `MIN` e `MAX`.
4. Saber como cada uma trata o **`NULL`** e o resultado **vazio**.

# Explicação
## Agregar: resumir num número
Até aqui, o resultado tinha **uma linha por registro**. Uma **função de agregação** junta **muitos registros num valor só**: quantas vendas, quanto vendeu, qual a média.

O resultado vira **uma linha**, com o resumo de todos os registros que passaram pelo `WHERE`.
||| >
| Função | Devolve |
|---|---|
| **`COUNT`** | quantos |
| **`SUM`** | a soma |
| **`AVG`** | a média |
| **`MIN`** | o menor |
| **`MAX`** | o maior |

## COUNT: contar
**`COUNT(*)`** conta as **linhas**, todas. **`COUNT(coluna)`** conta só as linhas em que a coluna **não é `NULL`**: o cabo sem valor não entrou.

**`COUNT(DISTINCT coluna)`** conta os **valores diferentes**: três vendedores, mesmo com seis vendas.
||| >>
```sql
SELECT COUNT(*) AS vendas,
       COUNT(valor) AS com_valor,
       COUNT(DISTINCT vendedor)
         AS pessoas
FROM venda;
```
```term
vendas │ com_valor │ pessoas
───────┼───────────┼────────
     6 │         5 │       3
1 linha(s)
```

## SUM e AVG
**`SUM(coluna)`** soma os valores; **`AVG(coluna)`** (*average*, média) soma e divide pela **quantidade de valores**.

As duas **ignoram o `NULL`**: a média é 1250 ÷ 5 = 250, não 1250 ÷ 6. `round(x, 2)` arredonda a média em duas casas (aula 16).
||| >>
```sql
SELECT SUM(valor) AS total,
       round(AVG(valor), 2) AS media
FROM venda;
```
```term
total │ media
──────┼──────
 1250 │   250
1 linha(s)
```

## O NULL muda a média
Dividir a soma por `COUNT(*)` daria **outra** média: o `NULL` contaria como uma venda de valor zero.

Qual está certa depende da pergunta: "média das vendas com valor" (`AVG`) ou "média contando a venda sem valor como zero". Na segunda, use `SUM(valor) / COUNT(*)` ou troque o `NULL` por 0 antes.
||| >>
```sql
SELECT AVG(valor) AS media
FROM venda;
SELECT SUM(valor) / COUNT(*)
         AS errada
FROM venda;
```
```term
media
──────
   250
            errada
──────────────────
208.33333333333334
```

## MIN e MAX
**`MIN(coluna)`** devolve o **menor** valor e **`MAX(coluna)`**, o **maior**. Também ignoram o `NULL`.

Valem para números, para **textos** (o primeiro e o último na ordem alfabética) e para **datas** em `'AAAA-MM-DD'`: a primeira e a última venda.
||| >>
```sql
SELECT MIN(valor) AS menor,
       MAX(valor) AS maior,
       MIN(data) AS primeira,
       MAX(data) AS ultima
FROM venda;
```
```term
menor │ maior │ primeira   │ ultima
──────┼───────┼────────────┼───────────
   50 │   900 │ 2026-05-02 │ 2026-05-28
```

## Agregar com WHERE
O **`WHERE` vem antes**: primeiro ele escolhe os registros, depois a agregação resume **só esses**.

Aqui, as três vendas da Ana: 50 + 900 + 130 = 1080.
||| >
```sql
SELECT COUNT(*) AS vendas,
       SUM(valor) AS total
FROM venda
WHERE vendedor = 'Ana';
```
```term
vendas │ total
───────┼──────
     3 │  1080
1 linha(s)
```

## Quando nada passa pelo WHERE
Se nenhum registro passa pelo `WHERE`, o `COUNT` dá **0**, mas `SUM`, `AVG`, `MIN` e `MAX` dão **`NULL`**: não há o que somar.

Para mostrar 0 no lugar, use **`IFNULL(SUM(valor), 0)`** (aula 11). O SQLite também tem `TOTAL(valor)`, que soma e devolve 0.0 quando não há nada.
||| >>
```sql
SELECT COUNT(*) AS n,
       SUM(valor) AS soma,
       IFNULL(SUM(valor), 0) AS zero
FROM venda
WHERE vendedor = 'Edu';
```
```term
n │ soma │ zero
──┼──────┼─────
0 │ NULL │    0
```

## Agregação e colunas comuns
Misturar uma agregação com uma coluna **comum** é um erro na maioria dos SGBDs: com seis vendas e um `MAX`, de **qual** venda seria o `produto`?

O SQLite aceita e, com `MAX` ou `MIN`, mostra o produto do registro do maior valor. É um atalho só do SQLite: para "o resumo **por** vendedor", o caminho certo é o `GROUP BY`, da próxima aula.
||| >>
```sql
SELECT produto, MAX(valor) AS maior
FROM venda;
-- PostgreSQL: column "produto"
-- must appear in the GROUP BY
```
```term
produto │ maior
────────┼──────
Monitor │   900
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Agregação** | resume muitos registros num valor só |
| **`COUNT(*)`** | conta as linhas |
| **`COUNT(coluna)`** | conta os valores que não são `NULL` |
| **`COUNT(DISTINCT c)`** | conta os valores diferentes |
| **`SUM` / `AVG`** | soma / média, ignorando o `NULL` |
| **`MIN` / `MAX`** | menor / maior; vale para texto e data |
| **`TOTAL`** | soma do SQLite que dá 0.0 quando não há nada |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Contar | COUNT
`COUNT(*)` | todas as linhas | com `NULL` ;; `COUNT(valor)` | sem os `NULL` | só os com valor ;; `COUNT(DISTINCT v)` | valores diferentes | sem repetir
Somar | `SUM(valor)` | ignora `NULL` ;; Média | `AVG(valor)` | divide pelos com valor ;; Menor e maior | `MIN`, `MAX` | números, textos, datas
```

## A aula em um slide (2/2)
```scheme
= Cuidados | NULL e vazio
`WHERE` antes | escolhe os registros | depois resume ;; Nada passou | `COUNT` 0, `SUM` `NULL` | `IFNULL(SUM(v), 0)` ;; Média com zero | `SUM(v) / COUNT(*)` | outra pergunta
Coluna comum | erro nos outros SGBDs | o SQLite aceita ;; Resumo por grupo | `GROUP BY` | próxima aula ;; Arredondar | `round(AVG(v), 2)` | aula 16
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-11}}

## O coração do exemplo (1/6)
O `.open` grava o banco em `banco/vendas.db`, que abre no editor de SQLite. A tabela de vendas.
||| >>
{{codigo:1-11}}

## O coração do exemplo (2/6)
Seis vendas; a do cabo está sem valor (`NULL`).
||| >>
{{codigo:13-21}}

## O coração do exemplo (3/6)
Seis linhas, cinco valores e três vendedores.
||| >>
{{codigo:23-29}}

## O coração do exemplo (4/6)
A soma e a média, que ignoram o valor `NULL`.
||| >>
{{codigo:31-34}}

## O coração do exemplo (5/6)
O menor e o maior valor, a primeira e a última data.
||| >>
{{codigo:36-41}}

## O coração do exemplo (6/6)
Só as vendas da Ana: o `WHERE` vem antes de resumir.
||| >>
{{codigo:43-47}}

# Exercício
## Parte 1 · Qual o resultado?
A tabela `nota` tem a coluna `valor` com os registros **8, 6, `NULL`, 10 e 6**. Diga o resultado de cada consulta.

- a) ___
- b) ___
- c) ___
- d) ___
- e) ___
||| >
```sql
-- a)
SELECT COUNT(*) FROM nota;
-- b)
SELECT COUNT(valor) FROM nota;
-- c)
SELECT COUNT(DISTINCT valor)
FROM nota;
-- d)
SELECT AVG(valor) FROM nota;
-- e)
SELECT SUM(valor) FROM nota
WHERE valor > 10;
```

## Parte 2 · A turma
Crie no vsx o arquivo `estatisticas.sql` com a tabela `aluno` (`nome`, `turma`, `nota`, `faltas`) e sete alunos, um **sem nota**.

1. Quantos alunos há, e quantos têm nota.
2. A média das notas, em 2 casas, a maior e a menor.
3. O total de faltas da turma `'1B'`.
||| >
```term
alunos │ com_nota
───────┼─────────
     7 │        6
1 linha(s)
media │ maior │ menor
──────┼───────┼──────
 7.17 │    10 │     4
1 linha(s)
faltas
──────
    17
1 linha(s)
```

# Desafio
## A academia
Crie `academia.sql` com `treino` (`aluno`, `modalidade`, `minutos`, `data`) e dez treinos de maio de 2026, com três modalidades.

Mostre numa consulta só: quantos treinos, quantos alunos diferentes, o total de horas (minutos ÷ 60.0, em 1 casa), o treino mais longo e a data do último. Depois, o mesmo resumo só da `'natação'`.

### Antes de entregar, confira
- [ ] As horas saíram com vírgula?
||| >
| Coluna | Todos | Natação |
|---|---|---|
| `treinos` | 10 | 4 |
| `alunos` | 4 | 3 |
| `horas` | 9.5 | 4.7 |
| `maior` | 90 | 90 |
| `ultimo` | 2026-05-30 | 2026-05-30 |

{{proxima}}
