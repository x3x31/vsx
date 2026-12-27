---
aula: 14
titulo: Métodos forEach, map, filter e reduce
sub: Percorrer, transformar, filtrar e resumir uma lista entregando um callback para cada elemento.
exemplo: notas.js
roda: sim
espera: Aluno 6: 8\nBônus: 8\.5 5 10 7 4\.5 9\nAprovados: 7\.5 9 6 8\nMédia: 6\.33\nFaltam: 4\.5
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Fazer algo com cada elemento usando **`forEach`**.
2. Criar um array transformado com **`map`**.
3. Separar os elementos que passam num teste com **`filter`**.
4. Resumir a lista num valor só com **`reduce`**, e encadear os métodos.

# Explicação
## Callbacks para cada elemento
Na Aula 10 você viu que um callback é uma função entregue para outra chamar.

Os métodos desta aula recebem um callback e o chamam **uma vez para cada elemento** do array, mandando o elemento como argumento.

Assim não é preciso escrever o `for` com índice: o método percorre a lista.
||| >>
```javascript
const nomes = ["Ana", "Bia"];

// com for
for (let i = 0; i < nomes.length; i++) {
  console.log(nomes[i]);
}

// com forEach
nomes.forEach((nome) => {
  console.log(nome);
});
```

## forEach: fazer algo com cada um
**`forEach`** ("para cada") chama o callback para cada elemento.

O callback recebe o **elemento** e, se quiser, o **índice** como segundo parâmetro.

O `forEach` **não devolve** nada: serve para **fazer** algo, como mostrar.
||| >
```javascript
const frutas = ["uva", "kiwi"];

frutas.forEach((f, i) => {
  console.log(`${i}: ${f}`);
});
```

```term
0: uva
1: kiwi
```

## map: transformar cada um
**`map`** ("mapear") devolve um array **novo**, do mesmo tamanho, com o que o callback **devolveu** para cada elemento.

O array original **não muda**.

Use para converter: preços com desconto, nomes em maiúsculas, textos em números.
||| >
```javascript
const precos = [10, 20, 30];

const comDesconto =
  precos.map((p) => p * 0.9);

console.log(comDesconto.join(" "));
// 9 18 27
console.log(precos.join(" "));
// 10 20 30: não mudou
```

## filter: só os que passam
**`filter`** ("filtrar") devolve um array novo só com os elementos em que o callback devolveu **`true`**.

O callback é um **teste**: uma condição que dá `true` ou `false`.

O novo array pode ser menor, ou até vazio.
||| >
```javascript
const idades = [12, 17, 18, 25, 15];

const adultos =
  idades.filter((i) => i >= 18);

console.log(adultos.join(" "));
// 18 25
```

## reduce: resumir num valor só
**`reduce`** ("reduzir") passa por todos os elementos juntando tudo num **acumulador**.

O callback recebe o acumulado até agora e o elemento, e **devolve o novo acumulado**. O segundo argumento do `reduce` é o valor **inicial**.
||| >
```javascript
const gastos = [12, 30, 8];

const total = gastos.reduce(
  (acc, g) => acc + g,
  0   // o acumulador começa em 0
);
console.log(total);   // 50
```

## Como o reduce soma
| Volta | `acc` | elemento | devolve |
|---|---|---|---|
| 1 | `0` (inicial) | `12` | `12` |
| 2 | `12` | `30` | `42` |
| 3 | `42` | `8` | `50` |
|||
A cada volta, o que o callback devolve vira o `acc` da próxima.

Depois da última volta, o `reduce` devolve o acumulado: **50**.

> [!tip] Não esqueça o inicial
> Sem o `0`, o `reduce` começa pelo primeiro elemento. Numa lista vazia, isso dá erro.

## Encadear os métodos
`map` e `filter` devolvem **arrays**: dá para chamar o próximo método direto no resultado. Isso se chama **encadear**.

Escreva um método por linha, começando com o ponto: fica fácil ler a sequência.
||| >
```javascript
const precos = [5, 40, 12, 60];

const total = precos
  .filter((p) => p > 10)
  .map((p) => p * 2)
  .reduce((acc, p) => acc + p, 0);

console.log(total);   // 224
```

## Qual método usar?
| Quero | Método | Devolve |
|---|---|---|
| fazer algo com cada um | `forEach` | nada |
| transformar cada um | `map` | array do mesmo tamanho |
| ficar só com alguns | `filter` | array igual ou menor |
| um resultado só | `reduce` | um valor |
|||
> [!goal] Nenhum muda o original
> Os quatro métodos **não mudam** o array: `map`, `filter` e `reduce` devolvem valores novos.

