---
aula: 07
titulo: Estruturas de repetição
sub: for, while e do...while: repetir um bloco sem copiar código, com break e continue para controlar as voltas.
exemplo: treino.js
roda: sim
entradas: 12 | 1234
espera: Média: 66 s[\s\S]*Goles: 4[\s\S]*Armário aberto![\s\S]*Ímpar: 7
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Repetir um bloco um número certo de vezes com **`for`**.
2. Repetir enquanto uma condição é verdadeira com **`while`** e **`do...while`**.
3. Controlar as voltas com **`break`** e **`continue`**.
4. Usar **contadores** e **acumuladores** dentro de um laço.

# Explicação
## Repetir sem copiar
Para mostrar os números de 1 a 5, daria para escrever cinco `console.log`. E se fossem mil?

Uma **estrutura de repetição**, ou **laço**, roda o mesmo bloco várias vezes. Cada repetição se chama **volta** (ou **iteração**).

Em inglês, laço é **loop**.
||| >
```javascript
// sem laço: uma linha por número
console.log(1);
console.log(2);
console.log(3);

// com laço: três linhas para
// qualquer quantidade
for (let i = 1; i <= 3; i++) {
  console.log(i);
}
```

## for: as três partes
O `for` tem três partes entre parênteses, separadas por `;`:

1. **início**: cria o contador, `let i = 1`;
2. **condição**: a volta só acontece se for `true`, `i <= 3`;
3. **passo**: roda no fim de cada volta, `i++`.

O contador do `for` costuma se chamar `i` (de **índice**).
||| >
```javascript
for (let i = 1; i <= 3; i++) {
  console.log(`Volta ${i}`);
}
console.log("Acabou");
```

```term
Volta 1
Volta 2
Volta 3
Acabou
```

## Como o for roda, passo a passo
O início roda **uma vez**. Depois, a cada volta: confere a condição, roda o bloco e dá o passo.

Quando a condição dá `false`, o laço termina e o programa segue depois do `}`.
||| >
| `i` | `i <= 3`? | O que acontece |
|---|---|---|
| 1 | `true` | mostra Volta 1; `i` vira 2 |
| 2 | `true` | mostra Volta 2; `i` vira 3 |
| 3 | `true` | mostra Volta 3; `i` vira 4 |
| 4 | `false` | sai do laço |

## while: enquanto for verdade
`while` quer dizer "**enquanto**". Ele repete o bloco **enquanto** a condição for `true`.

Use quando **não se sabe** quantas voltas serão: depende do que acontece dentro do laço.
||| >
```javascript
let saldo = 10;
let qtd = 0;

while (saldo >= 4.5) {
  saldo -= 4.5;
  qtd++;
}
console.log(`Passagens: ${qtd}`);
```

```term
Passagens: 2
```

## do...while: pelo menos uma vez
No `do...while` ("faça... enquanto"), o bloco roda **primeiro** e a condição é conferida **depois**.

Por isso ele roda **pelo menos uma vez**. É o laço certo para **perguntar até a resposta servir**.
||| >
```javascript
let idade;
do {
  idade = Number(
    prompt("Idade (0 a 120)?"));
} while (idade < 0 || idade > 120);
```

> [!tip] Repare no ponto e vírgula
> O `do...while` termina com `;` depois do parêntese.

## Cuidado com o laço infinito
Se a condição **nunca** ficar `false`, o laço não para: é um **laço infinito**. A página trava.

Confira sempre se alguma coisa **dentro** do laço muda a condição.
||| >
```javascript
// ERRADO: i nunca muda
let i = 1;
while (i <= 3) {
  console.log(i);
}

// CERTO: o passo muda o i
while (i <= 3) {
  console.log(i);
  i++;
}
```

## break e continue
**`break`** encerra o laço na hora, mesmo que a condição ainda seja `true`.

**`continue`** pula o resto **desta** volta e vai para a próxima.
||| >
```javascript
for (let i = 1; i <= 6; i++) {
  if (i === 3) {
    continue;  // pula o 3
  }
  if (i === 5) {
    break;     // para no 5
  }
  console.log(i);
}
// mostra: 1, 2 e 4
```

## Contador e acumulador no laço
Um **contador** soma 1 a cada vez que algo acontece: `qtd++`.

Um **acumulador** junta valores: `soma += valor`.

Os dois começam **antes** do laço, com 0, e são usados **depois** dele.
||| >
```javascript
const notas = [7, 4, 9];
let soma = 0;
let abaixo = 0;
for (let i = 0; i < 3; i++) {
  soma += notas[i];
  if (notas[i] < 6) {
    abaixo++;
  }
}
console.log(soma / 3, abaixo);
```

<p class="muted">Os colchetes guardam uma lista de valores: é um array, da Aula 12. <code>notas[0]</code> é o primeiro.</p>

