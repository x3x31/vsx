---
aula: 22
titulo: Manipulação de conteúdo, atributos e estilos
sub: Depois de achar o elemento, mudar o que ele mostra, os atributos da tag e a aparência.
exemplo: index.html | app.js | estilo.css
roda: sim
tela: 480x290
espera: Feira de Ciências\s+Dia 15 · Rafa\s+Robótica · Química\s+Inscrição: feira\.html
estilo: #titulo color rgb(255, 255, 255); #titulo background-color rgb(46, 52, 119); #lista b | font-weight 700
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Trocar o conteúdo com `textContent` e com `innerHTML`.
2. Ler e mudar **atributos** com `getAttribute` e `setAttribute`.
3. Ler e escrever o **valor** de um campo com `value`.
4. Mudar a aparência com a propriedade **`style`**.

# Explicação
## textContent ou innerHTML?
**`textContent`** trata tudo como **texto**: se você escrever uma tag, ela aparece escrita na tela, com os sinais `<` e `>`.

**`innerHTML`** entende o texto como **HTML**: as tags viram elementos de verdade.

Use `textContent` sempre que for só texto. Ele é mais seguro e mais rápido.
||| >
```javascript
const p = document.querySelector("p");

p.textContent = "<b>Oi</b>";
// mostra: <b>Oi</b>

p.innerHTML = "<b>Oi</b>";
// mostra: Oi, em negrito
```

## Cuidado com o innerHTML
Nunca ponha no `innerHTML` um texto que o **usuário digitou**.

Se ele digitar uma tag com código, o navegador monta e pode até rodar esse código. Esse ataque se chama **injeção de HTML** (ou XSS).

Para mostrar o que o usuário escreveu, use `textContent`.
||| >
```javascript
const nome = prompt("Seu nome?");
const p = document.querySelector("p");

// perigoso: o nome pode ter tags
p.innerHTML = `Oi, ${nome}`;

// seguro: vira só texto
p.textContent = `Oi, ${nome}`;
```

## Atributos: getAttribute e setAttribute
**Atributos** são as informações escritas na tag: `href`, `src`, `alt`, `id`, `placeholder`...

**`getAttribute("nome")`** lê o valor do atributo.

**`setAttribute("nome", "valor")`** muda o valor, ou cria o atributo se ele não existe.
||| >
```javascript
// <img id="foto" src="gato.png">
const foto =
  document.querySelector("#foto");

console.log(foto.getAttribute("src"));
// gato.png

foto.setAttribute("src", "cao.png");
foto.setAttribute("alt", "Um cão");
```

## Atributos como propriedades
Os atributos mais comuns também existem como **propriedades** do elemento: `foto.src`, `link.href`, `foto.alt`, `campo.placeholder`.

É um atalho: `foto.alt = "Um cão"` faz o mesmo que o `setAttribute`.

A propriedade `src` (ou `href`) devolve o endereço **completo**; o `getAttribute`, o que está escrito na tag.
||| >
```javascript
const foto =
  document.querySelector("#foto");

foto.alt = "Um cão";
console.log(foto.alt);   // Um cão

console.log(foto.getAttribute("src"));
// cao.png
```

## O valor de um campo: value
Num **`<input>`**, o que a pessoa digitou fica na propriedade **`value`**, e não no `textContent`.

Ler `campo.value` dá o texto digitado; atribuir muda o que aparece no campo.

O `value` é sempre **texto**: use `Number` para fazer contas.
||| >
```javascript
// <input id="idade">
const campo =
  document.querySelector("#idade");

campo.value = "16";
const n = Number(campo.value);
console.log(n + 1);   // 17
```

## Estilos: a propriedade style
**`elemento.style`** é um objeto com as propriedades do CSS. Atribuir muda o estilo **daquele** elemento.

No JavaScript, o nome com hífen vira **camelCase** (a palavra seguinte começa com maiúscula): `background-color` vira `backgroundColor`.

O valor é sempre um **texto**, com a unidade: `"8px"`, não `8`.
||| >
```javascript
const t =
  document.querySelector("h1");

t.style.color = "white";
t.style.backgroundColor = "navy";
t.style.fontSize = "32px";
t.style.padding = "8px";

// sem unidade não funciona
t.style.padding = 8;
```

## Os nomes no CSS e no JavaScript
| No CSS | No JavaScript |
|---|---|
| `color` | `style.color` |
| `background-color` | `style.backgroundColor` |
| `font-size` | `style.fontSize` |
| `border-radius` | `style.borderRadius` |
| `text-align` | `style.textAlign` |

