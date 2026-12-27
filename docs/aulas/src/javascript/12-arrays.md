---
aula: 12
titulo: Arrays e manipulação de elementos
sub: Guardar uma lista de valores com um só nome, pegar cada um pela posição e percorrer a lista inteira.
exemplo: playlist.js
roda: sim
espera: Terceira: Rock do Recreio[\s\S]*Última: Funk da Formatura[\s\S]*2\. Pagode do Pátio[\s\S]*Duração: 13\.75 min[\s\S]*Mais de 200 s: 2
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar um **array** e pegar cada elemento pelo **índice**.
2. Descobrir o tamanho com **`length`** e achar o último elemento.
3. Trocar um elemento pelo índice.
4. Percorrer o array com **`for`** e com **`for...of`**.

# Explicação
## Muitos valores, um nome só
Para guardar as notas de 40 alunos, seriam 40 variáveis: `nota1`, `nota2`… Difícil de usar num laço.

Um **array** (lista, vetor) guarda **vários valores** com **um só nome**. Os valores ficam entre **colchetes** `[ ]`, separados por vírgula.

Cada valor da lista se chama **elemento**.
||| >
```javascript
const notas = [7, 8.5, 6, 9];
const nomes = ["Ana", "Bia", "Caio"];
const vazio = [];

console.log(notas);
// mostra: [7, 8.5, 6, 9]
```

## Índice: a posição começa em 0
Cada elemento tem uma **posição**, o **índice**. O primeiro é o **0**, o segundo é o 1, e assim por diante.

Para pegar um elemento, escreva o nome do array e o índice entre colchetes: `nomes[0]`.

Um índice que não existe dá `undefined`.
||| >
```javascript
const nomes = ["Ana", "Bia", "Caio"];
console.log(nomes[0]);   // Ana
console.log(nomes[2]);   // Caio
console.log(nomes[5]);   // undefined
```

| Índice | 0 | 1 | 2 |
|---|---|---|---|
| Elemento | `"Ana"` | `"Bia"` | `"Caio"` |

## length e o último elemento
**`length`** ("comprimento") diz quantos elementos o array tem.

Como o índice começa em 0, o **último** índice é sempre `length - 1`.

O método **`at(-1)`** também pega o último: números negativos contam do fim.
||| >
```javascript
const dias = ["seg", "ter", "qua"];

console.log(dias.length);   // 3
const ultimo = dias[dias.length - 1];
console.log(ultimo);        // qua
console.log(dias.at(-1));   // qua
```

## Trocar um elemento
Atribuir num índice **troca** o elemento daquela posição.

Um array em `const` **pode** ter os elementos trocados: o `const` só impede trocar o array **inteiro** por outro.
||| >
```javascript
const cores = ["azul", "verde"];

cores[1] = "amarelo";
console.log(cores);
// mostra: ["azul", "amarelo"]

// ERRO: trocar o array inteiro
cores = ["roxo"];
```

## Percorrer com for
**Percorrer** é passar por todos os elementos, um de cada vez.

O `for` da Aula 07 vai do índice `0` até `length - 1`. Com `i < length`, o laço para no lugar certo mesmo que a lista mude de tamanho.
||| >>
```javascript
const notas = [7, 8, 6];
let soma = 0;

for (let i = 0; i < notas.length; i++) {
  soma += notas[i];
}
console.log(soma / notas.length);
// mostra: 7
```

## Percorrer com for...of
O **`for...of`** ("para cada... de") entrega cada **valor** direto, sem índice.

Use quando o índice não importa: só os valores.
||| >
```javascript
const nomes = ["Ana", "Bia"];

for (const nome of nomes) {
  console.log(`Oi, ${nome}!`);
}
```

```term
Oi, Ana!
Oi, Bia!
```

## join: a lista num texto só
O método **`join`** ("juntar") devolve um texto com todos os elementos, com um **separador** entre eles.

Sem separador, ele usa a vírgula.
||| >>
```javascript
const sabores = ["uva", "maçã", "limão"];

console.log(sabores.join(", "));
// uva, maçã, limão
console.log(sabores.join(" - "));
// uva - maçã - limão
```

