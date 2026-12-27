---
aula: 03
titulo: Operadores aritméticos, relacionais, lógicos e de atribuição
sub: Fazer contas, comparar valores, juntar condições e encurtar a escrita: os operadores que transformam dados em respostas.
exemplo: operadores.js
roda: sim
espera: Módulo \(resto\): 2[\s\S]*5 === '5': false[\s\S]*Placar: 6[\s\S]*Menos um: 0
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Fazer contas com os operadores **aritméticos**, inclusive **módulo** `%` e **potência** `**`.
2. Comparar valores com os operadores **relacionais** e saber por que usar `===`.
3. Juntar condições com `&&`, `||` e `!`.
4. Encurtar contas com `++`, `--`, `+=`, `-=`, `*=`, `%=` e `**=`.

# Explicação
## Operador e operando
Um **operador** é um símbolo que faz uma operação: `+`, `>`, `&&`. Os valores que ele usa se chamam **operandos**: em `a + b`, `a` e `b` são operandos.

Juntos, operadores e operandos formam uma **expressão**: um pedaço de código que **dá um valor**.
|||
```javascript
const a = 17;
const b = 5;
const soma = a + b;   // 22
const maior = a > b;  // true
```

<div class="memory"><div class="cell"><span class="label">soma</span><div class="val">22</div><div class="kind">number</div></div><div class="cell"><span class="label">maior</span><div class="val">true</div><div class="kind">boolean</div></div></div>

## Operadores aritméticos
| Operador | Faz | Exemplo | Resultado |
|---|---|---|---|
| `+` | soma | `17 + 5` | `22` |
| `-` | subtração | `17 - 5` | `12` |
| `*` | multiplicação | `17 * 5` | `85` |
| `/` | divisão | `17 / 5` | `3.4` |
||| <<
Em JavaScript, a divisão `/` sempre dá o resultado **com a parte decimal**: `17 / 5` é `3.4`.

Para pegar só a parte inteira, use `Math.floor(17 / 5)`, que dá `3`.

## Módulo e potência
| Operador | Faz | Exemplo | Resultado |
|---|---|---|---|
| `%` | **módulo**: o resto da divisão | `17 % 5` | `2` |
| `**` | **potência** | `2 ** 3` | `8` |
||| <<
O **módulo** `%` devolve **o que sobra** da divisão. Lê-se "17 módulo 5".

**Potência** é multiplicar o número por ele mesmo: `2 ** 3` é `2 * 2 * 2`.

> [!tip] O `+` também junta textos
> Com uma string, o `+` faz **concatenação**, como na Aula 02.

## Para que serve o módulo
```term
  17 | 5
 -15   3   ← quociente
  --
   2       ← resto
```

O **quociente** 3 é só a parte inteira de 17 / 5. O **resto** 2 é `17 % 5`.
|||
| Para quê | Exemplo |
|---|---|
| saber se é **par** | `n % 2 === 0` |
| separar **horas e minutos** | `130 % 60` = 10 min |
| pegar o **último dígito** | `437 % 10` = 7 |
| repetir em **ciclo** | `dia % 7` volta a 0 a cada semana |

## Operadores relacionais
Eles **comparam** dois valores e respondem sempre `true` ou `false`.
|||
| Operador | Pergunta | Exemplo |
|---|---|---|
| `>` | maior? | `17 > 5` → `true` |
| `<` | menor? | `17 < 5` → `false` |
| `>=` | maior ou igual? | `6 >= 6` → `true` |
| `<=` | menor ou igual? | `17 <= 5` → `false` |

## Igual e diferente: === e !==
> [!goal] Use === e !==
> `===` é a **igualdade estrita**: compara o valor **e o tipo**. `==` converte os tipos antes (coerção): `5 == "5"` dá `true`.
|||
| Operador | Pergunta | Exemplo |
|---|---|---|
| `===` | igual e do mesmo tipo? | `5 === "5"` → `false` |
| `!==` | diferente? | `5 !== 8` → `true` |

## Operadores lógicos: &&, || e !
Juntam respostas `true` ou `false` numa só.

