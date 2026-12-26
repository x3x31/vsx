---
aula: 6
titulo: Listas ordenadas e não ordenadas
sub: ul, ol e li para listas com e sem ordem, listas dentro de listas e a lista de definições dl.
exemplo: receita.html
roda: sim
tela: 600x470
espera: Ingredientes\s+3 cenouras\s+3 ovos\s+2 xícaras de açúcar\s+Cobertura:\s+chocolate em pó\s+leite\s+Modo de preparo\s+Bata no liquidificador\.\s+Asse por 40 minutos\.\s+Cubra com a calda\.\s+Termos\s+Untar\s+Passar manteiga
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar listas **sem ordem** (`ul`) e **com ordem** (`ol`).
2. Escrever cada item com `li`.
3. Pôr uma lista **dentro** de um item de outra.
4. Usar a lista de **definições** `dl` para termos e explicações.

# Explicação
## Lista não ordenada: ul
`<ul>` (*unordered list*) é a lista em que a **ordem não importa**: ingredientes, materiais, regras. Cada item é um `<li>` (*list item*).

```html small
<ul>
  <li>3 cenouras</li>
  <li>3 ovos</li>
  <li>2 xícaras de açúcar</li>
</ul>
```
|||
Na tela, cada item ganha um **marcador** (a bolinha):

```term
• 3 cenouras
• 3 ovos
• 2 xícaras de açúcar
```

> [!goal] Só li dentro de ul
> O filho direto de `ul` e `ol` é sempre `li`. Texto solto ou `p` direto na lista é erro.

## Lista ordenada: ol
`<ol>` (*ordered list*) é a lista em que a **ordem importa**: passos, ranking, instruções. O navegador **numera** sozinho:

```html small
<ol>
  <li>Bata no liquidificador.</li>
  <li>Asse por 40 minutos.</li>
  <li>Cubra com a calda.</li>
</ol>
```
||| <
```term
1. Bata no liquidificador.
2. Asse por 40 minutos.
3. Cubra com a calda.
```

> [!tip] Numeração automática
> Ao incluir um passo no meio, os números se **ajustam** sozinhos. Não escreva "1." no texto do item.

## Atributos do ol
| Atributo | O que faz | Exemplo |
|---|---|---|
| `type` | o tipo de numeração: `1`, `a`, `A`, `i`, `I` | `<ol type="a">` → a. b. c. |
| `start` | o número inicial | `<ol start="5">` → 5. 6. 7. |
| `reversed` | conta de trás para frente | `<ol reversed>` → 3. 2. 1. |

> [!note] Atributo sem valor
> `reversed` é um **atributo booleano** (de dois estados: ligado ou desligado). Basta escrever o nome; estar presente já liga.

## Lista dentro de lista
Um item pode ter outra lista: a **lista aninhada**. Ela fica **dentro do `li`**, antes do `</li>`:

```html small
<li>Cobertura:
  <ul>
    <li>chocolate em pó</li>
    <li>leite</li>
  </ul>
</li>
```
|||
```term
• Cobertura:
    ◦ chocolate em pó
    ◦ leite
```

> [!goal] Dentro do li
> A lista de dentro é **filha do item**, não da lista. `</li>` só depois do `</ul>` de dentro.

## Lista de definições: dl
`<dl>` (*description list*) junta **termos** e suas **explicações**, como um glossário:

```html small
<dl>
  <dt>Untar</dt>
  <dd>Passar manteiga na forma.</dd>
</dl>
```
||| <
- `dt` (*description term*): o termo;
- `dd` (*description details*): a explicação, com um recuo na tela.

> [!tip] Onde usar
> Glossário, perguntas e respostas curtas, ficha técnica (Autor: …, Ano: …).

## Qual lista usar?
```scheme
= Os itens têm ordem? | a pergunta que decide
Não | `ul` | ingredientes, materiais, regras ;; Sim | `ol` | passos, ranking, instruções ;; Termo + explicação | `dl` | glossário, ficha técnica
```

> [!note] Menus também são listas
> O menu de um site é uma lista de links (`ul` com `li` e `a`). Com CSS, ele fica na horizontal e sem bolinhas.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `ul` | lista não ordenada: a ordem não importa |
| `ol` | lista ordenada: o navegador numera |
| `li` | um item da lista |
| **Marcador** | a bolinha ou o número antes do item |
| **Lista aninhada** | lista dentro de um item de outra lista |
| `dl` / `dt` / `dd` | lista de definições / o termo / a explicação |
| **Atributo booleano** | liga só por estar presente: `reversed` |
| `type` / `start` | tipo de numeração / número inicial |

# Resumo esquematizado
## A aula em um slide
```scheme
= Listas | cada item num `<li>`
`ul` | sem ordem | marcador • ;; `ol` | com ordem | 1. 2. 3. (`type`, `start`, `reversed`) ;; `dl` | termo e explicação | `dt` e `dd`
Aninhar | a lista vai **dentro do li** | antes do `</li>` ;; Regra | filho de `ul`/`ol` é só `li` | número automático ;; Menu | lista de links | o CSS arruma
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

## O coração do exemplo (1/3)
{{codigo:15-26}}
||| <
`ul`: lista **sem ordem**, com marcadores. Cada item é um `li`.

Uma lista pode ficar **dentro** de um item: a cobertura.

## O coração do exemplo (2/3)
{{codigo:30-34}}
||| <
`ol`: lista **com ordem**, numerada.

Os passos da receita têm de seguir a sequência.

## O coração do exemplo (3/3)
{{codigo:39-42}}
||| <
`dl`: lista de **definições**.

`dt` é o termo; `dd`, a explicação.

# Exercício
## Parte 1 · Que lista é essa?
Para cada caso, diga se é `ul`, `ol` ou `dl`:

- a) os 5 primeiros colocados de uma corrida ___
- b) o material escolar do ano ___
- c) o glossário de um livro de Biologia ___
- d) como instalar um programa, passo a passo ___
- e) os sabores de sorvete da sorveteria ___
|||
Ache o erro:

```html small
<ul>
  <p>Arroz</p>
  <li>Feijão
  <li>Farinha</li>
</ul>
```

- f) erro 1 ___
- g) erro 2 ___

## Parte 2 · Lista de compras
Crie `compras.html` com:

1. `h1` **Lista de compras**;
2. uma `ul` com **Hortifruti**, **Padaria** e **Limpeza**, cada um com uma `ul` aninhada de 2 ou 3 produtos;
3. um `h2` **Roteiro no mercado** com uma `ol` da ordem em que você vai passar nos setores.

# Desafio
## Top 5 ao contrário
Crie `ranking.html` com o **top 5** dos seus filmes ou jogos, numerado de **5 a 1** (o melhor por último).

1. Use `ol` com o atributo que conta para trás.
2. Depois, uma `dl` com **2 termos** usados na lista (gênero, plataforma…) e a explicação de cada um.
|||
> [!goal] O que observar
> Você não escreve nenhum número: o navegador conta. Teste trocar dois itens de lugar.

{{proxima}}
