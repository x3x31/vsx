---
aula: 11
titulo: Display e o fluxo dos elementos
sub: Bloco, linha e inline-block; como esconder com display none ou visibility hidden.
exemplo: index.html | estilo.css
roda: sim
tela: 520x290
espera: block\s+span em bloco\s+ocupa a linha\s+inline\s+div em linha lado a lado
estilo: .bloco display block; .linha display inline; .meio display inline-block; .meio width 80px; .some display none; .oculto visibility hidden
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o **fluxo normal** da página.
2. Diferenciar elementos de **bloco** e de **linha**.
3. Usar `inline-block` para pôr caixas lado a lado com tamanho.
4. Esconder com `display: none` e com `visibility: hidden`.

# Explicação
## O fluxo normal
Sem CSS de posição, o navegador arruma as caixas como um texto: de **cima para baixo** e, dentro da linha, da **esquerda para a direita**. É o **fluxo normal**.

Cada tag já vem com um `display` padrão, que decide como ela entra nesse fluxo.
||| >
| Padrão `block` | Padrão `inline` |
|---|---|
| `div`, `p`, `h1`–`h6` | `span`, `a`, `b`, `i` |
| `ul`, `li`, `section` | `img`, `code`, `label` |
| `header`, `footer`, `form` | `input`, `button`* |

\* `input` e `button` são `inline-block`.

## block e inline
**block** (bloco):

- começa em **linha nova** e ocupa a **largura toda**;
- aceita `width`, `height` e todas as margens.

```css small
.bloco { display: block; }
```
|||
**inline** (em linha):

- fica **no meio do texto**, lado a lado;
- **ignora** `width` e `height`;
- margem e padding de cima e de baixo não afastam as linhas vizinhas.

```css small
.linha { display: inline; }
```

> [!tip] O display não muda a tag
> Um `span` com `display: block` continua sendo `span` no HTML: só o jeito de aparecer muda.

## inline-block
O melhor dos dois: fica **lado a lado** como inline, mas **aceita tamanho** como bloco.

```css small
.meio {
  display: inline-block;
  width: 80px;
  padding: 6px;
}
```
||| <
- Bom para botões, selos e menus simples.
- O espaço ou a quebra de linha entre as tags vira um **espacinho** entre as caixas.

> [!note] Hoje
> Para alinhar várias caixas, o **Flexbox** (aula 14) é mais fácil. O `inline-block` ainda serve para coisas pequenas.

## Esconder: none ou hidden
| | `display: none` | `visibility: hidden` |
|---|---|---|
| Aparece? | não | não |
| Ocupa espaço? | **não**: some do fluxo | **sim**: fica um buraco |
| Leitor de tela lê? | não | não |
|||
```css small
.some { display: none; }
.oculto { visibility: hidden; }
```

> [!goal] No exemplo
> Entre "Antes" e "depois" ficou um vão: é a palavra escondida com `hidden`, ocupando o lugar.

## Outros valores
| Valor | Para quê | Aula |
|---|---|---|
| `flex` | alinhar filhos numa linha ou coluna | 14 e 15 |
| `grid` | montar linhas e colunas | 16 e 17 |
| `list-item` | comportar-se como item de lista | |
| `table` | comportar-se como tabela | |
|||
> [!tip] Menu na horizontal
> Os `li` de um menu são bloco: ficam um embaixo do outro. Com `display: inline-block` (ou `flex` no `ul`), viram uma linha.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Fluxo normal** | a arrumação padrão: de cima para baixo e na linha da esquerda para a direita |
| `display` | como o elemento entra no fluxo |
| **block** | começa em linha nova e ocupa a largura toda |
| **inline** | fica no meio do texto e ignora largura e altura |
| **inline-block** | lado a lado, mas aceita tamanho |
| `display: none` | esconde e tira do fluxo |
| `visibility: hidden` | esconde e deixa o espaço |

# Resumo esquematizado
## A aula em um slide
```scheme
= `display` | como a caixa entra no fluxo
`block` | linha nova, largura toda | div, p, h1 ;; `inline` | no texto, sem width | span, a, b ;; `inline-block` | lado a lado com tamanho | botões, selos
`none` | some e não ocupa | tira do fluxo ;; `visibility: hidden` | some e ocupa | deixa buraco ;; `flex` / `grid` | layouts | aulas 14 a 17
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Troque `visibility: hidden` por `display: none`. O vão entre "Antes" e "depois" fecha.
||| <
{{tela}}

## O coração do exemplo (1/4)
{{codigo:estilo.css:12-16}}
||| <
`block`: ocupa a linha inteira, e o próximo vai para baixo. Aqui o `span`, que é de linha, vira bloco.

`inline`: fica no meio do texto, lado a lado. Aqui o `div`, que é bloco, vira de linha.

## O coração do exemplo (2/4)
{{codigo:13-20}}
||| <
Os dois `span` ficam um embaixo do outro; os dois `div`, lado a lado.

O `display` mudou o jeito de cada tag.

## O coração do exemplo (3/4)
{{codigo:estilo.css:18-25}}

{{codigo:21-23}}
||| <
`inline-block`: fica lado a lado, como o inline, mas aceita `width` e `padding`, como o bloco.

Os dois botões do menu têm 80px cada.

## O coração do exemplo (4/4)
{{codigo:estilo.css:27-31}}

{{codigo:24-28}}
||| <
`display: none` some com o elemento **e** com o espaço dele: o último parágrafo nem aparece.

`visibility: hidden` some com o elemento, mas **o espaço fica**: entre *Antes* e *depois* sobra um buraco.

# Exercício
## Parte 1 · Bloco ou linha?
- a) `<p>` é bloco ou linha? ___
- b) `<a>` é bloco ou linha? ___
- c) `width: 100px` num `span` funciona? ___
- d) esconder sem deixar buraco ___
- e) três links lado a lado, com `100px` cada ___
||| <
> [!tip] Dica
> Na e), o link precisa aceitar largura e continuar na mesma linha.

## Parte 2 · Menu e avisos
Faça uma página com:

1. um menu em `ul` cujos `li` fiquem **lado a lado**, cada um com `padding` e borda;
2. um `span` com `display: block`, fundo amarelo e margem;
3. um aviso que comece **escondido** com `display: none`;
4. uma palavra escondida com `visibility: hidden` no meio de uma frase.

# Desafio
## Mostrar ao passar o mouse
Monte um cartão com um botão "Excluir" escondido (`display: none`). Quando o mouse estiver **sobre o cartão**, o botão aparece.
||| >
> [!tip] Dica
> Use `:hover` no cartão e o seletor descendente: `.cartao:hover button`.

> [!goal] O que observar
> No celular, não há mouse: pense numa alternativa para essa ação.

{{proxima}}