- `&&` (**E**): `true` só se **as duas** forem `true`.
- `||` (**OU**): `true` se **pelo menos uma** for `true`.
- `!` (**NÃO**): **inverte** a resposta.

|||
```javascript
// 16 anos ou mais E ingresso
const entra =
  idade >= 16 && temIngresso;
// domingo (0) OU sábado (6)
const folga =
  dia === 0 || dia === 6;
// NÃO é folga
const util = !folga;
```

## Tabela-verdade
A **tabela-verdade** mostra todas as combinações possíveis de `true` e `false` de uma operação lógica.

Leia uma linha por vez: com A e B daquela linha, cada coluna mostra o resultado.
||| >>
| A | B | A `&&` B | A `\|\|` B | `!`A |
|---|---|---|---|---|
| `true` | `true` | `true` | `true` | `false` |
| `true` | `false` | `false` | `true` | `false` |
| `false` | `true` | `false` | `true` | `true` |
| `false` | `false` | `false` | `false` | `true` |


## Atribuição composta: contas mais curtas
Quando a conta usa **a própria variável**, dá para escrever mais curto. Isso se chama **atribuição composta**.

Somar 1 se chama **incremento** (`++`); tirar 1, **decremento** (`--`).

São muito usados em **contadores** e **placares**.
|||
| Curto | É o mesmo que | Se `p` valia 10 |
|---|---|---|
| `p++` | `p = p + 1` | `11` |
| `p--` | `p = p - 1` | `9` |
| `p += 5` | `p = p + 5` | `15` |
| `p -= 3` | `p = p - 3` | `7` |
| `p *= 2` | `p = p * 2` | `20` |
| `p /= 2` | `p = p / 2` | `5` |
| `p %= 3` | `p = p % 3` | `1` |
| `p **= 2` | `p = p ** 2` | `100` |

## Precedência: quem vem primeiro
**Precedência** é a ordem em que os operadores são calculados, como na matemática. Na dúvida, use **parênteses**: o que está dentro deles vem primeiro.
|||
| Ordem | Operadores |
|---|---|
| 1º | `( )` parênteses |
| 2º | `**` potência |
| 3º | `*` `/` `%` |
| 4º | `+` `-` |
| 5º | `>` `<` `>=` `<=` |
| 6º | `===` `!==` |
| 7º | `&&`, depois `\|\|` |
| 8º | `=` `+=` e os outros de atribuição |

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Operador / operando** | símbolo que faz a operação / cada valor que ele usa |
| **Expressão** | pedaço de código que dá um valor: `a + b` |
| **Módulo** | o operador `%`: o resto da divisão, `17 % 5` = 2 |
| **Potência** | o operador `**`: `2 ** 3` = 8 |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Operador relacional** | compara e responde `true` ou `false`: `>`, `===`… |
| **Igualdade estrita** | `===`: compara o valor e o tipo, sem converter |
| **Operador lógico** | junta respostas: `&&` (E), `\|\|` (OU), `!` (NÃO) |
| **Tabela-verdade** | tabela com todas as combinações de `true` e `false` de uma operação lógica |
| **Atribuição composta** | conta e guarda de uma vez: `+=`, `*=`, `%=`… |
| **Incremento / decremento** | somar 1 (`++`) / tirar 1 (`--`) |
| **Precedência** | a ordem em que os operadores são calculados |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Operadores | transformam valores em novos valores
Aritméticos | dão um **número** | `+ - * /` `%` (módulo) `**` (potência) ;; Relacionais | dão `true` ou `false` | `> < >= <= === !==` ;; Lógicos | juntam respostas | `&&` `||` `!`
Atribuição composta | conta com a própria variável | `p += 3` `p %= 7` `p **= 2` ;; Incremento e decremento | soma ou tira 1 | `p++` `p--` ;; Precedência | parênteses primeiro | `(a + b) * 2`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns com operadores
=== ou == | `===` não converte o tipo | `5 === "5"` → `false` ;; / em JavaScript | dá a parte decimal | `Math.floor` para o inteiro ;; = ou === | `=` guarda · `===` compara | `nota === 10`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida:1-11}}

