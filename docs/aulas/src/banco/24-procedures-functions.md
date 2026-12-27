---
aula: 24
titulo: Procedures e Functions
sub: Guardar rotinas no banco para chamar pelo nome, como no MySQL e no PostgreSQL, e o equivalente que roda no SQLite.
exemplo: rotinas.sql
roda: parcial
fora: CREATE PROCEDURE e FUNCTION (MySQL e PostgreSQL); o equivalente em SQLite roda
espera: Caderno │    20 │           20\nFone    │    80 │           72\nCaneta  │     4 │            4[\s\S]*Caderno │    22\nFone    │    88\nCaneta  │   4\.4
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que são **procedures** (procedimentos) e **functions** (funções) armazenadas no banco.
2. Ler e escrever **`CREATE FUNCTION`** e **`CREATE PROCEDURE`** no **MySQL** e no **PostgreSQL**.
3. Saber a diferença: a função **devolve um valor**; a procedure **executa ações**.
4. Fazer o **equivalente no SQLite**, que não tem essas rotinas, com view, tabela de parâmetro e transação.

# Explicação
## Rotinas guardadas no banco
Na programação, uma **função** é um bloco de código com nome, chamado sempre que preciso. Os bancos grandes deixam guardar blocos assim **dentro do banco**: são as **rotinas armazenadas** (*stored routines*).

- **Function** (função): recebe valores, faz uma conta e **devolve um valor**; vai dentro de um `SELECT`.
- **Procedure** (procedimento): recebe valores e **executa comandos** (`INSERT`, `UPDATE`...); é chamada com **`CALL`**.
||| >
| | Function | Procedure |
|---|---|---|
| Devolve | um valor | nada (ou vários resultados) |
| Chamada | dentro do `SELECT` | `CALL nome(...)` |
| Uso típico | um cálculo | um processo com vários passos |

## Por que guardar no banco
- **Reaproveitar**: o cálculo do desconto fica num lugar só; todos os programas chamam o mesmo.
- **Segurança**: o programa pode ter permissão só para **chamar** a procedure, sem mexer nas tabelas direto.
- **Desempenho**: vários comandos rodam **dentro** do banco, sem ir e voltar pela rede.

O preço: a regra fica escondida no banco, e cada SGBD tem a **sua** linguagem de rotinas.
||| >
| SGBD | Linguagem das rotinas |
|---|---|
| MySQL | SQL com `BEGIN ... END` |
| PostgreSQL | PL/pgSQL |
| Oracle | PL/SQL |
| SQL Server | T-SQL |
| SQLite | **não tem** rotinas |

## Function no MySQL
**`CREATE FUNCTION nome(parâmetros) RETURNS tipo`** cria a função; **`RETURN`** devolve o valor. **`DETERMINISTIC`** avisa que os mesmos valores de entrada dão sempre o mesmo resultado.

Depois, ela é usada como qualquer função do SQL, dentro do `SELECT`.
||| >>
```sql
-- MySQL (não roda no SQLite)
CREATE FUNCTION com_desconto(
  preco DECIMAL(10,2), tipo TEXT
) RETURNS DECIMAL(10,2)
DETERMINISTIC
RETURN CASE WHEN tipo = 'eletrônico'
  THEN preco * 0.9 ELSE preco END;
SELECT nome, com_desconto(preco, tipo)
FROM produto;
```

## Procedure no MySQL
**`CREATE PROCEDURE nome(IN parâmetro tipo)`** cria a procedure. **`IN`** marca um parâmetro de **entrada**. O corpo, entre **`BEGIN`** e **`END`**, pode ter vários comandos.

No cliente do MySQL, o **`DELIMITER //`** troca o fim de comando para `//`, para o `;` de dentro do corpo não encerrar o `CREATE`. A chamada é com **`CALL`**.
||| >>
```sql
-- MySQL (não roda no SQLite)
DELIMITER //
CREATE PROCEDURE reajustar(
  IN percentual DECIMAL(5,2)
)
BEGIN
  UPDATE produto
  SET preco = preco
    * (1 + percentual / 100);
END //
DELIMITER ;

CALL reajustar(10);
```

## Function no PostgreSQL
No PostgreSQL, o corpo vai entre **`$$`** (dois cifrões, um jeito de escrever um texto longo) e **`LANGUAGE`** diz a linguagem: `sql` para uma consulta, **`plpgsql`** para lógica com variáveis e `IF`.

Desde a versão 11, o PostgreSQL também tem **`CREATE PROCEDURE`**, chamada com `CALL`.
||| >>
```sql
-- PostgreSQL (não roda no SQLite)
CREATE FUNCTION com_desconto(
  preco NUMERIC, tipo TEXT
) RETURNS NUMERIC
LANGUAGE sql AS $$
  SELECT CASE WHEN tipo = 'eletrônico'
    THEN preco * 0.9 ELSE preco END;
$$;
SELECT nome, com_desconto(preco, tipo)
FROM produto;
```

## E no SQLite?
O SQLite **não tem** `CREATE FUNCTION` nem `CREATE PROCEDURE` em SQL. Ele foi feito para ficar **dentro** de um programa: as funções novas são escritas na linguagem do programa (Python, JavaScript...) e registradas no banco por ela.

Com SQL puro, dá para chegar perto: a **"função"** vira uma **view** com o cálculo, e a **"procedure"** vira um **script** numa transação.
||| >
| Nos outros bancos | No SQLite |
|---|---|
| `CREATE FUNCTION` | view com o cálculo |
| `CREATE PROCEDURE` | script em transação |
| parâmetro `IN` | tabela de parâmetro |
| `CALL` | executar o script |

