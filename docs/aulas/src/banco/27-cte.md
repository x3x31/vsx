---
aula: 27
titulo: "CTE: consultas com WITH"
sub: Dar nome a partes de uma consulta com WITH, para ler de cima para baixo, e usar a CTE recursiva para sequências e hierarquias.
exemplo: vendas.sql
roda: sim
espera: vendedor │ soma\n─+┼─+\nLia      │  850\nAna      │  800\n2 linha\(s\)\nn\n─\n1\n2\n3\n4\n5\n5 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Escrever uma **CTE** com **`WITH nome AS (...)`** e usá-la na consulta principal.
2. Saber quando a CTE é **mais legível** que uma subconsulta, e usar **várias** CTEs em sequência.
3. Montar uma **CTE recursiva** com `WITH RECURSIVE` para gerar uma **sequência**.
4. Percorrer uma **hierarquia**, como o organograma de uma empresa, com a recursão.

# Explicação
## CTE: uma consulta com nome
Uma **CTE** (*Common Table Expression*, expressão de tabela comum) é uma consulta com **nome**, escrita **antes** da consulta principal com **`WITH`** (com).

Ela funciona como uma **tabela temporária** que só existe durante aquela consulta: aqui, `total` guarda a soma de cada vendedor.
||| >>
```sql
WITH total AS (
  SELECT vendedor, SUM(valor) AS soma
  FROM venda GROUP BY vendedor
)
SELECT vendedor, soma FROM total
WHERE soma > (SELECT AVG(soma) FROM total)
ORDER BY soma DESC;
```
```term
vendedor │ soma
─────────┼─────
Lia      │  850
Ana      │  800
```

## Por que usar CTE
O mesmo resultado sai com **subconsultas** (aula 17), mas a soma por vendedor apareceria **duas vezes**, uma dentro da outra.

Com a CTE, cada passo tem **nome** e é escrito **uma vez só**; a consulta se lê **de cima para baixo**, como uma receita: primeiro os totais, depois a comparação com a média.
||| >
| | Subconsulta | CTE |
|---|---|---|
| Onde fica | dentro da consulta | antes, no `WITH` |
| Nome | só apelido no `FROM` | nome próprio |
| Usar 2 vezes | repete o código | usa o nome |
| Leitura | de dentro para fora | de cima para baixo |

## Várias CTEs
Um `WITH` pode ter **várias** CTEs, separadas por **vírgula**. Cada uma pode usar as anteriores.

Aqui, `jan` e `fev` separam as vendas de cada mês, e a consulta principal junta as duas para calcular a **diferença** (`dif`) de um mês para o outro.
||| >>
```sql
WITH
  jan AS (SELECT vendedor, valor
          FROM venda WHERE mes = 1),
  fev AS (SELECT vendedor, valor
          FROM venda WHERE mes = 2)
SELECT jan.vendedor,
  fev.valor - jan.valor AS dif
FROM jan JOIN fev
  ON fev.vendedor = jan.vendedor
ORDER BY dif DESC;
```

## Várias CTEs: o resultado
Cada vendedor aparece com quanto **vendeu a mais** em fevereiro do que em janeiro.

O Rui vendeu **menos**: a diferença é negativa. Sem as CTEs, seriam duas subconsultas dentro do `FROM`, cada uma com seu `SELECT` inteiro.
||| >
```term
vendedor │ dif
─────────┼────
Ana      │ 200
Lia      │  50
Rui      │ -50
```

## CTE recursiva
Uma **CTE recursiva** usa **ela mesma**: **`WITH RECURSIVE`** e duas partes ligadas por **`UNION ALL`**:

1. a **âncora**, que começa: `SELECT 1`;
2. a **parte recursiva**, que pega a linha anterior e faz a próxima: `n + 1`.

O banco repete a parte recursiva até ela **não trazer mais linhas**: o **`WHERE n < 5`** é a condição de parada.
||| >>
```sql
WITH RECURSIVE conta(n) AS (
  SELECT 1         -- âncora
  UNION ALL
  SELECT n + 1     -- recursiva
  FROM conta
  WHERE n < 5      -- parada
)
SELECT n FROM conta;
```

## CTE recursiva: o resultado
A âncora traz o **1**. Cada volta da parte recursiva lê a linha que acabou de sair e soma 1: 2, 3, 4, 5.

Quando o `n` chega a 5, o `WHERE n < 5` não deixa passar, nenhuma linha nova sai e a recursão **termina**.
||| >
```term
n
─
1
2
3
4
5
```

## A parada é obrigatória
Sem a **condição de parada**, a parte recursiva nunca para de trazer linhas e a consulta roda **para sempre** (no vsx, o botão Parar interrompe).

