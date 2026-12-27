---
aula: 05
titulo: Entrada e saída de dados
sub: Perguntar com prompt, converter a resposta e mostrar o resultado no console ou numa janela.
exemplo: cantina.js
roda: sim
entradas: Rafa | 3 | 4.5
espera: Pedido de Rafa[\s\S]*Total: R\$ 13\.50[\s\S]*Levar: sim[\s\S]*Alerta: Obrigado, Rafa
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Receber dados de quem usa o programa com **`prompt`**.
2. Converter a resposta do `prompt` em número antes de fazer contas.
3. Mostrar resultados com `console.log`, `console.warn`, `console.error` e `console.table`.
4. Avisar com **`alert`** e perguntar sim ou não com **`confirm`**.

# Explicação
## Entrada, processamento e saída
Todo programa segue três passos: **entrada** (receber os dados), **processamento** (calcular) e **saída** (mostrar o resultado).

No navegador, a entrada mais simples é o `prompt`. A saída pode ser o console ou uma janela de `alert`.

O método `toUpperCase()` passa um texto para MAIÚSCULAS.
||| >
```javascript
// ENTRADA
const nome = prompt("Seu nome?");

// PROCESSAMENTO
const alto = nome.toUpperCase();

// SAÍDA
console.log(`Oi, ${alto}!`);
```

```term
Oi, RAFA!
```

## prompt: perguntar
`prompt("pergunta")` abre uma **janela** com a pergunta e uma caixa para digitar.

Quando a pessoa confirma, o `prompt` **devolve** o que foi digitado: a resposta vai para a variável.

Se a pessoa tocar em **Cancelar**, o `prompt` devolve `null`.
|||
```javascript
const nome =
  prompt("Qual é o seu nome?");
console.log(`Olá, ${nome}!`);
```

```term
Olá, Rafa!
```

> [!tip] No vsx
> A pergunta e a resposta também aparecem no console, para você conferir o que foi digitado.

## O prompt devolve texto
O que vem do `prompt` é **sempre uma string**, mesmo que a pessoa digite um número.

Somar duas respostas **junta os textos**, como na Aula 02. Converta com `Number` antes da conta.
||| >
```javascript
// a pessoa digita 2 e depois 3
const a = prompt("Um número:");
const b = prompt("Outro:");
console.log(a + b);
// mostra: 23
console.log(Number(a) + Number(b));
// mostra: 5
```

## Resposta vazia, errada ou cancelada
Nem sempre a pessoa digita o que o programa espera. A tabela mostra o que chega em cada caso.

> [!goal] Confira antes de usar
> `Number("")` dá `0` e `Number("abc")` dá `NaN`. Na Aula 06, o `if` vai conferir a resposta antes da conta.
||| >
| A pessoa | O prompt devolve | `Number(...)` dá |
|---|---|---|
| digita 12 | `"12"` | `12` |
| não digita nada | `""` | `0` |
| digita abc | `"abc"` | `NaN` |
| toca em Cancelar | `null` | `0` |

## Ponto, não vírgula
No Brasil escrevemos 4,50, mas o JavaScript só entende o **ponto** como separador decimal: `Number("4,50")` dá `NaN`.

Por isso, a pergunta pode dar um **exemplo** do formato esperado.
|||
```javascript
Number("4.50")   // 4.5
Number("4,50")   // NaN

const preco = prompt(
  "Preço (ex.: 4.50)?");
```

> [!tip] Dinheiro com duas casas
> `toFixed(2)`, da Aula 04, mostra o resultado como `4.50`.

## console: quatro jeitos de mostrar
| Comando | Mostra |
|---|---|
| `console.log` | uma linha comum |
| `console.warn` | um **aviso**, em amarelo |
| `console.error` | um **erro**, em vermelho |
| `console.table` | um valor com partes; no navegador, numa tabela |
|||
```javascript
console.log("Pedido feito");
console.warn("Quase sem troco");
console.error("Caixa fechado");
```

```term
Pedido feito
Quase sem troco
Caixa fechado
```

No vsx, cada linha sai com a cor do seu tipo.

## console.table e objetos
`{ nome, qtd }` junta as variáveis num **objeto**: um valor com várias partes, cada uma com um nome. Você vai estudar objetos na Aula 16.

No navegador, o `console.table` desenha uma **tabela**. No vsx, o valor aparece em **JSON**, um formato de texto que você vai ver na Aula 30.
|||
```javascript
const nome = "Rafa";
const qtd = 3;
console.table({ nome, qtd });
```

```term
{
  "nome": "Rafa",
  "qtd": 3
}
```

## alert e confirm: janelas
`alert("mensagem")` abre uma janela com a mensagem e um botão **OK**. O programa **espera** a pessoa tocar em OK para continuar.

`confirm("pergunta")` abre uma janela com **OK** e **Cancelar**. Ele devolve `true` (OK) ou `false` (Cancelar).
||| >
```javascript
alert("Pedido recebido!");

const quer =
  confirm("Quer guardanapo?");
console.log(`Guardanapo: ${quer}`);
```

```term
Guardanapo: true
```

