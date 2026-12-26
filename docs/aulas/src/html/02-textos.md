---
aula: 2
titulo: Títulos, parágrafos, quebras e divisores
sub: h1 a h6, p, br e hr: organizar o texto da página em partes que fazem sentido.
exemplo: jornal.html
roda: sim
tela: 600x420
espera: Jornal da Escola\s+Edição de março\s+Feira de Ciências\s+A feira acontece na sexta-feira, no ginásio. Cada turma apresenta dois projetos.\s+Horário\s+Abertura: 8h\nEncerramento: 16h
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Usar os **títulos** de `<h1>` a `<h6>` na ordem certa.
2. Separar o texto em **parágrafos** com `<p>`.
3. Entender por que o navegador **junta** espaços e quebras de linha.
4. Quebrar uma linha com `<br>` e separar assuntos com `<hr>`.

# Explicação
## Títulos: h1 a h6
O HTML tem **seis níveis** de título. O `h1` é o mais importante; o `h6`, o menos.

> [!goal] Um h1 por página
> O `h1` é o assunto da página inteira. As seções usam `h2`; as partes de uma seção, `h3`.
|||
```html
<h1>Jornal da Escola</h1>
<h2>Feira de Ciências</h2>
<h3>Horário</h3>
```

## A hierarquia dos títulos
Os títulos formam uma **hierarquia**, como o sumário de um livro: o `h1` é o livro, cada `h2` é um capítulo e cada `h3` é uma parte do capítulo.

> [!tip] Não pule nível
> Depois de um `h2` vem `h3`, não `h5`. Quem usa **leitor de tela** navega pelos títulos.
|||
```scheme
= h1 · Jornal da Escola | o assunto da página
h2 · Feira de Ciências | uma seção
h3 · Horário | parte da seção
h2 · Recado da biblioteca | outra seção
```

## Título é estrutura, não tamanho
O navegador mostra o `h1` grande e o `h6` pequeno, mas o número diz a **importância**, não o tamanho da letra.

- Errado: usar `h4` só porque a letra é menor.
- Certo: escolher o nível pelo **lugar** do título no texto.

O tamanho e a cor, você muda com **CSS**, na próxima disciplina.
|||
> [!note] Quem lê os títulos
> - O **leitor de tela** (programa que lê a página em voz alta para quem não enxerga) lista os títulos para a pessoa pular de uma seção a outra.
> - Os **buscadores**, como o Google, usam os títulos para entender do que a página trata.

## Parágrafos: p
Cada bloco de texto corrido vai num `<p>`. O navegador põe um **espaço** antes e depois de cada parágrafo.

```html
<p>Edição de março</p>
<p>Devolva os livros até o dia 30.</p>
```
||| <<
`<p>` e os títulos são **elementos de bloco**: cada um começa numa linha nova e ocupa a largura toda.

> [!tip] Não use p vazio para dar espaço
> `<p></p>` sem texto não é parágrafo. O espaço entre partes se ajusta com CSS.

## O navegador junta os espaços
No código, você pode quebrar a linha e pôr vários espaços. Na tela, tudo vira **um espaço só**:

```html
<p>A feira acontece na sexta-feira,
   no ginásio.     Cada turma
   apresenta dois projetos.</p>
```
||| <
> [!tip] Na tela, uma linha corrida
> A feira acontece na sexta-feira, no ginásio. Cada turma apresenta dois projetos.

> [!goal] Espaço em branco
> Espaços, tabulações e quebras de linha são o **espaço em branco**. O navegador junta todo espaço em branco seguido num só.

## Quebra de linha: br
Para pular de linha **dentro** do mesmo parágrafo, use `<br>` (do inglês *break*, quebra). É uma **tag vazia**: não tem fechamento.

```html small
<p>
  Abertura: 8h<br>Encerramento:
    16h
</p>
```
|||
Use `br` quando a quebra **faz parte do conteúdo**: endereço, poema, letra de música.