Como no `enquanto` do Portugol, confira sempre o que faz a repetição **terminar**. Um `LIMIT` na consulta principal também serve de freio.
||| >
| Volta | Linha anterior | `n < 5`? | Nova linha |
|---|---|---|---|
| âncora | — | — | 1 |
| 1 | 1 | sim | 2 |
| 2 | 2 | sim | 3 |
| ... | ... | ... | ... |
| 5 | 5 | **não** | (para) |

## Recursão numa hierarquia
O uso clássico: percorrer uma **hierarquia**, como o organograma da aula 16, em que `chefe_id` aponta para a própria tabela.

A âncora pega quem **não tem chefe** (nível 0); a parte recursiva busca os **subordinados** de quem já está na lista, com nível + 1. Assim saem todos os níveis, por mais fundo que seja.
||| >>
```sql
WITH RECURSIVE arvore(id, nome, nivel)
AS (
  SELECT id, nome, 0 FROM funcionario
  WHERE chefe_id IS NULL
  UNION ALL
  SELECT f.id, f.nome, a.nivel + 1
  FROM funcionario AS f
  JOIN arvore AS a
    ON f.chefe_id = a.id
)
SELECT nome, nivel FROM arvore;
```

## O organograma
Com o nível, dá para desenhar o organograma: **`substr('        ', 1, nivel * 2)`** pega 2 espaços por nível, e o `||` junta com o nome.

Com um self join (aula 16), só se via **um** nível por `JOIN`; com a recursão, vão **todos**.
||| >>
```sql
SELECT substr('        ', 1,
         nivel * 2) || nome
         AS organograma
FROM arvore;
```
```term
organograma
───────────
Rita
  Caio
  Lia
    Téo
      Bia
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **CTE** | expressão de tabela comum: consulta com nome, no `WITH` |
| **`WITH nome AS (...)`** | define a CTE antes da consulta principal |
| **`WITH RECURSIVE`** | CTE que usa ela mesma |
| **Âncora** | a primeira parte da recursiva: onde começa |
| **Parte recursiva** | faz a próxima linha a partir da anterior |
| **Condição de parada** | o que faz a recursão terminar |
| **Hierarquia** | registros em níveis, como chefe e subordinado |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= CTE | partes da consulta com nome
`WITH t AS (...)` | antes da consulta | usada como tabela ;; Existe | só nessa consulta | temporária ;; Legível | de cima para baixo | como receita
Usar 2 vezes | pelo nome | sem repetir ;; Várias | separadas por vírgula | uma usa a outra ;; Subconsulta | mesmo resultado | de dentro para fora
```

## A aula em um slide (2/2)
```scheme
= Recursiva | WITH RECURSIVE
Âncora | onde começa | `SELECT 1` ;; `UNION ALL` | liga as partes | âncora + recursiva ;; Recursiva | da linha anterior | `n + 1`
Parada | `WHERE n < 5` | senão, para sempre ;; Hierarquia | chefe → subordinado | todos os níveis ;; Organograma | `substr` + `\|\|` | recuo por nível
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-16}}

## O coração do exemplo (1/4)
O `.open` grava o banco em `banco/vendas.db`, que abre no editor de SQLite. A tabela de vendas.
||| >>
{{codigo:1-9}}

## O coração do exemplo (2/4)
Três vendedores, dois meses.
||| >>
{{codigo:10-13}}

## O coração do exemplo (3/4)
A CTE `total` e a comparação com a média dos totais.
||| >>
{{codigo:15-24}}

## O coração do exemplo (4/4)
A CTE recursiva gera os números de 1 a 5.
||| >>
{{codigo:26-32}}

# Exercício
## Parte 1 · Leia a recursão
Diga os números que saem (âncora; recursiva; parada), como no exemplo ao lado.

- a) `2`; `n * 2`; `n < 20` ___
- b) `10`; `n - 3`; `n > 0` ___
- c) `1`; `n + 1`; sem `WHERE` ___
- d) `0`; `n + 5`; `n < 20` ___
||| >
```sql
WITH RECURSIVE s(n) AS (
  SELECT 2
  UNION ALL
  SELECT n * 2 FROM s WHERE n < 20
)
SELECT n FROM s;
```

## Parte 2 · A tabuada
Crie no vsx o arquivo `tabuada.sql`, **sem tabela nenhuma**.

Com uma CTE recursiva, mostre a tabuada do 7, de 1 a 10, numa coluna `conta` (`7 x 1 = 7`).
||| >
```term
conta
───────────
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
...
7 x 10 = 70
10 linha(s)
```

# Desafio
## As notas acima da média da turma
Crie `turmas.sql` com `aluno` (`nome`, `turma`, `nota`).

Com **duas CTEs**, `medias` (a média de cada turma) e `acima` (os alunos acima da média da sua turma, com um `JOIN`), mostre quantos alunos acima da média cada turma tem.

### Antes de entregar, confira
- [ ] A segunda CTE usa a primeira pelo nome?
||| >
```term
turma │ acima
──────┼──────
A     │     2
B     │     1
2 linha(s)
```

{{proxima}}
