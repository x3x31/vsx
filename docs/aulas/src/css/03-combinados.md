---
aula: 3
titulo: Seletores combinados e de atributo
sub: Escolher elementos pela posição (dentro de, filho de, logo depois de) e pelos atributos da tag.
exemplo: index.html | estilo.css
roda: sim
tela: 520x320
espera: Início\s+Agenda\s+Tarefas\s+Entregar até sexta\.\s+Ler o capítulo 3
estilo: nav a | color rgb(255, 255, 255); .tarefas > li | border-left-width 4px; .tarefas li li | border-left-width 0px; h2 + p | color rgb(232, 32, 42); p.aviso background-color rgb(255, 230, 0); input[type="email"] border-top-color rgb(10, 122, 61)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Usar o seletor **descendente** (espaço) e o de **filho** (`>`).
2. Usar os seletores de **irmão**: `+` e `~`.
3. Juntar tag e classe sem espaço: `p.aviso`.
4. Escolher elementos pelo **atributo**: `[type="email"]`.

# Explicação
## A página é uma árvore
As tags ficam umas **dentro** das outras. Por isso falamos como numa família:

```scheme
= `<body>` | o pai de todos aqui
`<nav>` | filho do body ;; `<ul class="tarefas">` | filho do body
`<a>` | filho do nav, neto do body ;; `<li>` | filho do ul
```
||| <
- **Filho**: está logo dentro.
- **Descendente**: está dentro, em qualquer nível (filho, neto…).
- **Irmãos**: têm o mesmo pai.

> [!note] Combinador
> O sinal entre dois seletores (espaço, `>`, `+`, `~`) se chama **combinador**: ele diz a relação entre eles.

## Descendente e filho
**Descendente** (espaço): todo `a` **dentro** do `nav`, em qualquer nível.

```css small
nav a {
  color: white;
}
```
||| >
**Filho** (`>`): só o `li` que está **logo** abaixo da lista.

```css small
.tarefas > li {
  border-left: 4px solid #0a7a3d;
}
```

> [!tip] No exemplo
> O `li` "fazer o resumo" está numa lista **dentro** de outro `li`: é neto, não filho. Por isso fica sem a borda.

## Irmãos: + e ~
**Adjacente** (`+`): o irmão que vem **logo depois**.

```css small
h2 + p {
  color: #e8202a;
}
```

Pega só o **primeiro** `p` depois de cada `h2`.
|||
**Geral** (`~`): **todos** os irmãos que vêm depois.

```css small
h2 ~ p {
  color: gray;
}
```

> [!note] Só para a frente
> Os dois olham só os irmãos que vêm **depois**, nunca os de antes.

## Tag com classe e atributos
**Sem espaço**, os seletores falam do **mesmo** elemento:

```css small
p.aviso {
  background: #ffe600;
}
```

`p.aviso`: um `p` **que tem** a classe `aviso`. Com espaço (`p .aviso`) seria algo **dentro** de um `p`.
|||
O **atributo** vai entre colchetes:

| Seletor | Pega |
|---|---|
| `[title]` | quem **tem** title |
| `[type="email"]` | type **igual** a email |
| `a[href^="https"]` | href que **começa** com https |
| `a[href$=".pdf"]` | href que **termina** em .pdf |

## O espaço muda tudo
| Seletor | Lê-se | Pega |
|---|---|---|
| `nav a` | a **dentro** de nav | links do menu, em qualquer nível |
| `ul > li` | li **filho** de ul | só o primeiro nível da lista |
| `h2 + p` | p **logo depois** de h2 | o primeiro parágrafo após o título |
| `h2 ~ p` | p **depois** de h2 | todos os parágrafos irmãos seguintes |
| `p.aviso` | p **com** classe aviso | o mesmo elemento, sem espaço |
| `input[type="email"]` | input **com** esse atributo | só o campo de e-mail |

