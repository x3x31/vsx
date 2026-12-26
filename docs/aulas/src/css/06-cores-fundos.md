---
aula: 6
titulo: Cores, fundos e imagens de fundo
sub: Os jeitos de escrever uma cor (nome, hexadecimal, rgb, hsl), a transparência e as imagens de fundo.
exemplo: index.html | estilo.css | img/estrela.svg
roda: sim
tela: 480x330
espera: Clube de Astronomia\s+Encontros às sextas\.\s+Cor pelo nome: tomato
estilo: .nome color rgb(255, 99, 71); .hexa color rgb(46, 52, 119); .rgb color rgb(10, 122, 61); .ceu background-color rgb(16, 23, 61); .ceu background-image url("http://aula.vsx/img/estrela.svg"); .ceu background-size 40px auto; .caixa background-color rgba(255, 255, 255, 0.2)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Escrever cores por **nome**, **hexadecimal**, `rgb()` e `hsl()`.
2. Usar **transparência** com `rgba()` e `opacity`.
3. Pôr **cor** e **imagem** no fundo dos elementos.
4. Controlar a imagem de fundo: repetição, tamanho e posição.

# Explicação
## Cor pelo nome e em hexadecimal
**Por nome**: o CSS conhece cerca de 140 nomes, todos em **inglês**: `red`, `tomato`, `navy`, `gold`.

**Hexadecimal**: `#` e seis dígitos, dois para cada luz: **vermelho**, **verde**, **azul**.

- Cada par vai de `00` (nada) a `ff` (o máximo).
- **Hexadecimal** é a contagem em base 16: 0 a 9 e depois **a** a **f**.
- Forma curta: `#fff` = `#ffffff` (branco).
|||
```scheme
= `#2e3477` | vermelho · verde · azul
`2e` | vermelho: pouco ;; `34` | verde: pouco ;; `77` | azul: médio
```

> [!tip] Onde achar o código
> Editores e sites de paleta mostram o hexadecimal de qualquer cor que você escolher.

## rgb(): três luzes
**rgb()**: as mesmas três luzes do hexadecimal (vermelho, verde e azul), cada uma de **0** a **255**.

```css small
.rgb {
  color: rgb(10, 122, 61);
}
```
|||
Os três números são, na ordem, o **vermelho**, o **verde** e o **azul**:

| Escrito | Cor |
|---|---|
| `rgb(0, 0, 0)` | preto: tudo apagado |
| `rgb(255, 255, 255)` | branco: tudo aceso |
| `rgb(255, 0, 0)` | vermelho puro |
| `rgb(10, 122, 61)` | o verde do exemplo |

## hsl(): matiz, saturação e luz
**hsl()**: um jeito mais humano de pensar a cor. O mesmo verde fica assim:

```css small
.hsl {
  color: hsl(147, 85%, 26%);
}
```

> [!tip] Variar a mesma cor
> No `hsl`, mude só o L para ter a mesma cor mais clara ou mais escura.
|||
| Parte | O que é | Valores |
|---|---|---|
| **H**: matiz | qual cor, no círculo | 0 vermelho, 120 verde, 240 azul |
| **S**: saturação | o quanto é viva | 0% cinza, 100% forte |
| **L**: luz | clara ou escura | 0% preto, 100% branco |

## Transparência
`rgba()` e `hsla()` têm um **4º valor**: o **alfa**, de `0` (invisível) a `1` (sólido).

```css small
.caixa {
  background:
    rgba(255, 255, 255, 0.2);
}
```
||| <
| Jeito | O que fica transparente |
|---|---|
| `rgba(…, 0.2)` | só aquela **cor** |
| `opacity: 0.5` | o elemento **inteiro**, com texto e filhos |
| `transparent` | a cor totalmente invisível |

> [!note] Alfa
> **Alfa** é o nome do canal de transparência de uma cor.

## Cor e imagem de fundo
```css small
.ceu {
  background-color: #10173d;
  background-image:
    url("img/estrela.svg");
  background-repeat: repeat;
  background-size: 40px;
}
```
|||
- `background-color`: a cor de fundo.
- `background-image`: a imagem, com `url("caminho")`. O caminho conta a partir do **arquivo CSS**.
- A cor aparece **por baixo**: onde a imagem é transparente ou não carregou.

> [!tip] Sempre dê uma cor
> Se a imagem não carregar, o texto branco continua legível sobre a cor escura.

## Repetir e ajustar o fundo
| Propriedade | Valores comuns |
|---|---|
| `background-repeat` | `repeat`, `no-repeat`, `repeat-x`, `repeat-y` |
| `background-size` | `cover` (cobre tudo), `contain` (cabe inteira), `40px` |

Uma foto que cobre o cabeçalho inteiro, sem repetir:
|||
```css small
header {
  background-image:
    url("img/foto.svg");
  background-repeat:
    no-repeat;
  background-size: cover;
}
```

## Posicionar o fundo
`background-position` diz **onde** a imagem fica dentro da caixa.

| Valor | A imagem fica |
|---|---|
| `center` | no meio |
| `top right` | em cima, à direita |
| `50% 20%` | na metade da largura, a 20% da altura |
|||
```css small
header {
  background-position:
    center;
}
.logo {
  background-position:
    top right;
}
```

## O atalho background
O atalho `background` junta tudo numa linha: a cor, a imagem, a repetição, a posição e, depois da barra `/`, o tamanho.

O resultado é o mesmo do slide anterior, com a cor por baixo.

> [!note] Atalho
> Propriedade **atalho** (*shorthand*) é a que junta várias numa só.
|||
```css small
header {
  background: #10173d
    url("img/foto.svg")
    no-repeat center / cover;
}
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Hexadecimal** | contagem em base 16 (0–9, a–f); `#rrggbb` |
| `rgb()` | cor pelas luzes vermelha, verde e azul, de 0 a 255 |
| `hsl()` | cor por matiz, saturação e luz |
| **Matiz** | qual é a cor, em graus no círculo das cores |
| **Alfa** | a transparência, de 0 (invisível) a 1 (sólido) |
| `opacity` | transparência do elemento inteiro |
| `url()` | aponta o arquivo da imagem |
| `cover` / `contain` | a imagem cobre tudo / cabe inteira |
| **Atalho** | propriedade que junta outras, como `background` |

