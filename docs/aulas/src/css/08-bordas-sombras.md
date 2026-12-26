---
aula: 8
titulo: Bordas, sombras e arredondamentos
sub: Contornos com border, cantos redondos com border-radius e profundidade com box-shadow e text-shadow.
exemplo: index.html | estilo.css
roda: sim
tela: 460x300
espera: Equipe Robótica\s+Campeã regional\s+Treino amanhã às 14h\.
estilo: .cartao border-top-width 1px; .cartao border-top-style solid; .cartao border-top-left-radius 12px; .cartao box-shadow rgba(0, 0, 0, 0.2) 0px 4px 10px 0px; .foto border-top-left-radius 50%; .selo border-top-style dashed; .aviso border-left-width 6px; .aviso border-top-width 0px
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar bordas com **largura**, **estilo** e **cor**.
2. Pôr borda em um lado só.
3. Arredondar cantos e fazer **círculos** e **pílulas** com `border-radius`.
4. Dar profundidade com `box-shadow` e `text-shadow`.

# Explicação
## border: a borda
O atalho `border` recebe três valores: **largura**, **estilo** e **cor**.

```css small
.cartao {
  border: 1px solid #c9cee3;
}
```
|||
| Estilo | Como fica |
|---|---|
| `solid` | linha contínua |
| `dashed` | tracejada: – – – |
| `dotted` | pontilhada: · · · |
| `double` | duas linhas |
| `none` | sem borda |

> [!tip] Sem estilo, sem borda
> Se faltar o estilo (`solid`…), a borda não aparece.

## Um lado só
Cada lado tem sua propriedade: `border-top`, `border-right`, `border-bottom`, `border-left`.

```css small
.aviso {
  border-left: 6px solid #e8202a;
}
```
||| <
> [!note] Faixa lateral
> A borda de um lado só, grossa e colorida, é muito usada em avisos e citações.

## Mudar só uma parte da borda
Dá para mudar só uma parte da borda, sem reescrever as outras:

```css small
.aviso {
  border: 2px solid #2e3477;
  border-color: #e8202a;
  border-bottom-color: #0a7a3d;
}
```
|||
| Propriedade | Muda |
|---|---|
| `border-width` | a largura |
| `border-style` | o estilo |
| `border-color` | a cor |
| `border-bottom-color` | a cor de baixo |

## border-radius: cantos redondos
```css small
.cartao { border-radius: 12px; }
.foto   { border-radius: 50%; }
.selo   { border-radius: 999px; }
```
||| <
| Valor | Resultado |
|---|---|
| `12px` | cantos levemente redondos |
| `50%` | numa caixa **quadrada**: um **círculo** |
| `999px` | nas pontas, meia-volta: uma **pílula** |

## Um valor para cada canto
Com quatro valores, cada canto recebe o seu, no sentido do relógio, a partir do de cima à esquerda.

```css small
.aba {
  border-radius: 12px 12px 0 0;
}
```

A aba fica redonda em cima e reta embaixo.
|||
> [!tip] Foto redonda
> `border-radius: 50%` numa imagem quadrada deixa a foto de perfil redonda.

| Valor | Canto |
|---|---|
| 1º `12px` | em cima, à esquerda |
| 2º `12px` | em cima, à direita |
| 3º `0` | embaixo, à direita |
| 4º `0` | embaixo, à esquerda |

## box-shadow: sombra da caixa
```css small
box-shadow: 0 4px 10px
  rgba(0, 0, 0, 0.2);
```

| Valor | O que é |
|---|---|
| `0` | **x**: para o lado |
| `4px` | **y**: para baixo |
| `10px` | o **desfoque** |
| `rgba(…)` | a **cor** |
|||
- Valor **negativo** em x ou y: para a esquerda ou para cima.
- Um 4º número antes da cor **espalha** a sombra.
- `inset` põe a sombra **dentro** da caixa.
- Separe com vírgula para ter **várias** sombras.

> [!goal] Sombra discreta
> Preta com transparência (`rgba`) e desfoque parece natural. Sombra preta sólida fica pesada.

