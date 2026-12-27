---
aula: 24
titulo: Criação, inserção e remoção de elementos
sub: Montar partes da página pelo JavaScript: criar tags novas, colocar no lugar certo e tirar o que sobra.
exemplo: index.html | app.js | estilo.css
roda: sim
tela: 480x290
espera: Materiais da oficina\s+Óculos de proteção\s+Cola quente\s+Papelão\s+Tesoura\s+Total: 4 itens
estilo: li:nth-child(1) font-weight 700; li:nth-child(2) color rgb(10, 122, 61)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar um elemento novo com `createElement`.
2. Inserir com `append`, `prepend`, `before` e `after`.
3. Remover um elemento com `remove`.
4. Montar uma lista na página a partir de um **array**.

# Explicação
## Os três passos
Para pôr um elemento novo na página, são sempre três passos:

1. **criar** a tag com `createElement`;
2. **preencher**: texto, classes, atributos;
3. **inserir** dentro de um elemento que já está na página.

Enquanto não é inserido, o elemento existe só na memória e não aparece.
||| >>
```javascript
const lista =
  document.querySelector("ul");

// 1. criar
const li = document.createElement("li");
// 2. preencher
li.textContent = "Caderno";
li.classList.add("novo");
// 3. inserir
lista.append(li);
```

## createElement
**`document.createElement`** cria um elemento da tag pedida entre os parênteses: `"li"`, `"p"`, `"img"`, `"button"`...

O nome vai **sem** os sinais `<` e `>`.

O elemento novo é um objeto como os que você seleciona: tem `textContent`, `classList`, `style`, `setAttribute`.
||| >
```javascript
const foto =
  document.createElement("img");
foto.src = "logo.png";
foto.alt = "Logo da escola";

const btn =
  document.createElement("button");
btn.textContent = "Enviar";
```

## append e prepend: dentro
**`pai.append(filho)`** coloca o filho **dentro** do pai, no **fim**.

**`pai.prepend(filho)`** coloca dentro, no **começo**.

Os dois aceitam vários elementos e também texto: `p.append("oi")`.
||| >
```term
<ul>   ← pai.prepend(a) entra aqui
  <li>Já existia</li>
       ← pai.append(b) entra aqui
</ul>
```

## before e after: ao lado
**`el.before(novo)`** coloca o novo **antes** do elemento, como irmão: no mesmo nível, fora dele.

**`el.after(novo)`** coloca **depois**.

Use para pôr um aviso logo depois de um título, ou um parágrafo depois de uma lista.
||| >>
```javascript
const h1 = document.querySelector("h1");

const p = document.createElement("p");
p.textContent = "Atualizado hoje";
h1.after(p);
// <h1>...</h1>
// <p>Atualizado hoje</p>
```

## remove: tirar da página
**`el.remove()`** tira o elemento da página, com tudo o que tem dentro.

Para **esvaziar** um elemento (tirar todos os filhos e manter o pai), atribua um texto vazio: `lista.textContent = ""`.

**`children`** é a lista dos elementos filhos; `children.length` conta quantos são.
||| >>
```javascript
const aviso =
  document.querySelector("#aviso");
aviso.remove();

const ul = document.querySelector("ul");
console.log(ul.children.length);
ul.textContent = "";   // esvazia
console.log(ul.children.length); // 0
```

## Do array para a página
O uso mais comum: os dados estão num **array**, e cada item vira um elemento.

O **`forEach`** passa pelo array; para cada item, os três passos: criar, preencher, inserir.

Se o array mudar, é só limpar a lista e montar de novo.
||| >>
```javascript
const nomes = ["Ana", "Bia", "Caio"];
const ul = document.querySelector("ul");

nomes.forEach((nome) => {
  const li =
    document.createElement("li");
  li.textContent = nome;
  ul.append(li);
});
```

## innerHTML ou createElement?
O `innerHTML` da Aula 22 também cria elementos, escrevendo as tags num texto.

