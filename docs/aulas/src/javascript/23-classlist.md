---
aula: 23
titulo: Manipulação de classes com classList
sub: Trocar a aparência ligando e desligando classes do CSS, em vez de mudar estilo por estilo.
exemplo: index.html | app.js | estilo.css
roda: sim
tela: 480x290
espera: Presença · 2º A\s+Ana\s+Bia\s+Caio\s+Fechada: 2 presentes, 1 falta
estilo: #ana color rgb(10, 122, 61); #bia color rgb(10, 122, 61); #caio color rgb(176, 0, 32); #aviso background-color rgb(46, 52, 119)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar por que trocar **classes** é melhor que mudar o `style`.
2. Usar `add`, `remove` e `toggle` do **`classList`**.
3. Perguntar se um elemento tem uma classe com `contains`.
4. Trocar uma classe por outra com `replace`.

# Explicação
## Classe em vez de style
Na Aula 22, o `style` mudava **um estilo por vez**, e o visual ficava espalhado pelo JavaScript.

O jeito melhor: o **CSS** guarda o visual numa **classe**, e o JavaScript só **liga** ou **desliga** a classe no elemento.

Assim, cada arquivo faz o seu papel: o CSS cuida da aparência, e o JavaScript decide **quando** ela muda.
||| >
```css
/* estilo.css: o visual pronto */
.destaque {
  background: gold;
  font-weight: bold;
  padding: 8px;
}
```

```javascript
// app.js: só liga a classe
item.classList.add("destaque");
```

## classList
**`elemento.classList`** é a lista das classes do elemento, com métodos para mexer nela.

Ela mexe no atributo `class` da tag. As outras classes que o elemento já tinha continuam lá.

O nome da classe vai **sem o ponto**: `"destaque"`, não `".destaque"`.
||| >
```javascript
// <p id="p" class="aviso">Oi</p>
const p =
  document.querySelector("#p");

p.classList.add("grande");
// class="aviso grande"

console.log(p.classList.length);  // 2
```

## add e remove
**`add("nome")`** acrescenta a classe; se ela já está lá, nada muda.

**`remove("nome")`** tira a classe; se ela não está lá, nada acontece, sem erro.

Os dois aceitam várias classes de uma vez, separadas por vírgula.
||| >
```javascript
const c =
  document.querySelector(".card");

c.classList.add("ativo");
// de novo: nada muda
c.classList.add("ativo");
c.classList.remove("oculto");

c.classList.add("grande", "azul");
```

## toggle: liga e desliga
**`toggle("nome")`** funciona como um **interruptor**: se o elemento não tem a classe, coloca; se tem, tira.

Ele devolve `true` se a classe ficou e `false` se saiu.

Na Aula 25, com cliques, o `toggle` vai abrir e fechar menus e trocar o tema claro e escuro.
||| >
```javascript
const corpo = document.body;

corpo.classList.toggle("escuro");
// tinha? não → coloca: true

corpo.classList.toggle("escuro");
// tinha? sim → tira: false
```

## contains e replace
**`contains("nome")`** responde `true` ou `false`: o elemento tem a classe?

**`replace("velha", "nova")`** troca uma classe por outra, numa linha só.
||| >>
```javascript
const li =
  document.querySelector("li");

if (li.classList.contains("falta")) {
  li.classList.replace("falta", "veio");
}
```

## Várias de uma vez
Para mudar a classe de **vários** elementos, selecione com `querySelectorAll` e use o **`forEach`**.

Para saber **quantos** têm uma classe, selecione pelo seletor da classe e use o `length`.
||| >
```javascript
const itens =
  document.querySelectorAll("li");

itens.forEach((li) => {
  li.classList.add("item");
});

const n = document
  .querySelectorAll(".item").length;
```

## Os métodos do classList
| Método | Faz | Devolve |
|---|---|---|
| `add("a")` | acrescenta a classe | nada |
| `remove("a")` | tira a classe | nada |
| `toggle("a")` | põe se não tem, tira se tem | `true` ou `false` |
| `contains("a")` | pergunta se tem | `true` ou `false` |
| `replace("a", "b")` | troca `a` por `b` | `true` se trocou |