## text-shadow e outline
**text-shadow**: sombra no **texto**: x, y, desfoque e cor.

```css small
h2 {
  text-shadow: 1px 1px 2px
    rgba(0, 0, 0, 0.3);
}
```
||| <
**outline**: um contorno **por fora** da borda, que não ocupa espaço.

- O navegador usa o outline para mostrar quem está em **foco** (com o Tab).
- Não tire o outline do foco sem pôr outro destaque: quem usa teclado se perde.

> [!note] Acessibilidade
> Pensar em quem navega pelo teclado ou com leitor de tela é cuidar da **acessibilidade**.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `border` | a borda: largura, estilo e cor |
| `solid` / `dashed` / `dotted` | contínua / tracejada / pontilhada |
| `border-radius` | arredonda os cantos |
| **Pílula** | caixa com as pontas totalmente redondas |
| `box-shadow` | sombra da caixa: x, y, desfoque, espalhamento, cor |
| **Desfoque** | o quanto a sombra se espalha embaçada |
| `inset` | sombra para dentro |
| `text-shadow` | sombra do texto |
| `outline` | contorno por fora da borda, usado no foco |

# Resumo esquematizado
## A aula em um slide
```scheme
= Contorno e profundidade | da caixa e do texto
`border` | largura estilo cor | `1px solid #ccc` ;; Um lado | `border-left` | faixa de aviso ;; `border-radius` | `12px` cantos | `50%` círculo, `999px` pílula
`box-shadow` | x y desfoque cor | `inset` para dentro ;; `text-shadow` | sombra das letras | discreta ;; `outline` | o foco do teclado | não tire sem trocar
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Troque `50%` por `8px` e `dashed` por `dotted`.
|||
{{tela}}

## O coração do exemplo (1/5)
{{codigo:estilo.css:7-17}}
||| <
`border`: largura, estilo e cor da borda. `border-radius` arredonda os cantos.

`box-shadow`: deslocamento x, deslocamento y, desfoque e cor da sombra. O `rgba` deixa a sombra transparente.

## O coração do exemplo (2/5)
{{codigo:estilo.css:19-31}}
||| <
Com `border-radius: 50%`, um quadrado vira **círculo**: é a foto.

`text-shadow` faz a sombra do texto, no `h2`.

## O coração do exemplo (3/5)
{{codigo:estilo.css:33-40}}
||| <
Um raio bem grande (`999px`) arredonda tanto que a caixa vira uma **pílula**.

`dashed` faz a borda tracejada (`solid` é a contínua; `dotted`, a pontilhada).

## O coração do exemplo (4/5)
{{codigo:estilo.css:42-46}}
||| <
`border-left` põe borda **só de um lado**: a faixa vermelha do aviso.

Também existem `border-top`, `border-right` e `border-bottom`.

## O coração do exemplo (5/5)
{{codigo:13-20}}
||| <
No HTML, o cartão é um `div` com a foto, o título, o selo e o aviso dentro.

Cada um tem a sua classe, ligada a uma regra do `estilo.css`.

# Exercício
## Parte 1 · Escreva a regra
- a) borda vermelha tracejada de 2px ___
- b) só uma linha embaixo do título ___
- c) imagem quadrada que vira círculo ___
- d) sombra 5px para baixo, sem ir para o lado ___
- e) por que `border: 2px red;` não aparece? ___
||| <
> [!tip] Lembre
> A ordem do `border` é largura, estilo, cor.

## Parte 2 · Cartões de produto
Faça três cartões de produto lado a lado ou empilhados com:

1. fundo branco, borda fina e cantos de 10px;
2. uma sombra suave;
3. um selo em forma de pílula com "Promoção";
4. um botão com borda de 2px e cantos redondos.

# Desafio
## Botão afundado
Crie um botão com sombra embaixo. Quando o mouse estiver em cima (`:hover`), a sombra vira `inset`, como se o botão tivesse sido apertado.
||| <
> [!goal] O que observar
> Só a sombra muda, e o botão parece se mexer.

{{proxima}}