| | `createElement` | `innerHTML` |
|---|---|---|
| Como | um objeto por vez | o HTML num texto |
| Texto digitado | seguro, com `textContent` | risco de injeção |
| Fica bom para | listas a partir de dados | um pedaço fixo de HTML |
| O que já existia | continua | é apagado e refeito |

> [!tip] Regra prática
> Dados do usuário ou de um array: `createElement` + `textContent`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **createElement** | cria um elemento novo, ainda fora da página |
| **append / prepend** | põe dentro do pai, no fim / no começo |
| **before / after** | põe ao lado, antes / depois |
| **remove** | tira o elemento da página |
| **Pai / filho** | o elemento de fora / o de dentro |
| **Irmão** | elemento no mesmo nível, com o mesmo pai |
| **children** | a lista dos elementos filhos |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Criar | três passos
Criar | `createElement("li")` | sem `<` e `>` ;; Preencher | `textContent` · `classList` | e atributos ;; Inserir | sem isso, não aparece | `append`
= Onde inserir | dentro ou ao lado
Dentro | `append` · `prepend` | fim · começo ;; Ao lado | `before` · `after` | como irmão ;; Tirar | `remove()` | ou `textContent = ""`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Esqueceu de inserir | o elemento não aparece | faltou o `append` ;; Um elemento, um lugar | inserir de novo **move** | crie outro para repetir ;; Texto digitado | `textContent` | não `innerHTML`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

## O coração do exemplo (1/5)
A página começa com um item só, o "Disquete", que vai ser removido.
||| >>
{{codigo:9-12}}

## O coração do exemplo (2/5)
Os três passos: criar o `li`, preencher com texto e classe, inserir no fim da lista com `append`.
||| >>
{{codigo:app.js:7-11}}

## O coração do exemplo (3/5)
Cada nome do array vira um `li` novo, que entra no fim da lista.
||| >>
{{codigo:app.js:13-20}}

## O coração do exemplo (4/5)
O `prepend` põe os óculos no **começo**, em negrito pela classe `urgente`.
||| >>
{{codigo:app.js:22-26}}

## O coração do exemplo (5/5)
O `remove` tira o disquete. O `children.length` conta os 4 itens, e o `after` põe o parágrafo do total **depois** da lista, fora dela.
||| >>
{{codigo:app.js:28-36}}

# Exercício
## Parte 1 · Onde entra?
A página tem `<ul id="u"><li>B</li></ul>`. As linhas rodam em ordem. Escreva como fica a lista depois de cada uma.

- a) `u.append(a)`, com `a` = li "C" ___
- b) `u.prepend(b)`, com `b` = li "A" ___
- c) `u.children.length` ___
- d) `b.remove()` ___
- e) `u.after(p)`: o `p` fica dentro ou fora da lista? ___
- f) criar um li "D" sem inserir: aparece? ___

> [!tip] Dica
> Desenhe a lista como no slide de `append` e `prepend`, e vá acrescentando.

## Parte 2 · Galeria de times
Crie no vsx uma página com um `<ul id="times">` vazio e, no `app.js`, um array com quatro times.

1. Crie um `li` para cada time com `forEach`.
2. Ponha um `h2` "Campeonato da escola" **antes** da lista com `before`.
3. Ponha um parágrafo com a quantidade de times **depois** da lista.
||| >
```term
Campeonato da escola
Azul
Verde
Amarelo
Vermelho
4 times inscritos
```

# Desafio
## Lista de compras com preços
No `app.js`, crie um array de objetos `{ nome, preco }` com quatro itens. Para cada um, crie um `li` com o nome e o preço formatado, e dê a classe `caro` aos que custam mais de 10.

No fim, insira um parágrafo com o total, depois da lista, e remova da página o item mais barato.

### Antes de entregar, confira
- [ ] Criei, preenchi e inseri cada item?
- [ ] Usei `toFixed(2)` nos preços?
||| >
```term
Arroz: R$ 22.90
Leite: R$ 5.49
Café: R$ 15.80
Total: R$ 44.19
```
<p class="muted">Com Sal (R$ 2.50) removido: o total conta só os que ficaram.</p>

{{proxima}}
