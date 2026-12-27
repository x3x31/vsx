---
aula: 19
titulo: Sets e Maps
sub: Duas coleções novas: o Set guarda cada valor uma vez só; o Map guarda pares com qualquer tipo de chave.
exemplo: inscricoes.js
roda: sim
espera: Inscritos: 3\nTem a Bia\? true\nAna, Bia, Caio, Davi\nQuímica: 5\nOficinas: 3\nrobótica: 10 vagas\nquímica: 5 vagas\nastronomia: 8 vagas
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar um **Set** e usá-lo para tirar repetidos.
2. Usar `add`, `has`, `delete` e `size` no Set.
3. Criar um **Map** e usar `set`, `get`, `has` e `delete`.
4. Escolher entre array, objeto, Set e Map.

# Explicação
## Coleções
**Coleção** é um valor que guarda vários valores. Você já conhece duas: o **array** (lista em ordem) e o **objeto** (partes com nome).

O JavaScript tem mais duas, com papéis especiais:

- **Set**: um conjunto sem repetidos;
- **Map**: pares chave → valor, como um objeto, mas com métodos próprios.
||| >
```javascript
// array: aceita repetidos
const a = ["Ana", "Ana"];

// Set: guarda o "Ana" uma vez
const s = new Set(["Ana", "Ana"]);

// Map: pares chave → valor
const m = new Map();
m.set("Ana", 9);
```

## Criar um Set
**`new Set()`** cria um Set vazio. **`new`** é a palavra que cria um valor novo de um tipo, como Set ou Map.

Passando um array, o Set já nasce com os elementos, **sem os repetidos**.

**`size`** diz quantos valores ele tem: é o `length` do Set.
||| >
```javascript
const vazio = new Set();
console.log(vazio.size);   // 0

const cores = new Set([
  "azul", "verde", "azul",
]);
console.log(cores.size);   // 2
```

## add, has e delete
**`add(valor)`** acrescenta um valor; se ele já está lá, nada muda.

**`has(valor)`** responde `true` ou `false`: o valor está no Set?

**`delete(valor)`** remove o valor. **`clear()`** esvazia tudo.
||| >
```javascript
const s = new Set();
s.add("Ana");
s.add("Bia");
s.add("Ana");   // ignorado

console.log(s.size);         // 2
console.log(s.has("Bia"));   // true

s.delete("Bia");
console.log(s.has("Bia"));   // false
```

## Tirar repetidos de um array
O uso mais comum do Set: tirar os repetidos de uma lista.

O array vira Set (os repetidos somem) e o **spread** da Aula 18 transforma de volta em array, que tem `join`, `map` e `filter`.

O Set mantém a ordem em que os valores entraram.
||| >
```javascript
const votos = [3, 5, 3, 1, 5, 5];

const sem = [...new Set(votos)];
console.log(sem.join(" "));   // 3 5 1

// percorrer o Set
for (const v of new Set(votos)) {
  console.log(v);
}
```

## Criar um Map
**`new Map()`** cria um Map vazio. Ele guarda pares **chave → valor**.

**`set(chave, valor)`** guarda um par; se a chave já existe, troca o valor.

**`get(chave)`** devolve o valor, ou `undefined` se a chave não existe.
||| >
```javascript
const notas = new Map();
notas.set("Ana", 8);
notas.set("Bia", 6);
notas.set("Ana", 9);   // troca

console.log(notas.get("Ana"));   // 9
console.log(notas.get("Zé"));
// undefined
console.log(notas.size);   // 2
```

## has, delete e percorrer
O Map também tem **`has(chave)`**, **`delete(chave)`** e **`size`**.

O **`for...of`** passa pelos pares `[chave, valor]`, na ordem em que entraram, como os pares do `Object.entries`.

`keys()` e `values()` dão só as chaves ou só os valores.
||| >
```javascript
const estoque = new Map([
  ["caneta", 30],
  ["lápis", 12],
]);

console.log(estoque.has("lápis"));
// true

for (const [item, n] of estoque) {
  console.log(item, n);
}
```

## Map ou objeto?
Os dois guardam pares, mas o Map tem vantagens:

- a chave pode ser de **qualquer tipo**: número, boolean, até um objeto. No objeto, a chave vira texto;
- tem **`size`** pronto;
- é feito para pares que entram e saem o tempo todo.

