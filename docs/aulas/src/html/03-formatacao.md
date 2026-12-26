---
aula: 3
titulo: Formatação de textos e comentários
sub: strong, em, mark, small, del, ins, sub e sup dão sentido a trechos do texto; comentários explicam o código.
exemplo: cantina.html
roda: sim
tela: 600x420
espera: ^(?![\s\S]*comentado)Cantina da Escola\s+Atenção: fecha às 15h\.\s+O suco é natural[\s\S]*Pastel: R\$ 6,00 R\$ 4,50\s+Água \(H2O\)[\s\S]*1º andar[\s\S]*Hoje tem tapioca![\s\S]*Preços válidos até sexta\.
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Marcar trechos **importantes** e com **ênfase**: `strong` e `em`.
2. Destacar, riscar e inserir texto: `mark`, `del` e `ins`.
3. Escrever índices e expoentes: `sub` e `sup`.
4. Escrever **comentários** que explicam o código e não aparecem na tela.

# Explicação
## Elementos em linha
As tags desta aula ficam **dentro** de um parágrafo e marcam só um trecho dele:

```html small
<p>
  <strong>Atenção:</strong>
    fecha às 15h.</p>
```

São **elementos em linha**: não começam linha nova e ocupam só o espaço do texto, ao contrário dos elementos de **bloco** (`p`, `h1`) da aula passada.
|||
```scheme
= Elemento em linha | marca um trecho, na mesma linha
strong | importância ;; em | ênfase
mark | destaque ;; small | letra miúda
del | removido ;; ins | inserido
sub | índice ;; sup | expoente
```

## Importância e ênfase: strong e em
| Tag | Quer dizer | Mostra |
|---|---|---|
| `<strong>` | **importante**, sério, urgente | **negrito** |
| `<em>` | **ênfase**: dita com mais força | *itálico* |

> [!tip] E o b e o i?
> `<b>` e `<i>` também deixam negrito e itálico, mas **sem** dizer que o trecho é importante. Use `<i>` para termos estrangeiros e nomes científicos: `<i>Homo sapiens</i>`.
|||
```html
<p><strong>Atenção:</strong>
  fecha às 15h.</p>
<p>O suco é <em>natural</em>,
  sem açúcar.</p>
```

## Destaque e letra miúda: mark e small
`<mark>` funciona como um **marca-texto**: chama atenção para um trecho.

```html small
<p>
  Hoje tem <mark>tapioca</mark>!
</p>
```
|||
`<small>` é para **observações**: avisos legais, letras miúdas, direitos autorais.

```html small
<p>
  <small>
    Preços válidos até sexta.
  </small>
</p>
```

> [!note] Sentido antes do visual
> Escolha a tag pelo **sentido** do trecho. Se você só quer cor ou tamanho, isso é trabalho do CSS.

## O que mudou: del e ins
`<del>` (*deleted*, apagado) marca o que **saiu** do texto; `<ins>` (*inserted*, inserido), o que **entrou**. O navegador risca um e sublinha o outro.

```html small
<p>
  Pastel: <del>R$ 6,00</del> <ins>R$
    4,50</ins>
</p>
```
||| <
Bom para **preço antigo e novo**, correções e listas de tarefas.

> [!tip] Sublinhado confunde
> Na web, texto sublinhado parece **link**. Evite `<u>` (sublinhar) e deixe o sublinhado para os links e o `ins`.

## Índice e expoente: sub e sup
`<sub>` (*subscript*) escreve **abaixo** da linha; `<sup>` (*superscript*), **acima**.

```html small
<p>Água (H<sub>2</sub>O)</p>
<p>Fica no 1<sup>º</sup> andar.</p>
<p>Área: 20 m<sup>2</sup></p>
```
||| <
| Escrito | Na tela |
|---|---|
| `H<sub>2</sub>O` | H₂O |
| `CO<sub>2</sub>` | CO₂ |
| `x<sup>2</sup>` | x² |
| `1<sup>º</sup>` | 1º |

