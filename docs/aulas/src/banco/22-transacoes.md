---
aula: 22
titulo: "Transações: BEGIN, COMMIT e ROLLBACK"
sub: Agrupar vários comandos para que aconteçam todos juntos ou nenhum, como numa transferência entre contas.
exemplo: banco.sql
roda: sim
espera: BEGIN: feito\nUPDATE: 1 linha\(s\)\nUPDATE: 1 linha\(s\)\nCOMMIT: feito\nnome │ saldo\n─+┼─+\nAna  │   300\nRui  │   300[\s\S]*contas\n─+\n     0\n1 linha\(s\)\nROLLBACK: feito\ncontas\n─+\n     2
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **transação** e por que ela é **"tudo ou nada"**.
2. Usar **`BEGIN`**, **`COMMIT`** e **`ROLLBACK`** para confirmar ou desfazer um grupo de comandos.
3. Conhecer as quatro garantias **ACID**.
4. Saber o que acontece com a transação quando um comando **dá erro**, no vsx e no SQLite.

# Explicação
## O problema: a transferência pela metade
Uma transferência de R$ 200 da Ana para o Rui são **dois** comandos: tirar da Ana e pôr no Rui.

E se a luz acabar **entre** os dois? A Ana perdeu R$ 200 e o Rui não recebeu: o dinheiro **sumiu**. Os dois comandos precisam acontecer **juntos**, ou **nenhum** deles.
||| >>
```sql
-- 1. tira da Ana
UPDATE conta SET saldo = saldo - 200
WHERE nome = 'Ana';
-- !! a luz acaba aqui...
-- 2. põe no Rui: nunca roda
UPDATE conta SET saldo = saldo + 200
WHERE nome = 'Rui';
```

## Transação: tudo ou nada
Uma **transação** é um grupo de comandos tratado como **um só**: ou todos ficam gravados, ou nenhum fica.

- **`BEGIN`** (começar) abre a transação;
- **`COMMIT`** (confirmar) grava tudo de uma vez;
- **`ROLLBACK`** (voltar) desfaz tudo o que foi feito desde o `BEGIN`.

Até o `COMMIT`, as mudanças são **provisórias**.
||| >
| Comando | O que faz |
|---|---|
| `BEGIN` | abre a transação |
| `COMMIT` | grava todas as mudanças |
| `ROLLBACK` | desfaz todas as mudanças |
| `BEGIN TRANSACTION` | o mesmo que `BEGIN` |

## COMMIT: confirmar
Entre o `BEGIN` e o `COMMIT`, os dois `UPDATE` ficam juntos. Se algo der errado no meio, nada é gravado; com o `COMMIT`, os dois valem.

O total de dinheiro continua R$ 600: a Ana ficou com 300 e o Rui com 300.
||| >>
```sql
BEGIN;
UPDATE conta SET saldo = saldo - 200
WHERE nome = 'Ana';
UPDATE conta SET saldo = saldo + 200
WHERE nome = 'Rui';
COMMIT;
SELECT nome, saldo FROM conta;
```
```term
nome │ saldo
─────┼──────
Ana  │   300
Rui  │   300
```

## ROLLBACK: desfazer
Na transação, o `DELETE` apagou **tudo**: a contagem dá 0.

O **`ROLLBACK`** desfaz tudo desde o `BEGIN`: as duas contas **voltam**. É a rede de segurança para testar um comando perigoso.
||| >>
```sql
BEGIN;
DELETE FROM conta;
SELECT COUNT(*) AS contas FROM conta;
ROLLBACK;
SELECT COUNT(*) AS contas FROM conta;
```
```term
contas
──────
     0
contas
──────
     2
```

## Sem BEGIN, cada comando é uma transação
Sem `BEGIN`, o SQLite trata **cada comando** como uma transação sozinha, e já grava no fim dele: é o **autocommit** (confirmação automática).

Por isso um `UPDATE` comum não precisa de `COMMIT`. O `BEGIN` só é necessário quando **vários** comandos precisam ficar juntos.
||| >
| Situação | Quando grava |
|---|---|
| sem `BEGIN` | no fim de cada comando |
| com `BEGIN` | só no `COMMIT` |
| `ROLLBACK` | nunca: desfaz |

## ACID: as quatro garantias
As transações dos bancos seguem quatro garantias, conhecidas pela sigla **ACID**:

- **Atomicidade**: tudo ou nada, como um átomo que não se divide;
- **Consistência**: as regras (`CHECK`, chaves) são sempre respeitadas;
- **Isolamento**: quem está de fora não vê as mudanças provisórias;
- **Durabilidade**: depois do `COMMIT`, a mudança não se perde, nem se a luz acabar.
||| >
| Letra | Garantia | Na transferência |
|---|---|---|
| **A** | atomicidade | os 2 `UPDATE` ou nenhum |
| **C** | consistência | saldo nunca negativo |
| **I** | isolamento | ninguém vê pela metade |
| **D** | durabilidade | gravado é gravado |