O objeto continua melhor para a **ficha** de uma coisa, com chaves fixas.
||| >
```javascript
const obj = {};
obj[1] = "um";
console.log(Object.keys(obj)[0]);
// "1": virou texto

const m = new Map();
m.set(1, "um");
console.log(m.has(1));     // true
console.log(m.has("1"));   // false
```

## Qual coleção escolher?
| Coleção | Guarda | Use quando |
|---|---|---|
| array | lista em ordem, com repetidos | a posição importa |
| objeto | partes com nome fixo | é a ficha de uma coisa |
| Set | valores sem repetir | quer tirar repetidos ou perguntar "está?" |
| Map | pares de qualquer chave | os pares entram e saem, ou a chave não é texto |

> [!tip] Set e Map não usam colchetes
> `s[0]` e `m["Ana"]` não funcionam: use `has`, `get` e `set`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Coleção** | valor que guarda vários valores |
| **Set** | conjunto que guarda cada valor uma vez só |
| **Map** | coleção de pares chave → valor, com qualquer tipo de chave |
| **new** | cria um valor novo de um tipo: `new Set()` |
| **size** | quantos valores (ou pares) a coleção tem |
| **add / has / delete** | acrescenta / pergunta se está / remove |
| **set / get** | no Map: guarda um par / pega o valor da chave |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Set | cada valor uma vez só
Criar | `new Set(array)` | os repetidos somem ;; Usar | `add` · `has` · `delete` | `size` conta ;; Voltar a array | spread | `[...new Set(v)]`
= Map | pares chave → valor
Criar | `new Map()` | ou com pares ;; Usar | `set` · `get` · `has` · `delete` | `size` conta ;; Percorrer | `for...of` | `[chave, valor]`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Colchetes | não servem no Set e no Map | use `get` e `has` ;; size, não length | `s.size` | `s.length` dá `undefined` ;; Chave com tipo | no Map, 1 e "1" são diferentes | no objeto, viram a mesma
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
A lista tem a Ana duas vezes. No Set, ela fica uma vez só: 3 inscritos.
||| >>
{{codigo:5-10}}

## O coração do exemplo (2/4)
O `add` da Bia é ignorado, porque ela já está lá. O `has` confirma.

O spread transforma o Set em array para usar o `join`.
||| >>
{{codigo:12-19}}

## O coração do exemplo (3/4)
O Map guarda as vagas de cada oficina. O segundo `set` da química troca o 6 pelo 5.

`get` lê o valor, e `size` conta as oficinas.
||| >>
{{codigo:21-30}}

## O coração do exemplo (4/4)
O `for...of` passa pelos pares, na ordem em que entraram.
||| >>
{{codigo:32-34}}

# Exercício
## Parte 1 · O que aparece?
Com o código ao lado, escreva o resultado de cada linha.

- a) `s.size` ___
- b) `s.has(2)` ___
- c) `s.has("2")` ___
- d) `m.get("b")` ___
- e) `m.get("z")` ___
- f) `m.size` ___
||| >>
```javascript
const s = new Set([1, 2, 2, 3, 1]);

const m = new Map();
m.set("a", 1);
m.set("b", 2);
m.set("a", 3);
```

## Parte 2 · Visitantes da biblioteca
Crie no vsx o arquivo `visitantes.js` com o array de nomes de quem entrou na biblioteca no dia, com repetidos:
`["Ana", "Caio", "Ana", "Bia", "Caio", "Ana"]`.

1. Mostre quantas visitas houve e quantas **pessoas** diferentes.
2. Mostre os nomes sem repetir.
3. Pergunte se o Davi veio.
||| >
```term
Visitas: 6
Pessoas: 3
Nomes: Ana, Caio, Bia
O Davi veio? false
```

# Desafio
## Contador de votos com Map
Crie `votos.js` que pede **5 votos** com `prompt` e conta quantos votos cada opção recebeu num **Map**.

No fim, mostre cada opção com a contagem e quantas opções diferentes receberam voto.

### Antes de entregar, confira
- [ ] Usei `get` com `|| 0` para a primeira vez?
- [ ] Usei `size` para contar as opções?
||| >
```term
Voto? pizza
Voto? pastel
Voto? pizza
Voto? suco
Voto? pizza
pizza: 3
pastel: 1
suco: 1
Opções votadas: 3
```

{{proxima}}
