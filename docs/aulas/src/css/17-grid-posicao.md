---
aula: 17
titulo: CSS Grid: posicionamento e alinhamento
sub: Colocar um item numa célula exata, fazê-lo ocupar várias linhas ou colunas e alinhar o conteúdo das células.
exemplo: index.html | estilo.css
roda: sim
tela: 460x240
espera: Foto da formatura\s+Gincana\s+Feira\s+Coral\s+Xadrez\s+Mural de fotos da escola
estilo: .mural grid-auto-rows 50px; .mural justify-items center; .mural align-items center; .grande grid-column-start span 2; .grande grid-row-start span 2; .grande justify-self stretch; .faixa grid-column-start 1; .faixa grid-column-end 5
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Entender as **linhas numeradas** da grade.
2. Posicionar itens com `grid-column` e `grid-row`.
3. Fazer um item ocupar várias faixas com `span`.
4. Alinhar com `justify-items`, `align-items`, `place-items` e `*-self`.

# Explicação
## As linhas da grade
Entre as colunas existem **linhas** numeradas a partir de **1**. Com 4 colunas, há 5 linhas verticais:

```scheme
= 4 colunas | 5 linhas verticais
`1` | borda esquerda ;; `2` `3` `4` | entre as colunas ;; `5` | borda direita
```
|||
- O mesmo vale para as linhas horizontais.
- `-1` é a **última** linha: `1 / -1` vai de uma borda à outra.

> [!note] Linha não é faixa
> **Linha** é o traço entre as células. **Faixa** é a coluna ou a linha de células entre dois traços.

## grid-column e grid-row
**início / fim**: de qual linha até qual linha.

```css small
.faixa {
  grid-column: 1 / 5;
}
```

Vai da linha 1 até a 5: as quatro colunas.
|||
**span**: quantas faixas ocupar, a partir de onde cair.

```css small
.grande {
  grid-column: span 2;
  grid-row: span 2;
}
```

Ocupa 2 colunas e 2 linhas: um quadrado maior.

> [!tip] grid-auto-rows
> Linhas que o Grid cria sozinho recebem a altura de `grid-auto-rows`.

## Alinhar dentro das células
No **contêiner**, para **todos** os itens:

| Propriedade | Eixo |
|---|---|
| `justify-items` | horizontal (na linha) |
| `align-items` | vertical (na coluna) |
| `place-items` | os dois de uma vez |
|||
Valores: `stretch` (padrão: estica), `start`, `center`, `end`.

```css small
.mural {
  place-items: center;
}
```

> [!goal] Centralizar no Grid
> `display: grid; place-items: center;` centraliza o filho em duas linhas.

## Um item só: *-self
No **item**, para mudar só ele:

```css small
.grande {
  justify-self: stretch;
  align-self: stretch;
}
```
|||
| No contêiner | No item |
|---|---|
| `justify-items` | `justify-self` |
| `align-items` | `align-self` |
| `place-items` | `place-self` |

> [!tip] No exemplo
> O mural centraliza tudo, mas a foto grande e a faixa esticam para preencher a área.

## Grade que se adapta
```css small
.galeria {
  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(120px, 1fr)
  );
}
```
|||
- `minmax(120px, 1fr)`: a coluna tem **no mínimo** 120px e **no máximo** uma fração.
- `auto-fit`: cabem quantas colunas der.
- Resultado: 4 colunas no computador, 2 no celular, **sem** media query.

> [!note] A receita mais usada
> Guarde esta linha: ela resolve quase toda galeria responsiva.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Linha da grade** | o traço numerado entre as células, a partir de 1 |
| `grid-column` / `grid-row` | de qual linha até qual linha o item vai |
| `span` | quantas faixas o item ocupa |
| `grid-auto-rows` | altura das linhas criadas automaticamente |
| `justify-items` / `align-items` | alinha todos na horizontal / vertical |
| `place-items` | os dois alinhamentos juntos |
| `*-self` | o alinhamento de um item só |
| `minmax()` | tamanho com mínimo e máximo |
| `auto-fit` | cabem quantas colunas der |

# Resumo esquematizado
## A aula em um slide
```scheme
= Posicionar e alinhar | no Grid
Linhas | numeradas a partir de 1 | `-1` a última ;; `grid-column: 1 / 5` | da linha 1 à 5 | `1 / -1` largura toda ;; `span 2` | ocupa 2 faixas | coluna ou linha
`place-items: center` | todos no meio | no contêiner ;; `justify-self` | um item só | no item ;; `auto-fit` + `minmax` | grade responsiva | sem media query
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Troque `span 2` por `span 3` na `.grande` e `1 / 5` por `2 / 4` na `.faixa`.
|||
{{tela}}

## O coração do exemplo (1/4)
{{codigo:estilo.css:6-15}}
||| <
Quatro colunas iguais. `grid-auto-rows`: cada linha tem 50px.

`place-items: center` centraliza cada item dentro da sua célula.

## O coração do exemplo (2/4)
{{codigo:estilo.css:22-29}}
||| <
`span 2`: a foto grande ocupa 2 colunas e 2 linhas.

`justify-self` e `align-self` mudam o alinhamento só dela: estica nos dois sentidos.

## O coração do exemplo (3/4)
{{codigo:estilo.css:31-36}}
||| <
`grid-column: 1 / 5`: da linha 1 até a linha 5 da grade.

As **linhas** são as divisórias: com 4 colunas, há 5 linhas. A faixa ocupa a largura toda.

## O coração do exemplo (4/4)
{{codigo:13-22}}
||| <
A foto grande fica no **começo** do HTML, e o Grid encaixa os outros em volta.

A faixa vem por último: fica embaixo, na largura toda.

# Exercício
## Parte 1 · Posicione
Numa grade de 3 colunas:

- a) item na largura toda ___
- b) item que ocupa as 2 últimas colunas ___
- c) item com 2 linhas de altura ___
- d) centralizar todos os itens nas células ___
|||
- e) só um item encostado à direita da célula ___

> [!tip] Lembre
> 3 colunas têm 4 linhas verticais.

## Parte 2 · Página de notícias
Monte uma grade de 3 colunas com:

1. uma manchete que ocupa **2 colunas e 2 linhas**;
2. quatro notícias pequenas nas outras células;
3. uma faixa de anúncio de `1 / -1`;
4. todas as notícias pequenas centralizadas com `place-items`.

# Desafio
## Galeria sem media query
Faça uma galeria de 10 cartões com `repeat(auto-fit, minmax(110px, 1fr))`. Gire o celular e veja o número de colunas mudar.
||| <
> [!goal] O que observar
> Troque `auto-fit` por `auto-fill` com poucos cartões: os espaços vazios ficam guardados.

{{proxima}}
