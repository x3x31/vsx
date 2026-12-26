---
aula: 14
titulo: Áudio e vídeo
sub: Os elementos audio, video, source e track tocam mídia direto na página, com controles, capa e legendas. Precisa de internet.
exemplo: midia.html | legendas.vtt | capa.svg
roda: sim
tela: 520x320
espera: ^Áudio e vídeo\s+Vídeo\s+Áudio\s*$
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Pôr um **vídeo** na página com `video` e os botões com `controls`.
2. Tocar **áudio** com `audio`.
3. Oferecer **formatos** diferentes com `source`.
4. Dar **capa** com `poster` e **legendas** com `track`.

# Explicação
## Mídia sem programa extra
Antes do HTML5, vídeo na web precisava de um **plugin** (um programa a mais no navegador). Hoje, duas tags fazem tudo:

| Tag | Toca |
|---|---|
| `<video>` | vídeo, com imagem e som |
| `<audio>` | só som: música, podcast, efeito |

> [!note] Precisa de internet
> Os arquivos de mídia do exemplo estão num site da internet, com licença **CC0** (livre para usar). Sem internet, os players aparecem, mas não tocam.
|||
```scheme
= `<video>` e `<audio>` | o navegador toca sozinho
controls | os botões: tocar, pausar, volume ;; source | o arquivo, em mais de um formato
poster | a capa do vídeo ;; track | as legendas
```

## O vídeo
```html
<video controls width="320"
       poster="capa.svg"
       src="https://…/flower.mp4">
  Seu navegador não mostra vídeo.
</video>
```
||| <
> [!tip] O texto de dentro
> O texto entre `<video>` e `</video>` só aparece num navegador que **não** toca vídeo.

Os atributos ficam na tag de abertura: a tabela a seguir mostra os principais.

## Atributos do vídeo {.compact}
Sem `controls`, não há botões: a pessoa não consegue tocar o vídeo.

Os navegadores só deixam tocar sozinho (`autoplay`) quando o vídeo começa **sem som** (`muted`): assim ninguém leva susto.
||| >
| Atributo | Faz |
|---|---|
| `controls` | mostra os **botões** (sem ele, não há como tocar) |
| `width` / `height` | o tamanho na tela |
| `poster` | a **capa**, antes de tocar |
| `autoplay` | toca sozinho (os navegadores só deixam **sem som**) |
| `muted` | começa **sem som** |
| `loop` | recomeça ao terminar |

## Vários formatos: source
Nem todo navegador toca todo formato. Com `<source>`, você oferece **opções**, e o navegador usa a **primeira** que conseguir:

```html small
<video controls>
  <source src="flor.webm"
          type="video/webm">
  <source src="flor.mp4"
          type="video/mp4">
</video>
```
|||
| Formato | Tipo (`type`) |
|---|---|
| MP4 | `video/mp4` |
| WebM | `video/webm` |
| MP3 | `audio/mpeg` |
| OGG | `audio/ogg` |

> [!note] O type
> É o **tipo MIME**: o nome oficial do formato. Com ele, o navegador pula o arquivo que não sabe tocar sem baixar.

## O áudio
```html small
<audio controls
       src="https://…/t-rex-roar.mp3">
  Seu navegador não toca áudio.
</audio>
```

O `audio` tem os mesmos atributos do vídeo (menos `poster`, `width` e `height`): `controls`, `autoplay`, `muted`, `loop` e os `source`.
||| <<
> [!goal] Não toque sozinho
> Som que começa sem a pessoa pedir assusta e atrapalha quem usa leitor de tela. Os navegadores **bloqueiam** `autoplay` com som. Deixe a pessoa apertar o play.

## Legendas: track
O `<track>` liga um arquivo de **legendas** ao vídeo. Ele fica **dentro** do `<video>`.

O arquivo é **texto**, no formato **WebVTT** (`.vtt`).
||| >
```html
<track src="legendas.vtt"
       kind="subtitles"
       srclang="pt"
       label="Português" default>
```

## O arquivo de legendas
- Cada bloco: **início --> fim** e o texto.
- `kind="subtitles"`: legenda; `srclang`: o idioma; `default`: já vem ligada.