## A "função" no SQLite: uma view
A view **`preco_final`** guarda o cálculo do desconto com um nome, como a função `com_desconto`. Quem precisa do preço com desconto consulta a view.

A diferença: a view **não recebe parâmetros**. O cálculo usa as colunas de cada linha da tabela.
||| >>
```sql
CREATE VIEW preco_final AS
SELECT nome, preco,
  CASE tipo
    WHEN 'eletrônico' THEN preco * 0.9
    ELSE preco END AS com_desconto
FROM produto;
```
```term
nome    │ preco │ com_desconto
────────┼───────┼─────────────
Caderno │    20 │           20
Fone    │    80 │           72
Caneta  │     4 │            4
```

## A "procedure" no SQLite: um script
O parâmetro `percentual` fica numa **tabela de parâmetro**: para mudar o reajuste, muda-se o valor dela. O `UPDATE` lê o valor com uma **subconsulta**.

A **transação** garante o tudo ou nada; executar o script faz o papel do `CALL`. Com 10%: Caderno 22, Fone 88, Caneta 4,40.
||| >>
```sql
CREATE TABLE parametro (
  percentual REAL
);
INSERT INTO parametro VALUES (10);
BEGIN;
UPDATE produto SET preco = round(
  preco * (1 + (SELECT percentual
    FROM parametro) / 100), 2);
COMMIT;
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Rotina armazenada** | bloco de código com nome guardado no banco |
| **Function** | função: recebe valores e devolve um valor |
| **Procedure** | procedimento: executa comandos; chamado com `CALL` |
| **`RETURNS` / `RETURN`** | o tipo devolvido / devolve o valor |
| **`IN`** | parâmetro de entrada da procedure |
| **`DELIMITER`** | troca o fim de comando no cliente do MySQL |
| **PL/pgSQL** | a linguagem de rotinas do PostgreSQL |
| **Tabela de parâmetro** | no SQLite, guarda o valor que a "procedure" usa |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Rotinas | código com nome no banco
Function | devolve um valor | no `SELECT` ;; Procedure | executa comandos | `CALL nome(...)` ;; Por quê | reaproveitar, segurança | menos rede
MySQL | `RETURNS`, `BEGIN ... END` | `DELIMITER //` ;; PostgreSQL | corpo entre `$$` | `LANGUAGE plpgsql` ;; Cada SGBD | uma linguagem | PL/SQL, T-SQL
```

## A aula em um slide (2/2)
```scheme
= No SQLite | sem rotinas em SQL
Por quê | fica dentro do programa | funções na linguagem dele ;; "Função" | view com o cálculo | sem parâmetros ;; "Procedure" | script em transação | tudo ou nada
Parâmetro | tabela de parâmetro | lido por subconsulta ;; `CALL` | executar o script | no vsx: ▶ ;; Outros bancos | `CREATE FUNCTION` | `CREATE PROCEDURE`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:7-12}}

## O coração do exemplo (1/4)
O `.open` grava o banco em `banco/rotinas.db`, que abre no editor de SQLite. A tabela dos produtos.
||| >>
{{codigo:1-12}}

## O coração do exemplo (2/4)
Três produtos, um eletrônico.
||| >>
{{codigo:13-16}}

## O coração do exemplo (3/4)
A "função": a view `preco_final` com o cálculo do desconto.
||| >>
{{codigo:18-26}}

## O coração do exemplo (4/4)
A "procedure": o percentual na tabela de parâmetro e o reajuste numa transação.
||| >>
{{codigo:28-39}}

# Exercício
## Parte 1 · Function ou procedure?
**Function** ou **procedure**? E no SQLite?

- a) a idade pela data de nascimento ___
- b) fechar o mês: somar, gravar, zerar ___
- c) formatar o CPF com pontos e traço ___
- d) matricular: conferir vagas, inserir ___
||| >
```sql
-- function: devolve um valor
SELECT nome, idade(nascimento)
FROM aluno;
-- procedure: executa ações
CALL matricular(7, 'SQL');
```

## Parte 2 · A nota final
Crie no vsx o arquivo `notas.sql` com `aluno` (`nome`, `n1`, `n2`).

1. Crie a view `boletim`, a "função" da média: `(n1 + n2) / 2`, e a situação (aprovado com 7 ou mais).
2. Mostre o boletim.
||| >
```term
nome │ media │ situacao
─────┼───────┼──────────
Ana  │     8 │ aprovado
Rui  │   5.5 │ reprovado
Lia  │     7 │ aprovado
3 linha(s)
```

# Desafio
## O reajuste por categoria
Crie `reajuste.sql` com `produto` (`nome`, `tipo`, `preco`) e uma **tabela de parâmetro** `reajuste` (`tipo`, `percentual`), com um percentual para cada tipo.

Numa transação, aplique a cada produto o percentual **do seu tipo** (subconsulta correlacionada) e mostre os preços novos.

### Antes de entregar, confira
- [ ] Mudar um percentual na tabela `reajuste` muda o resultado sem mexer no `UPDATE`?
||| >
```term
nome    │ tipo       │ preco
────────┼────────────┼──────
Caderno │ papelaria  │    21
Fone    │ eletrônico │    88
Caneta  │ papelaria  │   4.2
3 linha(s)
```

{{proxima}}
