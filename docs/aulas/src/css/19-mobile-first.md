---
aula: 19
titulo: Mobile First
sub: Começar o CSS pelo celular e acrescentar regras para telas maiores com min-width.
exemplo: index.html | estilo.css | img/quadra.svg
roda: sim
tela: 460x300
espera: Tabela\s+Times\s+Final do futsal na sexta, às 15h\.
estilo: .menu flex-direction column; .menu a | min-height 44px; .conteudo img | max-width 100%; .conteudo display block
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar a ideia do **Mobile First**.
2. Escrever o CSS do celular **sem** media query.
3. Acrescentar o layout das telas maiores com `min-width`.
4. Cuidar do toque: áreas de **44px** e imagens que não transbordam.

# Explicação
## O que é Mobile First
**Mobile First** quer dizer "primeiro o celular". Você escreve o CSS pensando na tela **pequena** e depois **acrescenta** o que muda nas telas grandes.

> [!note] Por quê?
> A maioria das pessoas acessa a internet pelo celular. E é mais fácil **acrescentar** colunas do que espremer um layout de computador numa tela pequena.
||| >
```scheme
= Mobile First | do pequeno para o grande
1º | CSS do celular: sem `@media` ;; 2º | `@media (min-width: 700px)`: mais colunas ;; 3º | `@media (min-width: 1000px)`: ajustes finos
```

## Mobile First × Desktop First
| | Mobile First | Desktop First |
|---|---|---|
| Começa por | celular | computador |
| Media query | `min-width` | `max-width` |
| Cada `@media` | **acrescenta** | **desfaz** |
| O celular carrega | só o básico | tudo, e depois desfaz |
|||
> [!goal] A regra de ouro
> No Mobile First, quase todas as media queries são `min-width`. Se você está escrevendo muitas `max-width`, provavelmente começou pelo computador.

> [!note] Desktop
> **Desktop** é o computador de mesa; o termo também vale para o notebook.

## Escrevendo na ordem certa
```css small
.menu {
  display: flex;
  flex-direction: column;
}

@media (min-width: 700px) {
  .menu { flex-direction: row; }
}
```
|||
- O celular usa só a primeira regra: menu em **coluna**.
- Com 700px ou mais, a `@media` **acrescenta** a mudança: menu em **linha**.
- A regra do celular vem **antes**, para a `@media` poder vencer na cascata.

> [!tip] Uma coluna é o padrão
> No celular quase tudo é uma coluna só, e o fluxo normal já faz isso. Muitas vezes o CSS do celular é o mais curto.

## Feito para o dedo
| Cuidado | Como |
|---|---|
| botões e links fáceis de tocar | `min-height: 44px` e `padding` |
| imagem que não transborda | `max-width: 100%;` e `height: auto;` |
| letra legível | pelo menos `1rem` (16px) |
| sem rolar para o lado | nada com largura fixa maior que a tela |
||| <
> [!note] 44px
> É mais ou menos o tamanho da ponta do dedo. Alvos menores fazem a pessoa tocar no link errado.

> [!tip] Hover não existe
> Nada importante pode depender do `:hover`: no celular, ninguém passa o mouse.

## Teste do menor para o maior
1. Abra no celular (ou estreite a janela até ~360px).
2. Confira: nada vaza, tudo dá para tocar.
3. Alargue devagar: onde sobrar espaço demais, crie um `min-width`.
|||
> [!goal] No exemplo
> No celular: menu em coluna, foto do tamanho da tela e texto embaixo. Com 700px ou mais: menu em linha e duas colunas.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Mobile First** | começar o CSS pelo celular e acrescentar para as telas grandes |
| **Desktop First** | começar pelo computador e desfazer para o celular |
| **Desktop** | computador de mesa ou notebook |
| **Alvo de toque** | a área que o dedo precisa acertar |
| `min-width` na `@media` | "a partir desta largura" |
| **Transbordar** | passar da largura da tela e criar rolagem para o lado |

# Resumo esquematizado
## A aula em um slide
```scheme
= Mobile First | celular primeiro
Base | CSS sem `@media` | é o do celular ;; Crescer | `@media (min-width: …)` | acrescenta colunas ;; Ordem | base antes, `@media` depois | cascata
Toque | `min-height: 44px` | ponta do dedo ;; Imagem | `max-width: 100%` | não transborda ;; Sinal de alerta | muitas `max-width` | começou pelo PC
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Gire o celular. Se a tela passar de 700px, a foto e o texto ficam lado a lado.
|||
{{tela}}

## O coração do exemplo (1/5)
{{codigo:estilo.css:1-7}}
||| <
**Mobile first** (primeiro o celular): o CSS de fora da media query é o do celular, e vale sempre.

`box-sizing: border-box` em tudo deixa as contas de largura mais simples.

## O coração do exemplo (2/5)
{{codigo:estilo.css:9-20}}
||| <
No celular, o menu fica em **coluna**.

`min-height: 44px` deixa cada link fácil de tocar com o dedo.

## O coração do exemplo (3/5)
{{codigo:estilo.css:22-27}}
||| <
`max-width: 100%`: a imagem nunca passa da largura da tela.

`height: auto` mantém a proporção da imagem.

## O coração do exemplo (4/5)
{{codigo:estilo.css:29-38}}
||| <
Depois, a tela larga **ganha** o que cabe: o menu em linha e o conteúdo em duas colunas (2fr e 1fr).

## O coração do exemplo (5/5)
{{codigo:13-22}}
||| <<
O mesmo HTML serve para as duas telas: só o CSS muda.

Na tela larga, a imagem e o texto ficam lado a lado.

# Exercício
## Parte 1 · Mobile First ou não?
- a) o CSS começa com `@media (max-width: 600px)`. É Mobile First? ___
- b) onde fica a regra de 1 coluna no Mobile First? ___
- c) qual condição usar para 3 colunas no computador? ___
- d) altura mínima boa para um botão ___
- e) por que a `@media` vem depois da regra base? ___

## Parte 2 · Reescreva em Mobile First
```css small
.cards {
  display: grid;
  grid-template-columns:
    repeat(3, 1fr);
}
@media (max-width: 600px) {
  .cards {
    grid-template-columns: 1fr;
  }
}
```
|||
Reescreva o CSS ao lado em **Mobile First** e acrescente:

1. 2 colunas a partir de `600px`;
2. 3 colunas a partir de `900px`;
3. botões com `min-height: 44px`;
4. imagens com `max-width: 100%`.

# Desafio
## Menu que abre e fecha
No celular, esconda os links do menu e mostre um botão ☰. Use um `<input type="checkbox">` com `<label>` e o seletor `:checked ~ nav` para abrir. A partir de `700px`, o botão some e os links ficam sempre à mostra.
|||
> [!tip] Dica
> O `input` fica escondido com `display: none`; o `label for` continua marcando a caixinha.

{{proxima}}