> [!tip] Muitos estilos de uma vez?
> Na Aula 23, o `classList` troca uma **classe** inteira do CSS, em vez de mudar estilo por estilo.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **textContent** | o conteúdo como texto puro |
| **innerHTML** | o conteúdo como HTML: as tags viram elementos |
| **Injeção de HTML (XSS)** | ataque que põe tags e código na página pelo texto digitado |
| **Atributo** | informação escrita na tag: `href`, `src`, `alt` |
| **getAttribute / setAttribute** | lê / muda um atributo |
| **value** | o texto de um campo `<input>` |
| **style** | objeto com os estilos do elemento |
| **camelCase** | nome sem hífen, com maiúscula a cada palavra: `fontSize` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Conteúdo | o que o elemento mostra
Texto | `textContent` | seguro: tags viram texto ;; HTML | `innerHTML` | tags viram elementos ;; Campo | `value` | o que foi digitado
= Atributos e estilos | a tag e a aparência
Atributo | `getAttribute` · `setAttribute` | ou `foto.src` ;; Estilo | `el.style.color = "red"` | só nesse elemento ;; Nome | camelCase | `backgroundColor`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
innerHTML com texto digitado | risco de injeção | use `textContent` ;; Unidade no estilo | `"8px"` | `8` sozinho não vale ;; value é texto | `"16" + 1` dá `"161"` | use `Number`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

## O coração do exemplo (1/4)
A página começa com textos provisórios: "Título", "Data", um `div` vazio, um link e um campo.

O JavaScript troca tudo isso.
||| >>
{{codigo:9-14}}

## O coração do exemplo (2/4)
O `textContent` troca o título. No `div`, o `innerHTML` monta as tags `<b>` e `<i>`: Robótica em negrito e Química em itálico.
||| >>
{{codigo:app.js:4-14}}

## O coração do exemplo (3/4)
O `setAttribute` troca o `href` do link, e o `getAttribute` lê o valor novo para mostrar.

O `value` escreve "Rafa" no campo e depois lê.
||| >>
{{codigo:app.js:16-27}}

## O coração do exemplo (4/4)
O `style` pinta o título: texto branco, fundo azul e espaço interno. O `backgroundColor` é o `background-color` em camelCase.
||| >>
{{codigo:app.js:29-37}}

# Exercício
## Parte 1 · O que aparece?
Com `<p id="p">Olá</p>` e `<img id="f" src="a.png">`, escreva o que aparece na tela ou no console.

- a) `p.textContent = "<i>oi</i>"` ___
- b) `p.innerHTML = "<i>oi</i>"` ___
- c) `f.getAttribute("src")` ___
- d) `f.setAttribute("src", "b.png")`, depois `f.getAttribute("src")` ___
- e) o nome de `font-weight` no `style` ___
- f) `p.style.margin = 10`: funciona? ___

> [!tip] Dica
> Primeiro descubra se a linha **lê** (mostra um valor) ou **muda** (a tela muda).

## Parte 2 · Cartão de visita
Crie no vsx uma pasta com `index.html` e `app.js`. A página tem um `h1`, um `p`, uma `img` (pode ser sem arquivo) e um `a`, todos com id e vazios.

No `app.js`:

1. ponha seu nome no `h1` e sua turma no `p`;
2. dê à imagem um `alt` e ao link um `href`;
3. mude a cor e o tamanho da fonte do `h1` com `style`.
||| >
```term
Rafa Souza
2º A · Informática
[foto de perfil]
Meu portfólio
```
<p class="muted">O texto que a página mostra (o alt aparece no lugar da imagem que não existe).</p>

# Desafio
## Semáforo de notas
Crie uma página com um campo `<input id="nota">` já preenchido com `value="7.5"` e um parágrafo `situacao`.

No `app.js`, leia a nota do campo e escreva no parágrafo "Aprovado", "Recuperação" ou "Reprovado" (6 ou mais, de 4 a 6, abaixo de 4), com a cor do fundo **verde**, **amarela** ou **vermelha**. Teste também com 5 e 2.

### Antes de entregar, confira
- [ ] Usei `Number` no `value`?
- [ ] Os nomes do `style` estão em camelCase?
||| <
```term
Aprovado
```
<p class="muted">Com 7.5, o fundo fica verde.</p>

{{proxima}}
