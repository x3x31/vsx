---
aula: 14
titulo: Flexbox: direção, alinhamento e distribuição
sub: O pai com display flex arruma os filhos numa linha ou coluna, e escolhe como distribuí-los e alinhá-los.
exemplo: index.html | estilo.css
roda: sim
tela: 460x280
espera: Grêmio\s+Eventos\s+Fotos\s+Votar\s+Ver chapas\s+Bem no meio
estilo: .menu display flex; .menu justify-content space-between; .menu align-items center; .coluna flex-direction column; .centro justify-content center; .centro align-items center
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Ligar o Flexbox com `display: flex` no **pai**.
2. Escolher a direção com `flex-direction`.
3. Distribuir os filhos com `justify-content`.
4. Alinhar os filhos com `align-items` e centralizar nos dois sentidos.

# Explicação
## Pai flex, filhos flex
**Flexbox** é um jeito de arrumar caixas numa **linha** ou numa **coluna**. Quem recebe o `display: flex` é o **pai**: os **filhos diretos** se arrumam.

```css small
.menu {
  display: flex;
}
```
|||
```scheme
= `.menu` (pai flex) | o contêiner
`.logo` | item ;; `Eventos` | item ;; `Fotos` | item
```

> [!note] Contêiner e itens
> O pai flex se chama **contêiner**; os filhos, **itens**. Só os filhos diretos viram itens, os netos não.

## Os dois eixos
O Flexbox pensa em dois **eixos** (direções):

- **principal**: para onde os itens seguem;
- **cruzado**: o de través, que cruza o principal.

> [!goal] A chave do Flexbox
> `justify-content` age no eixo **principal**; `align-items`, no **cruzado**.
||| >
| `flex-direction` | Eixo principal | Eixo cruzado |
|---|---|---|
| `row` (padrão) | → horizontal | ↓ vertical |
| `column` | ↓ vertical | → horizontal |
| `row-reverse` | ← invertido | ↓ vertical |
| `column-reverse` | ↑ invertido | → horizontal |

## justify-content: juntos
`justify-content` distribui os itens no **eixo principal**: na linha, de um lado ao outro.

```css small
.menu {
  display: flex;
  justify-content: center;
}
```
|||
| Valor | Os itens ficam |
|---|---|
| `flex-start` | juntos no **começo** (padrão) |
| `flex-end` | juntos no **fim** |
| `center` | juntos no **meio** |

## justify-content: espalhados
```css small
.menu {
  display: flex;
  justify-content:
    space-between;
}
```

> [!tip] No exemplo
> O logo encosta à esquerda, "Fotos" à direita, e "Eventos" fica no meio do espaço.
|||
| Valor | Os itens ficam |
|---|---|
| `space-between` | espalhados, **pontas encostadas** |
| `space-around` | espalhados, meio espaço nas pontas |
| `space-evenly` | espalhados, espaços **iguais** |

## align-items: alinhar
| Valor | Os itens ficam, no eixo cruzado |
|---|---|
| `stretch` | **esticados** até a borda (padrão) |
| `flex-start` | no começo |
| `flex-end` | no fim |
| `center` | no meio |
| `baseline` | com as letras na mesma linha de base |
|||
```css small
.menu { align-items: center; }
```

O logo é maior, mas todos ficam centrados na altura.

> [!note] Linha de base
> **Linha de base** é a linha invisível onde as letras "se apoiam".

## Centralizar de verdade
O problema mais famoso do CSS, resolvido em três linhas:

```css small
.centro {
  display: flex;
  justify-content: center;
  align-items: center;
}
```
|||
- `justify-content: center`: meio no eixo principal (horizontal).
- `align-items: center`: meio no cruzado (vertical).
- O pai precisa de **altura** maior que o item para dar para ver o centro vertical.

> [!tip] Um item só
> No filho, `align-self` muda o alinhamento só dele: `align-self: flex-end`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Flexbox** | arrumação de caixas em linha ou coluna |
| **Contêiner** | o pai com `display: flex` |
| **Item** | cada filho direto do contêiner |
| **Eixo principal** | a direção em que os itens seguem |
| **Eixo cruzado** | a direção que cruza a principal |
| `justify-content` | distribui no eixo principal |
| `align-items` | alinha no eixo cruzado |
| `align-self` | alinha um item só |
| **Linha de base** | onde as letras se apoiam |

# Resumo esquematizado
## A aula em um slide
```scheme
= `display: flex` no pai | os filhos se arrumam
`flex-direction` | `row` linha / `column` coluna | define o eixo principal ;; `justify-content` | eixo principal | `space-between` `center` ;; `align-items` | eixo cruzado | `stretch` padrão, `center`
Centralizar | `justify` + `align` center | pai com altura ;; Só filhos diretos | netos não | ;; Um item só | `align-self` | no filho
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> No `.menu`, troque `space-between` por `space-evenly` e depois por `flex-end`.
||| <
{{tela}}

## O coração do exemplo (1/4)
{{codigo:estilo.css:6-17}}
||| <
`display: flex` no **pai**: os filhos se alinham. `row`: em linha.

`justify-content` alinha no eixo **principal** (o da linha): `space-between` espalha os itens.

`align-items` alinha no eixo **cruzado**, o outro.

## O coração do exemplo (2/4)
{{codigo:13-17}}
||| <
Os filhos do menu são o logo e os dois links.

Com `space-between`, o logo fica à esquerda, *Fotos* à direita e *Eventos* no meio.

## O coração do exemplo (3/4)
{{codigo:estilo.css:23-29}}

{{codigo:18-21}}
||| <
O `.coluna` usa `flex-direction: column`: os botões ficam um embaixo do outro.

`align-items: flex-start` os encosta à esquerda, em vez de esticar.

## O coração do exemplo (4/4)
{{codigo:estilo.css:31-38}}

{{codigo:22-22}}
||| <
Para **centralizar** nos dois eixos: `justify-content: center` e `align-items: center`.

O texto fica bem no meio da caixa de 70px.

# Exercício
## Parte 1 · Qual propriedade?
- a) itens um embaixo do outro ___
- b) espaço igual entre os itens e nas pontas ___
- c) itens no fim da linha (à direita) ___
- d) em `flex-direction: column`, quem centraliza na horizontal? ___
- e) por que o neto não vira item flex? ___
||| <
> [!tip] Lembre
> Em coluna, os eixos trocam: o cruzado vira o horizontal.

## Parte 2 · Cabeçalho do site
Faça um cabeçalho com:

1. logo à esquerda e três links à direita (`space-between`);
2. todos centrados na altura (`align-items`);
3. abaixo, uma faixa de `150px` de altura com um texto bem no meio;
4. um rodapé com três ícones (emojis) com espaços iguais (`space-evenly`).

# Desafio
## Menu que vira coluna
Faça um menu em linha e um botão (ou uma classe que você troca no HTML) que o transforme em coluna, com os itens esticados na largura toda.
||| >
> [!tip] Dica
> Em `column`, o `align-items: stretch` estica os itens na **largura**.

{{proxima}}
