---
aula: 01
titulo: Declaração de variáveis: var, let e const
sub: Guardar valores com nome: quando o valor pode mudar, quando não pode e por que o var ficou para trás.
exemplo: variaveis.js
roda: sim
espera: Pontos: 7[\s\S]*fora: undefined[\s\S]*Assignment to constant
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar variáveis com **`let`** e **`const`** e escolher entre as duas.
2. Trocar o valor de uma variável com a **atribuição** `=`.
3. Explicar o que é **escopo de bloco** e por que o **`var`** escapa dele.
4. Mostrar valores na tela com **`console.log`**.

# Explicação
## O que é uma variável
Uma **variável** é uma caixa com **nome** que guarda um **valor** na memória. O programa usa o nome para ler e trocar o valor.

Em JavaScript, a variável nasce com uma **palavra-chave** antes do nome: `let`, `const` ou `var`. Isso se chama **declarar** a variável.

> [!tip] O ponto e vírgula
> Cada **instrução** (uma ordem para o computador) termina com `;`. O JavaScript às vezes aceita sem, mas com `;` fica claro onde cada uma acaba.
|||
```javascript
// guarda 0
let gols = 0;
// guarda "Ana"
const NOME = "Ana";

gols = 2;   // agora vale 2
console.log(NOME, gols);
// mostra: Ana 2
```

<div class="memory"><div class="cell"><span class="label">gols</span><div class="val">0 → 2</div><div class="kind">let: pode trocar</div></div><div class="cell"><span class="label">NOME</span><div class="val">"Ana"</div><div class="kind">const: fixo</div></div></div>

## let e const
| Palavra | O valor pode trocar? | Use quando |
|---|---|---|
| `let` | **sim** | o valor muda: placar, contador, saldo |
| `const` | **não** | o valor é fixo: nome do time, preço da entrada |
| `var` | sim | código **antigo**: evite em código novo |
||| <
> [!goal] Comece sempre pelo const
> Só troque para `let` se o programa precisar mudar o valor. Assim ninguém troca sem querer um valor fixo.

## Trocar uma const dá erro
**Constante** é o nome de uma variável `const`. Muita gente escreve as constantes de **configuração** em maiúsculas: `PONTOS_VITORIA`.

`TypeError` é o **tipo** do erro. A mensagem diz, em inglês: "atribuição a uma variável constante".
|||
```javascript
const PRECO = 12;
// erro: não dá para trocar
PRECO = 15;
```

```term
⟪TypeError:⟫
⟪Assignment to constant variable.⟫
```

## Nomes de variáveis
| Pode | Não pode |
|---|---|
| letras, números, `_` e `$` | **começar** com número: `1lugar` |
| `pontosTotal`, `nota1` | espaço: `pontos total` |
| acentos (`média`), mas evite | palavras do JavaScript: `let`, `if` |

O JavaScript diferencia **maiúsculas de minúsculas**: `nota` e `Nota` são duas variáveis diferentes.
|||
Para nomes com mais de uma palavra, use **camelCase**: a primeira palavra em minúscula e as outras começando com maiúscula.

```javascript
let pontosDoTime = 0;
let melhorJogador = "Bia";
const TAXA_DE_INSCRICAO = 20;
```

> [!tip] Nome bom explica o valor
> `p` não diz nada. `pontosDoTime` diz tudo.

## Escopo de bloco: onde a variável existe
**Escopo** é o pedaço do programa onde a variável existe. Um **bloco** é o que está entre `{` e `}`.

`let` e `const` só existem **dentro do bloco** onde nasceram. Fora dele, o nome não é conhecido.


> [!note] typeof
> `typeof` responde o **tipo** de um valor. Para um nome que não existe, ele responde `undefined` ("indefinido") em vez de dar erro. Você vai ver os tipos na Aula 02.
|||
```javascript
{
  let bonus = 5;
}
// fora do bloco:
console.log(typeof bonus);
// mostra: undefined
```

## O var escapa do bloco
`var` é diferente: ele **escapa** do bloco. A variável continua existindo depois do `}`.

Isso causava erros difíceis de achar, e por isso o `let` e o `const` chegaram em **2015**.
|||
```javascript
{
  var antigo = "escapei";
}
// fora do bloco:
console.log(antigo);
// mostra: escapei
```

## console.log: mostrar valores
`console.log(...)` escreve uma linha no **console**, a área de mensagens do programa. No vsx, o console aparece na tela quando você toca em ▶ Executar.

Os valores separados por **vírgula** saem na mesma linha, com um espaço entre eles.

**Comentários** começam com `//` e vão até o fim da linha: o computador ignora, quem lê o código entende.
|||
```javascript
const time = "Tubarões";
let pontos = 7;
console.log("Time:", time);
console.log("Pontos:", pontos);
// isto é um comentário
```

