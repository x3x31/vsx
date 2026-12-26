---
aula: 1
titulo: Sintaxe e formas de usar o CSS
sub: A regra do CSS (seletor, propriedade e valor) e os três jeitos de ligar o estilo à página: inline, interno e externo.
exemplo: index.html | estilo.css
roda: sim
tela: 460x300
espera: Feira de Ciências\s+O título azul vem do arquivo estilo\.css\.\s+Horário\s+O subtítulo vermelho vem da tag style\.\s+Este fundo amarelo vem do atributo style\.
estilo: h1 color rgb(46, 52, 119); h2 color rgb(232, 32, 42); p font-size 18px; p[style] background-color rgb(255, 230, 0)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar para que serve o **CSS** e como ele se junta ao HTML.
2. Ler e escrever uma **regra**: seletor, propriedade e valor.
3. Usar CSS **inline**, **interno** e **externo**.
4. Escolher a forma certa e escrever **comentários** no CSS.

# Explicação
## O que é CSS
**CSS** (*Cascading Style Sheets*, folhas de estilo em cascata) é a linguagem da **aparência**: cores, letras, tamanhos, espaços e a posição de cada parte da página.

O HTML diz **o que** é cada coisa; o CSS diz **como** ela aparece.
||| >
```scheme
= Uma página | duas linguagens juntas
HTML | `<h1>Feira de Ciências</h1>` | o conteúdo ;; CSS | `h1 { color: navy; }` | a aparência
```

> [!note] Um HTML, vários visuais
> Trocando só o arquivo CSS, a mesma página fica com cara de jornal, de jogo ou de site de banco.

## A regra do CSS
```css
h1 {
  color: #2e3477;
  font-family: sans-serif;
}
```

> [!goal] A pontuação
> Chaves `{ }`, **dois-pontos** entre propriedade e valor, **ponto e vírgula** no fim.
||| >
| Parte | No exemplo | O que é |
|---|---|---|
| **Seletor** | `h1` | **quem** recebe o estilo |
| **Propriedade** | `color` | **o que** muda |
| **Valor** | `#2e3477` | **como** fica |
| **Declaração** | `color: #2e3477;` | propriedade + valor |

## 1. Inline: no atributo style
O CSS vai **dentro da tag**, no atributo `style`:

```html small
<p style="background: #ffe600;">
  Fundo amarelo</p>
```
||| <
- Vale só para **aquele** elemento.
- Mistura estilo com conteúdo: difícil de manter.

> [!tip] Quando usar
> Quase nunca. Serve para um teste rápido ou quando o JavaScript muda o estilo de um elemento.

## 2. Interno: na tag style
O CSS vai numa tag `<style>`, dentro do `<head>`:

```html small
<head>
  <style>
    h2 {
      color: #e8202a;
    }
  </style>
</head>
```
||| <
- Vale para a **página inteira**.
- Não serve para as outras páginas do site.

> [!tip] Quando usar
> Uma página sozinha, um teste, um exemplo curto.

## 3. Externo: num arquivo .css
O CSS fica num **arquivo separado**, ligado com `<link>` no `head`:

```html small
<link rel="stylesheet"
      href="estilo.css">
```

`rel="stylesheet"` diz que o arquivo é uma **folha de estilo**; `href`, onde ele está.
||| <
- **Um** arquivo vale para **todas** as páginas do site.
- Mudou a cor no `estilo.css`? Mudou em todo lugar.
- O navegador guarda o arquivo e não baixa de novo a cada página.

> [!goal] O jeito certo
> Use o CSS **externo** no dia a dia. É o que o mercado faz.

## Comentários e erros
No CSS, comentário fica entre `/*` e `*/`:

```css small
/* cor principal do site */
h1 { color: #2e3477; }
```
|||
O navegador **ignora** o que não entende, sem avisar:

- `colr: red;`: propriedade com erro de digitação;
- `color: vermelho;`: valor que não existe (as cores têm nome em **inglês**);
- esquecer o `;` estraga também a **próxima** declaração.

> [!tip] Não mudou nada?
> Confira o nome do arquivo no `href`, a grafia da propriedade e o `;`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **CSS** | a linguagem da aparência da página |
| **Regra** | seletor + bloco de declarações entre `{ }` |
| **Seletor** | quem recebe o estilo: `h1`, `p` |
| **Propriedade** / **valor** | o que muda / como fica: `color: red` |
| **Declaração** | uma propriedade com seu valor, terminada em `;` |
| **Inline** | CSS no atributo `style` da tag |
| **Interno** | CSS na tag `<style>` do `head` |
| **Externo** | CSS num arquivo `.css`, ligado com `<link>` |
| **Folha de estilo** | um conjunto de regras CSS |

# Resumo esquematizado
## A aula em um slide
```scheme
= `seletor { propriedade: valor; }` | a regra do CSS
Inline | `style="…"` na tag | só aquele elemento ;; Interno | `<style>` no `head` | a página inteira ;; Externo | `<link rel="stylesheet">` | o site todo: **use este**
Pontuação | `{ }` `:` `;` | sem `;`, a próxima falha ;; Comentário | `/* … */` | explica o código ;; Erro | o navegador ignora calado | cores em inglês
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> No `estilo.css`, troque `#2e3477` por `green` e execute de novo.
|||
{{tela}}

## O coração do exemplo (1/3)
{{codigo:estilo.css:4-16}}
||| <
Uma **regra** CSS tem o **seletor** (quem vai mudar) e, entre chaves, as **declarações** `propriedade: valor;`.

O `h1` fica azul e sem serifa; o `p` ganha letra de 18px e linhas mais altas.

Os `/* */` são **comentários**: o navegador ignora.

## O coração do exemplo (2/3)
{{codigo:9-19}}
||| <
O `<link>` liga o arquivo `estilo.css`: é o CSS **externo**.

A tag `<style>`, dentro do `head`, guarda o CSS da própria página: é o CSS **interno**. Aqui ela deixa o `h2` vermelho.

## O coração do exemplo (3/3)
{{codigo:28-32}}
||| <
O atributo `style` põe o CSS direto na tag: é o CSS **inline**. Ele vale só para aquele parágrafo.

As três formas estão no exemplo: o arquivo `estilo.css` (externo), a tag `style` (interno) e o atributo `style` do último parágrafo (inline).

# Exercício
## Parte 1 · Ache os erros
```css small
h1
  color: blue
  font-size: 32px;
}
p { colr: gray; }
h2 { color: azul; }
```
|||
- a) o que falta depois do `h1`? ___
- b) o que falta depois de `blue`? ___
- c) o que está errado no `p`? ___
- d) e no `h2`? ___
- e) a tag para ligar o arquivo `site.css` ___

## Parte 2 · Seu primeiro CSS externo
Pegue uma página que você fez na disciplina de HTML (ou crie uma com `h1`, `h2` e parágrafos) e:

1. crie o arquivo `estilo.css` na mesma pasta e ligue com `<link>`;
2. dê uma cor ao `h1` e outra ao `h2`;
3. mude o tamanho da letra dos `p` para `18px`;
4. escreva um comentário no topo do CSS com seu nome.

# Desafio
## Duas páginas, um estilo
Crie duas páginas, `index.html` e `contato.html`, ligadas ao **mesmo** `estilo.css`.

Mude a cor do `h1` **uma vez** no CSS e confira que as duas páginas mudaram.
||| <
> [!goal] O que observar
> É a grande vantagem do CSS externo: um arquivo cuida do visual do site inteiro.

{{proxima}}