# Resumo esquematizado
## A aula em um slide
```scheme
= Cores e fundos | sempre com uma cor por baixo
Nome | `tomato` | em inglês ;; Hexa | `#2e3477` | `#rgb` curto ;; `rgb()` | 0 a 255 | `rgba()` com alfa ;; `hsl()` | matiz, saturação, luz | bom para variar
Fundo | `background-color` | `background-image: url()` ;; Imagem | `repeat` / `no-repeat` | `cover` / `contain` ;; Transparência | `rgba` só a cor | `opacity` tudo
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Troque `repeat` por `no-repeat` e `40px` por `cover`.
|||
{{tela}}

## O coração do exemplo (1/5)
{{codigo:estilo.css:6-15}}
||| <
Quatro jeitos de escrever uma **cor**.

Pelo **nome**, em inglês (`tomato`). Em **hexadecimal**: `#` e três pares de 00 a ff, para o vermelho, o verde e o azul.

## O coração do exemplo (2/5)
{{codigo:estilo.css:16-23}}
||| <
`rgb()`: vermelho, verde e azul, de 0 a 255.

`hsl()`: **matiz** (o ângulo no círculo das cores, de 0 a 360), **saturação** (quanto de cor) e **luz**.

## O coração do exemplo (3/5)
{{codigo:estilo.css:25-35}}
||| <
A **imagem de fundo** fica por cima da cor. `repeat` repete a estrela pelo fundo todo, e `background-size` diz o tamanho de cada uma.

A imagem está em `img/estrela.svg`. O caminho do `url()` parte da pasta do `estilo.css`.

## O coração do exemplo (4/5)
{{codigo:estilo.css:37-43}}
||| <
`rgba()`: o 4º número é a **transparência**, de 0 (invisível) a 1 (sem transparência).

Com 0.2, a caixa fica num branco fraco e o céu aparece por trás.

## O coração do exemplo (5/5)
{{codigo:13-17}}
||| <
No HTML, a caixa transparente (`.caixa`) fica **dentro** do céu (`.ceu`).

Por isso as estrelas aparecem atrás dela.

# Exercício
## Parte 1 · Leia as cores
- a) `#ff0000` é qual cor? ___
- b) `rgb(0, 0, 255)` é qual cor? ___
- c) `#000` e `#fff` ___
- d) `hsl(120, 100%, 25%)` é verde claro ou escuro? ___
- e) diferença entre `rgba(0,0,0,0.5)` e `opacity: 0.5` ___
||| <
> [!tip] Lembre
> Em `rgb` e no hexadecimal, a ordem é sempre **vermelho, verde, azul**.

## Parte 2 · Capa de evento
Faça a capa de um evento da escola com:

1. um `header` com imagem de fundo **SVG** sua, cobrindo tudo (`cover`) e sem repetir;
2. uma cor de fundo por baixo da imagem;
3. o título sobre uma faixa `rgba` semitransparente;
4. três parágrafos com a cor escrita de três jeitos diferentes.

# Desafio
## Tons da mesma cor
Faça cinco caixas lado a lado (ou uma embaixo da outra) usando **só** `hsl()`, com o **mesmo** matiz e luz de 20%, 35%, 50%, 65% e 80%.
|||
> [!goal] O que observar
> É assim que se monta uma **paleta**: a mesma cor em vários tons.

{{proxima}}
