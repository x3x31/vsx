---
aula: 5
titulo: Imagens
sub: O elemento img e os atributos src e alt: mostrar imagens, descrever o que elas mostram e dar legenda.
exemplo: index.html | img/sol.svg | img/terra.svg
roda: sim
tela: 560x360
espera: Sistema Solar\s+O Sol é a estrela do nosso sistema\.\s+A Terra, o terceiro planeta\.
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Mostrar uma imagem com `<img>` e o atributo `src`.
2. Escrever um bom **texto alternativo** com `alt`.
3. Definir o tamanho com `width` e `height`.
4. Dar **legenda** à imagem com `figure` e `figcaption`.

# Explicação
## O elemento img
O `<img>` mostra uma imagem. É uma **tag vazia**: tudo vai nos atributos.

```html
<img
  src="img/sol.svg"
  alt="O Sol, uma estrela amarela">
```
||| <
```scheme
= `<img src="…" alt="…">`
src | **onde** está o arquivo ;; alt | **o que** a imagem mostra
```

> [!note] src
> De *source*, fonte: o caminho da imagem, como no `href` dos links. Pode ser **relativo** (`img/sol.svg`) ou **absoluto** (`https://…`).

## Caminho da imagem
Organize as imagens numa pasta própria, como `img`:

```scheme
SistemaSolar | a pasta do site
v
index.html | a página ;; img | a pasta das imagens
v
sol.svg ;; terra.svg
```
|||
Da página `index.html`, o caminho é `img/sol.svg`: entra na pasta `img` e pega o arquivo.

> [!goal] Nome exato
> `Sol.svg`, `sol.SVG` e `sol.svg` são arquivos **diferentes** no servidor. Prefira nomes em minúsculas, sem espaço e sem acento.

## Texto alternativo: alt
O `alt` **descreve** a imagem. Ele aparece quando:

- a imagem **não carrega** (arquivo errado, internet lenta);
- quem usa **leitor de tela** passa por ela: o programa lê o `alt` em voz alta.
||| >
```html
<img
  src="img/marte.svg"
  alt="Marte, o planeta vermelho">
```

## Um bom texto alternativo
Um bom `alt` diz **o que se vê** na imagem, como você contaria a alguém pelo telefone.

Se a imagem é só **enfeite** e não acrescenta informação, use `alt=""` vazio: o leitor de tela pula a imagem.
||| >
| Valor do alt | Bom? |
|---|---|
| `"imagem"` | não: não diz nada |
| `"foto123.jpg"` | não: é o nome do arquivo |
| `"Marte, o planeta vermelho"` | sim: diz o que se vê |
| `""` (vazio) | sim, para imagem só **decorativa** |

## Tamanho: width e height
`width` (largura) e `height` (altura) dizem o tamanho na tela, em **pixels** (os pontinhos da tela). Escreva só o número:

```html small
<img src="img/sol.svg" alt="O Sol"
     width="90" height="90">
```
||| <
- Com os dois, o navegador **reserva o espaço** antes de a imagem chegar, e a página não "pula".
- Mude os dois na **mesma proporção**, ou a imagem fica esticada.

> [!tip] Arquivo leve
> Diminuir o `width` não diminui o **arquivo**. Uma foto de 5 MB continua lenta. Reduza a imagem antes de usar.

## Formatos de imagem
| Formato | Melhor para |
|---|---|
| **JPG** | fotos |
| **PNG** | desenhos e imagens com fundo transparente |
| **SVG** | ícones e desenhos simples; não perde qualidade ao aumentar |
| **WebP** | fotos e desenhos, mais leves que JPG e PNG |
| **GIF** | animações curtas |

> [!note] SVG é texto
> Um SVG é um arquivo de **texto** que descreve formas: círculos, linhas, cores. Por isso as imagens do exemplo podem ser abertas no editor do vsx.

## Imagem com legenda: figure
O `<figure>` agrupa a imagem com sua **legenda**, o `<figcaption>`:

```html small
<figure>
  <img src="img/terra.svg"
       alt="A Terra, azul e verde"
       width="70" height="70">
  <figcaption>A Terra, o terceiro
    planeta.</figcaption>
</figure>
```
||| <
- `figure`: a **figura**, como num livro: imagem, gráfico, trecho de código.
- `figcaption`: a **legenda**, que aparece na tela.

> [!goal] alt × legenda
> O `alt` **substitui** a imagem para quem não a vê. A legenda **acrescenta** informação para todos.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `img` | elemento que mostra uma imagem (tag vazia) |
| `src` | caminho do arquivo da imagem |
| `alt` | texto alternativo: descreve a imagem |
| **Pixel** | cada pontinho da tela; a unidade de `width` e `height` |
| `width` / `height` | largura / altura na tela |
| **Imagem decorativa** | só enfeita; usa `alt=""` |
| `figure` / `figcaption` | figura com a sua legenda |
| JPG, PNG, SVG, WebP | formatos de arquivo de imagem |

# Resumo esquematizado
## A aula em um slide
```scheme
= `<img src="…" alt="…">` | o caminho e a descrição
src | caminho **relativo** ou **absoluto** | `img/sol.svg` ;; alt | o que a imagem **mostra** | lido em voz alta; aparece se falhar ;; Tamanho | `width` e `height` | em pixels, na mesma proporção
figure | imagem + `figcaption` | legenda para todos ;; Formatos | foto JPG; desenho PNG ou SVG | WebP mais leve ;; Cuidado | nome exato do arquivo | sem espaço nem acento
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

> [!tip] Repare em Marte
> O arquivo `marte.svg` não existe: no lugar da imagem aparece o **alt**.

## O coração do exemplo (1/3)
{{codigo:12-18}}
||| <
`img` mostra uma imagem. `src` é o arquivo; `alt`, o que ela mostra, para quem não vê a tela.

`width` e `height`: o tamanho, em pixels.

## O coração do exemplo (2/3)
{{codigo:20-28}}
||| <
`figure` junta a imagem e a sua legenda, o `figcaption`.

## O coração do exemplo (3/3)
{{codigo:30-33}}
||| <
Este arquivo não existe: no lugar da imagem aparece o `alt`.

As duas imagens estão na pasta `img`, dentro da pasta do exemplo. Abra `sol.svg` no editor: são linhas e um círculo.

# Exercício
## Parte 1 · Certo ou errado?
- a) `<img src="foto.jpg">` (sem `alt`) ___
- b) `<img src="img/gato.jpg" alt="gato.jpg">` ___
- c) `<img src="img/Gato.JPG" alt="Gato">`, com o arquivo `img/gato.jpg` ___
- d) `<img src="img/logo.png" alt="">` num enfeite de canto de página ___
- e) uma imagem de 400 × 200 com `width="200" height="200"` ___
- f) `<img>texto</img>` ___

## Parte 2 · Ficha do animal
Crie a pasta **Animais**, com uma subpasta `img`, e a página `index.html`:

1. `h1` com o nome de um animal e um parágrafo sobre ele;
2. uma imagem dele com `alt` bem escrito, `width` e `height`;
3. a imagem dentro de um `figure`, com `figcaption`.
|||
> [!tip] Onde achar a imagem
> Use o desenho SVG da aula (copie e troque as cores) ou o endereço **absoluto** de uma imagem livre da internet.

# Desafio
## Galeria com links
Crie uma página com **três** imagens pequenas (`width="80"`).

1. Cada imagem fica **dentro de um link** `<a>` que abre a mesma imagem em tamanho real, numa aba nova.
2. Cada uma com `alt` que diga o que ela mostra.

> [!goal] O que observar
> Num link de imagem, o `alt` vira o **texto do link**. Ele deve dizer o que acontece ao clicar.
|||
```html small
<a href="img/sol.svg"
   target="_blank">
  <img src="img/sol.svg" alt="…"
       width="80">
</a>
```

{{proxima}}
