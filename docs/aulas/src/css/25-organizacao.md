---
aula: 25
titulo: Organização e reutilização de estilos
sub: Separar o CSS em partes, criar componentes reutilizáveis, dar bons nomes às classes e não repetir código.
exemplo: index.html | css/componentes.css | css/base.css | css/variaveis.css
roda: sim
tela: 440x260
espera: Clube de Leitura\s+Participar\s+Sair do clube\s+Sair
estilo: .cartao--destaque border-left-width 6px; .botao background-color rgb(46, 52, 119); .botao--perigo background-color rgb(232, 32, 42); .texto-centro text-align center; body background-color rgb(238, 240, 247); .cartao border-top-left-radius 8px
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Organizar o CSS em **seções** e em **vários arquivos**.
2. Criar **componentes** reutilizáveis e suas **variações**.
3. Dar nomes de classe claros, com a convenção **BEM**.
4. Evitar repetição com variáveis, classes e utilitários.

# Explicação
## Por que organizar
Um site cresce: 50 regras viram 500. Sem ordem, ninguém acha nada, e uma mudança quebra outra parte.

> [!note] Manutenção
> **Manutenção** é mexer no código depois de pronto: corrigir, mudar a cor, criar uma página nova. CSS organizado deixa isso rápido.
||| >
```scheme
= Ordem do CSS | do geral para o específico
1 · variáveis | cores e medidas ;; 2 · base | as tags: body, h1, a
3 · layout | grades e colunas ;; 4 · componentes | cartão, botão, menu
5 · utilitários | uma coisa só: `.texto-centro`
```

## Vários arquivos
```html small
<link rel="stylesheet"
  href="css/variaveis.css">
<link rel="stylesheet"
  href="css/base.css">
<link rel="stylesheet"
  href="css/componentes.css">
```
|||
- Cada arquivo cuida de **uma parte**.
- A **ordem** dos `<link>` é a ordem da cascata: variáveis primeiro, componentes depois.
- Arquivos numa pasta `css/` deixam o projeto limpo.

> [!tip] Seções com comentário
> Num arquivo só, separe as partes com um comentário bem visível: `/* ===== COMPONENTES ===== */`.

## Componentes
**Componente** é uma peça que se repete no site: cartão, botão, menu, aviso. Ele ganha **uma classe** e funciona em qualquer lugar.

```css small
.botao {
  background: var(--cor-principal);
  color: white;
  border-radius: var(--raio);
}
```
||| <
> [!goal] Classe, não lugar
> Escreva `.botao`, e não `.cartao div button`. A classe funciona em qualquer página; o seletor comprido só funciona naquele HTML.

- Não dependa da tag: `.botao` serve em `<button>` e em `<a>`.
- Não dependa do pai: o cartão deve ficar bonito em qualquer coluna.

## Nomes com BEM
**BEM** (Bloco, Elemento, Modificador) é uma convenção para nomear classes:

| Parte | Exemplo |
|---|---|
| **Bloco**: a peça | `.cartao` |
| **Elemento**: `__` parte dela | `.cartao__titulo` |
| **Modificador**: `--` variação | `.cartao--destaque` |
|||
```html small
<div class="cartao
            cartao--destaque">
  <h2 class="cartao__titulo">
    …
  </h2>
</div>
```

> [!tip] Modificador junto do bloco
> O modificador **não** vive sozinho: `class="botao botao--perigo"`. O bloco dá o visual; o modificador, a diferença.

## Não se repita
| Repetição | Solução |
|---|---|
| a mesma cor em 20 lugares | variável: `--cor-principal` |
| o mesmo bloco de regras | um componente: `.cartao` |
| um ajuste pequeno toda hora | utilitário: `.texto-centro` |
| regras iguais em dois seletores | grupo: `h1, h2 { }` |
||| <
> [!note] DRY
> Programadores falam **DRY** (*Don't Repeat Yourself*): "não se repita". Cada decisão fica escrita num lugar só.

> [!tip] Apague o que não usa
> CSS esquecido pesa e confunde. Ao tirar algo do HTML, procure e tire a regra também.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Manutenção** | mexer no código depois de pronto |
| **Componente** | peça reutilizável com uma classe: cartão, botão |
| **Utilitário** | classe que faz uma coisa só: `.texto-centro` |
| **BEM** | Bloco, Elemento, Modificador: convenção de nomes |
| `__` / `--` | separa o elemento / a variação no BEM |
| **DRY** | "não se repita": cada decisão num lugar só |
| **Convenção** | combinado de como escrever, seguido por todos |

# Resumo esquematizado
## A aula em um slide
```scheme
= CSS organizado | fácil de manter
Ordem | variáveis › base › layout › componentes › utilitários | geral → específico ;; Arquivos | um por parte | ordem dos `<link>` = cascata ;; Componente | uma classe | funciona em qualquer lugar
BEM | `bloco__elemento--modificador` | `.cartao--destaque` ;; DRY | variáveis e componentes | sem repetir ;; Limpeza | apague o que não usa | menos peso
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Em `css/variaveis.css`, troque `--cor-principal` e `--raio`. Todos os componentes mudam juntos.
||| <
{{tela}}

## O coração do exemplo (1/6)
{{codigo:css/variaveis.css:1-9}}
||| <
O CSS foi separado em arquivos.

`variaveis.css` guarda as **decisões** do visual: as cores, o espaço e o raio.

## O coração do exemplo (2/6)
{{codigo:css/base.css:1-12}}
||| <
`base.css` dá o padrão das **tags**, sem classe: `*`, `body` e `h2`.

## O coração do exemplo (3/6)
{{codigo:css/componentes.css:4-16}}
||| <
`componentes.css` tem as **peças** reutilizáveis.

O **modificador** `cartao--destaque` (com dois hifens) é uma variação do cartão: ganha a borda azul.

## O coração do exemplo (4/6)
{{codigo:css/componentes.css:18-28}}
||| <
O botão e a sua variação vermelha, `botao--perigo`.

No HTML, o botão de sair usa as duas classes: `class="botao botao--perigo"`.

## O coração do exemplo (5/6)
{{codigo:css/componentes.css:30-32}}
||| <
Os **utilitários** fazem uma coisa só: `.texto-centro` centraliza o texto.

## O coração do exemplo (6/6)
{{codigo:9-15}}
||| <
A ordem dos arquivos importa: primeiro as variáveis, depois a base e, por último, os componentes.

O exemplo tem três arquivos na pasta `css/`: `variaveis.css`, `base.css` e `componentes.css`.

# Exercício
## Parte 1 · Organize
- a) em que parte fica `body { margin: 0; }`? ___
- b) e `.menu`, usado em todas as páginas? ___
- c) nome BEM para o preço dentro de `.produto` ___
- d) nome BEM para um `.produto` em promoção ___
- e) a cor `#2e3477` aparece 15 vezes. O que fazer? ___

## Parte 2 · Arrume a bagunça
Pegue um projeto seu das aulas anteriores e:

1. separe o CSS em `variaveis.css`, `base.css` e `componentes.css`;
2. troque as cores repetidas por variáveis;
3. renomeie as classes no padrão BEM;
4. crie dois utilitários e apague as regras que não são usadas.

# Desafio
## Biblioteca de componentes
Crie uma página `componentes.html` que mostre todos os seus componentes e variações: botões (normal, perigo, contorno), cartões (normal, destaque) e avisos (sucesso, erro).
||| <
> [!goal] O que observar
> Essa página é um **guia de estilo**: equipes grandes usam uma assim para todo mundo criar telas iguais.

{{proxima}}
