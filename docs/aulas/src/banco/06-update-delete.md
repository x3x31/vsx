---
aula: 6
titulo: UPDATE e DELETE
sub: Corrigir registros com UPDATE e remover com DELETE, sempre escolhendo quais com o WHERE, e o perigo de esquecê-lo.
exemplo: correcoes.sql
roda: sim
espera: UPDATE: 1 linha\(s\)\nUPDATE: 1 linha\(s\)[\s\S]*1 │ Lápis    │   2\.2 │ 110[\s\S]*DELETE: 2 linha\(s\)[\s\S]*4 │ Mochila │   100\n1 linha\(s\)\nUPDATE: 3 linha\(s\)[\s\S]*Mochila │   0\n3 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Mudar valores de registros com **`UPDATE ... SET`**.
2. Calcular o valor novo a partir do **valor atual** da coluna.
3. Apagar registros com **`DELETE FROM`**.
4. Escolher os registros com **`WHERE`** e evitar o maior perigo: **esquecê-lo**.

# Explicação
## UPDATE: mudar valores
**`UPDATE tabela SET coluna = valor`** muda o valor de uma coluna em registros que **já existem**. É o comando para corrigir um preço, um telefone, um nome digitado errado.

**`WHERE condição`** (onde) escolhe **quais** registros mudam: aqui, só o de `id` 2. O vsx mostra quantas linhas mudaram.
||| >>
```sql
UPDATE produto SET preco = 19.9
WHERE id = 2;
```
```term
UPDATE: 1 linha(s)
```

## Várias colunas e o valor atual
Depois do `SET`, várias colunas vão **separadas por vírgula**.

O valor novo pode ser uma **conta** com o valor que já está lá: `qtd = qtd + 10` soma 10 ao estoque de agora; `preco = preco * 1.1` aumenta o preço em 10%.

Cada registro usa o **seu** valor: num `UPDATE` de vários registros, cada um soma a partir do que tinha.
||| >>
```sql
UPDATE produto
SET qtd = qtd + 10, preco = preco * 1.1
WHERE id = 1;
SELECT nome, preco, qtd FROM produto
WHERE id = 1;
```
```term
nome  │ preco │ qtd
──────┼───────┼────
Lápis │   2.2 │ 110
```

## DELETE: apagar registros
**`DELETE FROM tabela WHERE condição`** apaga os registros que atendem à condição. O registro sai **inteiro**: não existe apagar "só uma coluna" (para isso, `UPDATE ... SET coluna = NULL`).

Se nenhum registro atende ao `WHERE`, nada é apagado e o comando **não dá erro**: só mostra `0 linha(s)`.
||| >>
```sql
DELETE FROM produto WHERE qtd = 0;
DELETE FROM produto WHERE id = 99;
```
```term
DELETE: 2 linha(s)
DELETE: 0 linha(s)
```

## O perigo de esquecer o WHERE
**Sem `WHERE`**, o `UPDATE` muda **todos** os registros da tabela e o `DELETE` apaga **todos**. O banco não pergunta "tem certeza?".

No vsx, como no `sqlite3`, **não há desfazer**: o que foi gravado no arquivo fica. Muitos sistemas reais já perderam dados assim.
||| >>
```sql
-- queria zerar só a mochila...
UPDATE produto SET qtd = 0;
SELECT nome, qtd FROM produto;
```
```term
UPDATE: 3 linha(s)
nome    │ qtd
────────┼────
Lápis   │   0
Caderno │   0
Mochila │   0
```

## Conferir antes de mudar
O hábito que protege: escreva primeiro um **`SELECT` com o mesmo `WHERE`** e veja quais registros aparecem. Só então troque o `SELECT` pelo `UPDATE` ou pelo `DELETE`.

Para mudanças grandes, use uma **transação** (aula 22): dá para voltar atrás com `ROLLBACK` se o resultado não for o esperado.
||| >>
```sql
-- 1. confere quem vai mudar
SELECT id, nome, preco FROM produto
WHERE preco > 100;
-- 2. muda com o MESMO WHERE
UPDATE produto SET preco = preco - 20
WHERE preco > 100;
```
```term
id │ nome    │ preco
───┼─────────┼──────
 4 │ Mochila │   120
```

## RETURNING no UPDATE e no DELETE
Como no `INSERT`, **`RETURNING`** no fim do `UPDATE` mostra os registros **depois** da mudança; no `DELETE`, mostra os que **foram apagados**.

É um jeito de conferir na hora o que o comando fez, sem um `SELECT` a mais.
||| >>
```sql
UPDATE produto SET preco = preco - 20
WHERE preco > 100
RETURNING id, nome, preco;
```
```term
id │ nome    │ preco
───┼─────────┼──────
 4 │ Mochila │   100
1 linha(s)
```

## As regras continuam valendo
As restrições da aula 3 também valem no `UPDATE`: um valor que fere um `CHECK`, um `NOT NULL` ou um `UNIQUE` é recusado.

E o comando é **tudo ou nada**: se um só registro falha, **nenhum** muda. Aqui, o primeiro preço (8 − 6 = 2) passaria, mas o segundo (5 − 6) não, e os dois ficam como estavam.
||| >>
```sql
CREATE TABLE p (
  id    INTEGER PRIMARY KEY,
  preco REAL CHECK (preco > 0)
);
INSERT INTO p (preco) VALUES (8), (5);
UPDATE p SET preco = preco - 6;
```
```term
Erro na linha 6: CHECK constraint
failed: preco > 0
```

