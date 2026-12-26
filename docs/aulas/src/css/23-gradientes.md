---
aula: 23
titulo: Gradientes e efeitos visuais
sub: Fundos que passam de uma cor para outra em linha, em círculo ou em volta, e filtros que mudam a imagem.
exemplo: index.html | estilo.css | img/flor.svg
roda: sim
tela: 520x230
espera: Semana do Meio Ambiente\s+60% das turmas já plantaram uma muda\.
estilo: .faixa background-image linear-gradient(to right, rgb(46, 52, 119), rgb(232, 32, 42)); .sol background-image radial-gradient(rgb(255, 230, 0), rgb(232, 32, 42)); .pizza background-image conic-gradient(rgb(10, 122, 61) 0%, rgb(10, 122, 61) 60%, rgb(255, 230, 0) 60%, rgb(255, 230, 0) 100%); .cinza filter grayscale(1); .borrada filter blur(2px)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar **gradientes** em linha, em círculo e cônicos.
2. Controlar direção e **paradas de cor**.
3. Aplicar **filtros** nas imagens: cinza, borrão, brilho.
4. Usar os efeitos com cuidado para o texto continuar legível.

# Explicação
## Gradiente em linha
Um **gradiente** é uma passagem suave de uma cor para outra. Para o CSS, é uma **imagem**: vai no `background`.

```css small
.faixa {
  background: linear-gradient(
    to right, #2e3477, #e8202a);
}
```
|||
| Direção | Para onde vai |
|---|---|
| `to bottom` | de cima para baixo (padrão) |
| `to right` | da esquerda para a direita |
| `to top right` | para o canto de cima, à direita |
| `45deg` | num ângulo de 45 graus |

> [!tip] Mais cores
> Quantas quiser: `linear-gradient(red, yellow, green)`.

## Paradas de cor
Cada cor pode dizer **onde** fica, em `%`. É a **parada de cor**.

```css small
linear-gradient(to right,
  #2e3477 0%,
  #2e3477 30%,
  #e8202a 100%)
```

Azul firme até 30%, depois passa para o vermelho.
|||
> [!goal] Listras
> Duas paradas no mesmo lugar fazem uma **linha seca**, sem degradê:

```css small
linear-gradient(to right,
  #0a7a3d 50%, #ffe600 50%)
```

Metade verde, metade amarela, como uma bandeira.

## Em círculo e em volta
**radial-gradient**: do **centro** para fora.

```css small
.sol {
  background: radial-gradient(
    #ffe600, #e8202a);
}
```
|||
**conic-gradient**: **em volta** do centro, como os ponteiros de um relógio.

```css small
.pizza {
  background: conic-gradient(
    #0a7a3d 0% 60%,
    #ffe600 60% 100%);
}
```

> [!tip] Gráfico de pizza
> Com `border-radius: 50%` e paradas secas, o cônico vira um gráfico de pizza: 60% verde, 40% amarelo.

## filter: efeitos na imagem
| Filtro | O que faz |
|---|---|
| `grayscale(1)` | preto e branco |
| `blur(2px)` | borra |
| `brightness(1.3)` | mais claro (abaixo de 1, mais escuro) |
| `contrast(1.5)` | mais contraste |
| `sepia(1)` | foto antiga |
| `drop-shadow()` | sombra que segue o **contorno** |
|||
```css small
.cinza { filter: grayscale(1); }
.borrada { filter: blur(2px); }
```

O `filter` vale para qualquer elemento, não só imagens. Junte vários: `filter: grayscale(1) blur(1px);`

## Bonito e legível
- Texto sobre gradiente: confira o **contraste** nas duas pontas.
- Prefira gradientes de cores **vizinhas** (azul → roxo): ficam mais naturais.
- Ponha uma `background-color` antes: aparece se o gradiente falhar.
|||
> [!note] Contraste
> **Contraste** é a diferença de claridade entre o texto e o fundo. Pouco contraste deixa o texto difícil de ler, principalmente no sol ou no projetor.

> [!tip] Efeito ao passar
> `img:hover { filter: none; }` com `transition: filter 0.3s` faz a foto ganhar cor no toque.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Gradiente** | passagem suave entre cores; no CSS, é uma imagem de fundo |
| `linear-gradient` | gradiente em linha, numa direção |
| `radial-gradient` | gradiente em círculo, do centro para fora |
| `conic-gradient` | gradiente em volta do centro |
| **Parada de cor** | onde cada cor fica no gradiente, em `%` |
| `filter` | efeito sobre o elemento já desenhado |
| **Contraste** | diferença de claridade entre texto e fundo |

# Resumo esquematizado
## A aula em um slide
```scheme
= Efeitos visuais | gradientes e filtros
`linear-gradient` | direção, cores | `to right` `45deg` ;; `radial-gradient` | do centro | sol, brilho ;; `conic-gradient` | em volta | pizza com `50%`
Paradas | `cor 30%` | duas iguais = linha seca ;; `filter` | `grayscale` `blur` `brightness` | junta vários ;; Legível | contraste nas duas pontas | cor de reserva
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Troque `60%` por `25%` nas duas paradas da pizza e `to right` por `45deg`.
||| <
{{tela}}

## O coração do exemplo (1/5)
{{codigo:estilo.css:6-13}}
||| <
`linear-gradient`: as cores passam de uma para outra **em linha**.

`to right`: do azul, à esquerda, até o vermelho, à direita.

## O coração do exemplo (2/5)
{{codigo:estilo.css:21-30}}
||| <
`radial-gradient`: em **círculo**, do centro para fora.

O amarelo fica no meio e o vermelho na borda: um sol.

## O coração do exemplo (3/5)
{{codigo:estilo.css:32-41}}
||| <
`conic-gradient`: as cores giram **em volta** do centro, como uma pizza.

Verde de 0% a 60% e amarelo de 60% a 100%: um gráfico de pizza.

## O coração do exemplo (4/5)
{{codigo:estilo.css:43-46}}
||| <
Um **filtro** (`filter`) muda a imagem já desenhada.

`grayscale(1)` tira todas as cores (com 0.5, tira metade). `blur(2px)` borra a imagem.

## O coração do exemplo (5/5)
{{codigo:18-25}}
||| <
É a mesma flor três vezes: a original, a `cinza` e a `borrada`.

O arquivo é um só: o filtro muda só o jeito de mostrar.

# Exercício
## Parte 1 · Escreva o fundo
- a) de branco a azul, de cima para baixo ___
- b) do canto de baixo à esquerda para o de cima à direita ___
- c) metade vermelha, metade branca, com linha seca ___
- d) um círculo amarelo no meio, ficando laranja nas bordas ___
- e) uma foto em preto e branco ___

## Parte 2 · Cartaz da campanha
Faça um cartaz com:

1. fundo com `linear-gradient` de duas cores vizinhas;
2. um selo redondo com `radial-gradient`;
3. um gráfico de pizza com `conic-gradient` mostrando 70% e 30%;
4. três imagens SVG: normal, em cinza e com brilho maior.

# Desafio
## Bandeira listrada
Faça uma bandeira com **cinco listras** horizontais iguais usando **um único** `linear-gradient` com paradas secas.
||| <
> [!tip] Dica
> Cinco listras: cada uma ocupa 20%. A cor muda em 20%, 40%, 60% e 80%.

{{proxima}}
