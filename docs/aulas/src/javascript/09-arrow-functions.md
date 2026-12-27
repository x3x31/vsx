---
aula: 09
titulo: Arrow Functions
sub: O jeito curto de escrever funções: a seta =>, o return implícito e quando preferir cada forma.
exemplo: academia.js
roda: sim
espera: IMC: 22\.9[\s\S]*Faixa: peso normal[\s\S]*16 42[\s\S]*Mesmo valor\? true
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Guardar uma função numa variável.
2. Escrever **arrow functions** com a seta `=>`.
3. Usar o **return implícito** em funções de uma expressão.
4. Escolher entre `function` e arrow function.

# Explicação
## Função guardada numa variável
Em JavaScript, uma função também é um **valor**: dá para guardá-la numa variável, como um número ou um texto.

Uma função escrita assim, sem nome próprio, se chama **função anônima**. Ela é chamada pelo nome da variável.
|||
```javascript
// a função vai para a const
const dobro = function (n) {
  return n * 2;
};

console.log(dobro(5));
// mostra: 10
```

> [!tip] Repare no ponto e vírgula
> A linha toda é uma atribuição: termina com `;` depois do `}`.

## A seta =>
A **arrow function** ("função seta") é um jeito mais curto de escrever uma função anônima.

Sai a palavra `function`; entre os parâmetros e o corpo entra a **seta** `=>`, um sinal de igual seguido de maior.
||| >
```javascript
// tradicional
const somaA = function (a, b) {
  return a + b;
};

// arrow
const somaB = (a, b) => {
  return a + b;
};
```

## Return implícito
Quando o corpo é **uma expressão só**, dá para tirar as chaves **e** o `return`: o valor da expressão é devolvido sozinho.

Isso se chama **return implícito**: o `return` existe, mas não aparece escrito.
||| >
```javascript
// com chaves: precisa de return
const area = (b, h) => {
  return b * h;
};

// sem chaves: return implícito
const area2 = (b, h) => b * h;

console.log(area2(3, 4));
// mostra: 12
```

## Quantos parênteses?
| Parâmetros | Como escrever |
|---|---|
| nenhum | `() => "oi"` |
| um | `n => n * 2` ou `(n) => n * 2` |
| dois ou mais | `(a, b) => a + b` |
|||
Com **um** parâmetro, os parênteses são opcionais. Muita gente põe sempre, para ficar igual aos outros casos.

```javascript
const hoje = () => "Segunda";
const triplo = n => n * 3;
const media = (a, b) =>
  (a + b) / 2;
```

## O erro das chaves sem return
Com chaves, o corpo vira um **bloco**: o `return` precisa ser escrito.

Esquecer o `return` é o erro mais comum com arrows: a função roda, mas devolve `undefined`.
||| >
```javascript
// ERRADO: chaves sem return
const soma = (a, b) => { a + b };
console.log(soma(2, 3));
// mostra: undefined

// CERTO
const soma2 = (a, b) => a + b;
```

## Arrow como argumento
A arrow brilha quando a função é **passada para outra função**, que vai chamá-la depois.

`setTimeout` é uma função pronta do navegador: ela espera alguns **milissegundos** (mil milissegundos são 1 segundo) e então chama a função recebida.

Você vai ver isso a fundo na Aula 10, de callbacks.
||| >
```javascript
console.log("Preparar...");

setTimeout(() => {
  console.log("Já!");
}, 1000);
```

```term
Preparar...
Já!
```

<p class="muted">O "Já!" aparece depois de 1 segundo.</p>