## Apagar a mãe de outros registros
Com as chaves estrangeiras ligadas (aula 2), apagar um registro que outros apontam dá erro, a não ser que a chave tenha `ON DELETE CASCADE` ou `SET NULL`.

Mudar o `id` de uma mãe também é recusado se houver filhos. Por isso, chaves primárias **não se mudam**: escolha um `id` que nunca precise ser corrigido.
||| >>
```sql
PRAGMA foreign_keys = ON;
DELETE FROM turma WHERE id = 1;
UPDATE turma SET id = 10
WHERE id = 1;
```
```term
Erro na linha 2: FOREIGN KEY
constraint failed
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`UPDATE`** | muda valores de registros que já existem |
| **`SET`** | as colunas e os valores novos |
| **`DELETE FROM`** | apaga registros inteiros |
| **`WHERE`** | escolhe quais registros o comando atinge |
| **Valor atual** | `qtd = qtd + 10`: conta com o que já está lá |
| **Sem `WHERE`** | o comando vale para todos os registros |
| **`RETURNING`** | mostra o que mudou ou o que foi apagado |
| **Tudo ou nada** | se um registro falha, nenhum muda |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Mudar e apagar | DML
Mudar | `UPDATE t SET col = valor` | registros que existem ;; Várias colunas | `SET a = 1, b = 2` | com vírgula ;; Valor atual | `qtd = qtd + 10` | cada um com o seu
Apagar | `DELETE FROM t WHERE ...` | o registro inteiro ;; Nenhum atende | `0 linha(s)` | sem erro ;; Uma coluna só | `SET col = NULL` | não é DELETE
```

## A aula em um slide (2/2)
```scheme
= Cuidados | não há desfazer
Sem `WHERE` | todos os registros | o maior perigo ;; Antes | `SELECT` com o mesmo `WHERE` | confira quem muda ;; Grande mudança | transação | `ROLLBACK` volta
Ver o que mudou | `RETURNING` | sem outro SELECT ;; Regras | valem no `UPDATE` | tudo ou nada ;; Chave primária | não se muda | filhos apontam
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-12}}

## O coração do exemplo (1/6)
O `.open` grava o banco em `banco/correcoes.db`, que abre no editor de SQLite. A tabela de produtos, apagada antes para poder executar de novo.
||| >>
{{codigo:1-11}}

## O coração do exemplo (2/6)
Cinco produtos; dois estão sem estoque.
||| >>
{{codigo:12-17}}

## O coração do exemplo (3/6)
O primeiro `UPDATE` corrige um preço; o segundo soma ao estoque e aumenta o preço, contando com os valores atuais.
||| >>
{{codigo:19-29}}

## O coração do exemplo (4/6)
O `DELETE` apaga só os produtos com estoque zero.
||| >>
{{codigo:31-33}}

## O coração do exemplo (5/6)
Primeiro o `SELECT` confere quem tem preço acima de 100; depois o `UPDATE`, com o mesmo `WHERE`, mostra o resultado.
||| >>
{{codigo:35-41}}

## O coração do exemplo (6/6)
O `UPDATE` sem `WHERE` zera o estoque de **todos**.
||| >>
{{codigo:43-45}}

# Exercício
## Parte 1 · Quantas linhas?
A tabela `aluno` tem 4 registros: notas 4, 6, 7 e 9, todos da turma `'1A'`. Diga quantas linhas cada comando atinge e o que muda.

- a) ___
- b) ___
- c) ___
- d) ___
||| >>
```sql
-- a)
UPDATE aluno SET nota = nota + 1
WHERE nota < 6;
-- b)
DELETE FROM aluno WHERE nota > 10;
-- c)
UPDATE aluno SET turma = '1B';
-- d)
DELETE FROM aluno;
```

## Parte 2 · Os preços
Crie no vsx o arquivo `precos.sql` com a tabela `servico` (`id`, `nome`, `preco`, `ativo`) e cinco serviços.

1. Aumente em 10% o preço dos serviços abaixo de 50 com `round(preco * 1.1, 2)`: o `round` arredonda em 2 casas (aula 16).
2. Desative (`ativo = 0`) o serviço 3, com `RETURNING`.
3. Apague os serviços inativos e mostre os que sobraram.
||| >
```term
UPDATE: 2 linha(s)
id │ nome    │ ativo
───┼─────────┼──────
 3 │ Pintura │     0
1 linha(s)
DELETE: 2 linha(s)
id │ nome     │ preco
───┼──────────┼──────
 1 │ Corte    │    33
 2 │ Barba    │  27.5
 4 │ Hidratar │    80
3 linha(s)
```

# Desafio
## A limpeza do cadastro
Crie `limpeza.sql` com `cliente` (`id`, `nome`, `email`, `cidade`) e seis clientes: alguns sem e-mail (`NULL`) e com a cidade `'natal'`, sem maiúscula.

Confira cada mudança antes com um `SELECT`. Corrija as cidades para `'Natal'` e apague quem não tem e-mail: `WHERE email IS NULL` (o `= NULL` não funciona; aula 11).

### Antes de entregar, confira
- [ ] Cada mudança usa o `WHERE` do `SELECT`?
||| >
```term
id │ nome │ cidade
───┼──────┼────────
 1 │ Ana  │ Natal
 2 │ Rui  │ Natal
 4 │ Edu  │ Mossoró
 6 │ Gil  │ Natal
4 linha(s)
```

{{proxima}}
