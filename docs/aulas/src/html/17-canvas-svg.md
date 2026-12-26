---
aula: 17
titulo: Canvas e SVG
sub: Dois jeitos de desenhar na página: SVG, com formas escritas em tags, e canvas, uma tela em que o JavaScript pinta.
exemplo: desenhos.html
roda: sim
tela: 560x440
espera: ^Desenhos\s+SVG: formas escritas em tags\s+Canvas: desenho feito pelo JavaScript\s*$
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Desenhar formas com **SVG**: `rect`, `circle`, `line`, `text`.
2. Entender o sistema de **coordenadas** (x, y) da tela.
3. Criar um `canvas` e desenhar nele com um pouco de **JavaScript**.
4. Escolher entre SVG e canvas.

# Explicação
## Coordenadas: onde fica cada ponto
Para desenhar, cada ponto tem duas medidas, em **pixels**:

- **x**: a distância da borda **esquerda**;
- **y**: a distância do **topo**: cresce para **baixo**.

O ponto (0, 0) é o canto de **cima à esquerda**.
|||
```scheme
(0, 0) | canto de cima à esquerda -> x cresce | para a direita
v
y cresce | para baixo
```

> [!goal] Diferente da escola
> No gráfico da Matemática, y cresce para cima. Na tela, para **baixo**.

## SVG: desenho em tags
O **SVG** (*Scalable Vector Graphics*, gráfico vetorial escalável) descreve o desenho com **tags**, dentro de `<svg>`.

Aqui: um retângulo azul, um círculo amarelo e uma linha vermelha.
||| >
```html
<svg width="220" height="110">
  <rect x="10" y="10"
        width="70" height="60"
        fill="#4fb3ff"/>
  <circle cx="150" cy="40" r="30"
          fill="#ffe600"/>
  <line x1="10" y1="90"
        x2="210" y2="90"
        stroke="#e8202a"
        stroke-width="4"/>
</svg>
```

## As formas do SVG
Cada forma tem seus atributos de **posição** e **tamanho**, medidos em pixels a partir do canto de cima, à esquerda.

`fill` é a cor de **dentro**; `stroke`, a cor da **borda**.
||| >
| Forma | Atributos |
|---|---|
| `rect` (retângulo) | `x`, `y`, `width`, `height` |
| `circle` (círculo) | `cx`, `cy` (o centro), `r` (o raio) |
| `line` (linha) | `x1`, `y1` → `x2`, `y2` |
| `text` (texto) | `x`, `y` e o texto dentro |

## Vetor: não perde qualidade
**Vetorial** quer dizer que o desenho é feito de **formas** descritas por números. Aumentar 10 vezes só muda as contas: a borda continua **lisa**.

Uma foto (JPG, PNG) é feita de **pixels**: aumentada, fica **quadriculada**.
|||
> [!note] Você já viu SVG
> As imagens das aulas 05 e 14 (`sol.svg`, `capa.svg`) eram SVG em **arquivo** separado, usado no `img`. Aqui, ele está **dentro** do HTML.

> [!tip] Acessível
> `role="img"` e `aria-label="…"` no `svg` fazem o leitor de tela dizer o que o desenho mostra, como o `alt` da imagem.

## Canvas: uma tela para o JavaScript
O `<canvas>` (tela de pintura) cria um **quadro em branco**. Quem desenha é o **JavaScript**, comando por comando.

> [!note] Disciplina de JavaScript
> Aqui é só uma amostra. Animações e jogos no canvas vêm na disciplina de JavaScript.
||| >
```html
<canvas id="quadro"
        width="220" height="110">
</canvas>
<script>
  const pincel = document
    .getElementById("quadro")
    .getContext("2d");
  pincel.fillStyle = "#2e3477";
  pincel.fillRect(10, 10, 70, 60);
</script>
```

## Os comandos do pincel
- `<script>` guarda código **JavaScript** dentro da página.
- `getContext("2d")` pega o **pincel** de duas dimensões.
- `fillStyle` escolhe a cor; `fillRect(x, y, largura, altura)` pinta um retângulo.
||| >
```js
const pincel = document
  .getElementById("quadro")
  .getContext("2d");
pincel.fillStyle = "#2e3477";
pincel.fillRect(10, 10, 70, 60);
```