## E se um comando der erro?
A regra `CHECK (saldo >= 0)` não deixa o saldo ficar negativo. Tirar R$ 600 de quem tem 300 dá **erro**, e esse comando **não acontece**.

Mas a transação **continua aberta**: as mudanças anteriores a ela ainda esperam um `COMMIT` ou um `ROLLBACK`. O certo, depois do erro, é dar **`ROLLBACK`**.
||| >>
```sql
BEGIN;
UPDATE conta SET saldo = saldo + 600
WHERE nome = 'Rui';
UPDATE conta SET saldo = saldo - 600
WHERE nome = 'Ana';
-- erro: CHECK constraint failed
ROLLBACK; -- desfaz o +600 do Rui
```

## Transações no vsx
No **editor de SQLite** do vsx, um script que termina com a transação **aberta** mostra o aviso **"Há uma transação aberta"**, e o banco **não é guardado** no projeto até você executar `COMMIT` ou `ROLLBACK`.

Ao fechar o banco com a transação aberta, o vsx pergunta antes: sem `COMMIT`, as mudanças dela se perdem.
||| >
| No editor de SQLite | O que acontece |
|---|---|
| script sem `BEGIN` | grava no projeto ao executar |
| `BEGIN` sem `COMMIT` | aviso e nada guardado |
| `COMMIT` | guarda no projeto |
| fechar aberta | pergunta antes |

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Transação** | grupo de comandos tratado como um só: tudo ou nada |
| **`BEGIN`** | começar: abre a transação |
| **`COMMIT`** | confirmar: grava as mudanças |
| **`ROLLBACK`** | voltar: desfaz as mudanças desde o `BEGIN` |
| **Autocommit** | sem `BEGIN`, cada comando grava sozinho |
| **ACID** | atomicidade, consistência, isolamento, durabilidade |
| **Provisório** | mudança feita, mas ainda não confirmada |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Transação | tudo ou nada
Problema | 2 comandos, falha no meio | dinheiro some ;; `BEGIN` | abre | mudanças provisórias ;; `COMMIT` | grava tudo | de uma vez
`ROLLBACK` | desfaz tudo | desde o `BEGIN` ;; Autocommit | sem `BEGIN` | cada comando grava ;; Uso | comando perigoso | teste e desfaça
```

## A aula em um slide (2/2)
```scheme
= ACID e erros | as garantias
A | atomicidade | tudo ou nada ;; C | consistência | regras respeitadas ;; I e D | isolamento e durabilidade | ninguém vê, nada se perde
Erro no meio | o comando não acontece | a transação fica aberta ;; Depois do erro | `ROLLBACK` | desfaz o resto ;; No vsx | aviso de transação aberta | guarda só no `COMMIT`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:4-12}}

## O coração do exemplo (1/3)
O `.open` grava o banco em `banco/contas.db`, que abre no editor de SQLite. O `CHECK` não deixa saldo negativo.
||| >>
{{codigo:1-11}}

## O coração do exemplo (2/3)
A transferência entre o `BEGIN` e o `COMMIT`.
||| >>
{{codigo:13-20}}

## O coração do exemplo (3/3)
Um `DELETE` provisório, desfeito pelo `ROLLBACK`.
||| >>
{{codigo:22-27}}

# Exercício
## Parte 1 · O que fica gravado?
Ana e Rui começam com 300. Diga os saldos no fim.

- a) `BEGIN`; Ana − 50; `COMMIT` ___
- b) `BEGIN`; Ana − 50; `ROLLBACK` ___
- c) Ana − 50; `ROLLBACK`, sem `BEGIN` ___
- d) `BEGIN`; Rui + 50; Ana − 50; `COMMIT` ___
||| >
```sql
BEGIN;
UPDATE conta
SET saldo = saldo - 50
WHERE nome = 'Ana';
COMMIT; -- ou ROLLBACK
```

## Parte 2 · O estoque
Crie no vsx o arquivo `estoque.sql` com `produto` (`nome`, `qtd`) e `movimento` (`produto`, `qtd`).

1. Numa transação, registre a **venda** de 3 canetas: diminua o estoque **e** grave o movimento; confirme.
2. Numa outra, apague todos os movimentos, confira a contagem e desfaça.
||| >
```term
nome   │ qtd
───────┼────
Caneta │  17
Lápis  │  30
2 linha(s)
movimentos
──────────
         0
1 linha(s)
movimentos
──────────
         1
1 linha(s)
```

# Desafio
## A reserva de assentos
Crie `reserva.sql` com `assento` (`numero`, `livre` 0 ou 1) e `reserva` (`numero`, `cliente`).

Numa transação, reserve os assentos 3 e 4 para a Lia: marque os dois como ocupados **e** grave as duas reservas, e confirme. Mostre os assentos livres no fim.

### Antes de entregar, confira
- [ ] Os quatro comandos estão entre um `BEGIN` e um `COMMIT`?
||| >
```term
numero
──────
     1
     2
     5
3 linha(s)
```

{{proxima}}
