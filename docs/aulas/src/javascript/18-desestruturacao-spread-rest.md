---
aula: 18
titulo: Desestruturação, Spread e Rest
sub: Tirar partes de objetos e arrays em uma linha, espalhar listas e juntar o que sobra.
exemplo: viagem.js
roda: sim
espera: Motorista: Seu Zé\nVagas: 40\nPrimeiro: Pipa\nSegundo: Natal\nLista: Ana, Bia, Caio\n40 44\nProf \+ 2
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. **Desestruturar** objetos e arrays: criar variáveis a partir das partes.
2. Usar o **spread** (`...`) para copiar e juntar arrays e objetos.
3. Usar o **rest** (`...`) para juntar o que sobra num array.
4. Diferenciar spread de rest, que usam os mesmos três pontos.

# Explicação
## Desestruturar um objeto
**Desestruturar** é tirar partes de um objeto e guardar cada uma numa variável, numa linha só.

Entre `{ }`, do lado esquerdo do `=`, vão os **nomes das chaves**. Cada variável recebe o valor da chave com o mesmo nome.

É o mesmo que escrever uma linha para cada chave.
||| >
```javascript
const aluno = {
  nome: "Bia", idade: 15,
};

// do jeito longo
const n = aluno.nome;
const i = aluno.idade;

// desestruturando
const { nome, idade } = aluno;
console.log(nome, idade);   // Bia 15
```

## Renomear e valor padrão
Com **dois pontos**, a variável ganha outro nome: `{ nome: quem }` cria `quem`.

Com **`=`**, a variável ganha um **valor padrão**, usado quando a chave não existe (daria `undefined`).
||| >
```javascript
const aluno = { nome: "Bia" };

const { nome: quem } = aluno;
console.log(quem);         // Bia

const { turma = "sem turma" } = aluno;
console.log(turma);   // sem turma
```

## Desestruturar um array
Com **colchetes**, a desestruturação segue a **posição**: a primeira variável recebe o elemento 0, a segunda o 1, e assim por diante.

Uma **vírgula sem nome** pula uma posição.
||| >
```javascript
const podio = ["Caio", "Ana", "Bia"];

const [ouro, prata] = podio;
console.log(ouro);    // Caio
console.log(prata);   // Ana

const [, , bronze] = podio;
console.log(bronze);  // Bia
```

## Trocar duas variáveis
A desestruturação troca os valores de duas variáveis em uma linha, sem uma terceira variável.

Do lado direito, monta-se um array `[b, a]`; do esquerdo, ele é desmontado de volta em `a` e `b`.

Você já viu isso nos pares do `Object.entries`, na Aula 17.
||| >
```javascript
let a = 1;
let b = 2;

[a, b] = [b, a];
console.log(a, b);   // 2 1

// nos pares da Aula 17
const [chave, valor] = ["pizza", 12];
```

## Desestruturar nos parâmetros
A desestruturação também vale nos **parâmetros** de uma função. Ela recebe o objeto inteiro e já separa as partes.

Assim, quem chama manda o objeto, e a função usa só o que precisa.
||| >
```javascript
function ficha({ nome, nota }) {
  return `${nome}: ${nota}`;
}

const a = { nome: "Ana", nota: 9 };
console.log(ficha(a));   // Ana: 9

const lista = [
  { nome: "Bia", nota: 7 },
];
lista.map(ficha);  // ["Bia: 7"]
```

## Spread em arrays
**Spread** (espalhar) são os três pontos `...` antes de um array: ele **espalha** os elementos, um a um.

Serve para **juntar** arrays, **copiar** um array e passar os elementos para uma função, como em `Math.max(...v)`.
||| >
```javascript
const a = [1, 2];
const b = [3, 4];

const juntos = [...a, ...b, 5];
console.log(juntos.join(" "));
// 1 2 3 4 5

const copia = [...a];
console.log(Math.max(...b));   // 4
```

## Por que copiar?
Atribuir um array a outra variável **não copia**: as duas variáveis apontam para o **mesmo** array. Mudar uma muda a outra.

O spread cria um array **novo**, com os mesmos elementos. A cópia pode mudar sem mexer no original.
||| >
```javascript
const a = [1, 2];

const b = a;      // o mesmo array
b.push(3);
console.log(a.length);   // 3

const c = [...a];  // um array novo
c.push(4);
console.log(a.length);   // 3
```

## Spread em objetos
Com objetos, o spread copia as **propriedades** para um objeto novo.

Uma propriedade escrita **depois** do spread substitui a que veio da cópia. É o jeito de criar uma versão com uma mudança, sem mexer no original.
||| >
```javascript
const p = { nome: "Suco", preco: 5 };

const caro = { ...p, preco: 6 };
console.log(caro.preco);   // 6
console.log(p.preco);      // 5

const extra = { ...p, gelo: true };
// { nome, preco, gelo }
```

## Rest: juntar o que sobra
**Rest** (o resto) também é `...`, mas faz o contrário do spread: **junta** vários valores num array.

Num **parâmetro**, recebe todos os argumentos que sobraram. Assim a função aceita quantos valores vierem.