## SVG ou canvas?
| | SVG | Canvas |
|---|---|---|
| Como desenha | **tags** no HTML | **comandos** em JavaScript |
| Cada forma | é um elemento: dá para mudar depois | vira pixels: para mudar, apaga e pinta de novo |
| Aumentar | não perde qualidade | fica quadriculado |
| Bom para | ícones, logos, gráficos simples, mapas | jogos, animações, edição de fotos, muitos pontos |
| Sem JavaScript | funciona | fica em branco |

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **SVG** | desenho vetorial descrito em tags |
| **Vetorial** | feito de formas e números; aumenta sem perder qualidade |
| **Coordenadas** (x, y) | a posição de um ponto: da esquerda e do topo |
| `rect` / `circle` / `line` / `text` | retângulo / círculo / linha / texto do SVG |
| `fill` / `stroke` | cor de dentro / cor da borda |
| `canvas` | quadro em que o JavaScript pinta |
| `script` | onde fica o código JavaScript na página |
| **Contexto 2d** (`getContext`) | o "pincel" para desenhar no canvas |

# Resumo esquematizado
## A aula em um slide
```scheme
= Desenhar na página | SVG ou canvas
Coordenadas | (0, 0) no canto de cima | y cresce para **baixo** ;; SVG | formas em tags | `rect` `circle` `line` `text` ;; Vetorial | aumenta sem perder qualidade | `fill` dentro, `stroke` borda
Canvas | quadro + JavaScript | `getContext("2d")` ;; Comandos | `fillStyle`, `fillRect`, `arc` | vira pixels ;; Escolha | ícone e logo: SVG | jogo e animação: canvas
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

## O coração do exemplo (1/3)
{{codigo:28-37}}
||| <
O `canvas` é uma área de desenho vazia. O texto de dentro só aparece se o navegador não mostrar canvas.

`getContext("2d")` pega o **pincel** de 2 dimensões.

## O coração do exemplo (2/3)
{{codigo:38-45}}
||| <
`fillStyle`: a cor. `fillRect(x, y, largura, altura)`: um retângulo cheio.

`arc(x, y, raio, início, fim)` faz um arco; de 0 a 2 × π, a volta inteira.

## O coração do exemplo (3/3)
{{codigo:46-51}}
||| <
`fill()` pinta o círculo. `font` e `fillText` escrevem um texto na posição (10, 100).

O canvas desenha **as mesmas formas** do SVG, mas com comandos.

# Exercício
## Parte 1 · Onde fica?
Num `svg` de 200 × 100:

- a) qual o ponto do canto de baixo à direita? ___
- b) `<circle cx="100" cy="50" r="50">`: onde fica e quanto ocupa? ___
- c) `<rect x="0" y="0" width="200" height="10">`: onde aparece? ___
- d) qual atributo pinta só a **borda**? ___
- e) aumentando o desenho 5 vezes, qual fica quadriculado: SVG ou canvas? ___

## Parte 2 · Bandeira em SVG
Desenhe em `bandeira.html`, com SVG, uma bandeira simples de **três faixas** (a da sua escola, de um país ou inventada):

1. um `svg` de 300 × 180;
2. três `rect`, cada um com uma cor;
3. um `circle` ou um `text` no meio;
4. `role="img"` e `aria-label` dizendo o que é.

# Desafio
## Casinha no canvas
Desenhe uma **casinha** no canvas: o corpo (`fillRect`), a porta (outro `fillRect`, de outra cor) e o telhado, um triângulo, como no código ao lado.

{{proxima}}
||| >>
```html
<script>
  const p = document.getElementById("c")
    .getContext("2d");
  p.beginPath();
  p.moveTo(50, 80);  // começa aqui
  p.lineTo(110, 30); // linha até aqui
  p.lineTo(170, 80); // e até aqui
  p.fill(); // pinta o triângulo
</script>
```
