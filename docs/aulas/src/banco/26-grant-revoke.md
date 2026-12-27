---
aula: 26
titulo: GRANT e REVOKE
sub: Dar e tirar permissões de usuários nos bancos com servidor, e como proteger os dados no SQLite, que não tem usuários.
exemplo: permissoes.sql
roda: parcial
fora: GRANT e REVOKE (sintaxe do PostgreSQL); o SQLite não tem usuários, e a proteção com VIEW e TRIGGER roda no vsx
espera: nome │ setor\n─+┼─+\nAna  │ TI\nRui  │ vendas\n2 linha\(s\)\nCREATE TRIGGER: feito\nErro na linha 28: Sem permissão para apagar
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar **usuários**, **papéis** e **privilégios** num banco com servidor.
2. Dar permissões com **`GRANT`** e tirar com **`REVOKE`**, na sintaxe do **PostgreSQL**.
3. Aplicar o **princípio do menor privilégio**.
4. Proteger dados no **SQLite**, que não tem usuários, com **view**, **trigger** e `PRAGMA query_only`.

# Explicação
## Quem pode fazer o quê
Num banco com **servidor**, como o PostgreSQL e o MySQL, muitas pessoas e programas se conectam ao mesmo banco, cada um com o seu **usuário** e senha.

Nem todos devem poder tudo: o estagiário consulta, o sistema de vendas grava pedidos, só o administrador apaga tabelas. Cada permissão é um **privilégio**.
||| >
| Quem | Pode |
|---|---|
| administrador | tudo |
| sistema de vendas | ler e gravar pedidos |
| relatório | só ler |
| estagiário | ler algumas colunas |

## Os privilégios
Os privilégios são dados **por tabela** (ou view), e cada um libera um tipo de comando.

Eles fazem parte da **DCL** (*Data Control Language*, linguagem de controle de dados), a parte do SQL que cuida de permissões, ao lado da DDL (`CREATE`, `ALTER`) e da DML (`SELECT`, `INSERT`...).
||| >
| Privilégio | Libera |
|---|---|
| `SELECT` | ler |
| `INSERT` | inserir |
| `UPDATE` | alterar |
| `DELETE` | apagar |
| `ALL PRIVILEGES` | todos |

## GRANT: dar permissão
**`GRANT privilégios ON tabela TO usuário`** (conceder) dá a permissão. No PostgreSQL, o usuário é criado antes com **`CREATE USER`**.

Aqui, o usuário `relatorio` pode só **ler** a tabela de pedidos; o `vendas` pode ler, inserir e alterar.
||| >>
```sql
-- PostgreSQL (não roda no SQLite)
CREATE USER relatorio
  WITH PASSWORD 'troque-esta';

GRANT SELECT ON pedido
  TO relatorio;
GRANT SELECT, INSERT, UPDATE
  ON pedido TO vendas;
```

## REVOKE: tirar permissão
**`REVOKE privilégios ON tabela FROM usuário`** (revogar) tira a permissão. Repare: o `GRANT` usa **`TO`** e o `REVOKE` usa **`FROM`**.

Se o usuário tentar o comando depois disso, o banco responde com um erro de permissão negada.
||| >>
```sql
-- PostgreSQL (não roda no SQLite)
REVOKE UPDATE ON pedido
  FROM vendas;

-- vendas tenta alterar:
UPDATE pedido SET valor = 0;
-- ERROR: permission denied
--        for table pedido
```

## Papéis: permissões em grupo
Dar permissões pessoa por pessoa cansa. Um **papel** (*role*) é um **grupo** de permissões: você dá os privilégios ao papel e põe as pessoas nele.

Quando alguém muda de função, basta trocar o papel. No PostgreSQL, usuários e papéis são a mesma coisa: `CREATE ROLE`.
||| >>
```sql
-- PostgreSQL (não roda no SQLite)
CREATE ROLE leitura;
GRANT SELECT ON pedido, cliente
  TO leitura;

-- Ana e Rui entram no papel
GRANT leitura TO ana, rui;
REVOKE leitura FROM rui;
```

## O menor privilégio
O **princípio do menor privilégio** diz: cada usuário recebe **só** o que precisa para o seu trabalho, nada mais.

Se a senha do sistema de relatórios vazar, quem a usar só consegue **ler**: não apaga nem altera nada. O estrago fica **limitado**.
||| >
| Usuário | Precisa | Recebe |
|---|---|---|
| relatório | ler pedidos | `SELECT` |
| vendas | gravar pedidos | `SELECT`, `INSERT` |
| backup | ler tudo | `SELECT` em tudo |
| ninguém no dia a dia | apagar tabelas | — |

## E no SQLite?
O SQLite **não tem** servidor nem usuários: o banco é **um arquivo**, e quem abre o arquivo pode tudo. A proteção principal é a do **sistema** (quem tem acesso ao arquivo).

Dentro do banco, dá para chegar perto do `GRANT` e do `REVOKE` com **view**, **trigger** e **`PRAGMA query_only`**, como na tabela.
||| >
| Servidor | SQLite |
|---|---|
| usuário e senha | acesso ao arquivo |
| `GRANT SELECT` em colunas | view só com elas |
| `REVOKE DELETE` | trigger com `RAISE` |
| usuário só leitura | `PRAGMA query_only` |

## A view: só as colunas liberadas
A view **`quadro`** mostra o nome e o setor, sem o **salário**. Os programas que não devem ver salários usam só a view.

