---
aula: 28
titulo: Delegação de eventos
sub: Um ouvinte só, no elemento pai, cuidando de todos os filhos, até dos que forem criados depois.
exemplo: index.html | app.js | estilo.css
roda: sim
tela: 480x320
acoes: #item=Alface; #item Enter; #lista li:nth-child(2); #lista li:nth-child(1) button; #lista li:nth-child(2)
espera: Lista da feira\s+Pôr\s+Tomate x\s+Alface x
estilo: li:nth-child(1) text-decoration-line line-through; li:nth-child(2) text-decoration-line line-through
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar a **delegação de eventos** e por que ela funciona.
2. Pôr **um** ouvinte no pai para cuidar de vários filhos.
3. Descobrir o filho clicado com `e.target`, `matches` e `closest`.
4. Fazer elementos criados depois funcionarem sem ouvintes novos.

# Explicação
## O problema: um ouvinte por item
Com um ouvinte em **cada** item da lista, aparecem dois problemas:

- uma lista com 100 itens tem 100 ouvintes;
- um item **criado depois** não tem ouvinte: o `forEach` já rodou, e o clique nele não faz nada.

A Aula 24 criava elementos novos; esta aula faz eles reagirem aos cliques.
||| >>
```javascript
const itens =
  document.querySelectorAll("li");
itens.forEach((li) => {
  li.addEventListener("click", riscar);
});

// um item novo, criado depois...
const novo =
  document.createElement("li");
lista.append(novo);
// ...não tem ouvinte!
```

## A solução: delegar ao pai
Pela **bolha** da Aula 27, um clique num `li` também chega ao `ul`, o pai.

**Delegar** é pôr **um** ouvinte só no pai e, dentro dele, descobrir **qual filho** foi clicado com o `e.target`.

Como o ouvinte está no pai, os filhos criados depois já funcionam.
||| >>
```javascript
const lista =
  document.querySelector("ul");

// um ouvinte para todos os li
lista.addEventListener("click", (e) => {
  if (e.target.matches("li")) {
    e.target.classList.toggle("pego");
  }
});
```

## matches: o alvo combina?
**`matches`** recebe um seletor do CSS e responde `true` ou `false`: o elemento combina com ele?

No ouvinte delegado, ele decide **o que fazer** de acordo com quem foi clicado: um botão, um item, um link.
||| >>
```javascript
lista.addEventListener("click", (e) => {
  const t = e.target;
  if (t.matches(".excluir")) {
    t.parentElement.remove();
  } else if (t.matches("li")) {
    t.classList.toggle("pego");
  }
});
```

## closest: o ancestral mais próximo
Às vezes o clique cai num elemento **dentro** do item: um `<b>`, um ícone, um botão.

**`elemento.closest("seletor")`** sobe pela árvore, começando nele mesmo, e devolve o **primeiro** que combina, ou `null`.

Assim, `e.target.closest("li")` acha o item, mesmo com o clique num filho dele.
||| >
```term
<li>              ← closest("li")
  <b>Banana</b>   ← clique aqui
  <button>x</button>
</li>

e.target          → o <b>
e.target.closest("li") → o <li>
```

## parentElement
**`elemento.parentElement`** é o **pai** direto: um nível acima.

O `closest` é mais seguro, porque não depende de quantos níveis existem entre o clique e o item.

| | Sobe | Se não achar |
|---|---|---|
| `parentElement` | um nível | `null` no topo |
| `closest("li")` | até achar um `li` | `null` |
|||
> [!tip] Confira o null
> Um clique no espaço do `ul`, fora dos itens, dá `closest("li")` igual a `null`. Teste com `if` antes de usar.

## Delegar ou não?
| Situação | Melhor |
|---|---|
| um botão só, fixo | ouvinte no próprio botão |
| muitos itens parecidos | delegar ao pai |
| itens criados ou removidos o tempo todo | delegar ao pai |
| eventos que não sobem, como `focus` | ouvinte no próprio elemento |

