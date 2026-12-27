---
aula: 18
titulo: UNION e UNION ALL
sub: Empilhar o resultado de duas consultas numa lista só, com ou sem as repetições.
exemplo: agenda.sql
roda: sim
espera: cidade\n─+\nCaicó\nMossoró\nNatal\n3 linha\(s\)\ncidade\n─+\nNatal\nCaicó\nNatal\nNatal\nMossoró\n5 linha\(s\)[\s\S]*Papelex   │ fornecedor\nRui       │ cliente\nTinta Boa │ fornecedor\n5 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. **Empilhar** os resultados de duas consultas com **`UNION`**.
2. Saber a diferença entre **`UNION`** (sem repetir) e **`UNION ALL`** (com as repetições).
3. Seguir as **regras**: o mesmo número de colunas e um `ORDER BY` só, no fim.
4. Conhecer **`INTERSECT`** e **`EXCEPT`**: o que está nas duas e o que está só numa.

# Explicação
## JOIN junta ao lado; UNION empilha
O **`JOIN`** põe colunas **ao lado**: cada linha ganha as colunas da outra tabela. O **`UNION`** (união) põe linhas **embaixo**: o resultado de uma consulta, e depois o da outra.

Use quando duas tabelas guardam coisas **parecidas**, como clientes e fornecedores, e você quer **uma lista só**, como todas as cidades da agenda.
||| >
| Operação | Junta | Resultado |
|---|---|---|
| `JOIN` | colunas | linhas mais largas |
| `UNION` | linhas | lista mais comprida |

## UNION: sem repetir
**`SELECT ... UNION SELECT ...`** roda as duas consultas e **empilha** os resultados. O `UNION` também **tira as repetições**, como o `DISTINCT`.

Natal aparece em três registros (dois clientes e um fornecedor), mas sai **uma vez só**.
||| >>
```sql
SELECT cidade FROM cliente
UNION
SELECT cidade FROM fornecedor
ORDER BY cidade;
```
```term
cidade
───────
Caicó
Mossoró
Natal
3 linha(s)
```

## UNION ALL: com as repetições
**`UNION ALL`** (união de todos) empilha **tudo**, sem tirar as repetições: Natal aparece três vezes.

É **mais rápido**, porque o banco não precisa comparar as linhas. Use quando as repetições importam (para contar, por exemplo) ou quando você sabe que não há repetição.
||| >>
```sql
SELECT cidade FROM cliente
UNION ALL
SELECT cidade FROM fornecedor;
```
```term
cidade
───────
Natal
Caicó
Natal
Natal
Mossoró
5 linha(s)
```

## As regras do UNION
1. As consultas precisam ter o **mesmo número de colunas**, senão dá erro.
2. Os **nomes** das colunas vêm da **primeira** consulta: `empresa` vira `nome`.
3. As colunas são ligadas pela **posição**, não pelo nome: a 1ª com a 1ª, a 2ª com a 2ª.
||| >>
```sql
SELECT nome, cidade FROM cliente
UNION
SELECT empresa FROM fornecedor;
```
```term
Erro na linha 1: SELECTs to
the left and right of UNION
do not have the same number
of result columns
```

## Uma lista com o tipo
Uma coluna com um **valor fixo**, como **`'cliente' AS tipo`**, marca de onde veio cada linha. Na segunda consulta basta o valor: o nome da coluna vem da primeira.

Assim a agenda junta clientes e fornecedores numa lista só, sem perder a origem.
||| >>
```sql
SELECT nome, 'cliente' AS tipo
FROM cliente UNION ALL
SELECT empresa, 'fornecedor'
FROM fornecedor ORDER BY nome;
```
```term
nome      │ tipo
──────────┼───────────
Ana       │ cliente
Lia       │ cliente
Papelex   │ fornecedor
Rui       │ cliente
Tinta Boa │ fornecedor
```

## Um ORDER BY só, no fim
O **`ORDER BY`** ordena o resultado **já empilhado**: vem **uma vez só**, depois da última consulta. No meio, dá erro.

Para usar o resultado do `UNION` em outra conta, ponha-o numa **subconsulta no `FROM`**, como na aula passada: aqui, contar as linhas.
||| >>
```sql
-- erro: ORDER BY no meio
SELECT cidade FROM cliente
ORDER BY cidade
UNION
SELECT cidade FROM fornecedor;

-- contar o resultado do UNION ALL
SELECT COUNT(*) AS n FROM (
  SELECT cidade FROM cliente
  UNION ALL
  SELECT cidade FROM fornecedor
);
```

