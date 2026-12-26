---
aula: 18
titulo: Media queries e design responsivo
sub: A mesma página bem arrumada no celular, no tablet e no computador, com a tag viewport e regras @media.
exemplo: index.html | estilo.css
roda: sim
tela: 440x250
espera: Olimpíada de Matemática\s+Inscrições até maio\s+Prova em junho\s+Resultado em agosto
estilo: .cartoes grid-template-columns 424px; .topo::after content " · tela estreita"
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **design responsivo**.
2. Usar a tag **viewport** no HTML.
3. Escrever **media queries** com `min-width` e `max-width`.
4. Escolher **pontos de quebra** e testar a página em várias telas.

# Explicação
## Design responsivo
Um site **responsivo** se **adapta** ao tamanho da tela: no celular, uma coluna; no computador, várias.

São três ingredientes:

1. a tag **viewport** no HTML;
2. medidas **relativas** (`%`, `fr`, `rem`);
3. **media queries** para mudar o que for preciso.
||| >
```scheme
= Uma página | três telas
Celular | 1 coluna, menu recolhido ;; Tablet | 2 colunas ;; Computador | 3 colunas, menu aberto
```

> [!note] Responsivo
> Vem de "responder": a página **responde** ao tamanho da tela.

## A tag viewport
```html small
<meta name="viewport"
  content="width=device-width,
           initial-scale=1">
```

- `width=device-width`: a página tem a **largura do aparelho**.
- `initial-scale=1`: começa **sem zoom**.
||| <
> [!tip] Sem ela, nada funciona
> Sem a tag, o celular finge ter uns 980px de largura e mostra a página do computador **miniaturizada**. As media queries de celular nunca disparam.

Todos os exemplos destas aulas já trazem essa linha no `head`.

## @media: regras com condição
```css small
@media (min-width: 600px) {
  .cartoes {
    grid-template-columns:
      repeat(3, 1fr);
  }
}
```

As regras **dentro** das chaves só valem quando a condição é verdadeira.
||| >
| Condição | Vale quando |
|---|---|
| `(min-width: 600px)` | **600px ou mais** |
| `(max-width: 599px)` | **até 599px** |
| `(orientation: landscape)` | tela **deitada** |
| `(prefers-color-scheme: dark)` | **modo escuro** ligado |

## Pontos de quebra
**Ponto de quebra** (*breakpoint*) é a largura em que o layout **muda**.

| Largura | Aparelho comum |
|---|---|
| até 599px | celular |
| 600px a 899px | tablet, celular deitado |
| 900px ou mais | computador |
||| <
> [!goal] Quebre onde o conteúdo pede
> Não existe número mágico. Estique a janela devagar: onde o layout ficar feio, ali é um ponto de quebra.

> [!note] A cascata vale
> A media query não aumenta a especificidade: ela precisa vir **depois** da regra que muda.

## Testar em várias telas
- **No vsx**: gire o celular. Deitado, a tela fica mais larga.
- **No computador**: estreite e alargue a janela do navegador.
- **Inspecionar**: o botão de **modo dispositivo** (ícone de celular) simula vários aparelhos.
||| >
> [!tip] Imagens responsivas
> `img { max-width: 100%; height: auto; }` faz a imagem nunca passar da largura da caixa.

> [!note] No exemplo
> Na foto, a tela é estreita: uma coluna e o aviso "tela estreita". Com 600px ou mais, viram três colunas.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Responsivo** | que se adapta ao tamanho da tela |
| **Viewport** | a área visível; a tag `meta viewport` ajusta a largura |
| **Media query** | regra `@media` que só vale numa condição |
| `min-width` | largura mínima: "a partir de" |
| `max-width` | largura máxima: "até" |
| **Ponto de quebra** | largura em que o layout muda |
| `orientation` | tela em pé (`portrait`) ou deitada (`landscape`) |
| `prefers-color-scheme` | se o aparelho está no modo claro ou escuro |

# Resumo esquematizado
## A aula em um slide
```scheme
= Responsivo | a página se adapta
Viewport | `width=device-width` | sem ela, nada funciona ;; Medidas relativas | `%` `fr` `rem` | crescem e encolhem ;; `@media` | regras com condição | `(min-width: 600px)`
Pontos de quebra | onde o layout muda | ~600 e ~900px ;; Ordem | a `@media` vem depois | cascata ;; Imagem | `max-width: 100%` | nunca transborda
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Gire o celular: se a tela deitada passar de 600px, os cartões viram 3 colunas.
|||
{{tela}}

## O coração do exemplo (1/4)
{{codigo:estilo.css:6-13}}
||| <
O topo tem um `::after` que escreve *tela estreita*.

É o valor de sempre, sem media query.

## O coração do exemplo (2/4)
{{codigo:estilo.css:15-25}}
||| <
Na tela estreita, os cartões ficam em **uma coluna** (`1fr`), um embaixo do outro.

## O coração do exemplo (3/4)
{{codigo:estilo.css:27-36}}
||| <
`@media (min-width: 600px)`: as regras de dentro só valem com a tela **a partir de** 600px.

Aí os cartões viram três colunas, e o topo passa a dizer *tela larga*.

## O coração do exemplo (4/4)
{{codigo:4-8}}
||| <
A meta `viewport` é essencial no celular: sem ela, o navegador finge uma tela larga e a media query não funciona.

O `::after` do topo mostra qual regra está valendo: "tela estreita" ou "tela larga".

# Exercício
## Parte 1 · Quando vale?
Numa tela de **700px**, quais valem?

- a) `@media (min-width: 600px)` ___
- b) `@media (max-width: 600px)` ___
- c) `@media (min-width: 900px)` ___
- d) `(min-width: 600px) and (max-width: 899px)` ___
|||
- e) a regra `p { color: red }` vem **depois** de `@media (min-width: 600px) { p { color: blue } }`. Que cor em 700px? ___

> [!tip] Lembre
> A media query não deixa a regra mais forte.

## Parte 2 · Cardápio responsivo
Faça um cardápio com 6 pratos que tenha:

1. 1 coluna no celular;
2. 2 colunas a partir de `600px`;
3. 3 colunas a partir de `900px`;
4. o título menor no celular e maior no computador.

# Desafio
## Modo escuro
Use `@media (prefers-color-scheme: dark)` para deixar a página com fundo escuro e letra clara quando o aparelho estiver no modo escuro. Ligue e desligue o modo escuro do celular para testar.
||| <
> [!goal] O que observar
> O site segue a escolha da pessoa, sem botão nenhum.

{{proxima}}