## function ou arrow?
| Situação | Prefira |
|---|---|
| função curta, de uma expressão | arrow |
| função passada como argumento | arrow |
| função grande, com várias linhas | as duas servem |
| método de objeto que usa `this` | `function` (Aula 32) |
|||
> [!note] Uma diferença de ordem
> Uma `function` declarada pode ser chamada **antes** da linha onde foi escrita. A arrow guardada em `const`, não: o nome só existe depois da linha. Você vai ver o porquê na Aula 11 (hoisting).

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Função anônima** | função sem nome próprio, guardada numa variável ou passada como argumento |
| **Arrow function** | função escrita com a seta: `(a, b) => a + b` |
| **Seta** (`=>`) | separa os parâmetros do corpo da arrow |
| **Return implícito** | sem chaves, o valor da expressão é devolvido sem escrever `return` |
| **setTimeout** | chama uma função depois de um tempo |
| **Milissegundo** | a milésima parte de um segundo: 1000 ms = 1 s |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Arrow functions | funções mais curtas
Seta | parâmetros `=>` corpo | `(a, b) => { }` ;; Return implícito | uma expressão, sem chaves | `(a, b) => a + b` ;; Parênteses | um parâmetro: opcionais | `n => n * 2`
Guardar | a função é um valor | `const dobro = n => n * 2;` ;; Passar | arrow como argumento | `setTimeout(() => { }, 1000)` ;; Escolher | curta: arrow | com `this`: `function`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Chaves sem return | devolve `undefined` | `(a, b) => { a + b }` ;; Antes da linha | a arrow em `const` não existe ainda | Aula 11 ;; Ponto e vírgula | é uma atribuição | `};` no fim
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

> [!tip] Mude e rode de novo
> Troque o peso para **90** e veja a faixa mudar.

## O coração do exemplo (1/4)
{{codigo:4-12}}
||| <
As duas funções fazem a mesma conta.

A arrow fica guardada numa `const`; a seta `=>` fica entre os parâmetros e o corpo.

## O coração do exemplo (2/4)
{{codigo:14-23}}
||| <
Com **uma expressão só**, as chaves e o `return` saem: o valor é devolvido sozinho.

Com um parâmetro, os parênteses podem sair; sem nenhum, ficam vazios.

## O coração do exemplo (3/4)
{{codigo:25-29}}
||| <
O corpo pode continuar nas linhas de baixo.

O ternário encadeado devolve uma das três faixas.

## O coração do exemplo (4/4)
{{codigo:31-38}}
||| <<
As arrows são chamadas como qualquer função: nome e argumentos.

O IMC da função tradicional e o da arrow são iguais: `true`.

# Exercício
## Parte 1 · Reescreva como arrow
Reescreva cada função como arrow function, com return implícito quando der.

```javascript
function triplo(n) {
  return n * 3;
}
function ola() {
  return "Olá!";
}
function maior(a, b) {
  return a > b ? a : b;
}
```
|||
Depois, responda: o que mostra cada linha?

```javascript
const f = x => x + 1;
const g = (x) => { x * 2 };
console.log(f(4));
console.log(g(4));
```

## Parte 2 · Mensalidade da academia
Crie no vsx o arquivo `mensalidade.js` só com arrow functions:

1. `desconto(meses)`: devolve 15 para 12 meses ou mais, 10 para 6 ou mais e 0 para os outros;
2. `total(preco, meses)`: devolve o preço vezes os meses, já com o desconto;
3. mostre o total de um plano de **12 meses** a R$ 90.
|||
```term
Plano de 12 meses
Desconto: 15%
Total: R$ 918.00
```
<p class="muted">Um jeito possível de a tela ficar.</p>

> [!tip] Dica
> Uma arrow pode chamar outra: `total` usa `desconto`.

# Desafio
## Quatro arrows com defeito
Cada linha tem um erro. Descubra o que acontece ao chamar cada função e corrija.

```javascript
const a = (n) => { n * n };
const b = n, m => n + m;
const c = () => return 5;
const d = (x) =>
  { valor: x };
```
|||
### Antes de entregar, confira
- [ ] Com chaves, escrevi o `return`?
- [ ] Dois parâmetros ou mais estão entre parênteses?

> [!tip] Na letra d
> As chaves foram entendidas como bloco, não como objeto. Pesquise como uma arrow devolve um objeto (Aula 16).

{{proxima}}
