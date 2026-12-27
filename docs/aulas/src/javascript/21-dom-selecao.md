---
aula: 21
titulo: Introdução ao DOM e seleção de elementos
sub: Como o JavaScript enxerga a página e encontra os elementos que vai ler ou mudar.
exemplo: index.html | app.js | estilo.css
roda: sim
tela: 480x290
espera: Mural da turma\s+Prova: sexta\s+Feira dia 15\s+Trazer jaleco\s+Mural da turma: 3 avisos · 1º: Prova: sexta
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é o **DOM**.
2. Ligar um arquivo JavaScript à página com `<script>`.
3. Selecionar elementos com `getElementById`, `querySelector` e `querySelectorAll`.
4. Ler e escrever o texto de um elemento com `textContent`.

# Explicação
## O que é o DOM
Quando o navegador abre uma página, ele transforma o HTML numa **árvore de objetos**: cada tag vira um objeto, com os filhos dentro dele.

Essa árvore se chama **DOM** (Document Object Model, modelo de objetos do documento).

O JavaScript não mexe no arquivo HTML: ele mexe no **DOM**, e a página muda na hora.
||| >
```term
document
 └─ html
     ├─ head
     │   └─ title
     └─ body
         ├─ h1  "Mural da turma"
         ├─ ul
         │   ├─ li  "Prova: sexta"
         │   └─ li  "Feira dia 15"
         └─ p   "..."
```

## Ligar o JavaScript à página
A tag **`<script src="app.js">`** carrega o arquivo JavaScript na página.

Coloque o `<script>` no **fim do `<body>`**: assim, quando o código roda, os elementos de cima já existem.

Com o script no `<head>`, o código roda antes de a página existir e não acha nada.
||| >
```html
<body>
  <h1 id="titulo">Mural</h1>
  <p id="resumo">...</p>

  <!-- sempre por último -->
  <script src="app.js"></script>
</body>
```

## O objeto document
**`document`** é o objeto que representa a **página inteira**: a raiz da árvore.

Todos os jeitos de achar um elemento começam nele: `document.getElementById(...)`, `document.querySelector(...)`.

O elemento encontrado também é um **objeto**, com propriedades e métodos.
||| >
```javascript
console.log(document.title);
// o texto da tag <title>

const corpo = document.body;
// o <body> da página
```

## getElementById: pelo id
**`getElementById`** devolve o elemento com o **id** que vai entre os parênteses, em texto.

O id vai **sem** a cerquilha (`#`): aqui o método já sabe que é um id.

Se nenhum elemento tem o id, devolve **`null`**: "nada".
||| >
```javascript
// <h1 id="titulo">Mural</h1>
const t =
  document.getElementById("titulo");
console.log(t.textContent);  // Mural

const x =
  document.getElementById("nada");
console.log(x);   // null
```

## querySelector: pelo seletor do CSS
**`querySelector`** recebe um seletor com as **mesmas regras do CSS**: `#id`, `.classe`, `tag`, `nav a`...

Devolve o **primeiro** elemento que combina, ou `null`.

É o jeito mais usado, porque serve para tudo.
||| >
```javascript
const t =
  document.querySelector("#t");
const a =
  document.querySelector(".a");
const p =
  document.querySelector("p");
const link =
  document.querySelector("nav a");
```

## querySelectorAll: todos
**`querySelectorAll`** devolve **todos** os elementos que combinam com o seletor, numa lista chamada **NodeList**.

A NodeList tem `length`, posições (`[0]`) e `forEach`, mas **não** tem `map` nem `filter`. Para usá-los, transforme em array com o spread: `[...lista]`.
||| >>
```javascript
const avisos =
  document.querySelectorAll(".aviso");

console.log(avisos.length);   // 3
console.log(avisos[0].textContent);

avisos.forEach((li) => {
  console.log(li.textContent);
});
```

## Ler e escrever o texto: textContent
**`textContent`** é o texto que está dentro do elemento.

**Ler**: `elemento.textContent` devolve o texto.

**Escrever**: atribuir um texto troca o conteúdo do elemento, e a página muda na hora.
||| >
```javascript
const p =
  document.querySelector("#resumo");

console.log(p.textContent);   // ...

p.textContent = "3 avisos hoje";
// a página mostra o texto novo
```

