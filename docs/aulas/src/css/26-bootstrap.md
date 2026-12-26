---
aula: 26
titulo: Bootstrap: grid, classes e componentes
sub: Um framework CSS pronto: o grid de 12 colunas, as classes utilitárias e componentes como cartões, alertas e botões. Precisa de internet.
exemplo: index.html | estilo.css
roda: sim
fora: Precisa de internet para carregar o Bootstrap
internet: sim
tela: 460x290
espera: Feira de Profissões\s+Inscrições até sexta!\s+Saúde\s+Ver vagas\s+Tecnologia\s+Grátis
estilo: .row display flex; .btn-primary background-color rgb(13, 110, 253); .alert-warning background-color rgb(255, 243, 205); .card-title color rgb(46, 52, 119); .badge background-color rgb(25, 135, 84)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **framework CSS** e ligar o **Bootstrap** pela internet.
2. Montar layouts com o **grid** de 12 colunas e seus tamanhos de tela.
3. Usar **classes utilitárias** de espaço, cor e texto.
4. Usar **componentes** prontos e personalizar com o seu CSS.

# Explicação
## Framework CSS
Um **framework CSS** é um arquivo de CSS **pronto**, cheio de classes que você só **usa no HTML**. O **Bootstrap** é o mais conhecido.

- O arquivo vem de uma **CDN**: um servidor na internet que entrega arquivos rápido.
- O seu `estilo.css` vem **depois**, para poder mudar o que quiser.
|||
```html small
<link rel="stylesheet" href=
"https://cdn.jsdelivr.net/npm/
bootstrap@5.3.3/dist/css/
bootstrap.min.css">
```

<p class="muted">O endereço é uma linha só: aqui ele foi quebrado para caber.</p>

> [!tip] Precisa de internet
> No vsx, o exemplo só fica bonito com internet. Sem conexão, a página aparece sem estilo, só com o seu `estilo.css`.

## O grid de 12 colunas
```html small
<div class="container">
  <div class="row g-2">
    <div class="col-12 col-md-4">
      …
    </div>
    <div class="col-12 col-md-4">
      …
    </div>
  </div>
</div>
```
||| <
| Classe | O que faz |
|---|---|
| `container` | caixa central com margens |
| `row` | uma linha do grid (é um flex) |
| `g-2` | espaço (*gutter*) entre as colunas |

## As colunas
O Bootstrap divide cada linha em **12 partes**. Cada `col-` diz quantas partes o bloco ocupa: 12 é a linha toda, 6 é metade, 4 é um terço.

Duas classes juntas mudam com a tela: a sem prefixo vale no celular; a com `md`, a partir do tablet.
|||
| Classe | O que faz |
|---|---|
| `col-12` | as 12 partes: a linha toda |
| `col-6` | 6 de 12: metade |
| `col-4` | 4 de 12: um terço |
| `col-12 col-md-4` | a linha toda no celular; um terço a partir do tablet |

## Tamanhos de tela
| Prefixo | A partir de | Aparelho |
|---|---|---|
| (nenhum) | 0 | celular |
| `sm` | 576px | celular deitado |
| `md` | 768px | tablet |
| `lg` | 992px | computador |
| `xl` | 1200px | tela grande |
|||
Os prefixos são **media queries** com `min-width` já escritas:

- `col-md-6`: metade a partir de 768px;
- `d-none d-md-block`: escondido no celular, aparece no tablet;
- `text-center text-lg-start`: centralizado até o computador.

## Classes utilitárias
| Classe | Faz | Equivale a |
|---|---|---|
| `mt-3` | margem em cima | `margin-top: 1rem` |
| `p-2` | espaço interno | `padding: .5rem` |
| `text-center` | centraliza o texto | `text-align: center` |
| `d-flex` | vira flex | `display: flex` |

- `m` = margin, `p` = padding; `t` top, `b` bottom, `s` start (esquerda), `e` end (direita), `x` lados, `y` cima e baixo.
- Os números vão de `0` a `5`.

