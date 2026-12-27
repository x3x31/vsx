---
aula: 15
titulo: Métodos find, findIndex e includes
sub: Procurar na lista: saber se um valor está lá, achar o primeiro que passa num teste e descobrir a posição dele.
exemplo: biblioteca.js
roda: sim
espera: Tem Iracema\? true\nTem Macunaíma\? false\nPrimeiro longo: 256\nMais de 500: undefined\nCurto: Iracema\nNão achou: -1\nO Cortiço: 312 páginas
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Saber se um valor está no array com **`includes`**.
2. Achar o primeiro elemento que passa num teste com **`find`**.
3. Achar a **posição** desse elemento com **`findIndex`** e **`indexOf`**.
4. Tratar o caso de **não achar**: `undefined` e `-1`.

# Explicação
## Procurar sem escrever o laço
Procurar numa lista é uma das tarefas mais comuns: o aluno está matriculado? Qual o primeiro produto sem estoque? Em que posição está o livro?

Com um `for`, seria preciso comparar elemento por elemento e parar ao achar.

Os métodos desta aula fazem esse laço por você.
||| >
```javascript
// com for: procurar o "Bia"
const nomes = ["Ana", "Bia", "Caio"];
let achou = false;
for (const n of nomes) {
  if (n === "Bia") {
    achou = true;
  }
}

// com includes
nomes.includes("Bia");   // true
```

## includes: está na lista?
**`includes`** ("inclui") responde **`true`** ou **`false`**: o valor está no array?

A comparação é **exata**, como o `===`: maiúsculas, acentos e espaços contam.

Também funciona em textos: `"vsx".includes("s")` é `true`.
||| >
```javascript
const cores = ["azul", "verde"];

cores.includes("azul");    // true
cores.includes("Azul");    // false
cores.includes("roxo");    // false
```

> [!tip] Bom para condições
> `if (lista.includes(x)) { ... }` se lê como uma frase.

## find: o primeiro que passa
**`find`** ("achar") recebe um **teste**, como o `filter` da Aula 14.

Ele devolve o **primeiro** elemento em que o teste dá `true`, e **para** de procurar ali.

Se nenhum passa, devolve **`undefined`**.
||| >
```javascript
const idades = [12, 15, 19, 22];

const adulto =
  idades.find((i) => i >= 18);
console.log(adulto);   // 19

const idoso =
  idades.find((i) => i >= 60);
console.log(idoso);    // undefined
```

## find ou filter?
| Método | Devolve | Para no primeiro? |
|---|---|---|
| `filter` | um **array** com todos que passam | não |
| `find` | **um elemento**, o primeiro | sim |
|||
Use `find` quando só interessa **um** resultado: o primeiro aluno com nota 10, o produto com aquele código.

Use `filter` quando interessam **todos**.

```javascript
const n = [3, 8, 5, 9];
n.filter((x) => x > 4);
// [8, 5, 9]
n.find((x) => x > 4);
// 8
```

## findIndex: a posição do primeiro
**`findIndex`** funciona como o `find`, mas devolve o **índice** do primeiro que passa, e não o elemento.

Se nenhum passa, devolve **`-1`**: um índice que não existe.

A posição serve para mexer no elemento depois, ou para pegar o valor correspondente em outro array.
||| >
```javascript
const notas = [7, 4, 9];

const i =
  notas.findIndex((n) => n < 6);
console.log(i);         // 1

notas[i] = 6;   // recuperação
console.log(notas.join(" "));
// 7 6 9
```

## indexOf: a posição de um valor
**`indexOf`** ("índice de") procura um **valor exato**, sem callback, e devolve a posição dele, ou `-1`.

Se o valor aparece mais de uma vez, devolve a **primeira** posição.

> [!goal] Confira o -1
> Antes de usar a posição, confira se achou: `if (i !== -1)`. Senão, `lista[-1]` dá `undefined`.
||| >
```javascript
const dias = ["seg", "ter", "qua"];

dias.indexOf("ter");   // 1
dias.indexOf("dom");   // -1

const i = dias.indexOf("qua");
if (i !== -1) {
  console.log("Achou na", i);
}
```

