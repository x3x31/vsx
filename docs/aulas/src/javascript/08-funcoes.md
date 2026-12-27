---
aula: 08
titulo: Funções tradicionais, parâmetros e retorno
sub: Dar nome a um pedaço de código, chamar quantas vezes quiser e receber um resultado de volta.
exemplo: pizzaria.js
roda: sim
espera: Com desconto: R\$ 36[\s\S]*Caixa: R\$ 81[\s\S]*undefined
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Declarar uma função com **`function`** e chamá-la pelo nome.
2. Diferenciar **parâmetros** de **argumentos**.
3. Devolver um resultado com **`return`** e usar o valor devolvido.
4. Dar um **valor padrão** a um parâmetro.

# Explicação
## Por que usar funções
Uma **função** é um pedaço de código com **nome**. Ela é escrita uma vez e pode ser usada quantas vezes for preciso.

Com funções, o programa fica **dividido em partes** com nomes que explicam o que fazem. Para mudar uma regra, muda-se num lugar só.

Você já usou funções prontas: `console.log`, `prompt` e `Number`.
|||
```javascript
// sem função: o mesmo código
// repetido em cada lugar
console.log("-----------");
console.log("Placar");
console.log("-----------");

// com função: escreve uma vez
function titulo() {
  console.log("-----------");
  console.log("Placar");
  console.log("-----------");
}
```

## Declarar e chamar
**Declarar** é criar a função: a palavra `function`, o nome, os parênteses e o **corpo** entre `{ }`.

**Chamar** é mandar a função rodar: o nome seguido de `( )`. Sem os parênteses, ela não roda.

Declarar sozinho **não roda** nada: a função espera ser chamada.
|||
```javascript
function apito() {
  console.log("Priiii!");
}

apito();   // roda o corpo
apito();   // chama de novo
```

```term
Priiii!
Priiii!
```

## Parâmetros e argumentos
**Parâmetro** é a variável que a função recebe, escrita entre os parênteses da **declaração**.

**Argumento** é o valor mandado na **chamada**. Na chamada, cada argumento vai para o parâmetro da mesma posição.
||| >>
```javascript
function boasVindas(nome, turma) {
  console.log(`Oi, ${nome} (${turma})`);
}

boasVindas("Rafa", "2º A");
boasVindas("Bia", "3º B");
```

```term
Oi, Rafa (2º A)
Oi, Bia (3º B)
```

## return: devolver um valor
**`return`** devolve um valor para **quem chamou**. A chamada "vira" esse valor: dá para guardar numa variável ou usar numa conta.

Uma função que devolve não precisa mostrar nada: quem chamou decide o que fazer com o resultado.
||| >
```javascript
function dobro(n) {
  return n * 2;
}

const x = dobro(4);      // 8
console.log(dobro(x));   // 16
console.log(dobro(3) + 1);
// mostra: 7
```

## O return encerra a função
Quando o `return` roda, a função **termina na hora**: as linhas depois dele não rodam.

Por isso, dá para ter vários `return`, um em cada caminho de um `if`.
||| >
```javascript
function situacao(nota) {
  if (nota >= 6) {
    return "aprovado";
  }
  return "recuperação";
}

console.log(situacao(8));
// mostra: aprovado
```

## Mostrar ou devolver?
| A função | Exemplo | Resultado da chamada |
|---|---|---|
| só **mostra** | `console.log` dentro | `undefined` |
| **devolve** | `return valor` | o valor |
|||
Sem `return`, a função devolve **`undefined`**.

Prefira funções que **devolvem**: o resultado pode ser mostrado, guardado ou usado em outra conta.
```javascript
function mostra(n) {
  console.log(n * 2);
}
const r = mostra(5); // 10
console.log(r); // undefined
```

## Valor padrão
Se a chamada não mandar um argumento, o parâmetro fica `undefined`.

Com um **valor padrão** (`= valor` no parâmetro), ele vale esse valor quando falta o argumento.
||| >
```javascript
function gorjeta(conta, pct = 10) {
  return conta * pct / 100;
}

gorjeta(50);       // 5: usou 10
gorjeta(50, 20);   // 10: usou 20
```

## Nomes e tamanho das funções
Dê nomes com **verbo** que digam o que a função faz: `calcularMedia`, `mostrarPlacar`, `ehPar`.

Uma função boa faz **uma tarefa só**. Se o nome precisa de "e" (`lerEMostrar`), talvez sejam duas funções.
|||
```javascript
function ehPar(n) {
  return n % 2 === 0;
}

function calcularMedia(a, b) {
  return (a + b) / 2;
}
```

