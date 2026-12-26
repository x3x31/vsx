---
aula: 21
titulo: Transitions e Transform
sub: Girar, aumentar, mover e inclinar caixas com transform, e animar mudanças de estilo com transition.
exemplo: index.html | estilo.css
roda: sim
tela: 460x220
espera: Passe o mouse ou toque\s+gira\s+cresce\s+move\s+inclina
estilo: .botao transition-duration 0.3s, 0.3s; .botao transition-property background, transform; .cresce transform matrix(1.2, 0, 0, 1.2, 0, 0); .move transform matrix(1, 0, 0, 1, 10, 10)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Mudar a forma de uma caixa com `transform`: girar, aumentar, mover e inclinar.
2. Escolher o ponto de giro com `transform-origin`.
3. Animar a passagem de um estilo para outro com `transition`.
4. Escolher o tempo e o ritmo da animação.

# Explicação
## transform: mudar a forma
| Exemplo | O que faz |
|---|---|
| `rotate(15deg)` | **gira** |
| `scale(1.2)` | **aumenta** ou diminui |
| `translate(10px, 10px)` | **move** para o lado e para baixo |
| `skew(-10deg)` | **inclina** |
|||
- `deg` é **grau**: `90deg` é um quarto de volta.
- `scale(1)` é o tamanho normal; `0.5`, metade; `2`, o dobro.
- Dá para juntar: `transform: rotate(10deg) scale(1.1);`

> [!goal] Não empurra ninguém
> O `transform` muda só a **aparência**: as caixas vizinhas continuam no mesmo lugar, como se nada tivesse mudado.

## transform-origin: o ponto de giro
Por padrão, a caixa gira e cresce a partir do **centro**. O `transform-origin` muda esse ponto:

```css small
.porta {
  transform-origin: left center;
  transform: rotate(-30deg);
}
```
|||
| Valor | Gira em torno |
|---|---|
| `center` | do meio (padrão) |
| `top left` | do canto de cima à esquerda |
| `left center` | da borda esquerda, como uma porta |
| `50% 100%` | do meio de baixo |

## transition: animar a mudança
Sem `transition`, o estilo muda **de uma vez**. Com ela, muda **aos poucos**.

```css small
.botao {
  transition:
    background 0.3s ease,
    transform 0.3s ease;
}
.botao:hover {
  background: #e8202a;
  transform: scale(1.1);
}
```
|||
```scheme
= `transition: background 0.3s ease` | o que · quanto tempo · ritmo
`background` | a propriedade ;; `0.3s` | 0,3 segundo ;; `ease` | o ritmo
```

> [!tip] A transition fica no estado normal
> Pondo no `.botao` (e não só no `:hover`), a animação acontece na **ida e na volta**.

## Tempo e ritmo
| Ritmo | Como anda |
|---|---|
| `ease` | começa devagar, acelera, freia (padrão) |
| `linear` | velocidade constante |
| `ease-in` | começa devagar |
| `ease-out` | termina devagar |
|||
- Tempo em `s` (segundos) ou `ms` (milissegundos): `0.3s` = `300ms`.
- Um 2º tempo é o **atraso**: `transition: color 0.3s ease 1s` espera 1 segundo para começar.
- `transition: all 0.3s` anima tudo, mas é mais pesado.

> [!goal] Bom tempo
> Entre `0.15s` e `0.4s`: rápido o bastante para não irritar, lento o bastante para ser visto.

## Nem tudo anima
- Anima: cores, tamanhos, `opacity`, `transform`, sombras.
- Não anima: `display` (de `none` para `block`), `font-family`.
|||
> [!tip] Mais leve
> Animar `transform` e `opacity` é o mais leve para o celular. Prefira `transform: translate()` a mudar `left` ou `margin`.

> [!note] Menos movimento
> Algumas pessoas passam mal com animação. `@media (prefers-reduced-motion: reduce)` permite desligar as animações para elas.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `transform` | muda a forma: girar, aumentar, mover, inclinar |
| `rotate` / `scale` | girar / aumentar ou diminuir |
| `translate` / `skew` | mover / inclinar |
| `deg` | grau: 360deg é uma volta inteira |
| `transform-origin` | o ponto em torno do qual gira ou cresce |
| `transition` | anima a passagem de um estilo para outro |
| **Ritmo** (*timing function*) | como a velocidade muda: `ease`, `linear`… |
| `ms` | milissegundo: um milésimo de segundo |

# Resumo esquematizado
## A aula em um slide
```scheme
= Movimento no CSS | forma e mudança
`rotate(15deg)` | gira | ;; `scale(1.2)` | aumenta | ;; `translate(x, y)` | move | ;; `skew()` | inclina |
`transform-origin` | ponto de giro | `left center` porta ;; `transition` | propriedade tempo ritmo | no estado normal ;; Leve | `transform` e `opacity` | evite `display`
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Toque no botão. Depois troque `0.3s` por `2s` e toque de novo.
|||
{{tela}}

## O coração do exemplo (1/5)
{{codigo:estilo.css:6-16}}
||| <
`transition`: quando um valor muda, ele muda **aos poucos**.

Ela diz o que animar, quanto tempo leva e o ritmo: `ease` começa e termina devagar.

## O coração do exemplo (2/5)
{{codigo:estilo.css:17-20}}

{{codigo:13-14}}
||| <
No `:hover`, o fundo fica vermelho e o botão cresce 10% (`scale(1.1)`).

No celular, o toque faz o papel do mouse.

## O coração do exemplo (3/5)
{{codigo:estilo.css:22-33}}
||| <
As caixas ficam em linha (`flex`), com 24px entre elas.

Todas têm o mesmo tamanho e a mesma cor: só o `transform` vai mudar cada uma.

## O coração do exemplo (4/5)
{{codigo:estilo.css:35-42}}
||| <
`transform` muda a forma: `rotate` gira, `scale` aumenta, `translate` move e `skew` inclina.

## O coração do exemplo (5/5)
{{codigo:15-20}}
||| <
As caixas giram, crescem e se movem, mas a fila continua no lugar: o `transform` não empurra as vizinhas.

# Exercício
## Parte 1 · Escreva o transform
- a) girar meia volta ___
- b) ficar com metade do tamanho ___
- c) descer 20px ___
- d) girar e aumentar 10% ___
- e) animar só a cor em meio segundo ___
|||
> [!tip] Lembre
> Meia volta são 180 graus.

## Parte 2 · Cartões que reagem
Faça três cartões que, com o mouse em cima (ou ao tocar):

1. sobem `6px` (`translateY`) e ganham sombra maior;
2. mudam a cor da borda;
3. com `transition` de `0.25s` na ida e na volta;
4. um ícone que gira `360deg` no `:hover` do cartão.

# Desafio
## Porta que abre
Faça uma "porta" (um retângulo marrom) que gira `-60deg` a partir da **borda esquerda** quando o mouse passa por cima, devagar, em `0.8s`.
|||
> [!tip] Dica
> `transform-origin: left center` e uma `transition` no `transform`.

{{proxima}}