O rest vem sempre **por último**.
||| >
```javascript
function somar(...nums) {
  return nums
    .reduce((t, n) => t + n, 0);
}

console.log(somar(1, 2));        // 3
console.log(somar(1, 2, 3, 4));  // 10

function sala(prof, ...alunos) {
  return alunos.length;
}
```

## Rest na desestruturação
Na desestruturação, o rest fica com o que **não** foi pego.

Num array, recebe os elementos restantes. Num objeto, recebe as propriedades restantes, num objeto novo.
||| >
```javascript
const fila = ["Ana", "Bia", "Caio"];
const [vez, ...espera] = fila;
console.log(vez);             // Ana
console.log(espera.length);   // 2

const p = { id: 7, nome: "Bia" };
const { id, ...dados } = p;
console.log(dados.nome);      // Bia
```

## Spread ou rest?
| Onde está o `...` | É | Faz |
|---|---|---|
| numa chamada: `f(...v)` | spread | espalha o array em valores |
| dentro de `[ ]` ou `{ }` à direita do `=` | spread | copia e junta |
| num parâmetro: `function f(...v)` | rest | junta os argumentos num array |
| à esquerda do `=` | rest | junta o que sobrou |

> [!tip] Um jeito de lembrar
> **Spread** abre a caixa e espalha. **Rest** pega o que sobrou e põe numa caixa.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Desestruturação** | criar variáveis a partir das partes de um objeto ou array |
| **Valor padrão** | valor usado quando a parte não existe: `{ x = 0 }` |
| **Spread (`...`)** | espalha os elementos de um array ou as propriedades de um objeto |
| **Rest (`...`)** | junta o que sobrou num array (ou objeto) |
| **Cópia** | array ou objeto novo, com os mesmos valores |
| **Referência** | duas variáveis apontando para o mesmo array |
| **Argumento** | valor passado na chamada da função |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Desestruturar | partes viram variáveis
Objeto | pelo nome da chave | `const { nome } = aluno` ;; Array | pela posição | `const [a, b] = lista` ;; Parâmetro | separa na entrada | `function f({ nome })`
= Os três pontos | o mesmo sinal, dois sentidos
Spread | espalha | `[...a, ...b]` · `{ ...p, preco: 6 }` ;; Rest | junta o resto | `function f(...nums)` ;; Rest na desestruturação | o que sobrou | `const [vez, ...espera] = fila`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
`b = a` não copia | as duas são o mesmo array | use `[...a]` ;; Rest por último | `(a, ...b)` | `(...b, a)` dá erro ;; Ordem no spread de objeto | o que vem depois vence | `{ ...p, preco: 6 }`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
Do objeto `onibus`, a desestruturação tira só `vagas` e `motorista`, cada um numa variável com o nome da chave.
||| >>
{{codigo:4-12}}

## O coração do exemplo (2/4)
No array, vale a posição: `primeiro` recebe "Pipa" e `segundo` recebe "Natal". O "Touros" fica de fora.
||| >>
{{codigo:14-20}}

## O coração do exemplo (3/4)
O spread junta as duas listas num array novo.

No objeto, copia o ônibus e troca as vagas: o original continua com 40.
||| >>
{{codigo:22-30}}

## O coração do exemplo (4/4)
O rest junta os alunos que sobram depois do guia: "Ana" e "Bia", 2 alunos.
||| >>
{{codigo:32-37}}

# Exercício
## Parte 1 · O que vale cada variável?
Escreva o valor de cada variável depois do código ao lado.

- a) `x` ___
- b) `z` ___
- c) `resto` ___
- d) `cor` ___
- e) `tam` ___
- f) `novo.length` ___
||| >>
```javascript
const v = [10, 20, 30, 40];
const [x, , z, ...resto] = v;

const roupa = { cor: "azul" };
const { cor, tam = "M" } = roupa;

const novo = [...v, ...resto];
```

## Parte 2 · Cardápio da cantina
Crie no vsx o arquivo `cardapio.js` com um objeto `lanche` de nome, preço e categoria.

1. Desestruture nome e preço e mostre os dois.
2. Crie, com spread, uma promoção com o preço 1 real menor, sem mudar o original.
3. Junte, com spread, um array de salgados e um de doces.
||| >
```term
Coxinha custa 6
Promoção: 5 · Original: 6
Cardápio: Coxinha, Pastel, Bolo, Pudim
```

# Desafio
## Média de quantas notas vierem
Crie `media.js` com uma função `media(nome, ...notas)` que aceita **qualquer quantidade** de notas.

Ela devolve um objeto `{ nome, media }`. Chame com três alunos de quantidades diferentes de notas e mostre cada resultado **desestruturando** o objeto.

### Antes de entregar, confira
- [ ] O rest é o último parâmetro?
- [ ] Usei desestruturação para ler o resultado?
||| >
```term
Ana: 8.00
Bia: 6.50
Caio: 7.25
```
<p class="muted">Ana com 3 notas, Bia com 2, Caio com 4.</p>

{{proxima}}
