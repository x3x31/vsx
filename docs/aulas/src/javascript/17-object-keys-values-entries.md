---
aula: 17
titulo: Object.keys, Object.values e Object.entries
sub: Transformar um objeto em array para usar nele tudo o que você já sabe fazer com listas.
exemplo: votacao.js
roda: sim
espera: Opções: pizza, pastel, coxinha\nTotal de votos: 28\npizza: 12\npastel: 7\ncoxinha: 9\nVenceu: pizza\nPizza em dobro: 24
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Pegar as **chaves** de um objeto com `Object.keys`.
2. Pegar os **valores** com `Object.values`.
3. Pegar os **pares** chave e valor com `Object.entries`.
4. Montar um objeto a partir de pares com `Object.fromEntries`.

# Explicação
## Por que transformar em array?
Um objeto não tem `map`, `filter`, `reduce` nem `length`: esses métodos são dos **arrays**.

`Object` é um objeto que já vem no JavaScript, com funções para trabalhar com qualquer objeto. Três delas **devolvem um array** feito a partir do objeto.

Com o array na mão, todos os métodos das Aulas 13 a 15 voltam a valer.
||| >
```javascript
const estoque = {
  caneta: 30,
  lapis: 12,
};

console.log(estoque.length);
// undefined: objeto não tem length

const chaves = Object.keys(estoque);
console.log(chaves.length);   // 2
```

## Object.keys: as chaves
**`Object.keys(obj)`** devolve um array com as **chaves** do objeto, em texto.

A ordem é a mesma em que as propriedades foram criadas.

Serve para saber **quantas** propriedades o objeto tem e **quais** são.
||| >
```javascript
const aluno = {
  nome: "Bia",
  idade: 15,
  turma: "1º B",
};

const k = Object.keys(aluno);
console.log(k.join(", "));
// nome, idade, turma
console.log(k.length);   // 3
```

## Object.values: os valores
**`Object.values(obj)`** devolve um array só com os **valores**, sem as chaves.

É o caminho para somar, achar o maior ou filtrar os valores de um objeto.
||| >
```javascript
const gastos = {
  lanche: 15,
  onibus: 9,
  livro: 40,
};

const v = Object.values(gastos);
const soma = v
  .reduce((t, x) => t + x, 0);
console.log(soma);              // 64
console.log(Math.max(...v));    // 40
```

## Os três pontos
No `Math.max(...v)`, os **três pontos** (`...`) espalham o array: é como escrever `Math.max(15, 9, 40)`.

Esse operador se chama **spread** (espalhar), e a Aula 18 conta tudo sobre ele.
||| >
```javascript
const v = [15, 9, 40];

// sem spread: dá NaN
console.log(Math.max(v));

// com spread: os números um a um
console.log(Math.max(...v));   // 40
```

## Object.entries: os pares
**`Object.entries(obj)`** devolve um array de **pares**. Cada par é um array pequeno com dois elementos: `[chave, valor]`.

No par, a posição `0` é a chave e a posição `1` é o valor.
||| >
```javascript
const placar = { azul: 3, verde: 5 };

const pares = Object.entries(placar);
// [ ["azul", 3], ["verde", 5] ]

console.log(pares[0][0]);   // azul
console.log(pares[0][1]);   // 3
console.log(pares.length);  // 2
```

## Percorrer os pares com for...of
O **`for...of`** passa por cada par. Escrever `[time, gols]` no lugar de um nome só dá um nome a cada posição do par.

Isso se chama **desestruturação**, assunto da Aula 18. Aqui basta ler: `time` é a chave e `gols` é o valor.
||| >
```javascript
const placar = { azul: 3, verde: 5 };

for (const [time, gols] of
  Object.entries(placar)) {
  console.log(`${time}: ${gols}`);
}
```

```term
azul: 3
verde: 5
```

## Ordenar um objeto
Um objeto não se ordena, mas o array de pares sim.

O `sort` recebe dois pares, `a` e `b`, e compara os **valores**, na posição `1`. Com `b[1] - a[1]`, o maior vem primeiro.

O primeiro par do resultado é o vencedor, e `[0][0]` pega o nome dele.
||| >
```javascript
const pontos = {
  Ana: 7, Bia: 9, Caio: 4,
};

const r = Object.entries(pontos)
  .sort((a, b) => b[1] - a[1]);
// ordem: Bia 9, Ana 7, Caio 4

console.log(r[0][0]);   // Bia
```

## Object.fromEntries: o caminho de volta
**`Object.fromEntries`** faz o contrário do `entries`: recebe um array de **pares** e monta um **objeto**.

O caminho completo é: objeto → `entries` → `map` ou `filter` → `fromEntries` → objeto novo.
||| >>
```javascript
const precos = { suco: 5, bolo: 8 };

// tudo com 1 real de aumento
const novos = Object.fromEntries(
  Object.entries(precos)
    .map(([k, v]) => [k, v + 1])
);
console.log(novos.bolo);   // 9
```

