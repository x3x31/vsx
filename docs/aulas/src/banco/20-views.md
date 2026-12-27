---
aula: 20
titulo: "Views: CREATE VIEW e DROP VIEW"
sub: Guardar uma consulta com nome e usá-la como se fosse uma tabela, sempre com os dados atuais.
exemplo: loja.sql
roda: sim
espera: Caderno │   3 │    60\nMochila │   1 │    90\n2 linha\(s\)[\s\S]*Caderno │       60\nCaneta  │       60\nMochila │       90\n3 linha\(s\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **view** e por que ela **não guarda dados**.
2. Criar uma view com **`CREATE VIEW nome AS SELECT ...`** e consultá-la como uma tabela.
3. Montar uma view **em cima de outra** e ver que ela acompanha as mudanças das tabelas.
4. Apagar com **`DROP VIEW`** e saber o que uma view **não** deixa fazer.

# Explicação
## O que é uma view
Uma **view** (visão) é uma **consulta guardada com um nome**. Ela parece uma tabela: aparece na lista do banco e vai no `FROM`. Mas **não guarda dados**: cada vez que é usada, o banco roda a consulta dela de novo.

Por isso também é chamada de **tabela virtual**. Use para dar nome a uma consulta comprida que você repete muito, como um `JOIN` de vendas com produtos.
||| >
| | Tabela | View |
|---|---|---|
| Guarda | os dados | a consulta |
| Muda quando | você grava | as tabelas mudam |
| Vai no `FROM` | sim | sim |
| `INSERT` direto | sim | não (no SQLite) |

## CREATE VIEW
**`CREATE VIEW nome AS`** seguido de um `SELECT` cria a view. Os nomes das colunas vêm do `SELECT`: por isso o apelido `AS total` importa.

Nada é calculado na hora de criar: só a consulta fica guardada, e o banco responde **`CREATE VIEW: feito`**.
||| >>
```sql
CREATE VIEW vendas_detalhe AS
SELECT p.nome, v.qtd,
       v.qtd * p.preco AS total
FROM venda AS v
JOIN produto AS p
  ON v.produto_id = p.id;
```
```term
CREATE VIEW: feito
```

## Usar a view como tabela
Depois de criada, a view vai no `FROM` como uma tabela: dá para usar **`WHERE`**, **`ORDER BY`**, **`GROUP BY`** e até `JOIN` com outras tabelas.

Quem usa a view não precisa saber do `JOIN` que está por trás: a consulta fica **curta e legível**.
||| >>
```sql
SELECT * FROM vendas_detalhe
WHERE total > 40;
```
```term
nome    │ qtd │ total
────────┼─────┼──────
Caderno │   3 │    60
Mochila │   1 │    90
2 linha(s)
```

## Uma view em cima de outra
Uma view pode ser feita **a partir de outra view**: o `resumo` soma o `total` da `vendas_detalhe` por produto.

Assim, um cálculo complicado fica em **camadas**, cada uma com um nome que explica o que ela faz.
||| >>
```sql
CREATE VIEW resumo AS
SELECT nome,
       SUM(total) AS faturado
FROM vendas_detalhe
GROUP BY nome;
```

## A view está sempre atualizada
Como a view roda a consulta **a cada uso**, ela mostra sempre os dados **atuais**. A caneta passou de R$ 3 para R$ 4: o `resumo` já mostra 15 × 4 = 60, sem recriar nada.

É a grande diferença para uma **cópia** dos dados (como o `CREATE TABLE ... AS SELECT` da aula 5), que fica parada no tempo.
||| >>
```sql
UPDATE produto SET preco = 4
WHERE nome = 'Caneta';
SELECT * FROM resumo
ORDER BY nome;
```
```term
nome    │ faturado
────────┼─────────
Caderno │       60
Caneta  │       60
Mochila │       90
3 linha(s)
```

## O que a view não deixa fazer
No SQLite, a view é **só para ler**: um `INSERT`, `UPDATE` ou `DELETE` nela dá erro. Grave nas **tabelas** de verdade.

O PostgreSQL e o MySQL deixam alterar views **simples** (de uma tabela só, sem `GROUP BY`). No SQLite, isso se faz com um gatilho, assunto da aula 25.
||| >>
```sql
INSERT INTO vendas_detalhe
VALUES ('Lápis', 1, 2);
```
```term
Erro na linha 1: cannot modify
vendas_detalhe because it is
a view
```

## DROP VIEW e a lista de views
**`DROP VIEW nome`** apaga a view. Os **dados não mudam**: só a consulta guardada some. Com **`IF EXISTS`**, não dá erro se ela não existir.

As views ficam na tabela interna **`sqlite_schema`**, com `type = 'view'`. No vsx, elas aparecem na árvore de Tabelas com o ícone de um olho.
||| >>
```sql
DROP VIEW IF EXISTS resumo;

SELECT type, name
FROM sqlite_schema
WHERE type = 'view';
```
```term
type │ name
─────┼───────────────
view │ vendas_detalhe
1 linha(s)
```

## Para que servem as views
- **Simplificar**: um `JOIN` comprido vira um nome curto.
- **Padronizar**: todos usam o **mesmo** cálculo de `total`, sem cada um escrever o seu.
- **Proteger**: mostrar só **algumas colunas** de uma tabela, escondendo as sensíveis, como o salário. Na aula 26, isso volta com as permissões.
||| >>
```sql
-- só o que pode ser visto
CREATE VIEW contato_publico AS
SELECT nome, cidade
FROM funcionario;
-- o salário fica de fora
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **View** | visão: uma consulta guardada com um nome |
| **Tabela virtual** | outro nome da view: parece tabela, mas não guarda dados |
| **`CREATE VIEW nome AS`** | cria a view a partir de um `SELECT` |
| **`DROP VIEW`** | apaga a view; os dados das tabelas ficam |
| **`sqlite_schema`** | tabela interna com as tabelas, views e índices do banco |
| **Só leitura** | no SQLite, não se grava numa view |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= View | uma consulta com nome
Guarda | a consulta | não os dados ;; Criar | `CREATE VIEW v AS SELECT` | colunas do `SELECT` ;; Usar | `SELECT * FROM v` | como tabela
Camadas | view de view | `resumo` ;; Atualizada | roda a cada uso | dados atuais ;; Cópia | `CREATE TABLE AS` | parada no tempo
```

## A aula em um slide (2/2)
```scheme
= Limites e usos | o que esperar
Gravar | `INSERT` na view | erro no SQLite ;; Apagar | `DROP VIEW IF EXISTS` | dados ficam ;; Lista | `sqlite_schema` | `type = 'view'`
Simplificar | `JOIN` vira um nome | legível ;; Padronizar | um cálculo só | para todos ;; Proteger | só algumas colunas | aula 26
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:10-14}}

## O coração do exemplo (1/5)
O `.open` grava o banco em `banco/loja.db`, que abre no editor de SQLite. Primeiro saem as views, depois as tabelas.
||| >>
{{codigo:1-12}}

## O coração do exemplo (2/5)
As vendas apontam para os produtos.
||| >>
{{codigo:13-22}}

## O coração do exemplo (3/5)
A view `vendas_detalhe` guarda o `JOIN` com o total de cada venda; depois, ela é usada como tabela.
||| >>
{{codigo:24-34}}

## O coração do exemplo (4/5)
O `resumo` é uma view feita a partir da outra.
||| >>
{{codigo:36-40}}

## O coração do exemplo (5/5)
O preço muda na tabela e o `resumo` já mostra o valor novo.
||| >>
{{codigo:42-45}}

# Exercício
## Parte 1 · Verdadeiro ou falso?
Justifique cada resposta.

- a) Uma view ocupa o mesmo espaço que os dados que ela mostra. ___
- b) Depois de um `UPDATE` na tabela, é preciso recriar a view. ___
- c) `DROP VIEW` apaga os registros das tabelas. ___
- d) Uma view pode usar outra view no `FROM`. ___
||| >
```sql
CREATE VIEW aprovados AS
SELECT nome, nota
FROM aluno
WHERE nota >= 7;
```

## Parte 2 · A escola
Crie no vsx o arquivo `escola.sql` com `turma` (`id`, `nome`) e `aluno` (`nome`, `nota`, `turma_id`).

1. Crie a view `boletim`, com o nome do aluno, a turma e a nota.
2. Use a view para mostrar a média de cada turma.
||| >
```term
turma │ media
──────┼──────
1A    │   7.5
1B    │     6
2 linha(s)
```

# Desafio
## A lista pública
Crie `rh.sql` com `funcionario` (`nome`, `setor`, `salario`, `cpf`).

Crie a view `quadro`, só com **nome** e **setor**, e a view `por_setor`, feita a partir de `quadro`, com quantas pessoas há em cada setor. Mostre `por_setor` em ordem de setor.

### Antes de entregar, confira
- [ ] O salário e o CPF ficaram de fora das duas views?
||| >
```term
setor      │ pessoas
───────────┼────────
financeiro │       1
suporte    │       2
vendas     │       2
3 linha(s)
```

{{proxima}}
