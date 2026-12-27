---
aula: 02
titulo: Tipos de dados e conversão de tipos
sub: Texto, número, verdadeiro ou falso: o tipo decide o que dá para fazer com o valor, e às vezes é preciso trocar.
exemplo: tipos.js
roda: sim
espera: null é object[\s\S]*Soma sem converter: 428[\s\S]*Soma convertida: 50[\s\S]*NaN
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Reconhecer os **tipos primitivos**: `string`, `number`, `boolean`, `undefined` e `null`.
2. Descobrir o tipo de um valor com **`typeof`**.
3. Converter valores com `Number`, `parseInt`, `parseFloat`, `String` e `Boolean`.
4. Prever o que a **conversão implícita** faz com `+` e `*`.

# Explicação
## Todo valor tem um tipo
O **tipo** diz que espécie de valor é: texto, número, sim ou não. Ele decide **o que dá para fazer** com o valor.

Em JavaScript, o tipo é do **valor**, não da variável: isso se chama **tipagem dinâmica**.

Os tipos ao lado são **primitivos**: valores simples, que não se dividem em partes.
|||
| Tipo | Guarda | Exemplo |
|---|---|---|
| `string` | texto entre aspas | `"Joana"` |
| `number` | número | `16` `1.62` |
| `boolean` | verdadeiro ou falso | `true` `false` |
| `undefined` | **sem valor** ainda | `let equipe;` |
| `null` | vazio **de propósito** | `null` |

## string, number e boolean
**string** é texto. Pode usar aspas duplas `"..."` ou simples `'...'`, mas abra e feche com a mesma.

**number** é qualquer número. A parte decimal usa **ponto**: `1.62`, nunca `1,62`.

**boolean** só tem dois valores: `true` (verdadeiro) e `false` (falso). O nome vem de George Boole, matemático da lógica.
|||
```javascript
const nome = "Joana";
const letra = 'J';
const idade = 16;
const altura = 1.62;
const federada = false;
const temVaga = true;
```

> [!goal] "16" não é 16
> Com aspas é **texto**: `"16"` é uma string com os caracteres 1 e 6. Sem aspas é **número**.

## undefined e null
**undefined** quer dizer "**ainda não** recebeu valor". É o que a variável tem quando é declarada sem `=`.

**null** quer dizer "**sem valor, de propósito**". Quem escreve o programa coloca `null` para dizer: aqui não tem nada.

> [!note] Um erro antigo do JavaScript
> `typeof null` responde `"object"`. É um erro da primeira versão da linguagem, de 1995, que nunca foi corrigido para não quebrar sites antigos.
|||
```javascript
let equipe;
console.log(equipe);
// mostra: undefined

const patrocinio = null;
console.log(patrocinio);
// mostra: null
console.log(typeof null);
// mostra: object
```

## typeof: perguntar o tipo
**`typeof`** é um **operador**: ele recebe um valor e responde, numa string, o nome do tipo.

É útil para **conferir** o que chegou antes de fazer uma conta.
|||
| Expressão | Resposta |
|---|---|
| `typeof "Joana"` | `"string"` |
| `typeof 16` | `"number"` |
| `typeof false` | `"boolean"` |
| `typeof equipe` | `"undefined"` |
| `typeof null` | `"object"` (o erro antigo) |

## Conversão explícita: você pede
**Converter** é transformar um valor de um tipo em outro. Na conversão **explícita**, o código pede a troca com uma **função**: um comando com nome e parênteses.

| Função | Faz |
|---|---|
| `Number(x)` | texto vira número |
| `parseInt(x)` | pega o inteiro do começo |
| `parseFloat(x)` | pega o número com vírgula do começo |
|||
**Exemplo e resultado**
```javascript
Number("42")         // 42
parseInt("42 min")   // 42
parseFloat("1.62 m") // 1.62
```

## Conversão explícita: texto, boolean e NaN
| Função | Faz |
|---|---|
| `String(x)` | vira texto |
| `Boolean(x)` | vira `true` ou `false` |

Quando o texto não é um número, o resultado é **`NaN`** (*Not a Number*, "não é um número"): é do tipo `number`, mas indica uma conversão que deu errado.
|||
**Exemplo e resultado**
```javascript
String(42)     // "42"
Boolean(0)     // false
Number("abc")  // NaN
```

## Conversão implícita: o JavaScript decide
Na conversão **implícita** (também chamada **coerção**), o JavaScript troca o tipo **sozinho**, sem você pedir.

O `+` com uma string **junta textos** (**concatenação**).
||| >>
| Expressão | Resultado | Por quê |
|---|---|---|
| `"42" + 8` | `"428"` | `+` com texto junta |
| `Number("42") + 8` | `50` | os dois são números |

## Os outros operadores convertem para número
Os outros operadores aritméticos, como `*`, `-` e `/`, tentam **converter para número**. Só o `+` junta textos.

> [!goal] O erro mais comum
> O que vem de um campo de formulário ou do `prompt` chega como **string**. Converta com `Number` antes de somar.
||| >>
| Expressão | Resultado | Por quê |
|---|---|---|
| `"5" * 2` | `10` | `*` converte para número |
| `"5" + 2` | `"52"` | `+` com texto junta |
| `"5" - 2` | `3` | `-` converte para número |

## Verdadeiro ou falso para qualquer valor
Em condições (Aula 06), o JavaScript converte qualquer valor para boolean. Os valores que viram `false` se chamam **falsy** ("falsos"). Todos os outros são **truthy** ("verdadeiros").