```term
Time: Tubarões
Pontos: 7
```

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Variável** | caixa com nome que guarda um valor na memória |
| **Declarar** | criar a variável com `let`, `const` ou `var` |
| **Atribuição** | guardar um valor com `=` (lê-se "recebe") |
| **Constante** | variável `const`: o valor não troca depois de guardado |
| **Palavra-chave** | palavra reservada do JavaScript, como `let` e `if`: não pode ser nome de variável |
| **Instrução** | uma ordem para o computador; termina com `;` |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Bloco** | o trecho entre `{` e `}` |
| **Escopo** | a parte do programa onde a variável existe |
| **camelCase** | nome com palavras juntas e maiúscula no começo de cada uma depois da primeira: `pontosDoTime` |
| **Console** | área de mensagens do programa; `console.log` escreve nela |
| **Comentário** | texto depois de `//` que o computador ignora |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Variáveis | caixas com nome para guardar valores
const | o valor **não troca** | comece por ela ;; let | o valor **pode trocar** | placar, contador ;; var | jeito **antigo** | evite em código novo
Declarar | palavra-chave, nome e valor | `let gols = 0;` ;; Atribuição | `=` guarda | `gols = 2;` ;; console.log | mostra no console | `console.log(gols)`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns com variáveis
Escopo de bloco | `let` e `const` vivem só no `{ }` | `var` escapa ;; Trocar uma const | dá erro | `TypeError` ;; Nomes | camelCase, sem espaço | não começa com número
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/5)
{{codigo:4-13}}
||| <
As **constantes** (`const`) guardam o que não muda no campeonato: o nome do time e quantos pontos vale uma vitória.

As variáveis `let` começam em 0 porque vão mudar a cada jogo.

## O coração do exemplo (2/5)
{{codigo:15-24}}
||| <<
A **atribuição** `vitorias = vitorias + 2` lê o valor antigo, soma 2 e guarda de volta.

Os pontos são calculados com os valores novos: 2 × 3 + 1 = 7.

## O coração do exemplo (3/5)
{{codigo:26-34}}
||| <
`bonus` nasceu **dentro do bloco** `{ }`: lá dentro ele existe e soma 5 aos pontos.

Fora do bloco, `typeof bonus` responde `undefined`: o nome não existe mais.

## O coração do exemplo (4/5)
{{codigo:36-41}}
||| <
`var` **escapa** do bloco: `antigo` continua existindo depois do `}`.

É por isso que se evita o `var` em código novo.

## O coração do exemplo (5/5)
{{codigo:43-50}}
||| <<
Trocar uma `const` dá **erro**. O `try` ("tentar") roda o código; se der erro, o `catch` ("pegar") recebe o erro sem parar o programa.

`erro.message` é o texto do erro, em inglês.

# Exercício
## Parte 1 · let ou const?
Para cada valor, escreva no caderno se ele deve ser **let** ou **const** e dê um bom nome em camelCase.

- a) o nome da escola ___
- b) a quantidade de gols de um jogador na partida ___
- c) o valor do pi, 3.14 ___
- d) o saldo do cartão do ônibus ___
- e) a data de nascimento de uma pessoa ___
- f) a nota que o professor pode corrigir ___
||| <
> [!tip] A pergunta que decide
> Esse valor **muda** durante o programa? Se não muda, é `const`.

Quais destes nomes são **inválidos**?

`nota1` · `1nota` · `nota final` · `notaFinal` · `let` · `_nota`

## Parte 2 · Cartão do ônibus
Crie no vsx o arquivo `onibus.js`. O programa deve:

1. guardar o **preço da passagem**, 4.50, numa `const`;
2. guardar o **saldo** do cartão, 20, numa `let`;
3. mostrar o saldo;
4. descontar **duas viagens** do saldo e mostrar o novo saldo;
5. recarregar **10** e mostrar o saldo final.
|||
```term
Saldo inicial: 20
Depois de 2 viagens: 11
Depois da recarga: 21
```
<p class="muted small">Um jeito possível de a tela ficar.</p>

> [!tip] Dica
> `saldo = saldo - 2 * PASSAGEM;` calcula a direita primeiro e depois guarda em `saldo`.

# Desafio
## Qual linha dá erro?
```javascript
const meta = 10;
let feitos = 3;
{
  let feitos = 8;
  console.log(feitos);
}
console.log(feitos);
feitos = feitos + meta;
console.log(feitos);
meta = meta + 1;
```
|||
Leia o código sem rodar. Para cada `console.log`, escreva o que aparece. Descubra também a **única linha** que dá erro e explique por quê.

### Antes de entregar, confira
- [ ] Usei `const` em tudo que não muda?
- [ ] Os nomes estão em camelCase e explicam o valor?
- [ ] Sei dizer onde cada `let` existe?

{{proxima}}
