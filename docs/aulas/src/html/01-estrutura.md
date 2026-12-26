---
aula: 1
titulo: Estrutura básica de uma página
sub: DOCTYPE, html, head e body: o esqueleto que toda página HTML precisa ter.
exemplo: index.html
roda: sim
espera: Olá, turma![\s\S]*primeira página em HTML[\s\S]*cabeça \(head\) e um corpo \(body\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **HTML** e para que o navegador usa.
2. Reconhecer **tag**, **elemento** e **atributo**.
3. Montar o esqueleto: `<!DOCTYPE html>`, `<html>`, `<head>` e `<body>`.
4. Criar e abrir sua primeira página no vsx.

# Explicação
## O que é HTML?
**HTML** (HyperText Markup Language, *linguagem de marcação de hipertexto*) diz ao navegador **o que** é cada parte da página: um título, um parágrafo, uma imagem, um link.

HTML **não é linguagem de programação**: não faz contas nem decisões. É uma linguagem de **marcação**, que etiqueta o conteúdo.

> [!note] Hipertexto
> É texto com **links** que levam a outros textos. Foi a ideia que criou a web.
|||
```scheme
= Uma página web | três linguagens, cada uma com seu papel
HTML | o **conteúdo** e o que cada parte é
CSS | a **aparência**: cores, tamanhos, posições
JavaScript | o **comportamento**: o que acontece ao clicar
```

## Tag, elemento e atributo
Uma **tag** é uma marca entre `<` e `>`. A maioria vem em par: a de **abertura** e a de **fechamento**, com uma barra `/`.

```html
<p>Olá, turma!</p>
```

O **elemento** é tudo junto: abertura, conteúdo e fechamento.
|||
Um **atributo** dá uma informação a mais e fica **dentro da tag de abertura**, no formato `nome="valor"`:

```html
<html lang="pt-BR">
```

> [!tip] Tags vazias
> Algumas tags não têm conteúdo nem fechamento, como `<meta>` e `<br>`. São as **tags vazias**.

## O esqueleto de toda página
```html
<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport"
      content="width=device-width,
               initial-scale=1">
    <title>Minha primeira página</title>
  </head>
  <body>
    <h1>Olá, turma!</h1>
  </body>
</html>
```
||| <<
Toda página HTML começa com este **esqueleto**.

Em cima, a **cabeça** (`head`), com informações sobre a página. Embaixo, o **corpo** (`body`), com o que aparece na tela.

Os próximos slides explicam cada parte.

## Cada parte do esqueleto
| Parte | Para que serve |
|---|---|
| `<!DOCTYPE html>` | primeira linha: avisa que a página é **HTML5**, a versão atual |
| `<html lang="pt-BR">` | a **raiz**: envolve a página toda; `lang` diz o idioma |
| `<head>` | a **cabeça**: informações *sobre* a página, que não aparecem nela |
| `<body>` | o **corpo**: tudo o que aparece na tela |

> [!goal] Um de cada
> Uma página tem **um** `<html>`, **um** `<head>` e **um** `<body>`, nessa ordem. O `head` vem antes do `body`.

## Dentro do head
```html small
<meta charset="utf-8">
<meta name="viewport"
  content="width=device-width,
           initial-scale=1">
<title>Minha primeira página</title>
```

> [!note] No vsx
> O Executar abre a página em tela cheia, sem aba: o `title` não aparece, mas continua obrigatório.
||| <
- `charset="utf-8"`: a **codificação**, o jeito de guardar as letras. Com ela, **ç**, **ã** e **é** aparecem certos.
- `viewport`: no **celular**, a página usa a largura da tela, sem ficar miniatura.
- `<title>`: o nome da página na **aba** do navegador e nos favoritos.

## Aninhamento e recuo
Um elemento pode ficar **dentro** de outro: é o **aninhamento**. O de dentro é o **filho**; o de fora, o **pai**.

```html
<body>
  <p>Texto dentro do body</p>
</body>
```
|||
Feche na **ordem inversa** da abertura: o último aberto é o primeiro fechado.

```html
<body><p>certo</p></body>
<body><p>errado</body></p>
```

> [!tip] Recuo
> Os espaços no começo da linha (o **recuo**, ou indentação) não mudam a página, mas mostram quem está dentro de quem.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **HTML** | linguagem de marcação que diz o que é cada parte da página |
| **Tag** | marca entre `<` e `>`: de abertura `<p>` ou de fechamento `</p>` |
| **Elemento** | abertura + conteúdo + fechamento: `<p>Olá</p>` |
| **Atributo** | informação a mais na abertura: `lang="pt-BR"` |
| **Tag vazia** | tag sem conteúdo e sem fechamento: `<meta>`, `<br>` |
| **DOCTYPE** | primeira linha; avisa que a página é HTML5 |
| **Codificação** (charset) | jeito de guardar as letras; `utf-8` aceita acentos |
| **Aninhamento** | elemento dentro de outro (filho dentro do pai) |
| **Recuo** (indentação) | espaços no início da linha que mostram o aninhamento |

# Resumo esquematizado
## A aula em um slide
```scheme
= Página HTML | conteúdo marcado com **tags**; o navegador mostra
Elemento | `<p>` conteúdo `</p>` | abertura, conteúdo, fechamento ;; Atributo | `nome="valor"` | dentro da abertura ;; DOCTYPE | `<!DOCTYPE html>` | primeira linha, HTML5
head | informações **sobre** a página | `charset`, `viewport`, `title` ;; body | tudo o que **aparece** na tela | títulos, textos, imagens ;; Aninhamento | feche na ordem inversa | recuo mostra quem é filho
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

> [!tip] Experimente
> Troque `Olá, turma!` pelo seu nome, salve e execute de novo.

## O código do exemplo (1/3)
{{codigo:1-7}}
||| <
O `DOCTYPE` avisa ao navegador que a página é HTML5.

A tag `html` abraça todo o resto, e o `lang="pt-BR"` diz o idioma: português do Brasil.

## O código do exemplo (2/3)
{{codigo:5-13}}
||| <
A **cabeça** (`head`) guarda informações sobre a página: a codificação, o ajuste ao celular e o título.

## O código do exemplo (3/3)
{{codigo:14-23}}
||| <<
O **corpo** (`body`) guarda tudo o que aparece na tela.

Os **comentários** (`<!-- … -->`) explicam o código e não aparecem na tela. Eles têm uma aula própria, a 03.

# Exercício
## Parte 1 · Ache os erros
```html
<html lang="pt-BR">
  <body>
    <h1>Receitas da vó</h1>
  </body>
  <head>
    <title>Receitas</title>
  </head>
  <p>Bolo de <b>fubá</p></b>
</html>
```
|||
- a) o que falta na 1ª linha? ___
- b) o que está fora de ordem? ___
- c) o `<p>` deveria ficar dentro de quê? ___
- d) o que está errado no fechamento de `<b>`? ___
- e) que `meta` falta para o "á" sair certo? ___

## Parte 2 · Sua página
No vsx, crie a pasta **MinhaPagina** e, nela, o arquivo `index.html` com:

1. o esqueleto completo (DOCTYPE, `html` com `lang`, `head`, `body`);
2. no `head`: `charset`, `viewport` e o `title` **Sobre mim**;
3. no `body`: um `<h1>` com seu nome e dois parágrafos `<p>`: um com sua cidade e outro com o que você gosta de fazer.

> [!tip] Confira
> Toque em [[▶ Executar]]. Se um acento sair estranho, confira o `charset`.

# Desafio
## Duas páginas, um esqueleto
Crie também `contato.html`, na mesma pasta, com o **mesmo esqueleto** e o `title` **Contato**. No `body`, um `<h1>Contato</h1>` e um parágrafo com o e-mail da escola.

Depois compare os dois arquivos: o que mudou e o que ficou **igual**?
|||
> [!goal] O que observar
> O esqueleto se repete em **toda** página. Só mudam o `title` e o conteúdo do `body`.

> [!note] Próximas aulas
> Na aula 04 você vai ligar uma página à outra com **links**.

{{proxima}}
