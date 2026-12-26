---
aula: 13
titulo: Agrupamento com div e span
sub: As caixas sem significado do HTML; elementos de bloco e elementos em linha.
exemplo: cartoes.html
roda: sim
tela: 480x380
espera: Lojinha do grêmio\s+Camiseta\s+Preço: R\$ 35\s+Caneca\s+Preço: R\$ 20 · últimas\s+div: a linha toda\s+span 1 span 2
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Agrupar elementos numa caixa com `div`.
2. Marcar um trecho de texto com `span`.
3. Diferenciar elemento de **bloco** de elemento **em linha**.
4. Escolher entre `div`, `span` e uma tag semântica.

# Explicação
## Caixas sem significado
`<div>` e `<span>` **não dizem nada** sobre o conteúdo: não são título, nem parágrafo, nem menu. São **caixas genéricas**.

Servem para **agrupar** ou **marcar** partes da página, para depois o **CSS** dar cor e posição, ou o **JavaScript** mexer nelas.
|||
```scheme
= Caixas genéricas | sem significado próprio
`div` | **bloco**: agrupa vários elementos ;; `span` | **em linha**: marca um trecho do texto
```

> [!tip] Semântica primeiro
> Existe uma tag com significado (`header`, `article`, `strong`…)? Use ela. `div` e `span` são para quando **nenhuma** serve.

## div: agrupa em bloco
O `<div>` (de *division*, divisão) junta vários elementos numa **caixa**:

```html small
<div style="background: #e8f4ff;">
  <h2>Camiseta</h2>
  <p>Preço: R$ 35</p>
</div>
```
||| <
Usos comuns:

- um **cartão** de produto ou de pessoa;
- uma **linha** ou **coluna** do layout;
- uma área que o JavaScript vai mostrar ou esconder.

> [!note] O atributo style
> `style` escreve **CSS direto na tag**: aqui, só pinta o fundo para você **ver** a caixa. Na disciplina de CSS, isso vai para um arquivo separado.

## span: marca um trecho
O `<span>` (vão, trecho) marca uma **parte do texto**, sem quebrar a linha:

```html small
<p>Preço: <span style="color: #c00000;">
  R$ 20</span></p>
```
||| <<
Usos comuns:

- pintar ou destacar **uma palavra**;
- marcar um valor que o JavaScript vai **trocar** (o preço, um contador).

> [!goal] span não é strong
> Se o trecho é **importante**, use `strong`; se é **destaque**, `mark`. O `span` é para quando só o **visual** muda.

## Bloco e em linha
| | Bloco | Em linha |
|---|---|---|
| Começa linha nova? | sim | não |
| Largura | a linha **toda** | só o **conteúdo** |
| Exemplos | `div`, `p`, `h1`, `ul`, `li`, `table`, `form`, `header` | `span`, `a`, `strong`, `em`, `img`, `input`, `label` |

> [!tip] Regra de aninhamento
> Em linha vai **dentro** de bloco, não o contrário: `<p><span>…</span></p>` está certo; `<span><div>…</div></span>`, errado.

## Vendo a diferença
```html small
<div style="background: #eee;">
  div: a linha toda</div>
<span style="background: #cde;">
  span 1
</span>
<span style="background: #cde;">
  span 2
</span>
```
|||
- O fundo do `div` vai até a **borda direita** da página, mesmo com pouco texto.
- Os dois `span` ficam **lado a lado**, com o fundo só no texto.

> [!note] CSS muda isso
> Com CSS, um `span` pode virar bloco e um `div` pode ficar em linha (`display`). O HTML diz só o **padrão**.

## div, span ou semântica?
```scheme
= O que é essa parte?
Tem significado | use a tag **semântica** | `header`, `article`, `strong`, `mark` ;; Só agrupa elementos | `div` | cartão, coluna, caixa ;; Só marca um trecho | `span` | uma palavra colorida
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `div` | caixa genérica de bloco: agrupa elementos |
| `span` | caixa genérica em linha: marca um trecho |
| **Elemento de bloco** | começa linha nova e ocupa a largura toda |
| **Elemento em linha** | fica no meio do texto, só do tamanho do conteúdo |
| **Caixa genérica** | elemento sem significado, só para agrupar |
| `style` | CSS escrito direto na tag |
| **Layout** | a arrumação das partes na tela |

# Resumo esquematizado
## A aula em um slide
```scheme
= `div` e `span` | caixas sem significado, para o CSS e o JS
`div` | **bloco** · agrupa | cartão, coluna, área ;; `span` | **em linha** · marca | palavra, valor que muda ;; Bloco | linha nova, largura toda | `p` `h1` `ul` `form`
Em linha | no meio do texto | `a` `strong` `img` `input` ;; Regra | em linha dentro de bloco | nunca bloco dentro de `span` ;; Antes | existe tag semântica? | use ela
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

## O coração do exemplo (1/2)
{{codigo:17-23}}
||| <
Cada produto é um **cartão** (`div`): uma caixa em bloco, com fundo e espaço interno.

Sem o `style`, as caixas continuariam lá, mas invisíveis.

## O coração do exemplo (2/2)
{{codigo:28-37}}
||| <
Os preços e o aviso **últimas** são `span`: marcam um trecho **dentro da linha**, sem quebrar o parágrafo.

# Exercício
## Parte 1 · Bloco ou em linha?
Para cada tag, diga **bloco** ou **em linha**:

- a) `p` ___
- b) `a` ___
- c) `li` ___
- d) `img` ___
- e) `table` ___
- f) `em` ___
|||
Qual é o melhor elemento?

- g) uma caixa com foto, nome e cargo de um professor ___
- h) a palavra "grátis" em vermelho, só por estética ___
- i) o aviso "Atenção: prova amanhã" ___
- j) o rodapé do site ___

## Parte 2 · Cartões da turma
Crie `turma.html` com **três cartões** de colegas (ou personagens):

1. cada cartão é um `div` com `style="background: …; padding: 8px;"`, com uma cor diferente;
2. dentro: um `h2` com o nome e um `p` com a matéria favorita;
3. a matéria favorita dentro de um `span` com `style="font-weight: bold;"`.
|||
> [!tip] Cores
> Use nomes em inglês (`lightblue`, `lightyellow`, `pink`) ou códigos como `#e8f4ff`. Cores é assunto da disciplina de CSS.

# Desafio
## Ache o erro de aninhamento
```html small
<span style="background: yellow;">
  <h2>Promoção</h2>
  <p>Tudo pela metade do preço!</p>
</span>
```

1. Por que este código está errado?
2. Reescreva do jeito certo, mantendo o fundo amarelo em volta do título e do parágrafo.
||| <
> [!goal] O que observar
> Execute os dois jeitos. Com o `span` errado, o fundo amarelo **não aparece** em volta do título e do parágrafo; do jeito certo, forma **uma caixa**.

{{proxima}}