> [!tip] Nome em camelCase
> Como as variáveis da Aula 01.

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Função** | pedaço de código com nome que pode ser chamado várias vezes |
| **Declarar** | criar a função com `function`, nome, parâmetros e corpo |
| **Corpo** | as linhas da função, entre `{ }` |
| **Chamar** | mandar a função rodar: `nome()` |
| **Parâmetro** | variável da declaração que recebe um valor |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Argumento** | valor mandado na chamada |
| **return** | devolve um valor para quem chamou e encerra a função |
| **Valor devolvido** | o resultado da chamada: o que veio do `return` |
| **undefined** | o que a função devolve quando não tem `return` |
| **Valor padrão** | valor que o parâmetro usa quando falta o argumento |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Funções | código com nome, escrito uma vez
Declarar | `function nome(param) { }` | não roda sozinha ;; Chamar | `nome(argumento)` | roda o corpo ;; return | devolve um valor | e encerra a função
Parâmetro | na declaração | `function dobro(n)` ;; Argumento | na chamada | `dobro(4)` ;; Valor padrão | quando falta o argumento | `pct = 10`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Sem parênteses | `apito` não chama | use `apito()` ;; Sem return | devolve `undefined` | mostrar não é devolver ;; Depois do return | nada roda | o return encerra
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

> [!tip] Mude e rode de novo
> Chame `comDesconto(100, 25)` num `console.log` e veja o padrão ser trocado.

## O coração do exemplo (1/5)
{{codigo:5-8}}
||| <<
`saudar` só **mostra**: recebe o nome no parâmetro `cliente` e escreve a saudação.

Ela não tem `return`: não devolve nada.

## O coração do exemplo (2/5)
{{codigo:10-19}}
||| <
`precoPizza` **devolve** um número com `return`.

O primeiro `return` que acontecer encerra a função: com `"M"`, devolve 40 e nem chega ao `return 50`.

## O coração do exemplo (3/5)
{{codigo:21-25}}
||| <<
`pct = 10` é um **valor padrão**: se a chamada não mandar o segundo argumento, `pct` vale 10.

## O coração do exemplo (4/5)
{{codigo:27-37}}
||| <<
`fecharPedido` junta as outras funções: saúda, busca o preço, aplica o desconto, mostra e devolve o total.

## O coração do exemplo (5/5)
{{codigo:39-45}}
||| <<
Cada chamada manda **argumentos** diferentes e guarda o que voltou. A soma dos totais dá o caixa.

A última linha mostra `undefined`: é o que `saudar` devolve, porque não tem `return`.

# Exercício
## Parte 1 · O que aparece?
```javascript
function f(a, b = 2) {
  return a * b;
}
function g(x) {
  console.log(x + 1);
}
```
|||
Escreva o que cada linha mostra.

- a) `console.log(f(3))` ___
- b) `console.log(f(3, 5))` ___
- c) `console.log(f(f(2)))` ___
- d) `g(4)` ___
- e) `console.log(g(4))` ___
- f) `console.log(f)` sem parênteses: roda a conta? ___

## Parte 2 · Conversor de medidas
Crie no vsx o arquivo `conversor.js` com duas funções que **devolvem** o valor:

1. `paraFahrenheit(c)`: graus Celsius em Fahrenheit, com a fórmula `c * 9 / 5 + 32`;
2. `paraKm(milhas)`: milhas em quilômetros (1 milha = 1.609 km).

Depois, chame as duas e mostre os resultados.
|||
```term
25 °C = 77 °F
10 milhas = 16.09 km
```
<p class="muted">Um jeito possível de a tela ficar.</p>

> [!tip] Dica
> As funções **devolvem**; quem mostra é o `console.log`, do lado de fora.

# Desafio
## Números primos
Um número **primo** só é divisível por 1 e por ele mesmo: 2, 3, 5, 7…

Crie `primos.js` com a função `ehPrimo(n)`, que devolve `true` ou `false`. Depois, use um laço para mostrar os primos de 1 a 30 numa linha só.

> [!tip] Dica
> Dentro de `ehPrimo`, um laço procura um divisor de 2 até `n - 1`. Achou? `return false` na hora.
|||
```term
2 3 5 7 11 13 17 19 23 29
```

### Antes de entregar, confira
- [ ] Minhas funções têm nome com verbo?
- [ ] As funções de cálculo devolvem com `return`?

{{proxima}}
