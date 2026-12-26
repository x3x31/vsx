---
aula: 15
titulo: Iframe e incorporação de conteúdo
sub: O iframe mostra outra página dentro da sua: uma página do seu site, um mapa ou um vídeo de outro site.
exemplo: index.html | cardapio.html
roda: sim
tela: 500x340
espera: ^Mural da escola\s*$
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Mostrar outra página dentro da sua com `iframe`.
2. Usar os atributos `src`, `title`, `width`, `height` e `srcdoc`.
3. **Incorporar** um mapa ou um vídeo de outro site.
4. Saber quando um site **não deixa** ser incorporado e por quê.

# Explicação
## Uma página dentro da página
O `<iframe>` (*inline frame*, quadro em linha) abre uma **janela** na sua página e mostra **outro documento HTML** dentro dela.

```html small
<iframe src="cardapio.html"
        title="Cardápio da
        semana"
        width="320"
          height="140"></iframe>
```
|||
```scheme
= Sua página
Texto e imagens | o seu conteúdo
iframe | uma **janela** com outra página: do seu site ou de outro
```

> [!note] Cada um no seu quadrado
> A página de dentro tem o **seu próprio** HTML, CSS e JavaScript. Ela não herda o estilo da página de fora.

## Os atributos
| Atributo | Faz |
|---|---|
| `src` | o endereço da página de dentro (relativo ou absoluto) |
| `title` | **descreve** o quadro para o leitor de tela; sempre use |
| `width` / `height` | o tamanho da janela, em pixels |
| `srcdoc` | o HTML escrito **direto** no atributo, sem outro arquivo |
| `loading="lazy"` | só carrega quando a pessoa **rola** até ele |
| `allowfullscreen` | deixa o conteúdo abrir em **tela cheia** (vídeos) |

> [!tip] O title
> Sem `title`, o leitor de tela diz só "quadro". Com ele: "Cardápio da semana, quadro".

## Página do seu site
Um `iframe` com endereço **relativo** mostra outra página da mesma pasta:

```html
<iframe src="cardapio.html"
  title="Cardápio da semana">
</iframe>
```
|||
Bom para um trecho que aparece em **várias** páginas e muda sempre (como o cardápio): muda num arquivo só.

> [!goal] srcdoc
> Para um pedaço pequeno, o HTML vai no próprio atributo: `srcdoc="<p>Aviso</p>"`. As aspas de dentro não podem ser as mesmas de fora.

## Incorporar de outro site
**Incorporar** (*embed*) é mostrar na sua página um conteúdo de **outro site**. Mapas e plataformas de vídeo dão o código pronto:

- no **OpenStreetMap**: Compartilhar › HTML;
- no **YouTube**: Compartilhar › Incorporar.
||| >
```html
<iframe
  src="https://www.openstreetmap.org/
export/embed.html?bbox=…"
  title="Mapa da escola"
  width="320" height="200">
</iframe>
```

> [!note] No vsx
> O mapa abre dentro do vsx. Vídeos do YouTube podem **não tocar** dentro do Executar, que isola a página do aluno. Teste abrindo o arquivo direto no navegador.

## Quando o site não deixa
Muitos sites **proíbem** aparecer dentro de outra página: bancos, redes sociais, o Google. O quadro fica **em branco** ou com uma mensagem de recusa.

Isso protege contra o **clickjacking**: um site falso mostra o verdadeiro dentro dele, escondido, e engana a pessoa para clicar onde não queria.
|||
> [!goal] Só o que é feito para isso
> Incorpore conteúdo que o site **oferece** para incorporar (o botão Incorporar). O resto vai num **link** comum.

> [!tip] Cuidado com o peso
> Cada `iframe` é uma página inteira a mais para baixar. Use `loading="lazy"` nos que ficam lá embaixo.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `iframe` | janela que mostra outra página dentro da sua |
| **Incorporar** (embed) | mostrar conteúdo de outro site na sua página |
| `src` / `srcdoc` | endereço da página de dentro / HTML escrito no atributo |
| `title` | descreve o quadro para o leitor de tela |
| `loading="lazy"` | carrega só quando a pessoa rola até ele |
| `allowfullscreen` | permite tela cheia no conteúdo de dentro |
| **Clickjacking** | golpe de esconder um site dentro de outro para enganar cliques |

# Resumo esquematizado
## A aula em um slide
```scheme
= `<iframe>` | uma página dentro da outra
Do seu site | `src="cardapio.html"` | muda num arquivo só ;; Pequeno | `srcdoc="<p>…</p>"` | sem outro arquivo ;; De outro site | mapa, vídeo | código pronto do botão Incorporar
Sempre | `title` | o leitor de tela diz o que é ;; Peso | `loading="lazy"` | uma página a mais para baixar ;; Recusa | bancos, redes sociais | proteção contra clickjacking
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] O mapa
> Com internet, o terceiro quadro mostra o mapa. Arraste e use o **+** e o **−**.
|||
{{tela}}

## O coração do exemplo (1/2)
{{codigo:13-17}}
||| <
`iframe`: uma página **dentro** da página. `src` é a página de dentro; `title` diz o que ela é, para o leitor de tela.

A página de dentro, `cardapio.html`, é uma página completa. Abra no editor: ela tem o seu próprio `head` e `body`.

## O coração do exemplo (2/2)
{{codigo:19-25}}
||| <
`srcdoc`: o HTML escrito direto no atributo, sem outro arquivo.

Serve para um trecho pequeno, como este aviso.

# Exercício
## Parte 1 · Certo ou errado?
- a) `<iframe src="pagina.html"></iframe>` (sem `title`) ___
- b) `<iframe srcdoc="<p class="aviso">Oi</p>">` ___
- c) o CSS da página de fora muda as cores da página de dentro ___
- d) dá para incorporar a página do seu banco no site da turma ___
- e) `loading="lazy"` deixa a página inicial mais rápida ___

## Parte 2 · Página da escola
Crie a pasta **Escola** com duas páginas:

1. `horario.html`: uma tabela pequena com o horário de um dia;
2. `index.html`: `h1` com o nome da escola, um `iframe` com o `horario.html` (com `title`, `width` e `height`) e outro `iframe` com o **mapa** da sua cidade, copiado do OpenStreetMap (Compartilhar › HTML).
|||
> [!tip] Confira
> Mude uma aula no `horario.html` e execute o `index.html`: a mudança aparece no quadro, sem mexer no `index.html`.

# Desafio
## Avisos com srcdoc
Faça um `iframe` com `srcdoc` que mostre um aviso com **título e lista**: um `h3` **Lembretes** e uma `ul` com 3 itens.
|||
> [!goal] O que observar
> Use aspas **duplas** no `srcdoc` e **simples** dentro dele, se precisar de atributos. Escrever muito HTML no atributo fica difícil de ler: aí vale um arquivo separado.

{{proxima}}
