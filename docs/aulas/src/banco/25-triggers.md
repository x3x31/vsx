---
aula: 25
titulo: "Triggers: gatilhos"
sub: Fazer o banco reagir sozinho a um INSERT, UPDATE ou DELETE, como baixar o estoque a cada venda.
exemplo: estoque.sql
roda: sim
espera: CREATE TRIGGER: feito\nCREATE TRIGGER: feito[\s\S]*Caneta  │     3 │  16\nCaderno │    22 │   4\n2 linha\(s\)\nproduto │ antes │ depois\n─+┼─+┼─+\nCaderno │    20 │     22
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **trigger** (gatilho) e quando ele dispara.
2. Criar triggers com **`CREATE TRIGGER`**, escolhendo o momento (**`BEFORE`**, **`AFTER`**) e o evento (`INSERT`, `UPDATE`, `DELETE`).
3. Usar **`NEW`** e **`OLD`** para ler o registro novo e o antigo.
4. Barrar uma operação com **`RAISE`**, usar **`WHEN`** e apagar com **`DROP TRIGGER`**.

# Explicação
## O que é um trigger
Um **trigger** (gatilho) é um bloco de comandos que o banco executa **sozinho** quando algo acontece numa tabela: um `INSERT`, um `UPDATE` ou um `DELETE`.

Ninguém chama o trigger: ele **dispara**, como o alarme que toca quando a porta abre. Assim, uma regra fica **garantida** no banco, seja qual for o programa que gravou.
||| >
| Parte | Exemplo |
|---|---|
| **evento** | um `INSERT` em `venda` |
| **momento** | `AFTER`: depois dele |
| **ação** | baixar o estoque do produto |

## CREATE TRIGGER
**`CREATE TRIGGER nome`**, depois o **momento** e o **evento** (`AFTER INSERT ON venda`), e os comandos entre **`BEGIN`** e **`END`**.

Aqui: depois de cada venda, o estoque do produto vendido diminui. O programa só grava a venda; o banco cuida do resto.
||| >>
```sql
CREATE TRIGGER baixa_estoque
AFTER INSERT ON venda
BEGIN
  UPDATE produto
  SET qtd = qtd - NEW.qtd
  WHERE id = NEW.produto_id;
END;
```

## NEW e OLD
Dentro do trigger, **`NEW`** é o registro **novo** (o que está entrando) e **`OLD`** é o registro **antigo** (como estava antes).

`NEW.qtd` é a quantidade da venda que acabou de entrar; `NEW.produto_id`, o produto dela. Cada evento tem os seus:
||| >
| Evento | `OLD` | `NEW` |
|---|---|---|
| `INSERT` | não existe | o registro inserido |
| `UPDATE` | antes da mudança | depois da mudança |
| `DELETE` | o registro apagado | não existe |

## Um histórico com OLD e NEW
**`AFTER UPDATE OF preco ON produto`** dispara só quando a coluna `preco` muda. O trigger grava no **histórico** o preço antigo (`OLD.preco`) e o novo (`NEW.preco`).

É o jeito clássico de fazer uma **auditoria**: registrar quem mudou o quê, sem depender de o programa lembrar.
||| >>
```sql
CREATE TRIGGER muda_preco
AFTER UPDATE OF preco ON produto
BEGIN
  INSERT INTO historico
  VALUES (OLD.nome, OLD.preco,
          NEW.preco);
END;
```

## Os triggers em ação
Duas vendas e uma mudança de preço: o estoque baixou sozinho (Caneta 20 → 16, Caderno 5 → 4) e o histórico ganhou uma linha.

O script **não tem** nenhum `UPDATE` de estoque nem `INSERT` no histórico: foram os gatilhos.
||| >>
```sql
INSERT INTO venda
VALUES (1, 4), (2, 1);
UPDATE produto SET preco = 22
WHERE nome = 'Caderno';
```
```term
nome    │ preco │ qtd
────────┼───────┼────
Caneta  │     3 │  16
Caderno │    22 │   4
produto │ antes │ depois
────────┼───────┼───────
Caderno │    20 │     22
```

## BEFORE e RAISE: barrar
**`BEFORE`** dispara **antes** do comando, ainda a tempo de impedi-lo. **`WHEN condição`** faz o trigger disparar só quando a condição é verdadeira.

**`RAISE(ABORT, 'mensagem')`** cancela o comando com um erro. Aqui: vender mais do que há no estoque é barrado.
||| >>
```sql
CREATE TRIGGER sem_estoque
BEFORE INSERT ON venda
WHEN NEW.qtd > (
  SELECT qtd FROM produto
  WHERE id = NEW.produto_id)
BEGIN
  SELECT RAISE(ABORT,
    'Estoque insuficiente');
END;
```
```term
Erro na linha 1: Estoque
insuficiente
```

## Momentos e eventos
O momento e o evento se combinam: `BEFORE INSERT`, `AFTER DELETE`, `AFTER UPDATE OF coluna`...

