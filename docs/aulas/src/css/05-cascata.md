---
aula: 5
titulo: Cascata, herança e especificidade
sub: Quando duas regras brigam pelo mesmo elemento, quem vence? E por que o filho fica com a cor do pai?
exemplo: index.html | estilo.css
roda: sim
tela: 480x290
espera: Quem vence\?\s+Parágrafo comum: o negrito herda a cor\.\s+Classe vence elemento\.
estilo: h1 color rgb(10, 122, 61); p b | color rgb(51, 51, 51); .alerta color rgb(232, 32, 42); #principal color rgb(122, 46, 160); #final color rgb(10, 122, 61); div color rgb(85, 85, 85); a color rgb(0, 0, 238)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar a **herança**: o que passa do pai para o filho.
2. Entender a **cascata**: com a mesma força, vence a última regra.
3. Calcular a **especificidade**: id, classe e elemento.
4. Saber o que faz o `!important` e por que evitá-lo.

# Explicação
## Herança
Algumas propriedades **passam** do pai para os filhos, netos e todo o resto que está dentro.

```css small
body {
  color: #555555;
  font-family: sans-serif;
}
```

Todo o texto da página fica cinza e sem serifa, sem escrever regra para cada tag.
|||
| Herda | Não herda |
|---|---|
| `color` | `border` |
| `font-family`, `font-size` | `margin`, `padding` |
| `line-height`, `text-align` | `background` |
| `list-style` | `width`, `height` |

> [!tip] Regra prática
> Propriedades de **texto** herdam; de **caixa** (borda, espaço, fundo, tamanho) não.

## Cascata
**Cascata** é a ordem de leitura: o navegador lê o CSS de cima para baixo. Com a **mesma força**, vence a regra que vem **depois**.

```css small
h1 { color: #2e3477; }
h1 { color: #0a7a3d; }
```
|||
O `h1` fica **verde**: as duas regras usam o mesmo seletor, então têm a mesma força, e a segunda vem depois.

> [!note] Por isso "folhas em cascata"
> As regras descem como água, e a de baixo cobre a de cima.

## A ordem entre os arquivos
A ordem também vale entre os arquivos. O navegador junta tudo numa fila só e lê do começo ao fim.

Um `<link>` colocado **depois** de outro pode mudar o que o primeiro fez.
|||
```scheme
= Ordem de leitura | a última vence o empate
1º | o estilo padrão do navegador ;; 2º | `<link>` e `<style>`, na ordem em que aparecem ;; 3º | o atributo `style` da tag
```

## Especificidade
**Especificidade** é a **força** do seletor. Conte como um placar de três casas:

| Seletor | id | classe | elemento | Placar |
|---|---|---|---|---|
| `p` | 0 | 0 | 1 | **0-0-1** |
| `.alerta` | 0 | 1 | 0 | **0-1-0** |
| `p.alerta` | 0 | 1 | 1 | **0-1-1** |
| `#principal` | 1 | 0 | 0 | **1-0-0** |
| `nav .menu a` | 0 | 1 | 2 | **0-1-2** |
||| <
- Compare da **esquerda** para a direita: quem tem mais id vence; empatou, conta as classes; depois os elementos.
- Pseudo-classe e atributo contam como **classe**; pseudo-elemento, como **elemento**.
- O universal `*` vale **zero**.

> [!goal] Ordem de força
> `style=""` > id > classe > elemento.

## !important
```css small
.nota { color: #0a7a3d !important; }
#final { color: #e8202a; }
```

O `!important` faz a declaração passar na frente de **tudo**, até do id e do `style`.
||| <
> [!tip] Evite
> Para vencer um `!important` só com **outro** `!important`. Vira uma guerra difícil de manter. Prefira deixar o seletor mais específico.

- Use só para corrigir algo que você não controla, como o CSS de uma biblioteca.
- **Herança** perde até para o seletor `*`: o valor herdado é o mais fraco de todos.