> [!tip] E o className?
> `el.className = "x"` **apaga** todas as classes e deixa só `x`. Prefira o `classList`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **classList** | a lista das classes do elemento, com métodos |
| **add / remove** | acrescenta / tira uma classe |
| **toggle** | interruptor: põe se não tem, tira se tem |
| **contains** | pergunta se o elemento tem a classe |
| **replace** | troca uma classe por outra |
| **className** | o atributo `class` inteiro, como texto |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= classList | o CSS guarda o visual, o JS liga e desliga
Acrescentar | `add("a")` | se já tem, nada muda ;; Tirar | `remove("a")` | se não tem, sem erro ;; Interruptor | `toggle("a")` | põe ou tira
Perguntar | `contains("a")` | `true` ou `false` ;; Trocar | `replace("a", "b")` | numa linha ;; Vários | `querySelectorAll` + `forEach` | um por um
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Sem ponto | `add("ativo")` | `add(".ativo")` não combina ;; className apaga | `className = "x"` | prefira `classList` ;; A classe precisa existir no CSS | senão nada muda na tela | confira o nome
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

## O coração do exemplo (1/4)
O CSS guarda dois visuais: `.veio`, verde com ✔, e `.falta`, vermelho com ✘. A `.fechada` pinta o aviso.

O `::before` põe o símbolo antes do texto.
||| >>
{{codigo:estilo.css:5-13}}

## O coração do exemplo (2/4)
No HTML, só a Bia começa com uma classe: `falta`.
||| >>
{{codigo:10-15}}

## O coração do exemplo (3/4)
A Ana ganha `veio`. A Bia troca `falta` por `veio`. O Caio não tinha `falta`: o `toggle` coloca.
||| >>
{{codigo:app.js:13-20}}

## O coração do exemplo (4/4)
O seletor `.veio` conta os presentes: 2. Como o Caio tem `falta`, o aviso muda de texto e ganha a classe `fechada`.
||| >>
{{codigo:app.js:22-29}}

# Exercício
## Parte 1 · Quais classes ficam?
O elemento começa com `class="card"`. Depois de cada linha, em ordem, escreva as classes que ele tem.

- a) `el.classList.add("ativo")` ___
- b) `el.classList.add("ativo")` ___
- c) `el.classList.toggle("card")` ___
- d) `el.classList.toggle("novo")` ___
- e) `el.classList.contains("card")` devolve ___
- f) `el.classList.replace("novo", "velho")` ___

> [!tip] Dica
> Escreva a lista de classes depois de cada linha, como num rascunho: `card` → `card ativo` → ...

## Parte 2 · Cardápio do dia
Crie no vsx uma página com uma lista de cinco pratos em `<li>` e, no CSS, as classes `esgotado` (cinza e riscado) e `destaque` (fundo amarelo).

No `app.js`:

1. ponha `esgotado` no 2º e no 4º prato;
2. ponha `destaque` no 1º;
3. escreva num parágrafo quantos pratos estão disponíveis.
||| >
```term
Arroz com feijão
Lasanha
Peixe assado
Strogonoff
Salada
Disponíveis: 3 de 5
```
<p class="muted">Lasanha e Strogonoff aparecem cinza e riscados.</p>

# Desafio
## Notas coloridas
Crie uma página com uma lista de notas em `<li>`, por exemplo 8, 5, 9.5, 3 e 6.

No `app.js`, percorra os itens com `forEach` e dê a classe `aprovado` (6 ou mais) ou `reprovado` a cada um. Depois, escreva num parágrafo quantos são de cada classe, contando com `querySelectorAll`.

### Antes de entregar, confira
- [ ] As classes existem no CSS?
- [ ] Usei `Number` no `textContent`?
||| >
```term
8
5
9.5
3
6
Aprovados: 3 · Reprovados: 2
```

{{proxima}}