> [!tip] Leia da direita para a esquerda
> `nav a`: "um **a**… que está dentro de um nav". O último seletor é quem recebe o estilo.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Árvore** | o jeito como as tags ficam umas dentro das outras |
| **Pai / filho** | a tag de fora / a tag logo dentro dela |
| **Descendente** | qualquer tag dentro de outra: filho, neto, bisneto… |
| **Irmãos** | tags com o mesmo pai |
| **Combinador** | o sinal entre seletores: espaço, `>`, `+`, `~` |
| **Adjacente** | o que vem imediatamente depois (`+`) |
| **Seletor de atributo** | entre colchetes: `[type="email"]` |
| `^=` / `$=` | começa com / termina com |

# Resumo esquematizado
## A aula em um slide
```scheme
= Combinar seletores | o último recebe o estilo
`A B` | espaço: B dentro de A ;; `A > B` | B filho de A ;; `A + B` | B logo depois de A ;; `A ~ B` | os B depois de A
`p.aviso` | sem espaço: o mesmo elemento ;; `[type="email"]` | pelo atributo ;; `^=` `$=` | começa / termina com
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Troque `.tarefas > li` por `.tarefas li` e veja o neto ganhar a borda.
|||
{{tela}}

## O coração do exemplo (1/5)
{{codigo:estilo.css:10-15}}

{{codigo:13-16}}
||| <
**Descendente** (`nav a`, com espaço): todo `a` que está dentro do `nav`, em qualquer nível.

Os links do menu ficam brancos e afastados um do outro.

## O coração do exemplo (2/5)
{{codigo:estilo.css:17-22}}
||| <
**Filho** (`>`): só o `li` que está **logo abaixo** da `.tarefas`, sem nada no meio.

O filho do filho (o **neto**) fica de fora.

## O coração do exemplo (3/5)
{{codigo:19-26}}
||| <
*Ler o capítulo 3* e *Treinar a apresentação* são filhos da `.tarefas`: ganham a borda verde.

*fazer o resumo* está numa lista de dentro: é neto e não ganha a borda.

## O coração do exemplo (4/5)
{{codigo:estilo.css:24-33}}
||| <
**Adjacente** (`+`): o `p` que vem logo depois de um `h2`. Só *Entregar até sexta* fica vermelho.

**Junto** (`p.aviso`, sem espaço): o `p` que também tem a classe `aviso`.

## O coração do exemplo (5/5)
{{codigo:estilo.css:35-39}}

{{codigo:29-31}}
||| <
**Atributo** (`[type="email"]`, entre colchetes): só o `input` com `type="email"`.

O campo de e-mail ganha a borda verde; o campo de nome fica igual.

# Exercício
## Parte 1 · O que é pego?
```html small
<div class="card">
  <h3>Oferta</h3>
  <p>Tênis</p>
  <p>R$ 99</p>
  <section><p>Frete</p></section>
</div>
<a href="manual.pdf">Manual</a>
```
||| <
- a) `.card p` pega quantos `p`? ___
- b) `.card > p` pega quantos? ___
- c) `h3 + p` pega qual texto? ___
- d) `h3 ~ p` pega quais? ___
- e) seletor para links que terminam em `.pdf` ___

## Parte 2 · Menu e formulário
Faça uma página com:

1. um `nav` com três links brancos sobre fundo escuro (use `nav a`);
2. uma lista com sublista, onde **só** o primeiro nível fica em negrito (`>`);
3. um `h2` seguido de dois `p`: só o primeiro em itálico (`+`);
4. um formulário em que só o campo `type="password"` tem borda vermelha.

# Desafio
## Links que se explicam
Numa lista de links, use seletores de atributo para:

- links que começam com `https` ficarem **verdes**;
- links que terminam em `.pdf` ficarem **vermelhos**;
- links com `target="_blank"` ficarem **sublinhados em ondas** (`text-decoration-style: wavy`).
||| <
> [!goal] O que observar
> O estilo vem do **próprio atributo**: não precisa criar classe nenhuma.

{{proxima}}
