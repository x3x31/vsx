---
aula: 24
titulo: Funções CSS: min(), max() e clamp()
sub: Medidas que escolhem sozinhas entre vários valores e crescem com a tela, mas dentro de limites.
exemplo: index.html | estilo.css
roda: sim
tela: 460x260
espera: Gincana Cultural\s+Equipes: 8\s+O título cresce com a tela
estilo: .pagina width 414px; h1 font-size 27.6px; .lateral width 150px
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Usar `min()` para ficar com o **menor** valor.
2. Usar `max()` para ficar com o **maior** valor.
3. Usar `clamp()` para crescer com a tela entre um **mínimo** e um **máximo**.
4. Trocar media queries simples por essas funções.

# Explicação
## min(): o menor
```css small
.pagina {
  width: min(90%, 600px);
}
```

O navegador calcula os dois e usa o **menor**.
|||
| Tela | 90% | 600px | Fica |
|---|---|---|---|
| 400px | 360px | 600px | **360px** |
| 1000px | 900px | 600px | **600px** |

> [!goal] Uma linha no lugar de duas
> `width: min(90%, 600px)` faz o mesmo que `width: 90%; max-width: 600px;`.

> [!tip] Pegadinha do nome
> `min()` serve para pôr um **teto**: o valor nunca passa do menor.

## max(): o maior
```css small
.lateral {
  width: max(150px, 30%);
}
```

Usa o **maior** dos dois: 30% da caixa, mas **nunca menos** que 150px.
|||
| Caixa | 30% | 150px | Fica |
|---|---|---|---|
| 400px | 120px | 150px | **150px** |
| 800px | 240px | 150px | **240px** |

> [!tip] Pegadinha do nome
> `max()` serve para pôr um **piso**: o valor nunca fica abaixo do maior.

## clamp(): entre dois limites
```css small
h1 {
  font-size:
    clamp(1.5rem, 6vw, 3rem);
}
```
|||
```scheme
= `clamp(mínimo, ideal, máximo)` | três valores
`1.5rem` | nunca menor que 24px ;; `6vw` | cresce com a tela ;; `3rem` | nunca maior que 48px
```

> [!goal] Tipografia fluida
> O título cresce **suavemente** com a largura da tela, sem pular de tamanho em pontos de quebra. Isso se chama **tipografia fluida**.

## As contas na tela
Com `clamp(1.5rem, 6vw, 3rem)`:

| Tela | 6vw | Fica |
|---|---|---|
| 320px | 19,2px | **24px** (mínimo) |
| 460px | 27,6px | **27,6px** |
| 1000px | 60px | **48px** (máximo) |
|||
- Dentro das funções, dá para fazer contas: `clamp(1rem, 0.5rem + 2vw, 2rem)`.
- Use `rem` nos limites: respeita a letra que a pessoa escolheu.

> [!tip] Também em espaços
> `padding: clamp(8px, 2vw, 16px)`: o espaço cresce com a tela, sem exagero.

## Quando usar cada uma
| Quero… | Use |
|---|---|
| largura até um limite | `min(90%, 600px)` |
| largura com um mínimo | `max(150px, 30%)` |
| letra ou espaço que cresce entre limites | `clamp(min, ideal, max)` |
| mudar o **layout** (colunas, menu) | media query |
||| <
> [!note] Não substitui tudo
> As funções mudam **tamanhos**. Para trocar 1 coluna por 3 ou esconder um menu, a media query continua sendo o caminho.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `min()` | usa o menor dos valores: um teto |
| `max()` | usa o maior dos valores: um piso |
| `clamp()` | valor ideal preso entre um mínimo e um máximo |
| **Teto** / **piso** | o limite de cima / o limite de baixo |
| **Tipografia fluida** | letra que cresce suavemente com a tela |
| **Ideal** | o valor do meio do `clamp`, que acompanha a tela |

# Resumo esquematizado
## A aula em um slide
```scheme
= Funções de tamanho | escolhem sozinhas
`min(a, b)` | o menor | teto: `min(90%, 600px)` ;; `max(a, b)` | o maior | piso: `max(150px, 30%)` ;; `clamp(min, ideal, max)` | entre limites | `clamp(1.5rem, 6vw, 3rem)`
Fluido | cresce sem pular | sem media query ;; Limites em `rem` | acessível | letra do sistema ;; Layout | media query | colunas, menu
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Gire o celular: o título cresce. Troque `3rem` por `2rem` e gire de novo.
|||
{{tela}}

## O coração do exemplo (1/5)
{{codigo:estilo.css:6-10}}
||| <
`min()` fica com o **menor** valor.

A página tem 90% da tela no celular, mas nunca mais de 600px.

## O coração do exemplo (2/5)
{{codigo:estilo.css:12-16}}
||| <
`clamp()`: mínimo, ideal e máximo.

O título segue 6vw, mas nunca fica menor que 1.5rem nem maior que 3rem.

## O coração do exemplo (3/5)
{{codigo:estilo.css:18-23}}
||| <
`max()` fica com o **maior** valor.

A lateral tem 30% da página, mas nunca menos de 150px.

## O coração do exemplo (4/5)
{{codigo:estilo.css:25-30}}
||| <
O `clamp` também serve para espaços.

O padding do botão vai de 8px a 16px, conforme a tela.

## O coração do exemplo (5/5)
{{codigo:13-21}}
||| <
Na foto, a tela tem 460px:

- `.pagina`: o menor entre 414px e 600px = **414px**;
- `h1`: 6vw = **27,6px**, entre 24px e 48px;
- `.lateral`: o maior entre 150px e 124px = **150px**.

# Exercício
## Parte 1 · Calcule
Numa tela de **500px** (com `1rem` = 16px):

- a) `width: min(80%, 300px)` ___
- b) `width: max(200px, 50%)` ___
- c) `font-size: clamp(1rem, 5vw, 2rem)` ___
- d) o mesmo `clamp` numa tela de 1000px ___
- e) escreva com `min()`: `width: 95%; max-width: 70rem;` ___

## Parte 2 · Página fluida
Faça uma página com:

1. conteúdo com `width: min(92%, 45rem)` e centralizado;
2. `h1` com `clamp(1.75rem, 5vw, 3.5rem)` e `p` com `clamp(1rem, 2.5vw, 1.25rem)`;
3. cartões com `padding: clamp(12px, 3vw, 32px)`;
4. uma foto com `width: max(200px, 40%)`.

# Desafio
## Sem nenhuma media query
Refaça o cardápio da aula 18 **sem** `@media`: use `repeat(auto-fit, minmax(…))` da aula 17 para as colunas e `clamp()` para o título.
||| <
> [!goal] O que observar
> Muita coisa que antes pedia media query hoje se resolve com Grid e funções.

{{proxima}}