## Qual usar?
| Método | Acha | Devolve |
|---|---|---|
| `getElementById("x")` | o elemento de id `x` | um elemento ou `null` |
| `querySelector("sel")` | o **primeiro** que combina | um elemento ou `null` |
| `querySelectorAll("sel")` | **todos** que combinam | uma NodeList (pode ser vazia) |

> [!tip] Se der "Cannot read properties of null"
> O seletor não achou nada: confira o nome do id ou da classe, e se o `<script>` está no fim do `<body>`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **DOM** | a árvore de objetos que o navegador monta a partir do HTML |
| **document** | o objeto da página inteira, raiz do DOM |
| **Elemento** | cada tag da página, vista como objeto no DOM |
| **Selecionar** | encontrar um elemento para ler ou mudar |
| **getElementById** | acha o elemento pelo id |
| **querySelector / All** | acha o primeiro / todos pelo seletor do CSS |
| **NodeList** | a lista que o `querySelectorAll` devolve |
| **null** | "nada": o seletor não achou elemento |
| **textContent** | o texto de dentro do elemento |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= DOM | a página como árvore de objetos
Ligar | `<script src="app.js">` | no fim do `<body>` ;; Raiz | `document` | a página inteira ;; Texto | `textContent` | ler e escrever
= Selecionar | achar o elemento
Pelo id | `getElementById` | o nome, sem `#` ;; Pelo seletor | `querySelector` | o primeiro ;; Todos | `querySelectorAll` | uma NodeList
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
`null` | o seletor não achou | confira o nome ;; Script no head | roda antes da página | ponha no fim do body ;; `#` no getElementById | `getElementById("#x")` não acha | só o nome
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

## O coração do exemplo (1/3)
O HTML tem um título com **id**, três itens com a **classe** `aviso` e um parágrafo vazio para o resumo.

O `<script>` vem por último.
||| >>
{{codigo:9-16}}

## O coração do exemplo (2/3)
`getElementById` acha o título; `querySelector` acha o primeiro aviso; `querySelectorAll` acha os três.
||| >>
{{codigo:app.js:4-14}}

## O coração do exemplo (3/3)
O `textContent` lê os textos e o `length` conta os avisos.

Atribuir um texto ao `textContent` do parágrafo muda a página: o "..." vira o resumo.
||| >>
{{codigo:app.js:16-26}}

# Exercício
## Parte 1 · O que cada linha acha? (1/2)
Com o HTML ao lado, escreva o que cada linha devolve. Todas começam com `document.`

- a) `getElementById("menu")` ___
- b) `querySelector(".item")` ___
- c) `querySelectorAll(".item")`\
`.length` ___
|||
```html
<ul id="menu">
  <li class="item">Início</li>
  <li class="item">Notas</li>
  <li>Sair</li>
</ul>
<p id="aviso">Bem-vindo</p>
```

## Parte 1 · O que cada linha acha? (2/2)
O mesmo HTML, outras três linhas.

- d) `querySelector("#rodape")` ___
- e) `querySelector("li")`\
`.textContent` ___
- f) `getElementById("#menu")` ___
|||
```html
<ul id="menu">
  <li class="item">Início</li>
  <li class="item">Notas</li>
  <li>Sair</li>
</ul>
<p id="aviso">Bem-vindo</p>
```

## Parte 2 · Placar do jogo
Crie no vsx uma pasta com `index.html` e `app.js`. A página tem um título "Placar", dois parágrafos com os ids `casa` e `visitante` (com os gols, por exemplo 2 e 1) e um parágrafo `resultado` vazio.

No `app.js`, selecione os elementos, **leia** os gols com `textContent` e `Number`, e **escreva** no `resultado` quem está vencendo.
||| >
```term
Placar
2
1
Casa vencendo por 2 a 1
```
<p class="muted">O que a página mostra.</p>

# Desafio
## Contar as tarefas feitas
Crie uma página com uma lista de **cinco** tarefas em `<li>`, algumas com a classe `feita`, e um parágrafo `status`.

No `app.js`, use `querySelectorAll` para contar **todas** as tarefas e as **feitas**, e escreva no `status` as feitas, quantas faltam e o texto da **primeira** tarefa que falta.

### Antes de entregar, confira
- [ ] O `<script>` está no fim do `<body>`?
- [ ] Usei `li:not(.feita)` para as que faltam?
||| <
```term
Feitas: 2 de 5
Faltam: 3
Próxima: Ler o livro
```

{{proxima}}
