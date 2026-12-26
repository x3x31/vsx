---
aula: 13
titulo: Unidades de medida: px, %, em, rem, vh e vw
sub: Medidas fixas e relativas: ao pai, à letra e ao tamanho da tela. Qual usar em cada caso.
exemplo: index.html | estilo.css
roda: sim
tela: 460x320
espera: 200px\s+50%\s+80vw\s+15vh de altura\s+1\.5em = 30px\s+1\.5rem = 24px
estilo: .px width 200px; .pct width 230px; .vw width 368px; .vh height 48px; .em font-size 30px; .rem font-size 24px
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Diferenciar unidades **absolutas** (`px`) e **relativas**.
2. Usar `%` em relação ao **pai**.
3. Usar `em` e `rem` em relação ao tamanho da **letra**.
4. Usar `vw` e `vh` em relação à **tela**.

# Explicação
## Absoluta ou relativa
**Absoluta**: o tamanho é sempre o mesmo. No CSS, a principal é o `px`.

**Relativa**: o tamanho **depende de outra coisa**: do pai, da letra ou da tela.
||| >
| Unidade | Relativa a |
|---|---|
| `px` | nada: fixa |
| `%` | o **pai** |
| `em` | a letra do **pai** (ou dele mesmo) |
| `rem` | a letra do **html** (a raiz) |
| `vw` / `vh` | a **largura** / **altura** da tela |

> [!note] Relativa se adapta
> Telas mudam de tamanho. Medidas relativas acompanham; as fixas, não.

## px e %
**px**: o pixel do CSS. Bom para bordas, sombras e detalhes finos.

```css small
.px { width: 200px; }
```
|||
**%**: uma parte do **pai**.

```css small
.pct { width: 50%; }
```

- Com `width`, é a largura do pai.
- Com `font-size`, é a letra do pai: `150%` = 1,5 vez.

> [!tip] % de altura
> `height: 50%` só funciona se o pai tiver altura definida.

## em e rem
**em**: múltiplo da letra do **pai** (em `font-size`) ou da própria letra (em margem e padding).

```css small
.pai { font-size: 20px; }
.em  { font-size: 1.5em; }
```

1,5 × 20px = **30px**.
|||
**rem**: múltiplo da letra do **html**, a **raiz** (*root*) da página. O padrão é `16px`.

```css small
.rem { font-size: 1.5rem; }
```

1,5 × 16px = **24px**, em qualquer lugar.

> [!goal] Prefira rem para letras
> Se a pessoa aumentar a letra nas configurações do celular, tudo em `rem` cresce junto: é **acessível**.

## O efeito bola de neve do em
O `em` **multiplica** de pai para filho:

```css small
li { font-size: 1.2em; }
```

Numa lista dentro de lista dentro de lista, a letra vira 1,2 × 1,2 × 1,2 = **1,73** vez.
|||
Com `rem`, todos ficam com 1,2 × 16px, não importa o nível.

> [!tip] Onde o em é bom
> No `padding` de botões: `padding: 0.5em 1em`. Se a letra do botão crescer, o espaço cresce junto e fica proporcional.

## vw e vh
**vw** e **vh**: 1% da **largura** e da **altura** da área visível da tela (*viewport*).

```css small
.vw { width: 80vw; }
.vh { height: 15vh; }
```
|||
- `100vw`: a tela inteira na largura.
- `100vh`: a tela inteira na altura. Bom para uma capa que ocupa a tela toda.
- No celular, as barras do navegador mudam a altura: `100dvh` acompanha essa mudança.

> [!note] Viewport
> **Viewport** é a janela visível do site: no celular, a tela; no computador, a janela do navegador.

## Qual usar?
| Para… | Use |
|---|---|
| tamanho da letra | `rem` |
| espaço que acompanha a letra | `em` ou `rem` |
| largura de colunas e caixas | `%` ou `max-width` em `px`/`rem` |
| capa do tamanho da tela | `vh` |
| bordas e sombras | `px` |
|||
> [!goal] Regra prática
> Letras em `rem`, larguras em `%`, detalhes em `px`. A aula 24 junta tudo com `clamp()`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Absoluta** | medida fixa, que não depende de nada (`px`) |
| **Relativa** | medida que depende de outra: pai, letra ou tela |
| `%` | porcentagem do pai |
| `em` | múltiplo da letra do pai (ou da própria) |
| `rem` | múltiplo da letra da raiz, o `html` |
| **Raiz** | o elemento `html`, o primeiro da árvore |
| **Viewport** | a área visível do site na tela |
| `vw` / `vh` | 1% da largura / da altura da viewport |

# Resumo esquematizado
## A aula em um slide
```scheme
= Unidades | fixas e relativas
`px` | fixa | bordas, sombras ;; `%` | do pai | larguras ;; `em` | letra do pai | multiplica: bola de neve ;; `rem` | letra do html | 16px padrão: letras
`vw` | largura da tela | `100vw` tela toda ;; `vh` | altura da tela | capa: `100vh` ;; Acessível | `rem` cresce | com a letra do sistema
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Gire o celular: as barras em `%` e `vw` mudam; a de `px`, não.
|||
{{tela}}

## O coração do exemplo (1/4)
{{codigo:estilo.css:17-25}}
||| <
`px` é um tamanho **fixo**.

`%` é a porcentagem do **pai**: metade da largura de quem está em volta.

`vw` é a porcentagem da largura da **tela** (a *viewport*).

## O coração do exemplo (2/4)
{{codigo:estilo.css:26-30}}

{{codigo:13-17}}
||| <
`vh` é a porcentagem da **altura** da tela: a barra amarela tem 15% da altura da janela.

## O coração do exemplo (3/4)
{{codigo:estilo.css:32-40}}
||| <
`em` multiplica a letra do **pai**: 1,5 × 20px = 30px.

`rem` multiplica a letra da **raiz**, o `html`: 1,5 × 16px = 24px.

## O coração do exemplo (4/4)
{{codigo:estilo.css:1-4}}

{{codigo:18-21}}
||| <
A raiz é o `html`, com 16px.

Por isso o `rem` não muda quando o pai muda; o `em` muda junto com o pai.

# Exercício
## Parte 1 · Faça as contas
Com `html { font-size: 16px }` e um pai de `font-size: 10px` e `width: 300px`:

- a) `font-size: 2em` no filho ___
- b) `font-size: 2rem` no filho ___
- c) `width: 50%` no filho ___
- d) `padding: 1em` num filho com letra de `20px` ___
|||
- e) numa tela de 400px de largura, `50vw` ___

> [!tip] Lembre
> No `padding`, o `em` usa a letra do **próprio** elemento.

## Parte 2 · Capa e texto
Faça uma página com:

1. uma capa com `height: 100vh`, fundo colorido e o título centralizado;
2. o título com `font-size: 3rem` e o texto com `1.125rem`;
3. uma caixa de texto com `width: 90%` e `max-width: 40rem`;
4. um botão com `padding: 0.5em 1em` e letra de `1.25rem`.

# Desafio
## Aumente a letra do navegador
Abra a Parte 2 no Chrome do computador. Em **Configurações › Aparência › Tamanho da fonte**, escolha **Muito grande** e veja a página. Troque os `rem` por `px` e repita.
||| >
> [!goal] O que observar
> Com `rem`, a página acompanha a escolha da pessoa. Com `px`, a letra não muda.

{{proxima}}