> [!tip] Acessibilidade
> Legendas ajudam quem é **surdo** e quem está num lugar barulhento.
|||
{{codigo:legendas.vtt}}

## Direitos e peso
- Use só mídia **sua** ou com **licença** que permita (CC0, Creative Commons). Vídeo e música de outras pessoas têm **direitos autorais**.
- Vídeo é **pesado**. Para vídeos longos, publique numa plataforma de vídeo e **incorpore** na página (próxima aula, com `iframe`).
|||
> [!note] No vsx
> Os Exemplos do vsx baixam só arquivos de **texto**. Por isso o vídeo e o áudio vêm da internet, e a capa (`capa.svg`) e as legendas (`legendas.vtt`) vêm na pasta.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `video` / `audio` | tocam vídeo / som na página |
| `controls` | mostra os botões de tocar, pausar e volume |
| `source` | um arquivo de mídia; o navegador usa o primeiro que toca |
| **Tipo MIME** | o nome oficial do formato: `video/mp4` |
| `poster` | a capa do vídeo antes de tocar |
| `autoplay` / `muted` / `loop` | toca sozinho / sem som / repete |
| `track` / **WebVTT** | legendas / o formato de texto das legendas (`.vtt`) |
| **Licença CC0** | o autor liberou o uso para qualquer um |
| **Plugin** | programa a mais no navegador; não é mais preciso |

# Resumo esquematizado
## A aula em um slide
```scheme
= Mídia no HTML5 | `video` e `audio`, sem plugin
`controls` | os botões | sem ele, não toca ;; `source` + `type` | vários formatos | o primeiro que funcionar ;; `poster` | a capa | imagem antes do play
`track` | legendas `.vtt` | acessibilidade ;; `autoplay` | só com `muted` | não assuste ninguém ;; Cuidado | direitos autorais | vídeo pesado: incorpore
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

> [!tip] Experimente
> Toque no vídeo: a legenda aparece embaixo.

## O coração do exemplo (1/2)
```html
<video controls width="320" poster="capa.svg">
  <source src="https://…/cc0-videos/flower.webm"
          type="video/webm">
  <source src="https://…/cc0-videos/flower.mp4"
          type="video/mp4">
```

O navegador tenta o **WebM**; se não conseguir, usa o **MP4**. No arquivo, o `…` é o endereço completo: `interactive-examples.mdn.mozilla.net/media`, um site com vídeos livres.

## O coração do exemplo (2/2)
{{codigo:24-31}}
||| <
O `track` liga as **legendas**, um arquivo de texto (`.vtt`). `default` as deixa ligadas.

A capa (`capa.svg`) e as legendas (`legendas.vtt`) vêm na pasta do exemplo: abra as duas no editor.

# Exercício
## Parte 1 · Verdadeiro ou falso?
- a) sem `controls`, o vídeo aparece, mas a pessoa não tem como tocar ___
- b) com dois `source`, o navegador toca os dois, um depois do outro ___
- c) `autoplay` com som funciona em qualquer navegador ___
- d) o texto dentro de `<audio>` aparece embaixo do player ___
- e) o arquivo de legenda é um arquivo de texto ___
- f) qualquer música da internet pode ser usada no site da escola ___

## Parte 2 · Podcast da turma
Crie `podcast.html` com:

1. `h1` **Podcast da turma** e um parágrafo sobre o episódio;
2. um `audio` com `controls`, usando o som do exemplo (o endereço do `t-rex-roar.mp3`);
3. um texto para navegador que não toca áudio;
4. um parágrafo com a **transcrição** (o texto do que é dito), para quem não pode ouvir.

# Desafio
## Legenda em dois idiomas
No vídeo do exemplo, acrescente um **segundo** `track`, em **inglês**:

1. crie `subtitles.vtt` com as duas falas traduzidas;
2. use `srclang="en"` e `label="English"`;
3. só o português continua com `default`.
|||
> [!goal] O que observar
> No menu do player (⋮ ou CC), aparecem as duas legendas para escolher.

{{proxima}}
