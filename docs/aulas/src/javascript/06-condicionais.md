---
aula: 06
titulo: Estruturas condicionais
sub: if, else, else if e switch: o programa escolhe o caminho de acordo com as condições.
exemplo: boletim.js
roda: sim
entradas: 7.5 | 3 | 3
espera: Situação: aprovado[\s\S]*Merenda: frango com legumes
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Rodar um bloco só quando a condição é verdadeira, com **`if`**.
2. Escolher entre dois caminhos com **`else`** e entre várias faixas com **`else if`**.
3. Juntar condições com `&&` e `||` dentro do `if`.
4. Comparar um valor com vários casos usando **`switch`**, `break` e `default`.

# Explicação
## Decidir: o caminho depende da condição
Até agora, o programa rodava **todas** as linhas, de cima para baixo.

Uma **estrutura condicional** faz o programa **escolher**: algumas linhas só rodam se uma **condição** for verdadeira.

A condição é uma expressão que dá `true` ou `false`, como as comparações da Aula 03.
|||
```javascript
const idade = 17;

if (idade >= 16) {
  console.log("Pode votar");
}
console.log("Fim");
```

```term
Pode votar
Fim
```

## if: só quando é true
`if` quer dizer "**se**". A condição fica entre **parênteses**; o que deve rodar fica no **bloco**, entre `{ }`.

Se a condição der `false`, o bloco é **pulado** e o programa segue depois do `}`.
|||
```javascript
const saldo = 3;

if (saldo < 5) {
  console.warn("Saldo baixo!");
}
// com saldo 8, nada aparece
```

> [!tip] Recue o bloco
> As linhas de dentro do bloco ficam **2 espaços** mais para a direita. O computador não exige, mas quem lê enxerga o que está dentro do `if`.

## else: o outro caminho
`else` quer dizer "**senão**". O bloco do `else` roda quando a condição do `if` dá `false`.

Assim, **um dos dois** blocos sempre roda, nunca os dois.
|||
```javascript
const nota = 5;

if (nota >= 6) {
  console.log("Aprovado");
} else {
  console.log("Recuperação");
}
```

```term
Recuperação
```

## else if: várias faixas
Com `else if` ("senão, se") dá para testar **várias condições** em sequência.

As condições são testadas **de cima para baixo**. A **primeira** que der `true` decide, e as outras são puladas.

O `else` do fim pega **todo o resto**.
||| >
```javascript
const temp = 31;

if (temp < 15) {
  console.log("frio");
} else if (temp < 25) {
  console.log("agradável");
} else if (temp < 30) {
  console.log("quente");
} else {
  console.log("muito quente");
}
```

## A ordem das condições importa
Se a condição mais **larga** vier primeiro, ela engole as outras.

No código ao lado, toda nota maior ou igual a 6 também é maior ou igual a 4: o "aprovado" nunca aparece.

> [!goal] Do mais restrito para o mais largo
> Comece pela faixa mais **apertada**: primeiro `>= 6`, depois `>= 4`.
||| >
```javascript
// ERRADO: a ordem está trocada
const nota = 8;

if (nota >= 4) {
  console.log("recuperação");
} else if (nota >= 6) {
  console.log("aprovado");
}
// mostra: recuperação
```

## Condições com && e ||
A condição do `if` pode juntar comparações com os operadores lógicos da Aula 03.

`&&` exige **as duas**; `||` se contenta com **uma**.

Use parênteses quando misturar os dois: eles deixam claro o que vem primeiro.
||| >
```javascript
const idade = 15;
const comAdulto = true;

if (idade >= 18 || comAdulto) {
  console.log("Pode entrar");
}

const dia = 6;
if (dia === 0 || dia === 6) {
  console.log("Fim de semana");
}
```

## Qualquer valor vira condição
Se a condição não for `true` ou `false`, o JavaScript converte: os valores **falsy** da Aula 02 (`0`, `""`, `null`, `undefined`, `NaN`) contam como `false`.

Isso serve para conferir se a pessoa **digitou alguma coisa** no `prompt`.
||| >
```javascript
const nome = prompt("Seu nome?");

if (nome) {
  console.log(`Oi, ${nome}!`);
} else {
  console.log("Você não digitou.");
}
```

<p class="muted">Vazio ("") ou Cancelar (null) caem no else.</p>

## switch: um valor, vários casos
O `switch` compara **um valor** com vários **casos** (`case`). Ele usa a igualdade estrita `===`.

Quando acha o caso igual, roda as linhas dali para baixo até o **`break`**, que sai do `switch`.

**`default`** é o caso padrão: roda quando nenhum `case` combina.
||| >
```javascript
const opcao = 2;

switch (opcao) {
  case 1:
    console.log("Novo jogo");
    break;
  case 2:
    console.log("Continuar");
    break;
  default:
    console.log("Opção inválida");
}
```

## Casos juntos e o break esquecido
Sem `break`, o programa **continua** nos casos de baixo. Isso se chama **fall-through** ("cair através").

Às vezes é de propósito: dois `case` seguidos, sem nada entre eles, dão o mesmo resultado.
||| >
```javascript
const mes = 7;

switch (mes) {
  case 1:
  case 7:
  case 12:
    console.log("Férias");
    break;
  default:
    console.log("Aulas");
}
```

