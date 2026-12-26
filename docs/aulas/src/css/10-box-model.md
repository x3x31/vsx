---
aula: 10
titulo: Box Model, o modelo de caixa
sub: Todo elemento é uma caixa de quatro camadas. Como o navegador soma o tamanho e por que usar box-sizing.
exemplo: index.html | estilo.css
roda: sim
tela: 440x280
espera: content-box: 250px\s+border-box: 200px
estilo: .conteudo box-sizing content-box; .borda box-sizing border-box; .caixa padding-top 20px; .caixa border-top-width 5px; .regua width 200px
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Nomear as quatro camadas da caixa: **conteúdo**, **padding**, **borda** e **margem**.
2. Calcular o tamanho **total** de uma caixa.
3. Usar `box-sizing: border-box` para o tamanho não crescer.
4. Entender a **margem que se junta** entre caixas vizinhas.

# Explicação
## Toda tag é uma caixa
Para o CSS, todo elemento é um **retângulo** com quatro camadas, de dentro para fora:

```scheme
= A caixa | de dentro para fora
1 · conteúdo | o texto ou a imagem: `width` e `height` ;; 2 · `padding` | espaço de dentro
3 · `border` | a borda ;; 4 · `margin` | espaço de fora
```
||| <
> [!note] Box Model
> **Box Model** quer dizer "modelo de caixa": é a regra de como o navegador monta e mede cada elemento.

> [!tip] Veja no computador
> No Chrome, clique com o botão direito › **Inspecionar**: a aba **Computed** desenha a caixa com as quatro camadas e as medidas.

## A conta do tamanho
Por padrão (`content-box`), o `width` é **só o conteúdo**. Padding e borda **somam** por fora:

```css small
.caixa {
  width: 200px;
  padding: 20px;
  border: 5px solid;
}
```
|||
| Parte | Esquerda | Direita |
|---|---|---|
| conteúdo | 200 | |
| padding | 20 | 20 |
| borda | 5 | 5 |
| **Total** | **250px** | |

> [!tip] A surpresa
> Você pediu 200px e a caixa ocupa **250px**. A margem nem entra na conta: ela fica fora.

## box-sizing: border-box
Com `border-box`, o `width` **já inclui** padding e borda. O conteúdo encolhe para caber.

```css small
.borda { box-sizing: border-box; }
```

200px pedidos = 200px na tela (o conteúdo fica com 150px).
||| <
Quase todo site começa com esta regra:

```css small
*, *::before, *::after {
  box-sizing: border-box;
}
```

> [!goal] Por que é melhor
> Duas caixas de `width: 50%` com padding cabem lado a lado. Em `content-box`, passariam de 100%.

## Margens que se juntam
Quando duas margens **verticais** se encostam, elas **não somam**: fica só a **maior**.

```css small
h2 { margin-bottom: 20px; }
p  { margin-top: 12px; }
```

Espaço entre os dois: **20px**, não 32px.
||| <
- Vale para margem de **cima** e de **baixo** de blocos.
- Nas laterais, as margens somam normalmente.
- Em inglês se chama *margin collapse*: "colapso da margem".

> [!tip] Confusão comum
> Aumentou a margem e o espaço não mudou? Talvez a margem do vizinho seja maior.

## Margem, padding ou borda?
| Quero… | Use |
|---|---|
| afastar uma caixa da **outra** | `margin` |
| afastar o **texto** da borda | `padding` |
| aumentar a área **clicável** de um botão | `padding` |
| um espaço **com a cor** do fundo | `padding` |
| uma linha **em volta** | `border` |
|||
> [!note] Inline é diferente
> Em elementos de linha (`span`, `a`), `width`, `height` e margens de cima e de baixo **não funcionam** como no bloco. A aula 11 explica o `display`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Box Model** | modelo de caixa: conteúdo, padding, borda e margem |
| **Conteúdo** | a área do texto ou da imagem, medida por `width` e `height` |
| `content-box` | padrão: `width` mede só o conteúdo |
| `border-box` | `width` mede até a borda |
| `box-sizing` | escolhe qual das duas contas usar |
| **Margin collapse** | margens verticais vizinhas viram uma só, a maior |
| **Inspecionar** | ferramenta do navegador que mostra o CSS e as medidas |

# Resumo esquematizado
## A aula em um slide
```scheme
= A caixa | conteúdo › padding › borda › margem
`content-box` | padrão | total = width + padding + borda ;; `border-box` | recomendado | total = width ;; Reset | `* { box-sizing: border-box; }` | no começo do CSS
Margem vertical | não soma | fica a maior ;; Margem lateral | soma | normal ;; Ver as camadas | Inspecionar › Computed | no computador
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Troque `padding: 20px` por `40px`: qual caixa passa da régua?
|||
{{tela}}

## O coração do exemplo (1/4)
{{codigo:estilo.css:6-12}}
||| <
A **régua** vermelha tem 200px de largura.

Ela serve para comparar com as caixas.

## O coração do exemplo (2/4)
{{codigo:estilo.css:14-20}}
||| <
Cada caixa tem `width: 200px`, 20px de `padding` de cada lado e 5px de borda de cada lado.

## O coração do exemplo (3/4)
{{codigo:estilo.css:22-28}}
||| <
`content-box` (o padrão): o `width` é só o conteúdo. A caixa fica com 200 + 40 + 10 = **250px**.

`border-box`: o `width` já conta padding e borda. A caixa fica com **200px**.

## O coração do exemplo (4/4)
{{codigo:13-17}}
||| <
A régua vermelha tem `200px`: só a caixa com `border-box` termina junto com ela.

# Exercício
## Parte 1 · Faça as contas
Caixa com `width: 300px`, `padding: 10px`, `border: 2px solid`, `margin: 15px`:

- a) largura total em `content-box` ___
- b) em `border-box` ___
- c) largura do conteúdo em `border-box` ___
- d) espaço ocupado com a margem, em `content-box` ___
|||
- e) `h1 { margin-bottom: 30px }` e `p { margin-top: 10px }`: espaço entre eles ___

> [!tip] Lembre
> Some os dois lados: esquerda **e** direita.

## Parte 2 · Duas colunas
Faça duas caixas lado a lado, cada uma com `width: 50%`, `padding: 16px` e borda de `2px`, usando `display: inline-block` (aula 11) e sem espaço entre as tags.

1. Primeiro, sem `box-sizing`: o que acontece?
2. Depois, com `* { box-sizing: border-box; }`: o que mudou?

# Desafio
## A margem que sumiu
Monte um `h2` com `margin-bottom: 40px` seguido de um `p` com `margin-top: 25px`. Meça na tela (ou no Inspecionar) o espaço entre eles.

Depois ponha `display: flex; flex-direction: column` no pai e meça de novo.
||| <
> [!goal] O que observar
> Dentro de um flex, as margens **não** se juntam: o espaço vira a soma (aula 14).

{{proxima}}
