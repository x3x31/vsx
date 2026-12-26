---
aula: 7
titulo: Fontes e propriedades de texto
sub: Família, tamanho, peso e estilo da letra; alinhamento, espaçamento, sublinhado e maiúsculas.
exemplo: index.html | estilo.css
roda: sim
tela: 440x300
espera: JORNAL DA TURMA\s+Edição de março\s+A turma do 2º ano
estilo: h1 font-weight 800; h1 text-transform uppercase; h1 letter-spacing 2px; h1 text-align center; .data font-style italic; p text-indent 24px; p text-align justify; a text-decoration-line none; code font-family "Courier New", monospace
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Escolher a **fonte** com uma lista de reserva e uma família genérica.
2. Mudar **tamanho**, **peso** e **estilo** da letra.
3. Alinhar o texto e ajustar o espaço entre **linhas** e **letras**.
4. Usar `text-decoration` e `text-transform`.

# Explicação
## font-family: a fonte
```css small
body {
  font-family: Georgia,
    "Times New Roman", serif;
}
```
|||
O navegador usa a **primeira** da lista que existir no aparelho. Nome com espaço vai **entre aspas**.

Se o aparelho não tem a Georgia, ele tenta a Times New Roman; se também não tem, usa qualquer fonte `serif`.

## As famílias genéricas
A última da lista deve ser uma **família genérica**: o navegador sempre tem uma.

> [!note] Serifa
> **Serifa** é o pequeno traço no fim das hastes da letra, como na fonte dos livros.
|||
| Genérica | Como é |
|---|---|
| `serif` | com **serifa**: pezinhos nas letras |
| `sans-serif` | **sem** serifa: letra lisa |
| `monospace` | todas as letras com a **mesma largura** |
| `cursive` | parece escrita à mão |

## Tamanho, peso e estilo
| Propriedade | Exemplos | O que faz |
|---|---|---|
| `font-size` | `16px`, `26px` | o **tamanho** da letra |
| `font-weight` | `normal`, `bold`, `100` a `900` | o **peso**: fina a grossa |
| `font-style` | `normal`, `italic` | **itálico** (inclinada) |
| `line-height` | `1.5` | a **altura da linha** |
|||
```css small
h1 {
  font-size: 26px;
  font-weight: 800;
}
.data {
  font-style: italic;
}
```

> [!tip] line-height sem unidade
> `1.5` quer dizer "1,5 vez o tamanho da letra". Entre 1.4 e 1.6 o texto fica fácil de ler.

## Alinhar o texto
`text-align` alinha o texto dentro da caixa: `left`, `center`, `right` ou `justify`.

```css small
h1 { text-align: center; }
p {
  text-align: justify;
}
```
|||
> [!note] Justificado
> `justify` estica as linhas para as duas margens ficarem retas, como no jornal.

> [!tip] Cuidado no celular
> Em coluna estreita, o justificado abre buracos entre as palavras. Na dúvida, use `left`.

## Recuo e espaçamento
| Propriedade | Valores | O que faz |
|---|---|---|
| `text-indent` | `24px` | recuo da **primeira** linha |
| `letter-spacing` | `2px` | espaço entre as **letras** |
| `word-spacing` | `6px` | espaço entre as **palavras** |
|||
```css small
p { text-indent: 24px; }
h1 {
  letter-spacing: 2px;
  word-spacing: 6px;
}
```

## Decoração e maiúsculas
| Propriedade | Valores |
|---|---|
| `text-decoration` | `none`, `underline`, `line-through`, `overline` |
| `text-transform` | `uppercase`, `lowercase`, `capitalize` |

- `none` tira o sublinhado do link.
- `capitalize` põe a primeira letra de **cada palavra** em maiúscula.
|||
```css small
a {
  text-decoration: none;
}
h1 {
  text-transform: uppercase;
}
```

> [!goal] O texto não muda
> No HTML continua "Jornal da turma": só a **aparência** fica maiúscula.

## Fontes da internet
Para uma fonte que não vem no aparelho, há serviços gratuitos como o **Google Fonts**: ele dá uma tag `<link>` para pôr no `head`.

```html small
<link rel="stylesheet" href=
"https://fonts.googleapis.com/
css2?family=Lato">
```