```html small
<p>Rua das Flores, 120<br>
   Centro<br>
   Natal - RN</p>
```

> [!tip] br não é parágrafo
> Para separar ideias, use outro `<p>`, não vários `<br>`.

## Divisor: hr
O `<hr>` (de *horizontal rule*, linha horizontal) marca uma **mudança de assunto**. O navegador desenha uma linha fina.

```html small
<p>Edição de março</p>
<hr>
<h2>Feira de Ciências</h2>
```
|||
Também é uma **tag vazia**.

> [!note] Escrever com barra
> Você vai ver `<br />` e `<hr />` em alguns códigos. No HTML5, com ou sem barra, funciona igual.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Título** (`h1` a `h6`) | nome de uma parte do texto; o número é a importância |
| **Parágrafo** (`p`) | um bloco de texto corrido |
| **Elemento de bloco** | começa numa linha nova e ocupa a largura toda |
| **Espaço em branco** | espaços, tabulações e quebras; o navegador junta num só |
| **Quebra de linha** (`br`) | pula de linha dentro do mesmo bloco |
| **Divisor** (`hr`) | linha que marca a mudança de assunto |
| **Leitor de tela** | programa que lê a página em voz alta |
| **Hierarquia** | a ordem de importância: h1 › h2 › h3 |

# Resumo esquematizado
## A aula em um slide
```scheme
= Organizar o texto | cada parte com a tag do que ela **é**
Títulos | `h1` a `h6` | a importância, não o tamanho ;; Parágrafo | `<p>` | um bloco de texto ;; Espaço em branco | vários viram **um** | quebra no código não aparece
Quebra | `<br>` | dentro do bloco: endereço, poema ;; Divisor | `<hr>` | mudança de assunto ;; Regra | um `h1`; não pular nível | `br` não substitui `p`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

## O coração do exemplo (1/3)
{{codigo:11-15}}
||| <
O `h1` é o título da página: só um.

O `p` é um **parágrafo**, e o `hr` desenha uma linha que separa os assuntos.

## O coração do exemplo (2/3)
{{codigo:17-21}}
||| <
O `h2` é o título de cada seção.

No código, o parágrafo da feira tem quebras e vários espaços. Na tela, ele virou **uma linha corrida**.

## O coração do exemplo (3/3)
{{codigo:23-28}}
||| <
O `h3` é um subtítulo dentro da seção.

Para quebrar a linha dentro do parágrafo, use o `<br>`.

# Exercício
## Parte 1 · Quantas linhas na tela?
```html small
<h1>Cardápio</h1>
<p>Segunda:
   arroz, feijão
   e frango</p>
<p>Terça:<br>macarrão<br>e salada</p>
<hr>
<h2>Sobremesa</h2>
```
||| <
- a) em quantas linhas aparece o parágrafo da segunda? ___
- b) e o da terça? ___
- c) o que o `<hr>` desenha? ___
- d) qual título é o mais importante? ___
- e) se surgir um subtítulo dentro de "Sobremesa", qual tag? ___

## Parte 2 · Biografia
Crie `biografia.html` sobre uma pessoa que você admira, com:

1. um `h1` com o nome dela;
2. dois `h2`: **Infância** e **Carreira**, cada um com um parágrafo;
3. dentro de Carreira, um `h3` **Prêmios** com um parágrafo;
4. um `hr` antes de um parágrafo final com a **fonte** (de onde você tirou as informações).

> [!tip] Confira
> Execute e veja se a ordem dos títulos faz sentido, como num sumário.

# Desafio
## Um poema na tela
Escolha um poema curto, com **duas estrofes** (os blocos de versos).

1. Título do poema num `h1` e o autor num `p`.
2. Cada estrofe num `<p>`, com `<br>` no fim de cada verso.
3. Um `hr` entre o poema e um parágrafo dizendo por que você o escolheu.
|||
> [!goal] O que observar
> Estrofe é **parágrafo**; verso é **linha**. Por isso: `p` por estrofe e `br` entre os versos.

{{proxima}}