## Comentários
Um **comentário** é um texto para quem **lê o código**. O navegador ignora tudo entre `<!--` e `-->`:

```html small
<!-- del: o que saiu; ins: o que -->
<!-- entrou -->
<!-- <p>Este aviso está -->
<!-- comentado.</p> -->
```
||| <
Para que servem:

- **explicar** uma parte do código para os colegas e para você no futuro;
- **desligar** um trecho sem apagar: o aviso comentado não aparece.

> [!goal] Não é segredo
> Quem abre o **código-fonte** da página vê os comentários. Nunca escreva senhas neles.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Elemento em linha** | marca um trecho sem começar linha nova |
| `strong` / `em` | importância (negrito) / ênfase (itálico) |
| `b` / `i` | negrito e itálico sem importância: termos, nomes científicos |
| `mark` / `small` | destaque de marca-texto / observação em letra miúda |
| `del` / `ins` | texto que saiu (riscado) / que entrou (sublinhado) |
| `sub` / `sup` | índice, abaixo da linha / expoente, acima da linha |
| **Comentário** | `<!-- … -->`: texto para quem lê o código, fora da tela |
| **Código-fonte** | o texto HTML da página, que qualquer um pode abrir |

# Resumo esquematizado
## A aula em um slide
```scheme
= Formatar com sentido | a tag diz o que o trecho **é**; o visual vem junto
Importância | `strong` · `em` | negrito, itálico ;; Destaque | `mark` · `small` | marca-texto, letra miúda ;; Mudança | `del` · `ins` | saiu, entrou
Química e matemática | `sub` · `sup` | H₂O, x² ;; Comentário | `<!-- … -->` | explica ou desliga código ;; Cuidado | sublinhado parece link | comentário não é segredo
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Apague o `<!--` e o `-->` da última linha e execute: o aviso aparece.
|||
{{tela}}

## O coração do exemplo (1/3)
{{codigo:11-17}}
||| <
`strong` marca o que é **importante** e aparece em negrito.

`em` marca uma **ênfase** e aparece em itálico.

## O coração do exemplo (2/3)
{{codigo:19-26}}
||| <
`del` risca o preço que saiu; `ins` sublinha o que entrou.

`sub` desce o número (H₂O); `sup` sobe (1º).

## O coração do exemplo (3/3)
{{codigo:28-37}}
||| <
`mark` destaca como marca-texto. `small` é a letra miúda das observações.

O último aviso está dentro de um **comentário** (`<!-- -->`): não aparece na tela.

# Exercício
## Parte 1 · Qual tag?
- a) "**Proibido** correr na piscina": a palavra é um aviso sério ___
- b) a fórmula do gás carbônico, CO₂ ___
- c) "De R$ 80 por R$ 60": o preço antigo ___
- d) o preço novo ___
- e) "Eu *disse* amanhã, não hoje": a palavra dita com força ___
- f) o nome científico *Canis lupus* ___
- g) desligar um parágrafo sem apagar ___

## Parte 2 · Receita
Crie `receita.html` com uma receita simples:

1. `h1` com o nome da receita;
2. um parágrafo com o **tempo de preparo** em `strong`;
3. um aviso com `mark`: "contém leite";
4. a temperatura do forno com `sup`: 180 °C (escreva `180<sup>o</sup>C`);
5. no fim, a fonte em `small`;
6. um **comentário** no começo do `body` com seu nome.

# Desafio
## Página de fórmulas
Crie `formulas.html` com um `h1` **Fórmulas** e um parágrafo para cada fórmula:

1. Água: H₂O
2. Gás carbônico: CO₂
3. Pitágoras: a² = b² + c²
4. Einstein: E = mc²
5. Glicose: C₆H₁₂O₆
|||
> [!goal] O que observar
> Número **de átomos** vai embaixo (`sub`); **potência** vai em cima (`sup`).

{{proxima}}