<p class="muted">Se a pessoa tocar em OK.</p>

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Entrada** | os dados que o programa recebe: o que a pessoa digita, por exemplo |
| **Processamento** | o que o programa faz com os dados: contas, comparações |
| **Saída** | o resultado que o programa mostra |
| **prompt** | janela que pergunta e devolve o que foi digitado, como texto |
| **Devolver** | entregar um resultado para quem chamou: `prompt` devolve a resposta |
| **null** | o que o `prompt` devolve quando a pessoa cancela |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **console.warn / console.error** | escrevem um aviso / um erro no console |
| **console.table** | mostra um valor com partes; no navegador, numa tabela |
| **Objeto** | valor com várias partes, cada uma com um nome: `{ nome, qtd }` |
| **alert** | janela com uma mensagem e o botão OK |
| **confirm** | janela com OK e Cancelar; devolve `true` ou `false` |
| **JSON** | formato de texto para valores com partes (Aula 30) |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Entrada e saída | conversar com quem usa o programa
prompt | pergunta e devolve **texto** | `prompt("Nome?")` ;; Number | texto vira número | `Number(resposta)` ;; confirm | OK ou Cancelar | `true` ou `false`
console.log | uma linha comum ;; warn · error | aviso · erro, com cor ;; table · alert | valor com partes · janela com OK
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
prompt dá string | `"2" + "3"` dá `"23"` | converta antes ;; Cancelar | devolve `null` | `Number(null)` dá 0 ;; Vírgula | `Number("4,50")` dá `NaN` | use ponto
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:1-8}}

## O que aparece na tela
{{saida:9-20}}
||| <<
> [!tip] Responda diferente
> Rode de novo e digite **4,50** no preço: o total vira `NaN`. Depois toque em **Cancelar** na pergunta de levar.

## O coração do exemplo (1/5)
{{codigo:4-11}}
||| <<
Cada `prompt` faz uma pergunta e **espera** a resposta.

O que a pessoa digita vai para a variável, **sempre como texto**. A pergunta do preço dá um exemplo do formato, com ponto.

## O coração do exemplo (2/5)
{{codigo:13-17}}
||| <
`Number` converte as respostas em números.

Aqui o `*` até converteria sozinho, mas um `+` juntaria os textos: converter antes evita a surpresa.

## O coração do exemplo (3/5)
{{codigo:19-24}}
||| <<
As template strings montam as linhas do pedido.

`toFixed(2)` mostra o total com duas casas: `13.50`.

## O coração do exemplo (4/5)
{{codigo:26-33}}
||| <
`console.warn` e `console.error` escrevem com destaque: aviso em amarelo, erro em vermelho.

`console.table` recebe um **objeto** com as três variáveis; no vsx, ele aparece em JSON.

## O coração do exemplo (5/5)
{{codigo:35-43}}
||| <<
`confirm` devolve `true` (OK) ou `false` (Cancelar), e o ternário troca por sim ou não.

O `alert` mostra o agradecimento numa janela. No vsx, ele também aparece no console como **Alerta**.

# Exercício
## Parte 1 · O que aparece?
A pessoa digitou **5** no primeiro `prompt` (guardado em `a`) e **2** no segundo (em `b`). Escreva o resultado de cada expressão.

- a) `a + b` ___
- b) `Number(a) + Number(b)` ___
- c) `a * b` ___
- d) `typeof a` ___
- e) `Number("7,5")` ___
- f) `confirm("Sair?")` tocando em Cancelar ___
||| <
> [!tip] Lembre da Aula 02
> O `+` com texto **junta**. Os outros operadores aritméticos convertem para número.

> [!note] Atenção na letra e
> Vírgula ou ponto?

## Parte 2 · Média das provas
Crie no vsx o arquivo `media.js`. O programa deve:

1. perguntar o **nome** do aluno;
2. perguntar a **nota 1** e a **nota 2**;
3. converter as notas e calcular a **média**;
4. mostrar o nome e a média com `toFixed(2)`;
5. mostrar com `console.warn` o aviso **Abaixo de 6: recuperação**.
|||
```term
Aluno: Rafa
Média: 7.25
Abaixo de 6: recuperação
```
<p class="muted">Um jeito possível de a tela ficar, com as notas 6.5 e 8.</p>

> [!tip] Dica
> Os parênteses decidem a ordem: `(n1 + n2) / 2`.

# Desafio
## Ache o erro do caixa
```javascript
const preco = prompt("Preço?");
const qtd = prompt("Quantidade?");
const total = preco * qtd;
const taxa = prompt("Taxa?");
const comTaxa = total + taxa;
console.log(`Total: ${comTaxa}`);
```

A pessoa digitou **4**, **3** e **2**. Sem rodar, descubra o que aparece. A multiplicação deu certo, mas a soma não: explique **por quê** e corrija o programa.
||| <
### Antes de entregar, confira
- [ ] Converti com `Number` tudo o que vem do `prompt`?
- [ ] A pergunta mostra o formato esperado, com ponto?
- [ ] O dinheiro aparece com `toFixed(2)`?

{{proxima}}
