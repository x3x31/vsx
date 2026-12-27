---
aula: 16
titulo: Tratamento de exceções
sub: Avisar que algo deu errado com throw e tratar o problema com try, catch e finally, sem derrubar o programa.
exemplo: saque.ts
roda: sim
espera: Saque de 100: ok\nSaldo: R\$ 50\.00\nNegado: faltam R\$ 30\nSaldo: R\$ 50\.00\nErro: valor inválido: -5\nSaldo: R\$ 50\.00
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **exceção** e quando ela acontece.
2. **Lançar** exceções com `throw` e **tratar** com `try` e `catch`.
3. Usar **`finally`** para o que precisa rodar sempre.
4. Criar **classes de erro próprias** e separá-las com `instanceof`.

# Explicação
## Quando algo dá errado
Uma **exceção** é um **aviso de problema** que interrompe o caminho normal do programa: um saque maior que o saldo, um arquivo que não existe, uma idade negativa.

Se ninguém tratar o aviso, o programa **para** ali: as linhas seguintes não rodam. No vsx, o console mostra o erro e a linha onde ele foi lançado.
||| >
```typescript
console.log("antes");
const x: number = 5;
if (x > 2) {
  throw new Error("valor alto");
}
console.log("depois");
```
```term
antes
Erro (a.ts, linha 4): valor alto
```

## Lançar: throw
**`throw`** (lançar) dispara a exceção. O que se lança é um objeto da classe **`Error`**, criado com uma **mensagem** que explica o problema.

Depois do `throw`, o método **para na hora**: nada abaixo dele roda. Por isso o saldo só muda se as conferências passarem.

O objeto `Error` tem `message` (a mensagem) e `name` (o tipo do erro).
||| >>
```typescript
class Conta {
  constructor(private saldo: number) {}

  sacar(v: number): void {
    if (v > this.saldo) {
      throw new Error("sem saldo");
    }
    this.saldo -= v;
  }
}
```

## Tratar: try e catch
O bloco **`try`** (tentar) envolve o código que **pode** lançar. Se nada der errado, o `catch` é pulado.

Se algo for lançado, o programa **pula** para o **`catch`** (pegar), que recebe o erro na variável `e`. Depois do `catch`, o programa **continua** normalmente.
||| >
```typescript
const c = new Conta(50);
try {
  c.sacar(80);
  console.log("sacou");   // pulada
} catch (e) {
  console.log("Problema:", e);
}
console.log("segue o programa");
```
```term
Problema: Error: sem saldo
segue o programa
```

## O tipo do erro no catch
Qualquer coisa pode ser lançada, até um texto. Por isso, no TypeScript, o `e` do `catch` tem o tipo **`unknown`** (desconhecido): antes de usar `e.message`, é preciso **conferir** o que ele é.

`e instanceof Error` confere se o objeto é um `Error`. Dentro do `if`, o compilador já deixa usar `e.message`.
||| >
```typescript
try {
  c.sacar(80);
} catch (e) {
  console.log(e.message);  // recusado
  if (e instanceof Error) {
    console.log(e.message);  // ok
  }
}
```
```term
error TS18046: 'e' is of type
'unknown'.
```

## finally: roda sempre
O bloco **`finally`** (por fim) roda **sempre**: depois do `try`, se deu certo, ou depois do `catch`, se deu errado.

Use para o que precisa acontecer de qualquer jeito: mostrar o saldo, fechar um arquivo, esconder o "carregando".
||| >
```typescript
try {
  c.sacar(20);
  console.log("ok");
} catch (e) {
  console.log("negado");
} finally {
  console.log("fim da operação");
}
```
```term
ok
fim da operação
```

## Erros próprios
Uma classe pode **estender `Error`** e virar um tipo de erro do seu sistema: `SemSaldo`, `ValorInvalido`.

O construtor chama **`super(mensagem)`** e dá um `name`. A classe pode ter atributos a mais, como quanto falta.

Uma mãe comum, como `ErroCaixa`, junta todos os erros do caixa numa **família**.
||| >
```typescript
class ErroCaixa extends Error {}

class SemSaldo extends ErroCaixa {
  constructor(public falta: number) {
    super(`faltam R$ ${falta}`);
    this.name = "SemSaldo";
  }
}
```

## Separar com instanceof
Com classes próprias, o `catch` **separa** os erros com `instanceof`, do mais específico ao mais geral.

O que não for do seu sistema não deve ser escondido: **relance** com `throw e`, para quem estiver acima tratar, ou para o programa mostrar o erro.
||| >
```typescript
try {
  conta.sacar(v);
} catch (e) {
  if (e instanceof SemSaldo) {
    console.log("Falta", e.falta);
  } else if (e instanceof ErroCaixa) {
    console.log("Erro:", e.message);
  } else {
    throw e;   // repassa
  }
}
```

