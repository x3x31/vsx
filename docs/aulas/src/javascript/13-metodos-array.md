---
aula: 13
titulo: Métodos push, pop, shift, unshift, slice e splice
sub: Colocar e tirar elementos no começo, no fim e no meio da lista, e copiar um pedaço sem mexer no original.
exemplo: fila.js
roda: sim
espera: push: Ana Bia Caio Davi Eva\nunshift: Lia Ana Bia Caio Davi Eva\nAtendido: Lia\nDesistiu: Eva[\s\S]*A vez: Ana Bia\nTamanho: 4\nsplice: Ana Gabi Caio Davi
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Colocar elementos no fim e no começo com **`push`** e **`unshift`**.
2. Tirar elementos do fim e do começo com **`pop`** e **`shift`**.
3. Copiar um pedaço do array com **`slice`**.
4. Tirar e colocar elementos no meio com **`splice`**.

# Explicação
## Métodos de array
Um **método** é uma função que pertence a um valor e se chama com **ponto**, como o `toFixed` dos números e o `join` dos arrays.

Os arrays têm métodos para **mudar** a lista sem precisar mexer nos índices na mão.

Alguns métodos **mudam** o array original; outros só **devolvem** um novo valor. Saber a diferença evita muitos erros.
||| >
```javascript
const lista = ["a", "b"];

lista.push("c");   // muda a lista
console.log(lista.length);  // 3

const parte = lista.slice(0, 1);
// não muda: devolve uma cópia
console.log(lista.length);  // 3
```

## push e unshift: entrar
**`push`** ("empurrar") coloca elementos no **fim** do array.

**`unshift`** coloca no **começo**: os outros andam uma posição para a direita.

Os dois aceitam **vários** elementos de uma vez e devolvem o **novo tamanho**.
||| >
```javascript
const fila = ["Ana"];

fila.push("Bia");
fila.push("Caio", "Davi");
fila.unshift("Lia");

console.log(fila.join(" "));
// Lia Ana Bia Caio Davi
```

## pop e shift: sair
**`pop`** tira o **último** elemento; **`shift`** tira o **primeiro**.

Os dois **devolvem** o elemento que saiu: dá para guardá-lo numa variável.

Num array vazio, devolvem `undefined`.
||| >
```javascript
const fila = ["Ana", "Bia", "Caio"];

const primeiro = fila.shift();
const ultimo = fila.pop();

console.log(primeiro);  // Ana
console.log(ultimo);    // Caio
console.log(fila.length);  // 1
```

## Fila e pilha
Com esses métodos, o array vira duas estruturas clássicas da programação:

- **fila**: o primeiro a entrar é o primeiro a sair, como a fila da cantina. Entra com `push`, sai com `shift`;
- **pilha**: o último a entrar é o primeiro a sair, como uma pilha de pratos. Entra com `push`, sai com `pop`.
||| >
```javascript
// pilha: o botão "desfazer"
const acoes = [];
acoes.push("escreveu");
acoes.push("apagou");
acoes.push("colou");

console.log(acoes.pop());
// colou: a última ação
```

## slice: copiar um pedaço
**`slice(inicio, fim)`** ("fatia") devolve um **novo** array com os elementos do índice `inicio` até **antes** do `fim`.

O original **não muda**.

Sem o `fim`, vai até o último. Números negativos contam do fim: `slice(-2)` são os dois últimos.
||| >
```javascript
const t = ["a", "b", "c", "d"];

t.slice(1, 3);   // ["b", "c"]
t.slice(2);      // ["c", "d"]
t.slice(-1);     // ["d"]
console.log(t.length);   // 4
```

## splice: mexer no meio
**`splice(inicio, quantos, ...novos)`** ("emendar") vai até o índice `inicio`, **tira** `quantos` elementos e **coloca** os novos no lugar.

Ele **muda** o original e devolve um array com os que saíram.
||| >
```javascript
const t = ["a", "b", "c", "d"];

t.splice(1, 2);       // tira b e c
// t: a d
t.splice(1, 0, "x");  // só coloca
// t: a x d
t.splice(0, 1, "y");  // troca a
// t: y x d
```