## if ou switch?
| Situação | Use |
|---|---|
| faixas de valores: `nota >= 6` | `if` / `else if` |
| condições com `&&` ou `\|\|` | `if` |
| um valor com opções exatas: menu, dia da semana | `switch` |
| só um caminho opcional | `if` sozinho |
|||
> [!tip] Tudo o que o switch faz, o if também faz
> O `switch` só é mais fácil de ler quando são **muitas opções exatas** do mesmo valor.

> [!note] Bloco sempre com chaves
> Um `if` com uma linha só aceita ficar sem `{ }`, mas, ao acrescentar outra linha, é fácil esquecer. Use sempre as chaves.

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Estrutura condicional** | faz o programa escolher quais linhas rodam |
| **Condição** | expressão que dá `true` ou `false` |
| **if** | "se": roda o bloco quando a condição é `true` |
| **else** | "senão": roda quando a condição do `if` é `false` |
| **else if** | "senão, se": testa outra condição em sequência |
| **Bloco** | as linhas entre `{ }` que rodam juntas |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Recuo** | os espaços no começo da linha que mostram o que está dentro do bloco |
| **switch** | compara um valor com vários casos |
| **case** | um dos valores que o `switch` compara |
| **break** | sai do `switch` |
| **default** | o caso padrão: quando nenhum `case` combina |
| **Fall-through** | sem `break`, o programa continua nos casos de baixo |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Condicionais | o programa escolhe o caminho
if | roda só se for `true` | `if (saldo < 5) { }` ;; else | o outro caminho | um dos dois sempre roda ;; else if | várias faixas | a primeira `true` decide
switch | um valor, vários casos | `switch (opcao)` ;; break | sai do `switch` | evita cair no próximo ;; default | nenhum caso combinou | o "senão" do `switch`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Ordem | do mais restrito ao mais largo | `>= 6` antes de `>= 4` ;; = ou === | `=` guarda, `===` compara | `if (x === 1)` ;; Break esquecido | cai no caso de baixo | fall-through
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

> [!tip] Responda diferente
> Rode com **9.5** e **0** faltas; depois com **3** e **20** faltas; e com o dia **7**.

## O coração do exemplo (1/5)
{{codigo:5-14}}
||| <
As respostas são convertidas logo na entrada.

O `if` sozinho só mostra o aviso quando passa de 10 faltas; senão, nada acontece.

## O coração do exemplo (2/5)
{{codigo:16-28}}
||| <
As condições são testadas **de cima para baixo**: a primeira `true` decide.

Com nota 7.5 e 3 faltas, a primeira é `false` e a segunda é `true`: aprovado. As de baixo nem são testadas.

## O coração do exemplo (3/5)
{{codigo:30-33}}
||| <<
Com `&&`, a mensagem só aparece se **as duas** condições forem `true`.

Com 3 faltas, `faltas === 0` é `false`: não aparece.

## O coração do exemplo (4/5)
{{codigo:35-46}}
||| <
O `switch` compara `dia` com cada `case`.

Quando acha o igual, roda dali para baixo até o `break`.

## O coração do exemplo (5/5)
{{codigo:47-56}}
||| <
Os `case 3` e `case 4` estão juntos: os dois dão frango.

O `default` vale quando nenhum `case` combina, como o dia 7.

# Exercício
## Parte 1 · Qual caminho?
Para cada valor de `x`, escreva o que aparece.

```javascript
if (x > 10) {
  console.log("A");
} else if (x > 5) {
  console.log("B");
} else if (x === 5) {
  console.log("C");
} else {
  console.log("D");
}
```
|||
- a) `x = 12` ___
- b) `x = 10` ___
- c) `x = 5` ___
- d) `x = 0` ___
- e) `x = "7"` (texto) ___

> [!tip] Na letra e
> `>` converte o texto para número, mas `===` não converte.

## Parte 2 · Ingresso do cinema
Crie no vsx o arquivo `cinema.js`. O programa deve:

1. perguntar a **idade** com `prompt`;
2. perguntar com `confirm` se a pessoa é **estudante**;
3. pagar **meia** (R$ 15) quem tem até 12 anos, 60 ou mais, ou é estudante;
4. os outros pagam **inteira** (R$ 30);
5. mostrar o tipo e o valor do ingresso.
|||
```term
Idade? 16
Ingresso: meia
Valor: R$ 15
```
<p class="muted">Um jeito possível, com 16 anos e estudante.</p>

> [!tip] Dica
> Uma condição só, com `||`, resolve os três casos de meia.

# Desafio
## Calculadora com switch
Crie `calculadora.js`. O programa pergunta **dois números** e uma **operação** (`+`, `-`, `*` ou `/`) e mostra o resultado.

Use `switch` para a operação e `default` para operação inválida. Na divisão por **zero**, mostre com `console.error` que não dá para dividir.
|||
```term
Primeiro número? 8
Segundo número? 2
Operação (+ - * /)? /
8 / 2 = 4
```

### Antes de entregar, confira
- [ ] As condições estão do mais restrito ao mais largo?
- [ ] Cada `case` tem o seu `break`?
- [ ] Comparei com `===`, e não com `=`?

{{proxima}}