## Quem vence? Passo a passo
```scheme
= Duas regras para o mesmo elemento | siga a ordem
1. `!important`? | quem tem vence ;; 2. Especificidade | o maior placar vence ;; 3. Empate | a que vem depois vence
Nenhuma regra? | herda do pai, se a propriedade herda ;; Nem isso? | o valor padrão do navegador ;; Link | o navegador já dá cor ao `a`: ele não herda
```

> [!note] No exemplo
> O link continua azul: o navegador tem uma regra própria para `a`, e qualquer regra vence a herança.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Herança** | o filho recebe o valor do pai (só algumas propriedades) |
| **Cascata** | ordem de leitura: no empate, vence a última regra |
| **Especificidade** | a força do seletor, no placar id-classe-elemento |
| `!important` | marca a declaração para vencer as outras |
| **Estilo padrão** | o CSS que o navegador já traz (o link azul, o h1 grande) |
| **Conflito** | duas regras querendo mudar a mesma propriedade |
| **Sobrescrever** | uma regra cobrir o valor de outra |

# Resumo esquematizado
## A aula em um slide
```scheme
= Conflito de regras | quem vence?
`!important` | ganha de tudo | evite ;; Especificidade | id > classe > elemento | placar 1-0-0 / 0-1-0 / 0-0-1 ;; Cascata | empate: a última vence | ordem dos arquivos também
Herança | texto passa ao filho | `color`, `font-*` ;; Não herda | caixa | borda, margem, fundo ;; Herdado | o mais fraco | qualquer regra vence
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Apague a regra `#principal`. Quem venceu agora?
|||
{{tela}}

## O coração do exemplo (1/5)
{{codigo:estilo.css:1-11}}
||| <
**Herança**: o `body` passa a cor e a fonte para os filhos.

**Cascata**: duas regras empatadas para o `h1`. Vence a **de baixo**, e o título fica verde.

## O coração do exemplo (2/5)
{{codigo:estilo.css:13-20}}
||| <
**Especificidade**: o seletor mais específico vence, não importa a ordem.

Classe vence elemento (`.alerta` ganha de `p`). Id vence classe (`#principal` ganha de `.destaque`).

## O coração do exemplo (3/5)
{{codigo:estilo.css:22-24}}
||| <
`!important` passa na frente de tudo, até do id: o parágrafo `.nota` fica verde.

Evite: depois fica difícil mudar aquele estilo.

## O coração do exemplo (4/5)
{{codigo:13-21}}
||| <
Cada parágrafo testa uma regra, e o texto diz quem venceu.

O `b` dentro do primeiro `p` **herda** a cor do parágrafo.

## O coração do exemplo (5/5)
{{codigo:22-26}}
||| <
O `div` não tem regra própria: herda a cor do `body`.

O link **não herda**: o navegador dá a ele uma cor própria, o azul.

# Exercício
## Parte 1 · Calcule e decida
```css small
#topo h2 { color: red; }
.titulo { color: blue; }
h2.titulo { color: green; }
h2 { color: black; }
```
```html small
<header id="topo">
  <h2 class="titulo">Olá</h2>
</header>
```
|||
- a) placar de `#topo h2` ___
- b) placar de `h2.titulo` ___
- c) de que cor fica o `Olá`? ___
- d) e se apagar a 1ª regra? ___
- e) um `background` no header passa ao h2 por herança? ___

## Parte 2 · Brigas de propósito
Crie uma página com `estilo.css` e:

1. dê `color` e `font-family` ao `body` e confira que tudo herda;
2. escreva duas regras para o mesmo `h1`, com cores diferentes: qual venceu e por quê?
3. faça uma classe vencer um elemento e um id vencer uma classe;
4. escreva em comentários o placar de cada seletor.

# Desafio
## Vença sem !important
```css small
#menu a { color: red; }
```

Escreva uma regra que deixe **um** link do menu verde, **sem** usar `!important` e **sem** mexer na regra acima.
||| <
> [!tip] Dica
> Seu seletor precisa de um placar maior que 1-0-1. Uma classe a mais já resolve.

{{proxima}}
