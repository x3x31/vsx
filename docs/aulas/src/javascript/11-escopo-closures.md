---
aula: 11
titulo: Escopo, hoisting e closures
sub: Onde cada variável existe, o que o JavaScript "sobe" antes de rodar e funções que lembram as variáveis de fora.
exemplo: placar.js
roda: sim
espera: ===== Interclasse =====\nundefined\n42\nErro: ReferenceError\nAzul: 1\nAzul: 2\nVerde: 1\nAzul: 3
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Dizer onde uma variável existe: escopo **global**, de **função** e de **bloco**.
2. Prever o que acontece quando dois escopos usam o **mesmo nome**.
3. Explicar o **hoisting** de `function`, `var`, `let` e `const`.
4. Criar uma **closure**: uma função que lembra as variáveis de fora.

# Explicação
## Escopo: onde a variável existe
Na Aula 01 você viu que **escopo** é a parte do programa onde uma variável existe.

Existem três escopos:

- **global**: fora de qualquer função ou bloco; vale no arquivo todo;
- **de função**: dentro de uma função;
- **de bloco**: dentro de `{ }`, como num `if` ou num `for`.
||| >
```javascript
const escola = "vsx";      // global

function aula() {
  const sala = 12;         // função
  if (sala > 10) {
    const andar = 2;       // bloco
    console.log(escola, sala, andar);
  }
}
```

## Quem enxerga quem
Um escopo de **dentro** enxerga as variáveis dos escopos de **fora**.

O de **fora** não enxerga as de dentro: quando a função termina, as variáveis locais somem.

> [!tip] Regra da janela
> De dentro de casa você vê a rua; da rua, não vê o que tem dentro.
||| >
```javascript
const taxa = 5;

function total(preco) {
  // a função vê taxa, de fora
  const soma = preco + taxa;
  return soma;
}

console.log(total(20));  // 25
console.log(typeof soma);
// mostra: undefined
```

## Bloco: let e const ficam, var escapa
`let` e `const` respeitam o bloco: nascem e morrem dentro das `{ }`.

`var` só respeita a **função**: dentro de um `if` ou `for`, ele escapa para fora do bloco. É mais um motivo para evitar o `var`.
||| >
```javascript
for (let i = 0; i < 2; i++) { }
console.log(typeof i);
// mostra: undefined

for (var j = 0; j < 2; j++) { }
console.log(j);
// mostra: 2: o var escapou
```

## O mesmo nome em dois escopos
Uma variável de dentro pode ter o **mesmo nome** de uma de fora. Dentro, vale a **mais próxima**: a de dentro "faz sombra" na de fora.

Isso se chama **sombreamento** (*shadowing*). Funciona, mas confunde: prefira nomes diferentes.
||| >
```javascript
const cor = "azul";

function pintar() {
  const cor = "verde";  // sombra
  console.log(cor);     // verde
}

pintar();
console.log(cor);       // azul
```

## Hoisting: o que sobe
Antes de rodar, o JavaScript lê o arquivo e registra as declarações. É como se elas **subissem** para o topo: isso se chama **hoisting** ("içamento").

Uma `function` declarada sobe **inteira**: dá para chamar antes da linha onde ela foi escrita.
||| >
```javascript
// chamada antes da declaração
console.log(somar(2, 3));
// mostra: 5

function somar(a, b) {
  return a + b;
}
```

## Hoisting de var, let e const
| Declaração | Antes da linha |
|---|---|
| `function nome() {}` | já pode ser chamada |
| `var x = 1` | existe, mas vale `undefined` |
| `let` e `const` | **erro**: `ReferenceError` |
| arrow em `const` | **erro**, como toda `const` |
||| <
O trecho antes da declaração de um `let` ou `const`, onde o nome existe mas não pode ser usado, se chama **zona morta temporal**.

```javascript
console.log(a);
// undefined
var a = 1;

console.log(b);
// ReferenceError
let b = 2;
```

## Closure: a função que lembra
Uma função criada **dentro** de outra continua enxergando as variáveis da função de fora, **mesmo depois** que a de fora terminou.

Essa função, junto com as variáveis que ela lembra, se chama **closure** ("fechamento").
||| >
```javascript
function saudacao(nome) {
  return () => {
    console.log(`Oi, ${nome}!`);
  };
}

const oiAna = saudacao("Ana");
// saudacao já terminou, mas...
oiAna();
// mostra: Oi, Ana!
```

## Para que serve uma closure
Com closure, uma variável fica **guardada e protegida**: só a função de dentro consegue mexer nela.