## Qual escolher?
| Preciso de | Use | Devolve |
|---|---|---|
| só os nomes | `Object.keys` | `["a", "b"]` |
| só os valores | `Object.values` | `[1, 2]` |
| nome e valor juntos | `Object.entries` | `[["a", 1], ["b", 2]]` |
| voltar a ser objeto | `Object.fromEntries` | `{ a: 1, b: 2 }` |

> [!tip] Escreva Object com O maiúsculo
> `object.keys`, com o minúsculo, dá erro.

> [!note] E o for...in da Aula 16?
> O `for...in` passa pelas chaves; aqui você ganha um **array**, com `map` e `filter`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Object** | objeto do JavaScript com funções para trabalhar com objetos |
| **Object.keys** | devolve o array das chaves |
| **Object.values** | devolve o array dos valores |
| **Object.entries** | devolve o array dos pares `[chave, valor]` |
| **Par** | array de dois elementos: chave na posição 0, valor na 1 |
| **Object.fromEntries** | monta um objeto a partir de pares |
| **Spread (`...`)** | espalha os elementos de um array (Aula 18) |
| **for...of** | laço que passa por cada elemento de um array |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Objeto vira array | e ganha map, filter e reduce
Object.keys | as chaves | `["pizza", "pastel"]` ;; Object.values | os valores | `[12, 7]` ;; Object.entries | os pares | `[["pizza", 12], ...]`
Ordenar | `sort` nos pares | compare `a[1]` e `b[1]` ;; Somar | `values` + `reduce` | total de votos ;; Voltar | Object.fromEntries | pares viram objeto
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
O maiúsculo | `Object.keys` | `object.keys` dá erro ;; Chaves são texto | `Object.keys` | dá `"1"`, não `1` ;; Posições do par | 0 = chave · 1 = valor | troca de posição troca o sentido
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
O objeto guarda os votos de cada lanche.

`Object.keys` dá o array das chaves, e o `join` junta os nomes num texto.
||| >>
{{codigo:5-14}}

## O coração do exemplo (2/4)
`Object.values` dá só os números, e o `reduce` soma: 28 votos.

`Object.entries` dá os pares, e o `for...of` mostra cada um.
||| >>
{{codigo:16-25}}

## O coração do exemplo (3/4)
O `sort` põe os pares em ordem do mais votado para o menos votado.

`ranking[0]` é o primeiro par, e `ranking[0][0]` é o nome dele: pizza.
||| >>
{{codigo:27-30}}

## O coração do exemplo (4/4)
O `map` dobra cada valor e o `Object.fromEntries` monta um objeto novo com os pares.

O objeto `votos` não muda.
||| >>
{{codigo:32-38}}

# Exercício
## Parte 1 · O que aparece?
Com o objeto ao lado, escreva o resultado de cada linha.

- a) `Object.keys(n).join(" ")` ___
- b) `Object.values(n).length` ___
- c) `Object.entries(n)[1][0]` ___
- d) `Object.entries(n)[2][1]` ___
- e) `Object.keys(n).includes("bia")` ___
- f) a soma de `Object.values(n)` ___
||| <
```javascript
const n = {
  ana: 6,
  bia: 9,
  caio: 7,
};
```

## Parte 2 · Contagem de faltas
Crie no vsx o arquivo `faltas.js` com um objeto de faltas por aluno, por exemplo `{ Ana: 2, Bia: 0, Caio: 5, Davi: 1 }`.

1. Mostre quantos alunos há e o total de faltas.
2. Mostre os nomes de quem tem mais de 1 falta.
3. Mostre cada aluno com as faltas, um por linha.
||| >
```term
Alunos: 4
Total de faltas: 8
Mais de 1 falta: Ana, Caio
Ana: 2
Bia: 0
Caio: 5
Davi: 1
```
<p class="muted">Dica: filtre os pares e depois pegue a posição 0.</p>

# Desafio
## Contar as letras de uma palavra
Crie `letras.js` que **pergunta** uma palavra com `prompt` e conta quantas vezes cada letra aparece, guardando num objeto: a letra é a chave e a contagem é o valor.

Depois, mostre cada letra com a contagem e a letra que **mais** aparece.

### Antes de entregar, confira
- [ ] Comecei com um objeto vazio, `{}`?
- [ ] Usei `Object.entries` para ordenar?
||| >
```term
Palavra? banana
b: 1
a: 3
n: 2
Mais repetida: a
```
<p class="muted">Dica: `cont[letra] = (cont[letra] || 0) + 1`. Na primeira vez a letra dá `undefined`, e o `|| 0` troca por 0.</p>

{{proxima}}
