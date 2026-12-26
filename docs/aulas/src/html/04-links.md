---
aula: 4
titulo: Links e navegação
sub: O elemento a e os atributos href e target: ligar páginas do site, outros sites, partes da página, e-mail e telefone.
exemplo: index.html | livros.html
roda: sim
tela: 560x340
espera: Clube de Leitura\s+Início \| Livros do mês \| Contato\s+Toda quinta[\s\S]*Conheça o enredo de Dom Casmurro\.\s+Contato\s+Mande um e-mail\s+Ligue: \(84\) 3333-0000
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar um **link** com `<a>` e o atributo `href`.
2. Diferenciar endereço **absoluto** de **relativo**.
3. Abrir um link numa **aba nova** com `target="_blank"`.
4. Levar a uma **parte da página** com `#id`, e abrir e-mail e telefone.

# Explicação
## O elemento a
O link é o elemento `<a>` (de *anchor*, âncora). O atributo `href` (*hypertext reference*) diz **para onde** ele leva; o conteúdo é o texto clicável.

```html
<a href="livros.html">
  Livros do mês
</a>
```
|||
```scheme
= `<a href="…">texto</a>`
href | o **destino** do link ;; texto | o que a pessoa **clica**
```

> [!tip] Texto que diz o destino
> Escreva "Livros do mês", e não "clique aqui". Quem usa leitor de tela ouve **só os links** da página para escolher um.

## Endereço absoluto e relativo
| Tipo | Exemplo | Quando usar |
|---|---|---|
| **Absoluto** | `https://pt.wikipedia.org/wiki/HTML` | outro site: o endereço completo, com `https://` |
| **Relativo** | `livros.html` | página do **seu** site: o caminho a partir da página atual |

O endereço completo de uma página é a **URL** (*Uniform Resource Locator*, localizador de recurso).

> [!goal] Relativo segue as pastas
> `livros.html` é um arquivo na **mesma pasta**. `paginas/livros.html` entra na pasta `paginas`. `../index.html` **sobe** uma pasta.

## Navegação entre páginas
Um **site** é um conjunto de páginas ligadas por links. O **menu** (a navegação) costuma ficar no topo de todas elas:

```html small
<p>
  <a href="index.html">Início</a> |
  <a href="livros.html">Livros
    do mês</a> |
  <a href="#contato">Contato</a>
</p>
```
||| <
E cada página oferece um caminho de **volta**:

```html small
<a href="index.html">
  Voltar ao início
</a>
```

> [!note] index.html
> É o nome da **página inicial**: o servidor abre o `index.html` quando o endereço não diz o arquivo.

## Abrir numa aba nova: target
O atributo `target` diz **onde** o link abre. Com `_blank`, abre numa **aba nova**, e o seu site continua aberto:

```html
<a href="https://pt.wikipedia.org/
wiki/Dom_Casmurro"
   target="_blank">
  enredo de Dom Casmurro
</a>
```

<p class="muted">O endereço é uma linha só: aqui ele foi quebrado para caber.</p>
||| <
| `target` | Onde abre |
|---|---|
| sem `target` (ou `_self`) | na mesma aba: o padrão |
| `_blank` | numa aba nova |

> [!tip] Use com moderação
> Abrir aba nova tira a pessoa do controle. Use em links para **outros sites**, não entre as suas páginas.

## Link para uma parte da página
O atributo `id` dá um **nome único** a um elemento. Um link com `#` + o `id` leva até ele:

```html small
<a href="#contato">Contato</a>
…
<h2 id="contato">Contato</h2>
```
|||
- Na mesma página: `href="#contato"`.
- Em outra página: `href="index.html#contato"`.

> [!goal] id único
> Dois elementos com o mesmo `id` na página é erro: o link não sabe para qual ir.

## E-mail e telefone
O `href` também abre **aplicativos**:

```html small
<a href="mailto:clube@escola.edu.br">
  Mande um e-mail</a>
<a href="tel:+558433330000">
  Ligue: (84) 3333-0000</a>
```
||| <
- `mailto:` abre o programa de **e-mail** já com o destinatário.
- `tel:` no celular, abre a **ligação** com o número.