Só **seis** valores comuns são falsy. Decore a lista: todo o resto vira `true`, até `"0"` e `"false"` (são textos com conteúdo).
|||
| Valor falsy | É |
|---|---|
| `false` | o próprio falso |
| `0` | o número zero |
| `""` | a string vazia |
| `null` | vazio de propósito |
| `undefined` | sem valor |
| `NaN` | conta que deu errado |

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Tipo** | a espécie de valor: texto, número, verdadeiro ou falso… |
| **Tipo primitivo** | tipo de valor simples: `string`, `number`, `boolean`, `undefined`, `null` |
| **string** | texto entre aspas |
| **number** | número; a parte decimal usa ponto |
| **boolean** | `true` (verdadeiro) ou `false` (falso) |
| **undefined / null** | sem valor ainda / vazio de propósito |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Tipagem dinâmica** | o tipo é do valor, não da variável: a mesma variável pode guardar tipos diferentes |
| **typeof** | operador que responde o nome do tipo de um valor |
| **Conversão explícita** | trocar o tipo pedindo com uma função: `Number("42")` |
| **Coerção** | conversão implícita: o JavaScript troca o tipo sozinho |
| **NaN** | *Not a Number*: o resultado de uma conversão para número que falhou |
| **Falsy / truthy** | valores que viram `false` / `true` numa condição |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Tipos de dados | o tipo decide o que dá para fazer com o valor
string | texto entre aspas | `"Joana"` ;; number | decimal com ponto | `16` `1.62` ;; boolean | `true` `false` ;; undefined e null | sem valor · vazio de propósito
typeof | pergunta o tipo | `typeof 16` → `"number"` ;; Conversão explícita | você pede | `Number` `parseInt` `String` ;; Coerção | o JavaScript decide | `"5" * 2` → `10`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns com tipos
`+` com texto | junta em vez de somar | `"42" + 8` → `"428"` ;; NaN | texto que não é número | `Number("abc")` ;; Falsy | só 6 valores viram `false` | `false 0 "" null undefined NaN`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida:1-9}}

## O que aparece na tela
{{saida:10-17}}
|||
> [!tip] Mude e rode de novo
> Troque `"42"` por `"42.5"` e veja o que `Number` e `parseInt` fazem de diferente. Depois troque por `"quarenta"`.

> [!goal] null é object?
> Sim: é o erro antigo do `typeof`. Para saber se algo é `null`, compare: `patrocinio === null` (Aula 03).

## O coração do exemplo (1/5)
{{codigo:4-10}}
||| <<
O comentário ao lado de cada valor diz o tipo: `string` é texto, `number` é número (com ou sem decimal), `boolean` é sim ou não.

`equipe` foi declarada sem `=`: fica `undefined`. `patrocinio` recebeu `null`: vazio de propósito.

## O coração do exemplo (2/5)
{{codigo:12-21}}
||| <
`typeof` responde o tipo de cada valor. Os valores separados por vírgula saem na mesma linha.

Na última linha, `typeof patrocinio` responde `object`: o erro antigo do `null`.

## O coração do exemplo (3/5)
{{codigo:23-32}}
||| <
`tempoTexto` é a string `"42"`, como chega de um formulário.

Somar 8 **junta** os textos: `428`. Depois de `Number`, a soma dá **50**.

## O coração do exemplo (4/5)
{{codigo:33-40}}
||| <
`parseInt` e `parseFloat` pegam o número do **começo** do texto e ignoram o resto (`min`, `m`).

`String` faz o caminho de volta: número vira texto. `"abc"` não é número: `NaN`.

## O coração do exemplo (5/5)
{{codigo:42-49}}
||| <<
O `*` converte o `"5"` em número: 10. O `+` com texto junta: `"52"`.

`Boolean` mostra o que conta como falso: `0` e `""` viram `false`; `"oi"` vira `true`.

# Exercício
## Parte 1 · Qual é o tipo? Qual é o resultado?
Escreva no caderno o resultado de cada expressão e o **tipo** dele.

- a) `typeof "3.5"` ___
- b) `"3" + 4` ___
- c) `"3" * 4` ___
- d) `Number("3") + 4` ___
- e) `parseInt("12 anos")` ___
- f) `Number("12 anos")` ___
- g) `Boolean("")` ___
- h) `Boolean("0")` ___
|||
> [!tip] Confira no vsx
> Depois de responder no caderno, escreva `console.log(...)` com cada expressão e confira.

> [!note] Atenção na letra h
> `"0"` é uma string **com um caractere**. Volte à lista dos seis falsy.

## Parte 2 · Ficha da corrida
Crie no vsx o arquivo `corrida.js`. O programa deve:

1. guardar a **idade** como texto, `"15"`, e o **peso** como texto, `"52.5 kg"`;
2. converter a idade com `Number` e o peso com `parseFloat`;
3. mostrar cada valor convertido **e o tipo dele**, com `typeof`;
4. mostrar a idade daqui a **3 anos** (tem de dar 18, não 153);
5. guardar a **equipe** com `null` ("não tem") e mostrar.
|||
```term
Idade: 15 number
Peso: 52.5 number
Daqui a 3 anos: 18
Equipe: null
```
<p class="muted small">Um jeito possível de a tela ficar.</p>

# Desafio
## Coerção em cadeia
Sem rodar, descubra o que cada linha mostra. Lembre que as contas vão **da esquerda para a direita**.

```javascript
console.log(1 + 2 + "3");
console.log("1" + 2 + 3);
console.log("10" - 4 + "2");
console.log("8" / "2" * "3");
console.log(Number("") + 5);
console.log(typeof (5 + "5"));
```
|||
### Antes de entregar, confira
- [ ] Converti os textos com `Number` antes de somar?
- [ ] Sei a diferença entre `undefined` e `null`?
- [ ] Sei os seis valores falsy?

{{proxima}}
