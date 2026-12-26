---
aula: 15
titulo: Flexbox: quebra de linha, tamanho e espaçamento
sub: Itens que pulam de linha com flex-wrap, espaço com gap e tamanho flexível com flex-grow, flex-shrink e flex-basis.
exemplo: index.html | estilo.css
roda: sim
tela: 460x250
espera: Buscar\s+Horta\s+Robô\s+Jornal\s+Rádio \(destaque\)\s+Teatro
estilo: .busca column-gap 6px; .busca input | flex-grow 1; .galeria flex-wrap wrap; .galeria row-gap 8px; .cartao flex-basis 120px; .cartao flex-shrink 1; .destaque order -1
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Fazer os itens **pularem de linha** com `flex-wrap`.
2. Pôr espaço entre os itens com `gap`.
3. Controlar o tamanho com `flex-grow`, `flex-shrink` e `flex-basis`.
4. Mudar a ordem na tela com `order`.

# Explicação
## flex-wrap: pular de linha
Por padrão, o flex põe **todos** os itens numa linha só, nem que precise espremê-los.

```css small
.galeria {
  display: flex;
  flex-wrap: wrap;
}
```
|||
| Valor | O que faz |
|---|---|
| `nowrap` | tudo numa linha (padrão) |
| `wrap` | pula para a linha de baixo quando não cabe |
| `wrap-reverse` | pula para cima |

> [!tip] Galerias
> Com `wrap`, os cartões se arrumam sozinhos: 4 por linha no computador, 2 no celular.

## gap: espaço entre os itens
```css small
.busca {
  display: flex;
  gap: 6px;
}
```

O `gap` põe espaço **só entre** os itens, nunca nas pontas.
|||
- `gap: 8px`: o mesmo nas linhas e colunas.
- `gap: 12px 8px`: entre linhas · entre colunas.
- `row-gap` e `column-gap` mudam um só.

> [!goal] Melhor que margem
> Com margem, o primeiro ou o último item ganha espaço sobrando. O `gap` não tem esse problema e também funciona no Grid.

## flex-grow e flex-shrink
**flex-grow**: quanto o item **cresce** para ocupar o espaço que sobra. `0` (padrão) não cresce.

```css small
.busca input {
  flex-grow: 1;
}
```
|||
**flex-shrink**: quanto o item **encolhe** quando falta espaço. `1` (padrão) encolhe; `0` não encolhe.

| Itens com grow | Divisão da sobra |
|---|---|
| `1` e `1` | metade para cada |
| `2` e `1` | 2/3 e 1/3 |
| `1` e `0` | toda para o primeiro |

> [!tip] No exemplo
> O campo de busca tem `flex-grow: 1`: ele estica, e o botão fica do tamanho do texto.

## flex-basis e o atalho flex
**flex-basis**: o tamanho **inicial** do item, antes de crescer ou encolher.

```css small
.cartao {
  flex: 1 1 120px;
}
```
|||
```scheme
= `flex: 1 1 120px` | grow · shrink · basis
`1` | cresce ;; `1` | encolhe ;; `120px` | parte de 120px
```

| Atalho | Quer dizer |
|---|---|
| `flex: 1` | `1 1 0`: dividem o espaço por igual |
| `flex: none` | `0 0 auto`: tamanho fixo |

## order: a ordem na tela
```css small
.destaque {
  order: -1;
}
```

Todos começam com `order: 0`. Números **menores** vêm **antes**.
||| <
> [!tip] Só a aparência
> O HTML continua na ordem original: o leitor de tela e a tecla Tab seguem o HTML. Use `order` para ajustes, não para reorganizar a página toda.

> [!note] No exemplo
> "Rádio" é o 4º no HTML, mas aparece **primeiro** na galeria.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `flex-wrap` | deixa os itens pularem de linha |
| `gap` | espaço só entre os itens |
| `flex-grow` | quanto o item cresce para ocupar a sobra |
| `flex-shrink` | quanto o item encolhe quando falta espaço |
| `flex-basis` | o tamanho inicial do item |
| `flex` | atalho: grow, shrink e basis |
| `order` | a posição do item na tela |
| **Sobra** | o espaço livre do contêiner que ninguém ocupou |

# Resumo esquematizado
## A aula em um slide
```scheme
= Flexbox, parte 2 | quebra, espaço e tamanho
`flex-wrap: wrap` | pula de linha | galerias ;; `gap` | entre os itens | nunca nas pontas ;; `order` | ordem na tela | o HTML não muda
`flex-grow` | cresce na sobra | `1` estica ;; `flex-shrink` | encolhe se faltar | `0` não encolhe ;; `flex: 1 1 120px` | grow shrink basis | `flex: 1` divide igual
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Gire o celular: os cartões se rearrumam. Depois troque `wrap` por `nowrap`.
|||
{{tela}}

## O coração do exemplo (1/6)
{{codigo:estilo.css:6-16}}
||| <
`gap`: o espaço entre os itens.

`flex-grow: 1`: o campo **cresce** e pega o espaço que sobra; o botão fica do tamanho dele.

## O coração do exemplo (2/6)
{{codigo:13-16}}
||| <
No formulário, o `input` e o `button` são os filhos da `.busca`.

Numa tela mais larga, só o campo de busca fica maior.

## O coração do exemplo (3/6)
{{codigo:estilo.css:18-25}}
||| <
`flex-wrap: wrap`: quando não cabe, o item **pula para a linha de baixo**.

Sem ele, os cartões se espremeriam numa linha só.

## O coração do exemplo (4/6)
{{codigo:estilo.css:26-32}}
||| <
`flex: 1 1 120px` junta três valores: cresce (1), encolhe (1) e a **base** de 120px.

Cada cartão começa com 120px e estica para preencher a linha.

## O coração do exemplo (5/6)
{{codigo:estilo.css:34-38}}
||| <
`order: -1`: o Rádio vem **primeiro** na tela, mesmo estando no meio do HTML.

O padrão é 0, e o menor vem antes.

## O coração do exemplo (6/6)
{{codigo:17-24}}
||| <
No HTML, o Rádio é o 4º cartão. Na tela, ele aparece antes de todos.

O `order` muda só a tela: quem usa leitor de tela ouve a ordem do HTML.

# Exercício
## Parte 1 · Qual propriedade?
- a) itens que pulam de linha ___
- b) 10px entre os itens, sem espaço nas pontas ___
- c) um item que estica e ocupa o que sobra ___
- d) um logo que nunca encolhe ___
- e) o que quer dizer `flex: 2 1 200px`? ___
||| <
> [!tip] Lembre
> A ordem do atalho `flex` é grow, shrink, basis.

## Parte 2 · Galeria de fotos
Faça uma galeria com:

1. oito cartões com `flex: 1 1 140px`, que pulem de linha;
2. `gap` de `12px`;
3. uma barra de busca com o campo esticado e o botão fixo;
4. um cartão "Novo" que apareça primeiro com `order`.

# Desafio
## Barra lateral e conteúdo
Monte uma página com uma barra lateral de `200px` que **não encolhe** e uma área de conteúdo que ocupa **todo o resto**, lado a lado.
||| >
> [!tip] Dica
> Na barra, `flex: 0 0 200px`. No conteúdo, `flex: 1`.

{{proxima}}