> [!note] Callback com return
> Com chaves, o callback do `map` e do `filter` precisa do `return` (Aula 09).

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **forEach** | chama o callback para cada elemento; não devolve nada |
| **map** | devolve um array novo com cada elemento transformado |
| **filter** | devolve um array novo com os elementos que passam no teste |
| **reduce** | junta todos os elementos num valor só |
| **Acumulador** | o valor que o `reduce` vai juntando, volta a volta |
| **Valor inicial** | o valor do acumulador antes da primeira volta |
| **Encadear** | chamar um método direto no resultado do outro |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Métodos com callback | um callback para cada elemento
forEach | faz algo | não devolve nada ;; map | transforma | array do mesmo tamanho ;; filter | testa | só os `true`
reduce | resume | `(acc, x) => acc + x, 0` ;; Encadear | um método por linha | `.filter().map()` ;; Original | nenhum muda | todos devolvem valores novos
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Chaves sem return | o `map` dá `undefined` | use `return` ou tire as chaves ;; Inicial do reduce | sempre informe | `, 0` no fim ;; forEach | não devolve | use `map` para um array novo
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/5)
`forEach` chama a arrow uma vez para **cada** nota.

O primeiro parâmetro é o elemento; o segundo, o índice. Ele não devolve nada: só mostra.
||| >
{{codigo:4-9}}

## O coração do exemplo (2/5)
`map` devolve um array **novo**, do mesmo tamanho, com o que a arrow devolveu para cada nota.

`notas` continua igual.
||| >>
{{codigo:11-14}}

## O coração do exemplo (3/5)
`filter` devolve um array novo só com os elementos em que a arrow devolveu `true`: as notas de 6 para cima.
||| >
{{codigo:16-20}}

## O coração do exemplo (4/5)
`reduce` vai juntando as notas no **acumulador** `acc`, que começa em 0.

Cada volta devolve o novo acumulado: no fim, a soma, 38. A média é a soma dividida pela quantidade.
||| >>
{{codigo:22-26}}

## O coração do exemplo (5/5)
Cada método devolve um array, então dá para chamar o próximo direto.

Filtra as notas abaixo de 6, calcula quanto falta para cada uma e soma: 2 + 2.5 = 4.5.
||| >
{{codigo:28-33}}

# Exercício
## Parte 1 · Qual é o resultado?
Com o array ao lado, escreva o resultado de cada linha.

- a) `v.map((x) => x * 10)` ___
- b) `v.filter((x) => x % 2 === 0)` ___
- c) `v.reduce((a, x) => a + x, 0)` ___
- d) `v.filter((x) => x > 3).length` ___
- e) `v.map((x) => { x * 2 })` ___
||| >
```javascript
const v = [3, 6, 1, 8, 4];
```

> [!tip] Na letra e
> Tem chaves. Tem `return`?

## Parte 2 · Carrinho da papelaria
Crie no vsx o arquivo `papelaria.js` com os preços `[2.5, 12, 7.9, 1.2, 25]`. Sem usar `for`, mostre:

1. cada preço com `forEach`, no formato `R$ 2.50`;
2. os preços com **10% de aumento**, com `map`;
3. só os itens de **até R$ 10**, com `filter`;
4. o **total** da compra, com `reduce`.
||| >
```term
R$ 2.50
...
Com aumento: 2.75 13.20 ...
Até R$ 10: 2.5 7.9 1.2
Total: R$ 48.60
```
<p class="muted">Um jeito possível de a tela ficar.</p>

# Desafio
## O maior e o menor com reduce
Com `reduce`, descubra o **maior** e o **menor** número de `[17, 4, 29, 11, 8]`, sem usar `for` nem `Math.max`.

Depois, com uma única cadeia `filter` → `map` → `reduce`, calcule a soma dos **quadrados** dos números ímpares.

### Antes de entregar, confira
- [ ] Todo `reduce` tem o valor inicial?
- [ ] Os callbacks com chaves têm `return`?
||| >
```term
Maior: 29
Menor: 4
Quadrados: 1251
```

> [!tip] Dica
> Para o maior, o acumulador guarda o maior **até agora**: `(m, x) => x > m ? x : m`.

{{proxima}}