Cada chamada da função de fora cria **variáveis novas**: os contadores ao lado não se misturam.
||| >
```javascript
function contador() {
  let n = 0;
  return () => ++n;
}

const a = contador();
const b = contador();
console.log(a(), a(), b());
// mostra: 1 2 1
```

<p class="muted"><code>++n</code> soma 1 antes de devolver; <code>n++</code> devolveria o valor antigo.</p>

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Escopo global** | fora de funções e blocos: vale no arquivo todo |
| **Escopo de função** | dentro de uma função: some quando ela termina |
| **Escopo de bloco** | dentro de `{ }`: vale para `let` e `const` |
| **Variável local** | variável criada dentro de uma função ou bloco |
| **Sombreamento** | variável de dentro com o mesmo nome de uma de fora |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Hoisting** | as declarações são registradas antes de o código rodar |
| **Zona morta temporal** | antes da linha do `let`/`const`: o nome existe, mas dá erro |
| **ReferenceError** | erro de nome que não pode ser usado |
| **Closure** | função que lembra as variáveis do lugar onde nasceu |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Escopo e closures | onde as variáveis existem
Global | o arquivo todo | `const escola` ;; De função | só dentro da função | some no fim ;; De bloco | só dentro de `{ }` | `let` e `const`
Dentro vê fora | fora não vê dentro | regra da janela ;; Hoisting | declarações sobem | `function` já funciona antes ;; Closure | a função lembra | contador protegido
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
var | escapa do bloco e vale `undefined` antes | prefira `let` e `const` ;; Mesmo nome | a de dentro faz sombra | use nomes diferentes ;; let antes da linha | `ReferenceError` | declare primeiro
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/5)
`campeonato` é **global**: a função `titulo` consegue ler.

`linha` é **local**: nasceu dentro da função e só existe lá. Fora, `typeof linha` responde `undefined`.
||| >>
{{codigo:4-13}}

## O coração do exemplo (2/5)
`dobro` é chamada **antes** da linha onde foi declarada, e funciona.

As declarações `function` sobem para o topo: é o **hoisting**.
||| >
{{codigo:15-20}}

## O coração do exemplo (3/5)
Com `let`, usar o nome antes da linha da declaração dá `ReferenceError`.

O `try` pega o erro sem parar o programa, e `erro.name` mostra o **tipo** do erro.
||| >
{{codigo:22-28}}

## O coração do exemplo (4/5)
`criarPlacar` devolve uma arrow que usa `pontos` e `time`, variáveis da função de fora.

Mesmo depois de `criarPlacar` terminar, a arrow **lembra** essas variáveis: é uma **closure**.
||| >
{{codigo:30-38}}

## O coração do exemplo (5/5)
Cada chamada de `criarPlacar` cria um `pontos` novo.

O azul e o verde contam **separados**: o azul chega a 3, o verde fica em 1.
||| >
{{codigo:40-45}}

# Exercício
## Parte 1 · O que aparece?
Sem rodar, escreva o que cada `console.log` mostra, ou se dá erro.

> [!tip] Siga os escopos
> Para cada nome, procure a declaração **mais próxima**, de dentro para fora.
||| >
```javascript
let x = 1;
function f() {
  let x = 2;
  if (true) {
    let x = 3;
    console.log(x);   // a)
  }
  console.log(x);     // b)
}
f();
console.log(x);       // c)
console.log(g());     // d)
function g() { return "g"; }
```

## Parte 2 · Cofrinho
Crie no vsx o arquivo `cofrinho.js` com a função `criarCofrinho(dono)`. Ela guarda um `saldo` que começa em 0 e devolve uma função `depositar(valor)`, que soma ao saldo e devolve uma frase com o total.

Crie dois cofrinhos e mostre que cada um guarda o **seu** saldo.
||| >
```term
Rafa: R$ 10
Rafa: R$ 25
Bia: R$ 5
```
<p class="muted">Um jeito possível de a tela ficar.</p>

> [!tip] Dica
> É o placar do exemplo, somando `valor` em vez de 1.

# Desafio
## O laço das três funções
Leia o código e responda: o que aparece com `var`? E se trocar `var` por `let`? Rode as duas versões no vsx e explique a diferença usando **escopo de bloco** e **closure**.

### Antes de entregar, confira
- [ ] Sei dizer em que escopo nasceu cada variável?
- [ ] Usei `let` e `const`, nunca `var`?
||| >
```javascript
const funcoes = [];
for (var i = 1; i <= 3; i++) {
  funcoes.push(() => i);
}
console.log(funcoes[0]());
console.log(funcoes[1]());
console.log(funcoes[2]());
```

<p class="muted"><code>push</code> coloca a função numa lista (Aula 13); <code>funcoes[0]</code> é a primeira.</p>

{{proxima}}
