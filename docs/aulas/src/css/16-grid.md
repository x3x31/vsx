---
aula: 16
titulo: CSS Grid: linhas, colunas e áreas
sub: Montar a página numa grade de linhas e colunas, com a unidade fr, repeat() e áreas com nome.
exemplo: index.html | estilo.css
roda: sim
tela: 460x260
espera: Festival de Talentos\s+Inscrição\s+Horários[\s\S]*Canto[\s\S]*Sábado, no ginásio
estilo: .pagina display grid; .pagina grid-template-columns 110px 318px; .pagina grid-template-areas "topo topo" "menu conteudo" "rodape rodape"; .topo grid-area topo; .conteudo grid-area conteudo; .fotos display grid; .fotos column-gap 6px
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Ligar o Grid com `display: grid` e definir **colunas** e **linhas**.
2. Usar a unidade `fr` e a função `repeat()`.
3. Dar nome a **áreas** com `grid-template-areas`.
4. Pôr cada filho na sua área com `grid-area`.

# Explicação
## Grid: uma grade
**Grid** (grade) arruma os filhos em **linhas e colunas** ao mesmo tempo, como uma tabela ou um tabuleiro.

| | Flexbox | Grid |
|---|---|---|
| Direção | **uma**: linha **ou** coluna | **duas**: linhas **e** colunas |
| Bom para | menus, barras, alinhar itens | layout da página, galerias |
|||
```css small
.fotos {
  display: grid;
  grid-template-columns:
    repeat(3, 1fr);
  gap: 6px;
}
```

> [!note] Juntos
> Não é um ou outro: o Grid monta a página, e o Flexbox arruma o que vai dentro de cada parte.

## Colunas e linhas
```css small
.pagina {
  display: grid;
  grid-template-columns: 110px 1fr;
  grid-template-rows: auto 1fr auto;
}
```

Cada valor é uma **coluna** (ou **linha**). Dois valores = duas colunas.
||| <
| Valor | Tamanho da faixa |
|---|---|
| `110px` | fixo |
| `1fr` | uma **fração** do espaço que sobra |
| `auto` | do tamanho do conteúdo |
| `25%` | parte da largura do contêiner |

> [!goal] A unidade fr
> `1fr 2fr`: o espaço livre vira 3 partes; a primeira coluna fica com 1, a segunda com 2.

## repeat() e gap
**repeat(n, tamanho)** evita repetir:

```css small
grid-template-columns:
  repeat(3, 1fr);
/* o mesmo que 1fr 1fr 1fr */
```
|||
O **gap** funciona como no Flexbox: espaço **entre** linhas e colunas.

```css small
gap: 8px;
```

> [!tip] Os filhos se encaixam sozinhos
> Com 3 colunas e 6 filhos, o Grid cria 2 linhas automaticamente, da esquerda para a direita.

## Áreas com nome
Dá para **desenhar** o layout com palavras. Cada texto entre aspas é uma linha; cada palavra, uma coluna.

```css small
grid-template-areas:
  "topo   topo"
  "menu   conteudo"
  "rodape rodape";
```
|||
E cada filho diz **em qual área** fica:

```css small
.topo { grid-area: topo; }
.menu { grid-area: menu; }
```

- Repetir o nome **estica** a área: `topo topo` ocupa as duas colunas.
- Um ponto `.` deixa a célula **vazia**.
- As áreas precisam ser **retângulos**.

## O desenho vira página
```scheme
= `.pagina` | 2 colunas × 3 linhas
topo | ocupa as duas colunas
menu | coluna de 110px ;; conteudo | coluna 1fr: o resto
rodape | ocupa as duas colunas
```
|||
> [!goal] Mudar o layout é mudar o desenho
> Para pôr o menu à direita, basta trocar para `"conteudo menu"`. O HTML não muda.

> [!note] Célula e faixa
> **Célula** é cada quadradinho da grade; **faixa** (*track*) é uma linha ou coluna inteira.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Grid** | grade de linhas e colunas para arrumar os filhos |
| `grid-template-columns` | as colunas e seus tamanhos |
| `grid-template-rows` | as linhas e seus tamanhos |
| `fr` | fração do espaço que sobra |
| `repeat()` | repete uma faixa: `repeat(3, 1fr)` |
| `grid-template-areas` | o desenho do layout com nomes |
| `grid-area` | em qual área o filho fica |
| **Célula** / **faixa** | um quadradinho / uma linha ou coluna inteira |

# Resumo esquematizado
## A aula em um slide
```scheme
= `display: grid` | linhas e colunas
Colunas | `grid-template-columns` | `110px 1fr` ;; Linhas | `grid-template-rows` | `auto 1fr auto` ;; `fr` | fração da sobra | `1fr 2fr` = 1/3 e 2/3
`repeat(3, 1fr)` | 3 colunas iguais | galerias ;; Áreas | desenho com nomes | `"topo topo"` ;; `grid-area` | o filho na área | `.` = vazia
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Troque `"menu   conteudo"` por `"conteudo menu"` e `110px 1fr` por `1fr 110px`.
||| <
{{tela}}

## O coração do exemplo (1/4)
{{codigo:estilo.css:6-17}}
||| <
`display: grid`: o pai vira uma **grade**. Duas colunas: uma de 110px e outra com o resto (`1fr`, uma **fração** do espaço que sobra). Três linhas.

`grid-template-areas` dá nome a cada pedaço: o topo e o rodapé ocupam as duas colunas.

## O coração do exemplo (2/4)
{{codigo:estilo.css:19-23}}
||| <
`grid-area` manda cada filho para a área com aquele nome.

No HTML, cada filho da `.pagina` tem a classe da sua área: `topo`, `menu`, `conteudo` e `rodape`.

## O coração do exemplo (3/4)
{{codigo:13-19}}
||| <
O cabeçalho vai para o `topo`, e o `nav`, para o `menu`.

Não é a ordem do HTML que decide o lugar: é o `grid-area`.

## O coração do exemplo (4/4)
{{codigo:estilo.css:31-41}}
||| <
`repeat(3, 1fr)`: três colunas iguais.

As seis fotos se arrumam sozinhas em duas linhas de três.

# Exercício
## Parte 1 · Escreva as colunas
- a) quatro colunas iguais ___
- b) uma coluna de `200px` e outra com o resto ___
- c) três colunas: a do meio com o dobro das outras ___
- d) em `"a a" "b c"`, quantas colunas a área `a` ocupa? ___
- e) como deixar uma célula vazia no desenho? ___
||| <
> [!tip] Lembre
> `fr` divide o que sobra depois das colunas fixas.

## Parte 2 · Página de blog
Monte uma página com áreas `cabecalho`, `artigo`, `lateral` e `rodape`:

1. cabeçalho e rodapé ocupando a largura toda;
2. artigo com `2fr` e lateral com `1fr`;
3. `gap` de `12px`;
4. dentro do artigo, uma galeria com `repeat(2, 1fr)`.

# Desafio
## Painel do tabuleiro
Faça um jogo da velha: uma grade 3 × 3 de quadrados de `60px`, com `gap` de `4px` e as casas com X e O.
||| >
> [!tip] Dica
> `grid-template-columns: repeat(3, 60px)` e o mesmo para as linhas.

{{proxima}}