<p class="muted">O endereço é uma linha só: aqui ele foi quebrado para caber.</p>
||| <
> [!tip] Precisa de internet
> Sem conexão, a fonte não baixa e o navegador usa a próxima da lista. Por isso a genérica no fim.

## Usando a fonte no CSS
Depois do `<link>`, a fonte já pode ir no `font-family`, como qualquer outra. Ponha sempre uma genérica no fim da lista.

```css small
body {
  font-family: "Lato",
    sans-serif;
}
```
|||
> [!note] Fonte dentro do projeto
> Também dá para guardar o arquivo da fonte (`.woff2`) na pasta do site e ligar com a regra `@font-face`. Aí ela funciona sem internet.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Fonte** | o desenho das letras (Arial, Georgia…) |
| **Família genérica** | tipo de fonte que todo navegador tem: `serif`, `sans-serif`… |
| **Serifa** | o pezinho no fim das hastes da letra |
| **Monoespaçada** | fonte em que toda letra tem a mesma largura |
| **Peso** | a grossura da letra: `font-weight` de 100 a 900 |
| **Itálico** | letra inclinada |
| **Justificado** | texto com as duas margens retas |
| **Recuo** | espaço antes da primeira linha do parágrafo |
| `text-transform` | muda maiúsculas e minúsculas só na aparência |

# Resumo esquematizado
## A aula em um slide
```scheme
= Texto no CSS | letra + parágrafo
Letra | `font-family` com genérica no fim | `font-size` `font-weight` `font-style` ;; Linha | `line-height: 1.5` | `text-align` `text-indent` ;; Espaço | `letter-spacing` | `word-spacing`
Decoração | `text-decoration: none` | tira o sublinhado ;; Maiúsculas | `text-transform` | o HTML não muda ;; Fonte da web | `<link>` do Google Fonts | precisa de internet
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Troque `uppercase` por `capitalize` e `justify` por `right`.
|||
{{tela}}

## O coração do exemplo (1/4)
{{codigo:estilo.css:1-11}}
||| <
`font-family` recebe uma **lista**: o navegador usa a primeira fonte que existir no computador. `serif` (com serifa) é a reserva que sempre existe.

`line-height: 1.5`: a linha tem 1,5 vez a altura da letra.

## O coração do exemplo (2/4)
{{codigo:estilo.css:13-24}}
||| <
O título usa fonte sem serifa, 26px e peso 800 (de 100, fina, a 900, grossa).

Fica todo em maiúsculas (`uppercase`), com 2px entre as letras, e centralizado.

## O coração do exemplo (3/4)
{{codigo:estilo.css:26-36}}
||| <
A `.data` fica em itálico, menor e centralizada.

No `p`, `text-indent` recua a primeira linha, e `justify` alinha o texto nas duas margens, como num jornal.

## O coração do exemplo (4/4)
{{codigo:estilo.css:38-48}}
||| <
No `a`, `text-decoration: none` tira o sublinhado do link.

O `code` usa uma fonte **monoespaçada**: todas as letras com a mesma largura, como no código.

# Exercício
## Parte 1 · Qual propriedade?
- a) deixar a letra em itálico ___
- b) tirar o sublinhado do link ___
- c) centralizar o título ___
- d) TUDO EM MAIÚSCULAS sem mudar o HTML ___
- e) por que pôr `sans-serif` no fim da lista? ___
|||
> [!tip] Lembre
> A propriedade de peso é `font-weight`, não `font-bold`.

## Parte 2 · Cartaz de aviso
Faça um cartaz de aviso com:

1. título em fonte sem serifa, peso 900, maiúsculo e com espaço entre as letras;
2. texto em fonte com serifa, `line-height` de 1.6 e recuo na primeira linha;
3. uma data em itálico, alinhada à direita;
4. um link sem sublinhado, em negrito.

# Desafio
## Fonte do Google
Escolha uma fonte no Google Fonts, ligue com `<link>` e use no título.

Depois **desligue a internet** do aparelho e rode de novo: o que acontece?
|||
> [!goal] O que observar
> Sem internet, entra a próxima fonte da lista. Uma boa lista de reserva deixa o site bonito mesmo assim.

{{proxima}}
