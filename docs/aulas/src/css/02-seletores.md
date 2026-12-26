---
aula: 2
titulo: Seletores de elemento, classe, id e universal
sub: Como escolher quem recebe o estilo: pela tag, pela classe, pelo id ou todos de uma vez.
exemplo: index.html | estilo.css
roda: sim
tela: 480x290
espera: Cantina da Escola\s+Suco grátis com o salgado!\s+Coxinha: R\$ 5
estilo: h1 color rgb(46, 52, 119); .preco color rgb(10, 122, 61); .esgotado text-decoration-line line-through; #destaque background-color rgb(255, 230, 0); p font-family sans-serif
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Usar o seletor de **elemento** para estilizar todas as tags de um tipo.
2. Criar e usar **classes** com o ponto (`.`).
3. Usar o **id** com a cerquilha (`#`) e saber quando ele cabe.
4. Usar o seletor **universal** (`*`) e agrupar seletores com vírgula.

# Explicação
## Seletor de elemento
O seletor é o **nome da tag**. A regra vale para **todas** as tags daquele tipo na página.

```css small
h1 {
  color: #2e3477;
}
p {
  font-size: 18px;
}
```
|||
Com `h1 { color: #2e3477; }`:

- `<h1>Cantina</h1>`: fica azul;
- `<h1>Lanches</h1>`: fica azul;
- `<h2>Bebidas</h2>`: não muda.

> [!tip] Bom para o padrão
> Use para o visual básico de todo o site: títulos, parágrafos, links.

## Seletor de classe
A **classe** é um nome que **você** inventa e coloca no atributo `class`. No CSS, ela começa com **ponto**.

```html small
<span class="preco">R$ 5</span>
```
```css small
.preco {
  color: #0a7a3d;
}
```
|||
- A mesma classe pode estar em **vários** elementos.
- Um elemento pode ter **várias** classes, separadas por **espaço**:

```html small
<span class="preco esgotado">
  R$ 6
</span>
```

> [!goal] O mais usado
> No dia a dia, a classe é o seletor principal do CSS.

## Seletor de id
O **id** é um nome **único** na página. No CSS, ele começa com **cerquilha** (`#`).

```html small
<p id="destaque">Suco de graça!</p>
```
```css small
#destaque {
  background: #ffe600;
}
```
||| <
- Só **um** elemento pode ter aquele id.
- O id também serve para **links** internos (`href="#destaque"`) e para o **JavaScript** achar o elemento.

> [!tip] Prefira classe
> Para estilo, use classe. O id é forte demais e atrapalha quando você quiser mudar depois (aula 5).

## Universal e grupo
O **universal** `*` pega **todos** os elementos:

```css small
* {
  font-family: sans-serif;
}
```
|||
O **grupo** junta seletores com **vírgula**, para não repetir a regra:

```css small
h1, h2, h3 {
  color: #2e3477;
}
```

> [!note] Nomes de classe e id
> Sem espaço e sem acento, começando por letra: `preco`, `menu-topo`, `foto2`.

## Escolha o seletor
| Quero estilizar… | Seletor | Exemplo |
|---|---|---|
| todos os parágrafos | elemento | `p` |
| alguns itens parecidos | classe | `.preco` |
| um elemento único | id | `#destaque` |
| tudo na página | universal | `*` |
| vários tipos de uma vez | grupo | `h1, h2` |

> [!tip] Cuidado com o ponto e a cerquilha
> No HTML **não** tem ponto: `class="preco"`. No CSS **tem**: `.preco`. Esquecer o ponto faz o CSS procurar uma tag `<preco>`, que não existe.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Seletor de elemento** | o nome da tag: `p`, `h1`; pega todas daquele tipo |
| **Classe** | nome que você cria no atributo `class`; no CSS, começa com `.` |
| **id** | nome único na página, no atributo `id`; no CSS, começa com `#` |
| **Cerquilha** | o sinal `#` (também chamado de "jogo da velha") |
| **Universal** | o seletor `*`: todos os elementos |
| **Grupo** | vários seletores separados por vírgula, com a mesma regra |
| **Atributo** | informação extra dentro da tag, como `class="preco"` |

# Resumo esquematizado
## A aula em um slide
```scheme
= Seletores básicos | quem recebe o estilo
Elemento | `p { }` | todas as tags p ;; Classe | `.preco { }` | quem tem class="preco" ;; id | `#destaque { }` | o único com id="destaque"
Universal | `* { }` | todos os elementos ;; Grupo | `h1, h2 { }` | a mesma regra para vários ;; Várias classes | `class="a b"` | separadas por espaço
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> No `index.html`, coloque `class="preco"` também no `h1` e execute de novo.
|||
{{tela}}

## O coração do exemplo (1/4)
{{codigo:estilo.css:1-10}}
||| <
O `*` é o seletor **universal**: vale para todos os elementos. A página toda fica sem serifa.

O seletor de **elemento** (`h1`) pega todas as tags com aquele nome.

## O coração do exemplo (2/4)
{{codigo:estilo.css:12-22}}
||| <
Uma **classe** (`.preco`, com ponto) vale para toda tag com `class="preco"`: os preços ficam verdes e em negrito.

A `.esgotado` deixa o texto cinza e riscado (`line-through`).

## O coração do exemplo (3/4)
{{codigo:estilo.css:24-27}}

{{codigo:13-15}}
||| <
O **id** (`#destaque`, com cerquilha) vale para **um** elemento só: o que tem `id="destaque"`.

O mesmo id não pode se repetir na página. A classe pode.

## O coração do exemplo (4/4)
{{codigo:16-24}}
||| <
No HTML, a classe vai no atributo `class`.

Uma tag pode ter **duas classes**, separadas por espaço: o pastel usa `preco` e `esgotado` e fica verde em negrito, mas cinza e riscado por cima.

# Exercício
## Parte 1 · Qual seletor?
- a) todos os `h2` da página ___
- b) os itens com `class="aviso"` ___
- c) o elemento com `id="rodape"` ___
- d) `h1` e `h2` com a mesma cor ___
- e) por que `preco { }` não funciona? ___
||| >
```html small
<h2>Avisos</h2>
<p class="aviso">Prova na sexta</p>
<p class="aviso urgente">
  Trazer caneta</p>
<footer id="rodape">Escola</footer>
```

## Parte 2 · Cardápio estilizado
Faça uma página de cardápio com `estilo.css` externo e:

1. todos os `h1` e `h2` na mesma cor (use **grupo**);
2. uma classe `.preco` em verde, usada em **três** preços;
3. uma classe `.promo` com fundo amarelo, usada junto com `.preco` em um item;
4. um `id="aviso"` num parágrafo com a letra vermelha.

# Desafio
## Classes que se combinam
Crie as classes `.grande` (letra de `28px`), `.azul` e `.centro` (`text-align: center`).

Monte três parágrafos usando combinações diferentes, como `class="grande azul"`.
||| <
> [!goal] O que observar
> Classes pequenas que fazem **uma** coisa só podem ser misturadas à vontade. É a ideia do Bootstrap (aula 26).

{{proxima}}
