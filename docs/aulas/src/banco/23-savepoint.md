---
aula: 23
titulo: "SAVEPOINT: pontos de volta"
sub: Marcar pontos dentro de uma transação para desfazer só uma parte dela, sem perder o resto.
exemplo: carrinho.sql
roda: sim
espera: SAVEPOINT: feito\nINSERT: 1 linha\(s\)\nproduto │ qtd\n─+┼─+\nCaderno │   2\nCaneta  │  50\n2 linha\(s\)\nROLLBACK: feito[\s\S]*COMMIT: feito\nproduto │ qtd\n─+┼─+\nCaderno │   2\nCaneta  │   5
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **savepoint** (ponto de salvamento) dentro de uma transação.
2. Voltar a um ponto com **`ROLLBACK TO`**, desfazendo só o que veio **depois** dele.
3. Liberar um ponto com **`RELEASE`** e confirmar tudo com `COMMIT`.
4. Usar **vários** pontos e saber o que acontece com os pontos **depois** do que você voltou.

# Explicação
## O problema: desfazer só um pedaço
Na aula passada, o **`ROLLBACK`** desfazia **tudo** desde o `BEGIN`. Às vezes, isso é demais.

Num carrinho de compras, o cliente pôs 2 cadernos e, sem querer, **50 canetas**. Queremos desfazer **só as canetas**, sem perder os cadernos: é para isso que existe o **savepoint**.
||| >
| Comando | Desfaz |
|---|---|
| `ROLLBACK` | tudo desde o `BEGIN` |
| `ROLLBACK TO ponto` | só o que veio depois do ponto |

## SAVEPOINT: marcar um ponto
**`SAVEPOINT nome`** (ponto de salvamento) marca um ponto **dentro** da transação, como um marcador de página. As mudanças **antes** dele ficam protegidas.

Pense nos jogos que salvam antes de uma fase difícil: se der errado, você volta **ao último ponto salvo**, não ao começo do jogo.
||| >>
```sql
BEGIN;
INSERT INTO item VALUES ('Caderno', 2);
SAVEPOINT antes_canetas;
INSERT INTO item VALUES ('Caneta', 50);
SELECT * FROM item;
```
```term
produto │ qtd
────────┼────
Caderno │   2
Caneta  │  50
```

## ROLLBACK TO: voltar ao ponto
**`ROLLBACK TO nome`** desfaz só o que foi feito **depois** do ponto: as 50 canetas saem, os cadernos ficam.

A transação **continua aberta**, e o ponto **continua existindo**: dá para fazer outra coisa no lugar (5 canetas) e até voltar a ele de novo.
||| >>
```sql
ROLLBACK TO antes_canetas;
INSERT INTO item
VALUES ('Caneta', 5);
```
```term
ROLLBACK: feito
INSERT: 1 linha(s)
```

## RELEASE: liberar o ponto
**`RELEASE nome`** (liberar) apaga o **ponto**, mas **mantém as mudanças**: elas passam a fazer parte da transação, sem marcador.

Ele **não grava** nada: quem grava continua sendo o **`COMMIT`** da transação.
||| >>
```sql
RELEASE antes_canetas;
COMMIT;
SELECT * FROM item;
```
```term
produto │ qtd
────────┼────
Caderno │   2
Caneta  │   5
2 linha(s)
```

## Os três comandos
Os savepoints vivem **dentro** de uma transação e não substituem o `BEGIN`, o `COMMIT` e o `ROLLBACK`: eles os complementam.

Um `ROLLBACK` comum, sem `TO`, ainda desfaz **tudo**, com todos os pontos.
||| >
| Comando | O ponto | As mudanças |
|---|---|---|
| `SAVEPOINT p` | cria | ficam |
| `ROLLBACK TO p` | continua | as de depois saem |
| `RELEASE p` | some | ficam |
| `ROLLBACK` | todos somem | todas saem |

## Vários pontos
Uma transação pode ter **vários** pontos, um depois do outro. Voltar a um ponto **antigo** desfaz tudo depois dele, **inclusive os pontos** criados depois: aqui, voltar a `s1` apaga também o `s2`.

Por isso, dê nomes que expliquem o momento, como `antes_canetas`.
||| >>
```sql
BEGIN;
SAVEPOINT s1;
INSERT INTO item VALUES ('A', 1);
SAVEPOINT s2;
INSERT INTO item VALUES ('B', 2);
ROLLBACK TO s1; -- A e B saem
-- s2 não existe mais
ROLLBACK TO s2; -- erro
```
```term
Erro na linha 8: no such
savepoint: s2
```

## SAVEPOINT sem BEGIN
No SQLite, um `SAVEPOINT` fora de transação **abre uma** sozinho, como um `BEGIN` com nome. Nesse caso, o **`RELEASE`** desse primeiro ponto faz o papel do `COMMIT` e grava tudo.