## O que aparece na tela
{{saida:12-18}}
|||
> [!tip] Rode de novo com outros números
> Troque `a` e `b` por **20** e **4**: o resto vira 0. Depois troque `noTempo` para `true` e veja o `&&` mudar.

> [!goal] Siga o placar
> 0 → 3 → 5 → **6**. Tira 2 e dobra: **8**. Ao quadrado, 64; 64 % 7 é **1**. Menos um: **0**.

## O coração do exemplo (1/5)
{{codigo:5-13}}
||| <<
Os aritméticos fazem contas com `a` (17) e `b` (5).

A divisão dá `3.4`, com a parte decimal; o módulo dá `2`, o resto. `2 ** 3` é 2 × 2 × 2 = 8.

## O coração do exemplo (2/5)
{{codigo:15-20}}
||| <<
Os relacionais respondem `true` ou `false`.

`5 === "5"` é `false`: os tipos são diferentes (número e texto). `5 == "5"` converte antes e dá `true`: por isso se usa `===`.

## O coração do exemplo (3/5)
{{codigo:22-27}}
||| <<
`temBola && noTempo` é `false`: o E exige as duas.

O `||` se contenta com uma: `true`. `!noTempo` inverte o `false`: `true`.

## O coração do exemplo (4/5)
{{codigo:29-38}}
||| <<
O placar começa em 0. `+= 3` e `+= 2` somam as cestas; `++` soma o lance livre: 6.

`-= 2` tira 2 e `*= 2` dobra: 8.

## O coração do exemplo (5/5)
{{codigo:39-43}}
||| <
`**= 2` eleva ao quadrado: 64. `%= 7` guarda o resto de 64 por 7: 1. `--` tira 1: 0.

> [!tip] Siga com o dedo
> Escreva no caderno o valor de `pontos` depois de cada linha. Depois confira com o que o vsx mostrou.

# Exercício
## Parte 1 · Calcule sem o computador
Considere `const a = 10`, `const b = 3` e `const ok = true`. Escreva o resultado.

- a) `a + b * 2` ___
- b) `a % b` ___
- c) `a / 4` ___
- d) `b ** 2` ___
- e) `a > b && b > 5` ___
|||
- f) `a > b || b > 5` ___
- g) `!ok` ___
- h) `a % 2 === 0` ___
- i) `"10" === a` ___
- j) `"10" == a` ___

> [!note] Atenção na letra a
> Multiplicação vem **antes** da soma. Olhe a tabela de precedência.

## Parte 2 · Tempo de tela
Crie no vsx o arquivo `tempo.js`. O programa deve:

1. guardar os **minutos** que um aluno passou no celular no dia: 200;
2. mostrar esse tempo em **horas e minutos**, usando `Math.floor` e `%`;
3. guardar numa variável se o tempo **passou de 3 horas** (180 minutos) e mostrar;
4. somar **30 minutos de bônus** com `+=` e mostrar o novo total;
5. mostrar se o novo total é **par**, usando `%` e `===`.
|||
```term
Isso é 3 h e 20 min
Passou de 3 horas? true
Com o bônus: 230 minutos
É par? true
```
<p class="muted small">Um jeito possível de a tela ficar.</p>

> [!tip] Dica
> As horas são `Math.floor(minutos / 60)`; o que sobra, `minutos % 60`.

# Desafio
## Quanto vale no final?
```javascript
let x = 4;
x += 6;
x *= 3;
x--;
x %= 7;
x **= 2;
x = x - 2 * x;
console.log(x);
console.log(x < 0 &&
  x % 2 === 0);
```
|||
Sem rodar, descubra o valor de `x` depois de cada linha. Monte uma tabela no caderno, linha por linha, e só depois confira no vsx.

### Antes de entregar, confira
- [ ] Usei `%` para o resto e `Math.floor` para a parte inteira?
- [ ] Comparei com `===` e `!==`?
- [ ] Usei parênteses quando a ordem podia confundir?

{{proxima}}