## Array de arrays
Um elemento pode ser **outro array**. Assim dá para montar uma **tabela**, com linhas e colunas.

O primeiro índice escolhe a **linha**; o segundo, a **coluna**.
||| >
```javascript
const boletim = [
  [7, 8],    // linha 0: Ana
  [6, 9],    // linha 1: Bia
];

console.log(boletim[1][0]);  // 6
console.log(boletim[0].length);
// mostra: 2
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Array** | lista de valores com um só nome, entre `[ ]` |
| **Elemento** | cada valor do array |
| **Índice** | a posição do elemento; começa em 0 |
| **length** | quantos elementos o array tem |
| **Percorrer** | passar por todos os elementos, um de cada vez |
| **for...of** | laço que entrega cada valor do array |
| **join** | junta os elementos num texto, com um separador |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Arrays | muitos valores, um nome só
Criar | valores entre colchetes | `[7, 8, 6]` ;; Índice | começa em 0 | `nomes[0]` ;; length | quantos são | último: `length - 1`
Trocar | atribui no índice | `cores[1] = "azul"` ;; for | percorre pelos índices | `i < lista.length` ;; for...of | pega cada valor | `for (const n of notas)`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Índice 1 | é o segundo, não o primeiro | conte do 0 ;; Fora da lista | dá `undefined` | `nomes[10]` ;; <= length | passa do fim | use `i < length`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
Um **array** guarda uma lista com um só nome.

`faixas` tem textos; `tempos` tem números, na mesma ordem: o tempo de cada faixa.
||| >
{{codigo:4-12}}

## O coração do exemplo (2/4)
O **índice** começa em 0: `faixas[2]` é a terceira.

`length` dá o tamanho, 4. O último índice é sempre `length - 1`.
||| >
{{codigo:14-22}}

## O coração do exemplo (3/4)
Atribuir num índice **troca** o elemento: o samba vira pagode.

O `for` vai de 0 até `length - 1` e usa o mesmo `i` nos dois arrays. O `i + 1` numera a partir de 1.
||| >>
{{codigo:24-33}}

## O coração do exemplo (4/4)
O `for...of` entrega cada **valor** direto, sem índice: bom para contar as faixas longas.

`join` junta os elementos num texto, com o separador escolhido.
||| >
{{codigo:35-45}}

# Exercício
## Parte 1 · Índices
Com o array ao lado, escreva o valor de cada expressão.

- a) `t[1]` ___
- b) `t.length` ___
- c) `t[t.length - 1]` ___
- d) `t[4]` ___
- e) `t[0] + t[2]` ___
- f) `t.join("")` ___
||| >
```javascript
const t = [3, 9, 4, 1];
```

> [!tip] Na letra e
> `t[0]` e `t[2]` são números: a conta é uma soma.

> [!note] Na letra f
> Separador vazio: nada entre os elementos.

## Parte 2 · Temperaturas da semana
Crie no vsx o arquivo `semana.js` com um array das temperaturas de 7 dias: 28, 31, 27, 33, 30, 29 e 26.

Com laços, mostre:

1. a **média** da semana;
2. a **maior** temperatura;
3. quantos dias passaram de **30** graus.
||| >
```term
Média: 29.14
Maior: 33
Dias acima de 30: 2
```
<p class="muted">Um jeito possível de a tela ficar.</p>

> [!tip] Dica
> Para a maior, comece com `maior = t[0]` e troque quando achar uma maior.

# Desafio
## Invertendo a lista
Crie `inverter.js`. Sem usar métodos prontos, monte um **novo** array com os elementos de `["a", "b", "c", "d"]` na ordem **inversa** e mostre os dois com `join`.

Depois, mostre só os elementos de índice **par** (0, 2…).

### Antes de entregar, confira
- [ ] Meu laço usa `i < length`?
- [ ] Contei os índices a partir do 0?
||| >
```term
Original: a b c d
Invertido: d c b a
Índices pares: a c
```

> [!tip] Dica
> Um laço que começa em `length - 1` e vai **diminuindo** passa pela lista de trás para frente.

{{proxima}}