## INTERSECT e EXCEPT
Da mesma família do `UNION`, os **operadores de conjunto**:

- **`INTERSECT`** (interseção): só as linhas que estão **nas duas** consultas: Natal tem cliente **e** fornecedor;
- **`EXCEPT`** (exceto): as linhas da **primeira** que **não estão** na segunda: Caicó tem cliente, mas não tem fornecedor.

O SQLite e o PostgreSQL têm os dois; o MySQL, desde a 8.0.31.
||| >>
```sql
SELECT cidade FROM cliente
INTERSECT
SELECT cidade FROM fornecedor;
-- Natal

SELECT cidade FROM cliente
EXCEPT
SELECT cidade FROM fornecedor;
-- Caicó
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`UNION`** | empilha os resultados e tira as repetições |
| **`UNION ALL`** | empilha tudo, com as repetições; mais rápido |
| **Operador de conjunto** | junta resultados inteiros: `UNION`, `INTERSECT`, `EXCEPT` |
| **`INTERSECT`** | interseção: só o que está nas duas consultas |
| **`EXCEPT`** | o que está na primeira e não está na segunda |
| **Valor fixo** | coluna com um texto escrito na consulta, como `'cliente'` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= UNION | empilhar resultados
`JOIN` | junta colunas | ao lado ;; `UNION` | junta linhas | embaixo ;; `UNION` | tira as repetições | como `DISTINCT`
`UNION ALL` | mantém as repetições | mais rápido ;; Tipo | `'cliente' AS tipo` | marca a origem ;; Contar | `UNION` no `FROM` | subconsulta
```

## A aula em um slide (2/2)
```scheme
= As regras | e os outros operadores
Colunas | mesmo número | senão, erro ;; Nomes | da primeira consulta | ligadas pela posição ;; `ORDER BY` | um só, no fim | no meio é erro
`INTERSECT` | nas duas | interseção ;; `EXCEPT` | só na primeira | Oracle: `MINUS` ;; MySQL | `INTERSECT`, `EXCEPT` | desde 8.0.31
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:7-12}}

## O coração do exemplo (1/4)
O `.open` grava o banco em `banco/agenda.db`, que abre no editor de SQLite. Duas tabelas parecidas, com colunas de nomes diferentes.
||| >>
{{codigo:1-13}}

## O coração do exemplo (2/4)
Três clientes e dois fornecedores; Natal aparece nas duas tabelas.
||| >>
{{codigo:14-19}}

## O coração do exemplo (3/4)
O `UNION` tira as repetições; o `UNION ALL` mantém.
||| >>
{{codigo:21-30}}

## O coração do exemplo (4/4)
Uma lista só, com a coluna `tipo` marcando a origem.
||| >>
{{codigo:32-38}}

# Exercício
## Parte 1 · UNION ou UNION ALL?
Tabelas `turma_a (nome)` e `turma_b (nome)`. Escolha e explique.

- a) a lista de **todos** os nomes, sem repetir ___
- b) quantos **cadastros** há nas duas turmas ___
- c) os nomes que estão **nas duas** turmas ___
- d) os nomes da turma A que **não** estão na B ___
||| >
```sql
SELECT nome FROM turma_a
___
SELECT nome FROM turma_b;
```

## Parte 2 · O estoque
Crie no vsx o arquivo `estoque.sql` com `loja` (`produto`, `qtd`) e `deposito` (`produto`, `qtd`).

1. A lista de produtos dos dois lugares, sem repetir, em ordem.
2. Todos os registros com o local (`'loja'` ou `'depósito'`), em ordem de produto e local.
||| >
```term
produto
───────
Caneta
Lápis
Régua
3 linha(s)
produto │ local    │ qtd
────────┼──────────┼────
Caneta  │ depósito │  40
Caneta  │ loja     │  12
Lápis   │ loja     │  30
Régua   │ depósito │   8
4 linha(s)
```

# Desafio
## O estoque total
No mesmo `estoque.sql`, mostre o **total** de cada produto somando a loja e o depósito.

Empilhe os dois com **`UNION ALL`** numa subconsulta no `FROM` e agrupe por produto.

### Antes de entregar, confira
- [ ] Usou `UNION ALL`? Com `UNION`, duas linhas iguais (mesmo produto e mesma quantidade) virariam uma só.
||| >
```term
produto │ total
────────┼──────
Caneta  │    52
Lápis   │    30
Régua   │     8
3 linha(s)
```

{{proxima}}
