---
aula: 9
titulo: Margens, espaçamentos, largura e altura
sub: O espaço de fora (margin), o espaço de dentro (padding) e o tamanho da caixa (width, height, min e max).
exemplo: index.html | estilo.css
roda: sim
tela: 480x280
espera: Mural da turma\s+Recado: feira às 8h\.\s+Tragam o crachá\.
estilo: .pagina max-width 400px; .pagina width 400px; .pagina margin-left 40px; .caixa padding-top 12px; .caixa padding-left 16px; .caixa margin-bottom 12px; .alta min-height 60px; .faixa height 20px
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Diferenciar **margin** (espaço de fora) de **padding** (espaço de dentro).
2. Escrever os atalhos com 1, 2, 3 ou 4 valores.
3. Definir **largura** e **altura**, com limites `min-` e `max-`.
4. Centralizar uma caixa com `margin: auto`.

# Explicação
## margin e padding
```scheme
= Espaços da caixa | de fora para dentro
`margin` | espaço **de fora**: afasta as vizinhas ;; borda | o contorno ;; `padding` | espaço **de dentro**: entre a borda e o texto
```
|||
```css small
.caixa {
  border: 2px solid #2e3477;
  padding: 12px 16px;
  margin-bottom: 12px;
}
```

- O **fundo** pinta o padding, mas **não** a margem.
- A margem é sempre transparente.

> [!tip] Lembre pelo nome
> **Padding** é o "enchimento" da caixa, como o plástico-bolha.

## Atalhos: 1 a 4 valores
| Escrito | Quer dizer |
|---|---|
| `margin: 10px` | os **4** lados |
| `margin: 10px 20px` | em cima e embaixo · lados |
| `margin: 10px 20px 5px` | em cima · lados · embaixo |
| `margin: 1px 2px 3px 4px` | em cima · direita · embaixo · esquerda |
||| <
```scheme
= 4 valores | sentido do relógio
1º | em cima ;; 2º | direita
3º | embaixo ;; 4º | esquerda
```

O `padding` segue as mesmas regras.

## Um lado só
Para mudar **um lado só**, use o nome do lado depois de `margin` ou `padding`: `-top` (em cima), `-right` (direita), `-bottom` (embaixo) e `-left` (esquerda).
|||
```css small
.caixa {
  margin-top: 20px;
  margin-bottom: 8px;
  padding-left: 12px;
}
```

## width e height
```css small
.pagina { width: 90%; }
.faixa  { height: 20px; }
```

- `width`: a largura; `height`: a altura.
- Em **%**, conta a partir do pai: `90%` da largura de quem está em volta.
- Sem `width`, um `div` ocupa a **linha inteira**; sem `height`, cresce com o conteúdo.
|||
> [!tip] Evite altura fixa
> Com `height` fixo, um texto maior **vaza** para fora da caixa. Prefira deixar a altura crescer sozinha.

> [!note] Pixel
> **Pixel** (`px`) é cada pontinho da tela. A aula 13 mostra outras unidades.

## min e max: limites
| Propriedade | Quer dizer |
|---|---|
| `min-width` | **pelo menos** essa largura |
| `max-width` | **no máximo** essa largura |
| `min-height` | **pelo menos** essa altura: pode crescer |
| `max-height` | **no máximo** essa altura |
|||
```css small
.pagina {
  width: 90%;
  max-width: 400px;
}
.alta { min-height: 60px; }
```

> [!goal] O par mais útil
> `width: 90%` + `max-width`: no celular ocupa quase tudo; no computador, para de crescer e fica legível.

## Centralizar com margin: auto
```css small
.pagina {
  max-width: 400px;
  margin: 16px auto;
}
```

`auto` nos lados divide o espaço que sobra **igualmente**: a caixa fica no meio.
|||
- Funciona em caixas de **bloco** com largura definida (`width` ou `max-width`).
- Para centralizar o **texto** dentro da caixa, é outra propriedade: `text-align: center`.

> [!tip] Margem do body
> O navegador já dá `8px` de margem ao `body`. Muitos sites começam com `body { margin: 0; }`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `margin` | margem: espaço de fora da borda, transparente |
| `padding` | espaçamento interno: entre a borda e o conteúdo |
| `width` / `height` | largura / altura |
| `min-` / `max-` | limite mínimo / máximo do tamanho |
| `auto` | o navegador calcula; nas margens laterais, centraliza |
| **Pixel** (`px`) | cada pontinho da tela |
| **Vazar** | o conteúdo passar para fora da caixa |
| **Bloco** | elemento que ocupa a linha inteira, como `div` e `p` |

# Resumo esquematizado
## A aula em um slide
```scheme
= Espaço e tamanho | da caixa
`margin` | fora: afasta vizinhas | transparente ;; `padding` | dentro: afasta o texto | o fundo pinta ;; Atalho | 1 a 4 valores | relógio: cima, direita, baixo, esquerda
`width` `height` | tamanho | % conta do pai ;; `max-width` | para de crescer | com `width: 90%` ;; Centralizar | `margin: 0 auto` | precisa de largura
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Troque `padding: 12px 16px` por `padding: 30px` e `max-width: 400px` por `200px`.
||| <
{{tela}}

## O coração do exemplo (1/4)
{{codigo:estilo.css:7-13}}
||| <
`width: 90%` é a largura. `max-width` não deixa passar de 400px numa tela larga.

`margin: 16px auto`: 16px em cima e embaixo, e `auto` dos lados **centraliza** a página.

## O coração do exemplo (2/4)
{{codigo:estilo.css:15-20}}
||| <
`padding` é o espaço **de dentro**, entre o texto e a borda.

`margin` é o espaço **de fora**, entre uma caixa e a outra.

## O coração do exemplo (3/4)
{{codigo:estilo.css:22-30}}
||| <
`min-height`: a caixa tem **pelo menos** 60px, e cresce se o texto for maior.

A `.faixa` tem `height` fixa: 20px, sempre.

## O coração do exemplo (4/4)
{{codigo:13-21}}
||| <
A caixa do recado usa duas classes, `caixa alta`: ganha o estilo das duas.

A faixa amarela é um `div` vazio: o tamanho vem só do CSS.

# Exercício
## Parte 1 · Traduza
- a) `padding: 8px` ___
- b) `margin: 0 auto` ___
- c) `margin: 10px 0 20px` ___
- d) `padding: 1px 2px 3px 4px`: quanto à esquerda? ___
- e) caixa com 80% da largura, mas no máximo 600px ___
||| <
> [!tip] Lembre
> Com 4 valores, a ordem é a do relógio, começando em cima.

## Parte 2 · Página de leitura
Faça uma página de texto com:

1. `body` sem margem e com fundo cinza-claro;
2. uma caixa branca central, `90%` de largura e no máximo `500px`;
3. `padding` de `24px` na caixa e margem de `16px` em cima e embaixo;
4. um título com margem de baixo de `4px` e um parágrafo com `line-height` confortável.

# Desafio
## Botões do mesmo tamanho
Faça três botões com textos de tamanhos diferentes ("Ok", "Cancelar", "Salvar rascunho") que tenham **pelo menos** `120px` de largura e `12px` de espaço entre eles.
||| <
> [!goal] O que observar
> `min-width` deixa os curtos iguais e ainda permite que o longo cresça.

{{proxima}}