Existe ainda o **`INSTEAD OF`** (em vez de), só para **views**: o trigger roda **no lugar** do comando. É assim que, no SQLite, uma view passa a aceitar `INSERT`, como prometido na aula 20.
||| >
| Momento | Quando roda | Para quê |
|---|---|---|
| `BEFORE` | antes do comando | conferir e barrar |
| `AFTER` | depois do comando | reagir: estoque, histórico |
| `INSTEAD OF` | no lugar (views) | gravar por uma view |

## Cuidados e DROP TRIGGER
- O trigger é **invisível** para quem lê o programa: documente-o.
- Um trigger pode disparar outro: evite cadeias longas.
- Prefira as **restrições** (`CHECK`, `FOREIGN KEY`) quando resolvem.

**`DROP TRIGGER nome`** apaga o gatilho. No vsx, ele aparece embaixo da tabela, com o ícone de raio.
||| >>
```sql
SELECT name
FROM sqlite_schema
WHERE type = 'trigger';

DROP TRIGGER IF EXISTS sem_estoque;
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Trigger** | gatilho: comandos que o banco roda sozinho num evento |
| **`BEFORE` / `AFTER`** | antes / depois do comando que disparou |
| **`INSTEAD OF`** | no lugar do comando; só em views |
| **`NEW` / `OLD`** | o registro novo / o registro antigo |
| **`WHEN`** | condição para o trigger disparar |
| **`RAISE(ABORT, 'msg')`** | cancela o comando com uma mensagem de erro |
| **Auditoria** | registro do que mudou, quando e como |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Trigger | o banco reage sozinho
Evento | `INSERT`, `UPDATE`, `DELETE` | numa tabela ;; Momento | `BEFORE`, `AFTER` | `INSTEAD OF` em views ;; Ação | entre `BEGIN` e `END` | um ou vários comandos
`NEW` | o registro novo | `INSERT`, `UPDATE` ;; `OLD` | o registro antigo | `UPDATE`, `DELETE` ;; Coluna | `AFTER UPDATE OF preco` | só quando ela muda
```

## A aula em um slide (2/2)
```scheme
= Usos e cuidados | regras garantidas
Estoque | `AFTER INSERT` na venda | baixa sozinho ;; Histórico | `OLD` e `NEW` | auditoria ;; Barrar | `BEFORE` + `RAISE(ABORT)` | com `WHEN`
Invisível | documente | quem lê não vê ;; Restrição antes | `CHECK`, `FOREIGN KEY` | trigger para o resto ;; Apagar | `DROP TRIGGER` | `type = 'trigger'`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:12-20}}

## O coração do exemplo (1/5)
O `.open` grava o banco em `banco/estoque.db`, que abre no editor de SQLite. A tabela dos produtos.
||| >>
{{codigo:1-12}}

## O coração do exemplo (2/5)
As vendas e o histórico de preços.
||| >>
{{codigo:13-18}}

## O coração do exemplo (3/5)
Dois produtos e o trigger que baixa o estoque a cada venda.
||| >>
{{codigo:19-29}}

## O coração do exemplo (4/5)
O trigger que guarda o preço antigo e o novo.
||| >>
{{codigo:31-38}}

## O coração do exemplo (5/5)
Duas vendas e uma mudança de preço disparam os gatilhos.
||| >>
{{codigo:40-44}}

# Exercício
## Parte 1 · Qual trigger?
Para cada regra, diga o momento, o evento e se usa `NEW` ou `OLD`.

- a) guardar numa lixeira todo aluno apagado ___
- b) impedir nota maior que 10 ___
- c) somar 1 ao total de pedidos do cliente a cada pedido ___
- d) registrar a data de cada mudança de e-mail ___
||| >
```sql
CREATE TRIGGER ___
___ ___ ON tabela
BEGIN
  -- NEW ou OLD?
END;
```

## Parte 2 · A lixeira
Crie no vsx o arquivo `lixeira.sql` com `aluno` (`nome`, `turma`) e `lixeira` (`nome`, `turma`).

Crie um trigger que, **depois** de cada `DELETE` em `aluno`, guarde o registro apagado na `lixeira`. Apague dois alunos e mostre a lixeira.
||| >
```term
nome │ turma
─────┼──────
Rui  │ 1B
Edu  │ 1B
2 linha(s)
```

# Desafio
## A nota válida
Crie `notas.sql` com `nota` (`aluno`, `valor`) e um trigger **`BEFORE INSERT`** que barre, com `RAISE(ABORT, ...)`, notas menores que 0 ou maiores que 10.

Insira duas notas válidas, mostre a tabela e, por fim, tente inserir a nota 12.

### Antes de entregar, confira
- [ ] O `WHEN` testa os dois limites, e a nota 12 não entrou?
||| >
```term
aluno │ valor
──────┼──────
Ana   │   9.5
Rui   │     7
2 linha(s)
Erro na linha 21: A nota
deve ficar entre 0 e 10
```

{{proxima}}