É assim que programas aninham transações: cada parte do código usa o seu ponto. No dia a dia, prefira o `BEGIN` explícito, que deixa claro onde a transação começa.
||| >>
```sql
SAVEPOINT tudo; -- abre a transação
INSERT INTO item
VALUES ('Lápis', 3);
RELEASE tudo;   -- grava, como COMMIT
```

## Nos outros bancos
O `SAVEPOINT` faz parte do padrão SQL e existe no PostgreSQL, no MySQL, no Oracle e no SQL Server, com pequenas diferenças:

- PostgreSQL e MySQL: `ROLLBACK TO SAVEPOINT p` e `RELEASE SAVEPOINT p`;
- SQL Server: `SAVE TRANSACTION p` e `ROLLBACK TRANSACTION p`.
||| >>
```sql
-- forma completa, aceita no SQLite
SAVEPOINT p;
ROLLBACK TO SAVEPOINT p;
RELEASE SAVEPOINT p;
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Savepoint** | ponto de salvamento dentro de uma transação |
| **`SAVEPOINT nome`** | marca um ponto para onde voltar |
| **`ROLLBACK TO nome`** | desfaz só o que veio depois do ponto |
| **`RELEASE nome`** | libera o ponto; as mudanças ficam |
| **Aninhar** | pôr uma coisa dentro de outra, como pontos dentro da transação |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= SAVEPOINT | desfazer só um pedaço
Problema | `ROLLBACK` desfaz tudo | demais ;; `SAVEPOINT p` | marca um ponto | como salvar o jogo ;; `ROLLBACK TO p` | desfaz depois do ponto | o ponto continua
`RELEASE p` | apaga o ponto | mudanças ficam ;; Gravar | só o `COMMIT` | `RELEASE` não grava ;; `ROLLBACK` | sem `TO` | desfaz tudo
```

## A aula em um slide (2/2)
```scheme
= Detalhes | vários pontos e outros bancos
Vários pontos | voltar a um antigo | apaga os de depois ;; Sem `BEGIN` | `SAVEPOINT` abre a transação | `RELEASE` grava ;; Nomes | `antes_canetas` | explicam o momento
Padrão SQL | PostgreSQL, MySQL, Oracle | `ROLLBACK TO SAVEPOINT` ;; SQL Server | `SAVE TRANSACTION` | outro nome ;; SQLite | palavra `SAVEPOINT` | opcional
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:3-11}}

## O coração do exemplo (1/3)
O `.open` grava o banco em `banco/carrinho.db`, que abre no editor de SQLite. A transação começa com 2 cadernos.
||| >>
{{codigo:1-11}}

## O coração do exemplo (2/3)
O ponto `antes_canetas` e as 50 canetas por engano.
||| >>
{{codigo:13-16}}

## O coração do exemplo (3/3)
Volta ao ponto, põe 5 canetas, libera o ponto e confirma.
||| >>
{{codigo:18-25}}

# Exercício
## Parte 1 · O que sobra?
Tabela vazia; cada letra é um `INSERT`. O que sobra?

- a) A, `SAVEPOINT p`, B, `ROLLBACK TO p` ___
- b) A, `SAVEPOINT p`, B, `RELEASE p` ___
- c) A, `SAVEPOINT p`, B, `ROLLBACK` ___
- d) `p`, A, `q`, B, `ROLLBACK TO p`, C ___
||| >
```sql
-- todos começam com BEGIN e,
-- menos o c), terminam com COMMIT
BEGIN;
INSERT INTO t VALUES ('A');
SAVEPOINT p;
-- ...
```

## Parte 2 · A matrícula
Crie no vsx o arquivo `matricula.sql` com `inscricao` (`aluno`, `curso`).

Numa transação: inscreva a Ana em **SQL**, marque um ponto, inscreva-a em **Python** e **Web**, desista dessas duas voltando ao ponto, inscreva-a em **Redes** e confirme. Mostre as inscrições.
||| >
```term
aluno │ curso
──────┼──────
Ana   │ SQL
Ana   │ Redes
2 linha(s)
```

# Desafio
## Os dois pontos
Crie `pontos.sql` com `log` (`passo`). Numa transação, grave os passos 1 a 4 com um ponto **antes** do 2 (`p2`) e outro **antes** do 4 (`p4`).

Volte ao `p4`, grave o passo 5, libere os pontos e confirme. Mostre os passos.

### Antes de entregar, confira
- [ ] O passo 4 saiu, e os passos 2 e 3 ficaram?
||| >
```term
passo
─────
    1
    2
    3
    5
4 linha(s)
```

{{proxima}}
