---
aula: 12
titulo: Position, z-index, overflow, float e clear
sub: Tirar a caixa do fluxo para prendê-la num canto, na tela ou no topo; empilhar; rolar; e contornar com o texto.
exemplo: index.html | estilo.css
roda: sim
tela: 440x300
espera: Loja da Turma\s+Novo\s+Caneca com o nome[\s\S]*R\$ 25
estilo: header position sticky; header z-index 10; .cartao position relative; .selo position absolute; .selo top -10px; .foto float left; .limpa clear both; .rolagem overflow-y auto
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Usar `position`: `relative`, `absolute`, `fixed` e `sticky`.
2. Mover a caixa com `top`, `right`, `bottom` e `left`.
3. Decidir quem fica por cima com `z-index`.
4. Controlar o que não cabe com `overflow` e contornar com `float` e `clear`.

# Explicação
## Os valores de position
`position` diz **como** a caixa é colocada na página: no lugar normal, deslocada, solta ou presa na tela.

**Fluxo** é a fila normal das caixas, uma depois da outra. Sair do fluxo quer dizer que as outras caixas ocupam o lugar como se ela não existisse.
||| >
| Valor | Fica no fluxo? | Mede a partir de |
|---|---|---|
| `static` | sim | não se move (o padrão) |
| `relative` | sim, o lugar fica guardado | onde ele estaria |
| `absolute` | **não** | o pai **posicionado** mais próximo |
| `fixed` | **não** | a **tela**: não rola junto |
| `sticky` | sim | rola até grudar na borda |

## top, right, bottom e left
Depois do `position`, o lugar é dado pela distância de cada borda.

> [!tip] Distância da borda
> `top: 10px` quer dizer "10px **a partir de cima**". `right: -6px` passa 6px para fora da direita.
|||
```css small
.selo {
  position: absolute;
  top: 0;
  right: 10px;
}
.barra {
  position: fixed;
  bottom: 0;
  left: 0;
}
```

## relative + absolute
```css small
.cartao {
  position: relative;
}
.selo {
  position: absolute;
  top: -10px;
  right: -6px;
}
```
|||
- O `absolute` procura o **pai posicionado** mais próximo (qualquer `position` que não seja `static`).
- Por isso o pai ganha `position: relative`, mesmo sem se mover: ele vira a **referência**.
- Sem pai posicionado, o `absolute` mede a partir da **página**.

> [!goal] O par clássico
> Selos, ícones de fechar, contadores no canto: pai `relative`, filho `absolute`.

## fixed e sticky
**fixed**: preso à **tela**. A página rola e ele não sai do lugar.

```css small
.ajuda {
  position: fixed;
  bottom: 16px;
  right: 16px;
}
```
|||
**sticky**: rola normalmente até chegar na borda, e então **gruda**.

```css small
header {
  position: sticky;
  top: 0;
}
```

> [!tip] Cuidado com o fixed
> Ele cobre o conteúdo que passa por baixo. Deixe um espaço (`padding`) para nada ficar escondido.

## z-index: quem fica por cima
Caixas posicionadas podem se **sobrepor**. O `z-index` decide a pilha: o **maior** número fica **na frente**.

```css small
header {
  position: sticky;
  z-index: 10;
}
```
|||
- Só funciona em elementos **posicionados** (ou filhos de flex e grid).
- Sem `z-index`, quem vem **depois** no HTML fica por cima.
- Use números com folga (`10`, `100`) para poder encaixar outros no meio.

> [!note] Eixo z
> **x** é o lado, **y** é a altura e **z** é a profundidade: o quanto a caixa está perto de você.

## overflow: o que não cabe
| Valor | O que faz |
|---|---|
| `visible` | vaza para fora (padrão) |
| `hidden` | corta o que sobra |
| `scroll` | barra de rolagem sempre |
| `auto` | barra só **se precisar** |
|||
```css small
.rolagem {
  height: 40px;
  overflow: auto;
}
```

`overflow-x` e `overflow-y` mudam um eixo só.

## float e clear
**float** empurra a caixa para um lado e o texto **contorna**, como foto em revista.