É a mesma ideia da aula 20, quando a view escondia colunas sensíveis.
||| >>
```sql
CREATE VIEW quadro AS
SELECT nome, setor
FROM funcionario;
SELECT * FROM quadro;
```
```term
nome │ setor
─────┼───────
Ana  │ TI
Rui  │ vendas
2 linha(s)
```

## O trigger: barrar um comando
O trigger **`sem_apagar`** dispara **antes** de todo `DELETE` em `funcionario` e cancela com uma mensagem, como faria um `REVOKE DELETE`.

A diferença: o `REVOKE` vale para **um usuário**; o trigger vale para **todos** que abrirem o banco.
||| >>
```sql
CREATE TRIGGER sem_apagar
BEFORE DELETE ON funcionario
BEGIN
  SELECT RAISE(ABORT,
    'Sem permissão para apagar');
END;
DELETE FROM funcionario
WHERE nome = 'Rui';
```
```term
Erro na linha 7: Sem permissão
para apagar
```

## PRAGMA query_only: só leitura
**`PRAGMA query_only = ON`** (só consultas) faz a conexão **recusar** qualquer gravação: `SELECT` funciona; `INSERT`, `UPDATE` e `DELETE` dão erro.

Vale só para **essa conexão**, até ser desligado com `PRAGMA query_only = OFF`. É útil para abrir um banco só para conferir, sem risco de mudar nada.
||| >>
```sql
PRAGMA query_only = ON;
SELECT COUNT(*) AS n
FROM funcionario;
INSERT INTO funcionario
VALUES ('Lia', 'TI', 4000);
```
```term
n
─
2
Erro na linha 4: attempt to
write a readonly database
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Privilégio** | permissão para um tipo de comando numa tabela |
| **`GRANT ... TO`** | conceder: dá a permissão |
| **`REVOKE ... FROM`** | revogar: tira a permissão |
| **Papel (role)** | grupo de permissões dado a várias pessoas |
| **DCL** | linguagem de controle de dados: `GRANT`, `REVOKE` |
| **Menor privilégio** | cada um recebe só o que precisa |
| **`PRAGMA query_only`** | no SQLite, deixa a conexão só leitura |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= GRANT e REVOKE | permissões no servidor
Usuário | com senha | `CREATE USER` ;; `GRANT` | `ON tabela TO usuário` | dá ;; `REVOKE` | `ON tabela FROM usuário` | tira
Privilégios | `SELECT`, `INSERT`, `UPDATE`, `DELETE` | ou `ALL` ;; Papel | grupo de permissões | `CREATE ROLE` ;; Menor privilégio | só o necessário | estrago limitado
```

## A aula em um slide (2/2)
```scheme
= No SQLite | sem usuários
Arquivo | quem abre pode tudo | proteja o acesso ;; View | só as colunas liberadas | como `GRANT SELECT` ;; Trigger | `RAISE` barra | como `REVOKE`
`query_only` | conexão só leitura | `PRAGMA ... = ON` ;; Vale para | todos que abrem | não por usuário ;; Servidor | PostgreSQL, MySQL | `GRANT` de verdade
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
```term
nome │ setor
─────┼───────
Ana  │ TI
Rui  │ vendas
2 linha(s)
CREATE TRIGGER: feito
Erro na linha 28: Sem permissão
para apagar
```

## O coração do exemplo (1/4)
O `.open` grava o banco em `banco/permissoes.db`, que abre no editor de SQLite. A tabela tem o salário.
||| >>
{{codigo:1-11}}

## O coração do exemplo (2/4)
Dois funcionários.
||| >>
{{codigo:12-14}}

## O coração do exemplo (3/4)
A view `quadro` libera só o nome e o setor.
||| >>
{{codigo:16-19}}

## O coração do exemplo (4/4)
O trigger barra o `DELETE`: o erro no fim é de propósito.
||| >>
{{codigo:21-29}}

# Exercício
## Parte 1 · Escreva o comando
Escreva no PostgreSQL:

- a) o usuário `site` pode ler e inserir em `contato` ___
- b) o usuário `site` não pode mais inserir em `contato` ___
- c) crie o papel `professor`, que lê `nota` e altera `nota` ___
- d) ponha a usuária `bia` no papel `professor` ___
||| >
```sql
GRANT ___ ON ___ TO ___;
REVOKE ___ ON ___ FROM ___;
CREATE ROLE ___;
GRANT ___ TO ___;
```

## Parte 2 · O consultório
Crie no vsx o arquivo `consultorio.sql` com `paciente` (`nome`, `telefone`, `diagnostico`).

1. Crie a view `agenda`, só com o nome e o telefone, para a recepção.
2. Crie um trigger que barre qualquer `UPDATE` do diagnóstico.
3. Mostre a agenda e tente alterar um diagnóstico.
||| >
```term
nome │ telefone
─────┼───────────
Ana  │ 99999-0001
Rui  │ 99999-0002
2 linha(s)
CREATE TRIGGER: feito
Erro na linha 30: Diagnóstico
só pelo médico
```

# Desafio
## O banco só leitura
Crie `leitura.sql` com `livro` (`titulo`, `ano`) e três livros.

Depois de cadastrar, ligue o **`PRAGMA query_only`**, mostre os livros em ordem de ano e, por fim, tente cadastrar mais um.

### Antes de entregar, confira
- [ ] A consulta funcionou e só a gravação foi recusada?
||| >
```term
titulo            │  ano
──────────────────┼─────
Dom Casmurro      │ 1899
Vidas Secas       │ 1938
A Hora da Estrela │ 1977
3 linha(s)
Erro na linha 18: attempt to
write a readonly database
```

{{proxima}}