## Componentes
| Componente | Classes |
|---|---|
| botão | `btn btn-primary`, `btn-danger`, `btn-sm` |
| cartão | `card` › `card-body` › `card-title` |
| alerta | `alert alert-warning` |
| selo | `badge text-bg-success` |
| barra do topo | `navbar` |
||| <
- Alguns componentes (menu que abre, janela, carrossel) precisam também do **JavaScript** do Bootstrap.
- Para personalizar, escreva no seu CSS **depois** do Bootstrap, com a mesma classe.

> [!note] Prós e contras
> Rápido para começar e igual em todo navegador. Mas o site fica com "cara de Bootstrap" e carrega CSS que você não usa.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Framework CSS** | CSS pronto, usado por classes no HTML |
| **Bootstrap** | o framework CSS mais conhecido |
| **CDN** | servidor na internet que entrega arquivos rápido |
| `container` / `row` / `col` | caixa central / linha / coluna do grid |
| **Grid de 12** | a linha dividida em 12 partes |
| `sm` `md` `lg` `xl` | tamanhos de tela a partir dos quais a classe vale |
| **Utilitária** | classe pequena: `mt-3`, `text-center` |
| **Documentação** | o manual oficial, com exemplos |

# Resumo esquematizado
## A aula em um slide
```scheme
= Bootstrap | CSS pronto, por classes
Ligar | `<link>` da CDN | precisa de internet ;; Grid | `container` › `row` › `col-*` | 12 colunas ;; Telas | `sm` `md` `lg` `xl` | `col-12 col-md-4`
Utilitárias | `mt-3` `p-2` `text-center` | 0 a 5 ;; Componentes | `btn` `card` `alert` `badge` | alguns pedem JS ;; Personalizar | seu CSS depois | mesma classe
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Troque `btn-primary` por `btn-danger` e `alert-warning` por `alert-success`. Precisa de internet.
|||
{{tela}}

## O coração do exemplo (1/4)
```html
<link rel="stylesheet"
    href="https://cdn.jsdelivr.net/
          …/bootstrap.min.css">
<link rel="stylesheet"
    href="estilo.css">
```
||| <
O `<link>` do Bootstrap vem **antes** do `estilo.css` no `head`.

No arquivo, o `…` é o endereço completo do Bootstrap na internet (uma **CDN**, rede que entrega arquivos para qualquer site).

## O coração do exemplo (2/4)
{{codigo:estilo.css:1-7}}
||| <
Como o seu CSS vem **depois**, ele pode mudar o que o Bootstrap fez.

O título dos cartões fica azul-escuro, e o nome da feira ganha espaço entre as letras.

## O coração do exemplo (3/4)
{{codigo:24-30}}
||| <
`container` centraliza o conteúdo. `alert alert-warning` é a caixa amarela de aviso.

`row` (linha) e `col` (coluna) montam a grade do Bootstrap.

## O coração do exemplo (4/4)
{{codigo:30-40}}
||| <<
`col-12 col-md-4`: no celular, 12 de 12 colunas (a linha toda); no PC (`md`), 4 de 12, um terço.

O botão usa `btn btn-primary btn-sm`: botão, azul e pequeno.

# Exercício
## Parte 1 · Qual classe?
- a) duas colunas iguais no celular ___
- b) quatro colunas no computador e uma no celular ___
- c) margem embaixo de tamanho 3 ___
- d) botão vermelho e pequeno ___
- e) por que o seu CSS vem depois do Bootstrap? ___
|||
> [!tip] Lembre
> A linha tem 12 partes: metade é 6, um quarto é 3.

## Parte 2 · Página do grêmio
Com o Bootstrap, faça uma página com:

1. uma `navbar` com o nome do grêmio;
2. um `alert` com um aviso;
3. três `card` com `col-12 col-md-4`;
4. botões com cores diferentes e utilitárias de espaço (`mt-`, `p-`);
5. uma cor do cartão mudada no seu `estilo.css`.

# Desafio
## Refaça sem Bootstrap
Refaça a Parte 2 **sem** o Bootstrap, só com o seu CSS: Flexbox ou Grid, media query e variáveis. Compare o tamanho dos dois CSS.
|||
> [!goal] O que observar
> Você já sabe fazer tudo o que o Bootstrap faz. O framework só economiza tempo.

{{proxima}}