## Quando lançar
Lance uma exceção quando o método **não consegue** cumprir o que promete: valor inválido no construtor, saque sem saldo, arquivo ausente.

Não use exceção para o caminho **normal**: procurar e não achar costuma ser só `undefined`. E nunca deixe um `catch` **vazio**: ele esconde o problema.
||| >
| Situação | Faça |
|---|---|
| dado inválido | `throw` no método |
| não achou na busca | devolva `undefined` |
| sabe resolver | `catch` e trate |
| não sabe resolver | deixe subir ou `throw e` |
| `catch {}` vazio | nunca |

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Exceção** | aviso de problema que interrompe o caminho normal |
| **`throw`** | lança a exceção; o método para ali |
| **`try`** | bloco que pode lançar |
| **`catch`** | bloco que trata o erro lançado |
| **`finally`** | bloco que roda sempre, com ou sem erro |
| **`Error`** | a classe dos erros: `message` e `name` |
| **`unknown`** | tipo desconhecido: confira antes de usar |
| **Relançar** | `throw e`: passar adiante o que não sabe tratar |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Exceções | avisos de problema
Lançar | `throw new Error("...")` | o método para ;; Tratar | `try { } catch (e) { }` | o programa segue ;; Sempre | `finally { }` | com ou sem erro
Erro próprio | `class SemSaldo extends Error` | `super(msg)` ;; Separar | `e instanceof SemSaldo` | do específico ao geral ;; Não é seu | `throw e` | repassa
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
`e.message` direto | `e` é `unknown` | confira com `instanceof` ;; `catch` vazio | esconde o erro | trate ou repasse ;; Busca sem resultado | não é exceção | devolva `undefined`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/9)
Uma família de erros: `ErroCaixa` é a mãe; `SemSaldo` guarda quanto falta.
||| >>
{{codigo:4-12}}

## O coração do exemplo (2/9)
`ValorInvalido` também é um `ErroCaixa`.
||| >>
{{codigo:14-19}}

## O coração do exemplo (3/9)
A conta guarda o saldo, privado.
||| >>
{{codigo:21-25}}

## O coração do exemplo (4/9)
`sacar` lança antes de mexer no saldo: só tira se tudo passou.
||| >>
{{codigo:27-36}}

## O coração do exemplo (5/9)
O extrato mostra o saldo com duas casas.
||| >>
{{codigo:38-44}}

## O coração do exemplo (6/9)
`try` tenta o saque. Se ele lançar, a linha do "ok" é pulada.
||| >>
{{codigo:46-49}}

## O coração do exemplo (7/9)
`catch` separa os erros, do mais específico ao mais geral, e repassa o resto.
||| >>
{{codigo:50-57}}

## O coração do exemplo (8/9)
`finally` mostra o saldo, com ou sem erro.
||| >>
{{codigo:58-61}}

## O coração do exemplo (9/9)
Um saque dá certo; dois são recusados, e o programa vai até o fim.
||| >>
{{codigo:63-65}}

# Exercício
## Parte 1 · O que aparece?
Escreva **em ordem** o que aparece no console.

- a) `teste(4)` ___
- b) `teste(0)` ___
- c) `teste(-1)` ___
- d) sem o `finally`, o que mudaria? ___
||| >>
```typescript
function teste(n: number) {
  try {
    if (n < 0) throw "negativo";
    if (n === 0) throw new Error("0");
    console.log(10 / n);
  } catch (e) {
    if (e instanceof Error) {
      console.log("E:", e.message);
    } else console.log("outro");
  } finally { console.log("fim"); }
}
```

## Parte 2 · Idade válida
Crie no vsx o arquivo `idade.ts`. A classe `Pessoa` tem um **setter** `idade` que lança **`IdadeInvalida`** (filha de `Error`) fora de 0 a 130.

1. Tente pôr as idades 30, -2 e 200 numa pessoa, cada uma num `try`.
2. No fim, mostre que a idade continua a última válida.
||| >
```term
Ana: 30 anos
Erro: idade -2 fora de 0 a 130
Erro: idade 200 fora de 0 a 130
Ana continua com 30 anos
```

# Desafio
## Reservas do hotel
`reservar(quarto, noites)` lança `QuartoInexistente`, `QuartoOcupado` ou `NoitesInvalidas`, filhas de `ErroReserva`.

Faça os pedidos num laço: `catch` mostra a mensagem e `finally` conta as tentativas.

### Antes de entregar, confira
- [ ] O `catch` relança o que não é `ErroReserva`?
- [ ] O quarto só fica ocupado se nada foi lançado?
||| >
```term
101: reservado por 2 noites
101: já está ocupado
999: não existe
102: noites inválidas (0)
102: reservado por 3 noites
Tentativas: 5, reservas: 2
```

{{proxima}}