> [!note] Quem sobe e quem não sobe
> `click`, `input`, `keydown` e `submit` sobem pela bolha. `focus`, `blur`, `mouseenter` e `mouseleave` não sobem.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Delegação** | um ouvinte no pai cuida dos eventos dos filhos |
| **matches** | pergunta se o elemento combina com um seletor |
| **closest** | sobe pela árvore até achar quem combina |
| **parentElement** | o pai direto do elemento |
| **Ancestral** | qualquer elemento acima: pai, avô... |
| **Elemento dinâmico** | criado pelo JavaScript depois que a página abriu |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Delegação | um ouvinte no pai
Por que funciona | a bolha | o clique do filho chega ao pai ;; Quem foi | `e.target` | o elemento clicado ;; Vantagem | itens novos já funcionam | e menos ouvintes
Combina? | `t.matches(".excluir")` | `true` ou `false` ;; Subir | `t.closest("li")` | o item, mesmo clicando num filho ;; Pai direto | `t.parentElement` | um nível acima
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Clique fora dos itens | `closest` dá `null` | confira com `if` ;; Clique num filho do item | `e.target` é o filho | use `closest` ;; Eventos que não sobem | `focus` · `mouseenter` | não dá para delegar
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Ponha "Alface", toque no Tomate, no x da Banana e na Alface nova, como na foto.
|||
{{tela}}

## O coração do exemplo (1/4)
A lista começa com dois itens, cada um com um botão `x`. Nenhum tem ouvinte próprio.
||| >>
{{codigo:10-17}}

## O coração do exemplo (2/4)
Um ouvinte só, no `ul`. Se o alvo é um botão, o `closest` acha o `li` e remove. Se não, acha o `li` clicado e risca.
||| >>
{{codigo:app.js:11-22}}

## O coração do exemplo (3/4)
O formulário cria um `li` novo, com texto.
||| >>
{{codigo:app.js:24-31}}

## O coração do exemplo (4/4)
O item novo ganha o botão `x` e entra na lista. Ele funciona sem ouvinte próprio, porque o do pai cuida dele.
||| >>
{{codigo:app.js:32-37}}

# Exercício
## Parte 1 · O que acontece?
Com o ouvinte delegado do exemplo, responda.

- a) Clique no texto "Tomate" ___
- b) Clique no `x` da Banana ___
- c) Clique no espaço do `ul`, fora dos itens ___
- d) Um item criado depois e clicado ___
- e) Por que usar `closest("li")`, e não só `e.target`? ___

> [!tip] Dica
> Para cada clique, pergunte: quem é o `e.target`? Ele é um `button`? Qual `li` está acima dele?

## Parte 2 · Escolha de assentos
Crie no vsx uma página com uma `div id="sala"` e, pelo JavaScript, **doze** botões de assento (A1 a A12), criados com um laço.

Com **um** ouvinte na sala:

1. um clique num assento liga e desliga a classe `escolhido`;
2. um parágrafo mostra os assentos escolhidos, em ordem.
||| >
```term
A1 A2 A3 A4 A5 A6
A7 A8 A9 A10 A11 A12
Escolhidos: A3, A4
```
<p class="muted">Depois de tocar em A3 e A4.</p>

# Desafio
## Tabela de notas editável
Crie uma tabela de alunos e notas, com um botão "Excluir" em cada linha e um formulário para acrescentar alunos.

Com **um** ouvinte na tabela:

- o Excluir remove a **linha** (`tr`), achada com `closest`;
- um clique na **nota** soma 1 a ela (até 10);
- a média da turma, embaixo, muda a cada clique.

### Antes de entregar, confira
- [ ] As linhas novas também funcionam?
- [ ] Usei `matches` para saber o que foi clicado?
||| <
```term
Ana   8   Excluir
Caio  7   Excluir
Média: 7.50
```

{{proxima}}