## Qual laço usar?
| Situação | Laço |
|---|---|
| sei quantas voltas: de 1 a 10, cada aluno | `for` |
| repete até algo acontecer | `while` |
| pergunta até a resposta servir | `do...while` |
|||
> [!goal] O mesmo problema, três laços
> Todo `for` pode virar `while`, e o contrário também. Escolha o que deixa o código **mais fácil de ler**.

> [!note] Bloco sempre com chaves
> Como no `if`, use sempre `{ }` e recue as linhas de dentro.

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Laço** (loop) | estrutura que repete um bloco |
| **Volta** (iteração) | cada repetição do bloco |
| **for** | laço com início, condição e passo |
| **Contador** | variável que conta: começa em 0 e soma 1 |
| **Acumulador** | variável que junta valores: `soma += valor` |
| **Índice** | o número que conta as voltas, quase sempre `i` |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **while** | "enquanto": repete enquanto a condição for `true` |
| **do...while** | roda o bloco e depois confere: pelo menos uma vez |
| **Laço infinito** | laço cuja condição nunca fica `false` |
| **break** | encerra o laço na hora |
| **continue** | pula para a próxima volta |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Repetição | rodar o mesmo bloco várias vezes
for | sei quantas voltas | `for (let i = 1; i <= 10; i++)` ;; while | enquanto for `true` | depende do que acontece ;; do...while | pelo menos uma vez | perguntar até servir
break | encerra o laço ;; continue | pula a volta ;; Contador e acumulador | `qtd++` · `soma += valor` | começam antes do laço
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Laço infinito | nada muda a condição | a página trava ;; Fronteira | `<` ou `<=`? | conte as voltas ;; Zerar no lugar certo | antes do laço | não dentro dele
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:1-7}}

## O que aparece na tela
{{saida:8-20}}
||| <
> [!tip] Teste o do...while
> Rode de novo e erre a senha três vezes: a pergunta volta até você digitar **1234**.

## O coração do exemplo (1/4)
{{codigo:4-12}}
||| <<
O `for` roda 5 voltas: `v` começa em 1, a condição `v <= voltas` é conferida antes de cada volta e `v++` soma 1 no fim.

`total` **acumula** os tempos para a média.

## O coração do exemplo (2/4)
{{codigo:14-22}}
||| <
O `while` não sabe quantas voltas vai dar: repete **enquanto** ainda tem água.

Cada gole tira 150 ml, e o contador `goles` conta as voltas: 4.

## O coração do exemplo (3/4)
{{codigo:24-30}}
||| <<
O `do...while` pergunta **antes** de conferir: a senha é pedida pelo menos uma vez.

Enquanto a resposta for diferente de `"1234"`, a pergunta volta.

## O coração do exemplo (4/4)
{{codigo:32-42}}
||| <<
`continue` pula o resto da volta: os pares não aparecem.

`break` encerra o laço inteiro: ao chegar no 9, o `for` para, mesmo antes do 10.

# Exercício
## Parte 1 · Quantas voltas?
Sem rodar, escreva o que cada laço mostra.

```javascript
// a)
for (let i = 0; i < 3; i++) {
  console.log(i);
}
// b)
for (let i = 10; i > 0; i -= 4) {
  console.log(i);
}
```
||| <
```javascript
// c)
let n = 1;
while (n < 20) {
  n *= 3;
}
console.log(n);
// d)
let k = 5;
do {
  console.log(k);
} while (k < 5);
```

## Parte 2 · Tabuada
Crie no vsx o arquivo `tabuada.js`. O programa deve:

1. perguntar um **número** com `prompt`;
2. mostrar a tabuada desse número, de 1 a 10, com `for`;
3. no fim, mostrar a **soma** de todos os resultados.
|||
```term
Número? 7
7 x 1 = 7
7 x 2 = 14
...
7 x 10 = 70
Soma: 385
```
<p class="muted">Um jeito possível de a tela ficar.</p>

# Desafio
## Adivinhe o número
Crie `adivinhe.js`. O programa sorteia um número de 1 a 10 e pergunta até a pessoa acertar, dizendo se o número é **maior** ou **menor**. No fim, mostra em quantas tentativas acertou.
|||
```term
Seu palpite? 3
É maior!
Seu palpite? 9
É menor!
Seu palpite? 6
Acertou em 3 tentativas
```

## Adivinhe o número: o sorteio
`Math.floor(Math.random() * 10) + 1` sorteia de 1 a 10: `Math.random()` dá um número entre 0 e 1, e `Math.floor` tira a parte decimal.

O resultado vai de 0 a 9; o `+ 1` leva para 1 a 10.
||| >
```javascript
const secreto =
  Math.floor(Math.random() * 10) + 1;
```

### Antes de entregar, confira
- [ ] Alguma coisa dentro do laço muda a condição?
- [ ] Contadores e acumuladores começam antes do laço?

{{proxima}}