```css small
.foto { float: left; }
.limpa { clear: both; }
```
|||
- `float: left` ou `right`.
- `clear: both` faz o elemento descer **abaixo** dos floats.
- O pai não cresce para conter o float: o `clear` no último filho resolve.

> [!tip] Hoje, só para texto
> Antigamente o float montava layouts inteiros. Hoje use **Flexbox** e **Grid**; o float fica para imagem no meio do texto.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `position` | como a caixa é posicionada: static, relative, absolute, fixed, sticky |
| **Posicionado** | elemento com `position` diferente de `static` |
| **Referência** | a caixa a partir da qual o `absolute` mede |
| `z-index` | a ordem na pilha: maior fica na frente |
| `overflow` | o que fazer com o conteúdo que não cabe |
| `float` | empurra a caixa para um lado, com o texto em volta |
| `clear` | desce abaixo dos floats |
| **Sobrepor** | uma caixa ficar por cima de outra |

# Resumo esquematizado
## A aula em um slide
```scheme
= Sair do fluxo | e prender num lugar
`relative` | move sem perder o lugar | vira referência ;; `absolute` | fora do fluxo | mede do pai posicionado ;; `fixed` | preso à tela | não rola ;; `sticky` | rola e gruda | `top: 0`
`z-index` | maior na frente | só posicionados ;; `overflow` | `hidden` corta | `auto` rola se precisar ;; `float` + `clear` | texto contorna | layout: use flex/grid
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Apague o `position: relative` do `.cartao`. Para onde foi o selo?
||| <
{{tela}}

## O coração do exemplo (1/6)
{{codigo:estilo.css:6-16}}
||| <
`sticky`: o cabeçalho rola junto até chegar ao topo, e então **gruda** ali.

`z-index` diz quem fica por cima: o cabeçalho passa por cima do resto.

## O coração do exemplo (2/6)
{{codigo:estilo.css:18-25}}
||| <
`relative`: o cartão fica no lugar de sempre, mas vira a **referência** para o que estiver `absolute` dentro dele.

## O coração do exemplo (3/6)
{{codigo:estilo.css:27-36}}
||| <
`absolute`: o selo sai do fluxo e fica preso ao canto do cartão.

`top: -10px` e `right: -6px` o puxam um pouco para fora do cartão.

## O coração do exemplo (4/6)
{{codigo:estilo.css:38-49}}
||| <
`float: left`: a caixa amarela vai para a esquerda, e o texto **contorna** ela.

`clear: both` faz o preço descer para baixo do float.

## O coração do exemplo (5/6)
{{codigo:estilo.css:51-58}}
||| <
`overflow: auto`: as regras não cabem nos 40px de altura, então aparece uma **barra de rolagem**.

Sem ele, o texto passaria por cima da borda.

## O coração do exemplo (6/6)
{{codigo:13-20}}
||| <
O selo, a foto e o preço ficam dentro do cartão.

O selo vem primeiro no HTML, mas o `absolute` o leva para o canto.

# Exercício
## Parte 1 · Qual position?
- a) botão de ajuda sempre no canto da tela ___
- b) menu que gruda no topo ao rolar ___
- c) "X" de fechar no canto de uma janela ___
- d) o que falta no pai para o c) funcionar? ___
- e) texto longo numa caixa de 100px de altura, com rolagem só se precisar ___
|||
> [!tip] Lembre
> `absolute` mede a partir do pai **posicionado**.

## Parte 2 · Cartão de notícia
Faça um cartão de notícia com:

1. um selo "Urgente" preso no canto de cima, à direita;
2. uma imagem (SVG ou caixa colorida) com `float: left` e o texto em volta;
3. a data com `clear: both`, abaixo da imagem;
4. um botão "Topo" com `position: fixed` no canto de baixo da tela.

# Desafio
## Janela por cima de tudo
Monte uma "janela" (modal) com `position: fixed` que cubra a tela inteira com um fundo `rgba(0,0,0,0.5)` e, no meio, uma caixa branca com uma mensagem.
|||
> [!tip] Dica
> `top: 0; right: 0; bottom: 0; left: 0;` estica a caixa fixa até as quatro bordas. Dê um `z-index` alto.

{{proxima}}