> [!note] O número no tel:
> Sem espaços nem traços: `+55` (Brasil), o DDD e o número.

## Links no vsx
O Executar do vsx abre a página em tela cheia:

- link para outra página da **pasta** (como `livros.html`) abre **ali dentro**;
- link para **outro site** abre numa aba do navegador, fora do vsx;
- `mailto:` e `tel:` chamam o aplicativo do aparelho.
|||
> [!tip] Link quebrado
> Se o nome do arquivo no `href` estiver errado (`livro.html` em vez de `livros.html`), o link não abre a página. Confira **letra por letra**, até maiúsculas.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Link** (hiperlink) | texto que, ao clicar, leva a outro lugar: `<a>` |
| `href` | o destino do link |
| **URL** | o endereço completo: `https://site.com/pagina.html` |
| **Absoluto** / **relativo** | endereço completo / caminho a partir da página atual |
| `target="_blank"` | abre o link numa aba nova |
| `id` | nome único de um elemento; destino de `#nome` |
| **Âncora** | o ponto da página para onde um `#id` leva |
| `mailto:` / `tel:` | abre o e-mail / a ligação |
| **Link quebrado** | link para um endereço que não existe |

# Resumo esquematizado
## A aula em um slide
```scheme
= `<a href="destino">texto</a>` | o texto diz para onde vai
Outro site | endereço **absoluto** | `https://…` ;; Seu site | endereço **relativo** | `livros.html`, `../index.html` ;; Parte da página | `#id` | `<h2 id="contato">`
Aba nova | `target="_blank"` | só para outros sites ;; Aplicativos | `mailto:` · `tel:` | e-mail e ligação ;; Cuidado | nome do arquivo certo | `id` único
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Toque em **Livros do mês** e depois em **Voltar ao início**: as duas páginas abrem no vsx.
|||
{{tela}}

## O coração do exemplo (1/3)
{{codigo:12-19}}
||| <
O menu tem três links. O `href` é o **destino**.

Pode ser outra página da pasta (`livros.html`) ou uma parte desta página (`#contato`).

## O coração do exemplo (2/3)
```html
<p>Conheça o
  <a href="https://pt.wikipedia.org/…"
      target="_blank">
      enredo de Dom Casmurro</a>.</p>
```
||| <
Para outro site, o endereço completo, com `https://`. No arquivo, o `…` é o resto do endereço.

`target="_blank"` abre o link numa aba nova.

## O coração do exemplo (3/3)
{{codigo:30-32}}

{{codigo:livros.html:16-18}}
||| <
O `id` dá nome a um elemento: o link `#contato` leva até ele. Em `livros.html`, o link volta para `index.html`.

O menu usa os três tipos de destino: a própria página, **outra página** da pasta e uma **parte** da página (`#contato`).

# Exercício
## Parte 1 · Para onde vai?
Você está em `site/index.html`. Para onde leva cada link?

- a) `href="fotos.html"` ___
- b) `href="paginas/turma.html"` ___
- c) `href="https://www.ifrn.edu.br"` ___
- d) `href="#horarios"` ___
- e) `href="tel:+5584999990000"` ___
- f) em `site/paginas/turma.html`, como voltar ao `index.html`? ___

## Parte 2 · Site da turma
Na pasta **SiteTurma**, crie duas páginas:

1. `index.html`: `h1` com o nome da turma, um **menu** com links para Início e Horários, e um link para o site da escola que abre em **aba nova**;
2. `horarios.html`: `h1` **Horários**, um parágrafo para cada dia e um link **Voltar ao início**.
|||
> [!tip] Confira
> Execute o `index.html` e navegue pelos links. Os dois caminhos (ida e volta) precisam funcionar.

# Desafio
## Página com sumário
Crie `regras.html` com um `h1` **Regras do laboratório** e **três** seções `h2`, cada uma com um `id` e um parágrafo longo.

1. No topo, um **sumário**: um link `#id` para cada seção.
2. No fim de cada seção, um link **Voltar ao topo** (dica: dê um `id` ao `h1`).
|||
> [!goal] O que observar
> O mesmo `#id` serve para **ir** e para **voltar**. Escreva textos longos para ver a página rolar.

{{proxima}}