## Qual método de busca usar?
| Pergunta | Método | Se não achar |
|---|---|---|
| está na lista? | `includes(valor)` | `false` |
| qual o primeiro que passa no teste? | `find(teste)` | `undefined` |
| em que posição está o que passa? | `findIndex(teste)` | `-1` |
| em que posição está este valor? | `indexOf(valor)` | `-1` |
||| <<
> [!tip] Valor ou teste?
> `includes` e `indexOf` recebem um **valor**. `find` e `findIndex` recebem uma **função** de teste: servem para condições como "maior que 200".

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **includes** | responde se o valor está no array: `true` ou `false` |
| **find** | devolve o primeiro elemento que passa no teste |
| **findIndex** | devolve o índice do primeiro que passa no teste |
| **indexOf** | devolve o índice de um valor exato |
| **-1** | o índice que indica "não achei" |
| **Teste** | callback que devolve `true` ou `false` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Busca em arrays | achar sem escrever o laço
includes | está na lista? | `true` · `false` ;; find | o primeiro que passa | o elemento ou `undefined` ;; findIndex | a posição do primeiro | o índice ou `-1`
indexOf | a posição de um valor | `dias.indexOf("ter")` ;; Valor | `includes` · `indexOf` | comparação exata ;; Teste | `find` · `findIndex` | qualquer condição
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Não achou | confira antes de usar | `if (i !== -1)` ;; Exato | `"Azul"` ≠ `"azul"` | maiúsculas contam ;; find × filter | um elemento · um array | qual você precisa?
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
`includes` responde `true` ou `false`: o valor está na lista?

A comparação é **exata**: maiúsculas, acentos e espaços contam.
||| >
{{codigo:4-14}}

## O coração do exemplo (2/4)
`find` devolve o **primeiro** elemento em que o teste dá `true`: 256, e para de procurar.

Nenhum livro passa de 500 páginas: devolve `undefined`.
||| >
{{codigo:16-22}}

## O coração do exemplo (3/4)
`findIndex` devolve a **posição** do primeiro que passa: 1. Com ela, pegamos o livro no outro array.

Se nenhum passa, devolve **-1**.
||| >
{{codigo:24-30}}

## O coração do exemplo (4/4)
`indexOf` procura um valor **exato**, sem callback, e devolve a posição: 2.

Com o mesmo índice, `paginas[pos]` dá as páginas desse livro.
||| >>
{{codigo:32-35}}

# Exercício
## Parte 1 · O que devolve?
Com o array ao lado, escreva o resultado de cada linha.

- a) `p.includes(7)` ___
- b) `p.includes("7")` ___
- c) `p.find((x) => x > 6)` ___
- d) `p.findIndex((x) => x > 6)` ___
- e) `p.indexOf(2)` ___
- f) `p.find((x) => x > 20)` ___
||| >
```javascript
const p = [4, 2, 7, 9, 2];
```

> [!tip] Na letra b
> O `includes` compara como o `===`: o tipo conta.

> [!note] Na letra e
> O 2 aparece duas vezes.

## Parte 2 · Lista de chamada
Crie no vsx o arquivo `chamada.js` com a turma `["Ana", "Bia", "Caio", "Davi"]` e as notas `[8, 5, 9, 4]`, na mesma ordem.

1. pergunte um nome com `prompt` e diga se ele está na turma;
2. se estiver, mostre a nota dele, usando `indexOf`;
3. mostre o **primeiro** aluno com nota abaixo de 6, usando `findIndex`.
||| >
```term
Nome? Caio
Caio está na turma
Nota: 9
Primeiro abaixo de 6: Bia
```
<p class="muted">Um jeito possível de a tela ficar.</p>

# Desafio
## Estoque da cantina
Os produtos e as quantidades estão em dois arrays: `["coxinha", "pastel", "suco", "bolo"]` e `[12, 0, 8, 0]`.

Crie `estoque.js` e mostre o **primeiro** produto esgotado, se **todos** os produtos têm estoque e a posição do **último** esgotado.

### Antes de entregar, confira
- [ ] Conferi o `-1` antes de usar o índice?
||| >
```term
Primeiro esgotado: pastel
Todos com estoque? false
Último esgotado: bolo
```

> [!tip] Dica
> Pesquise o método `findLastIndex`: ele procura do fim para o começo.

{{proxima}}