## Muda ou não muda?
| Método | Muda o original? | Devolve |
|---|---|---|
| `push` / `unshift` | sim | o novo tamanho |
| `pop` / `shift` | sim | o elemento que saiu |
| `splice` | sim | os elementos que saíram |
| `slice` | **não** | um array novo |
| `join` | **não** | um texto |
|||
> [!goal] slice ou splice?
> Os nomes se parecem. **slice** (fatia) só **copia**; **splice** (emenda) **corta** a lista original.

> [!tip] Copiar um array inteiro
> `lista.slice()` sem números devolve uma cópia: mexer na cópia não muda a lista.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Método** | função de um valor, chamada com ponto: `lista.push(x)` |
| **push / unshift** | colocam elementos no fim / no começo |
| **pop / shift** | tiram e devolvem o último / o primeiro |
| **slice** | devolve uma cópia de um pedaço, sem mudar o original |
| **splice** | tira e coloca elementos no meio, mudando o original |
| **Fila** | o primeiro a entrar é o primeiro a sair |
| **Pilha** | o último a entrar é o primeiro a sair |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Métodos de array | mudar a lista sem mexer nos índices
push | coloca no fim | `fila.push("Ana")` ;; unshift | coloca no começo | `fila.unshift("Lia")` ;; pop · shift | tiram do fim · do começo | e devolvem quem saiu
slice | copia um pedaço | `t.slice(1, 3)`: até antes do 3 ;; splice | tira e coloca no meio | `t.splice(1, 1)` ;; Fila e pilha | `push` + `shift` · `push` + `pop` | cantina · desfazer
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
slice × splice | slice copia, splice corta | o original muda? ;; O fim do slice | não entra | `slice(0, 2)` dá 2 elementos ;; O que devolvem | push dá o tamanho | não a lista
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
`push` coloca no **fim**: aceita um ou vários elementos.

`unshift` coloca no **começo** e empurra os outros uma posição.
||| >>
{{codigo:4-14}}

## O coração do exemplo (2/4)
`shift` tira o **primeiro** e o devolve: quem foi atendido. `pop` tira o **último**.

Os dois mudam o array e devolvem quem saiu.
||| >
{{codigo:16-23}}

## O coração do exemplo (3/4)
`slice(0, 2)` copia do índice 0 até **antes** do 2: Ana e Bia.

A fila continua com 4: o `slice` não mexe no original.
||| >
{{codigo:25-29}}

## O coração do exemplo (4/4)
`splice(1, 1)` vai ao índice 1 e tira 1 elemento: a Bia.

`splice(1, 0, "Gabi")` vai ao índice 1, não tira nada e coloca a Gabi ali.
||| >>
{{codigo:31-35}}

# Exercício
## Parte 1 · Siga a lista
Escreva como fica o array `p` depois de **cada** linha, e o valor de `x`.

> [!tip] Faça uma tabela
> Uma linha para cada instrução, com o array inteiro escrito.
||| >
```javascript
const p = [10, 20, 30];
p.push(40);
p.unshift(5);
let x = p.pop();
x = p.shift();
p.splice(1, 1, 99, 98);
const q = p.slice(1, 3);
```

<p class="muted">E o array <code>q</code>, como fica?</p>

## Parte 2 · Lista de compras
Crie no vsx o arquivo `compras.js`. Comece com a lista `["arroz", "feijão", "leite"]` e, usando os métodos da aula:

1. acrescente **café** no fim e **pão** no começo;
2. tire o último item e mostre qual foi;
3. troque **feijão** por **macarrão** com `splice`;
4. mostre os dois primeiros itens com `slice` e a lista inteira com `join`.
||| >
```term
Saiu: café
Primeiros: pão, arroz
Lista: pão, arroz, macarrão, leite
```
<p class="muted">Um jeito possível de a tela ficar.</p>

# Desafio
## Botão desfazer
Crie `desfazer.js`. Um texto vai sendo escrito palavra por palavra: cada palavra entra numa **pilha** com `push`.

Depois de escrever "Eu gosto de programar muito", desfaça **duas** vezes com `pop`, guardando as palavras tiradas numa segunda pilha. Então **refaça** uma vez, voltando a última palavra desfeita.

### Antes de entregar, confira
- [ ] Usei `pop` para desfazer e `push` para refazer?
||| >
```term
Eu gosto de programar muito
Desfazer: Eu gosto de
Refazer: Eu gosto de programar
```

> [!tip] Dica
> Refazer é tirar da pilha de desfeitas (`pop`) e devolver para o texto (`push`).

{{proxima}}
