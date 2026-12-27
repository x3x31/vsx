---
aula: 27
titulo: "Propagação de eventos: bubbling e capturing"
sub: O caminho que um clique faz pela árvore do DOM, e como ouvir na ida, na volta ou parar no meio.
exemplo: index.html | app.js | estilo.css
roda: sim
tela: 480x360
acoes: #curtir; #so
espera: seção: ida\s+botão\s+card\s+seção \(alvo: curtir\)\s+seção: ida\s+só eu: a bolha parou
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar a **propagação** de um evento pelo DOM.
2. Diferenciar a fase de **captura** da fase de **bolha**.
3. Diferenciar `e.target` de `e.currentTarget`.
4. Parar a propagação com `stopPropagation`.

# Explicação
## O clique não fica só no botão
Um botão dentro de um card, dentro de uma seção: clicar no botão também é clicar no card e na seção, porque ele está **dentro** deles.

Por isso, o evento **viaja** pela árvore do DOM e passa por todos os elementos do caminho. Essa viagem se chama **propagação**.

Cada elemento do caminho que tiver um ouvinte para aquele evento vai rodar a sua função.
||| >
```html
<div id="secao">
  <div id="card">
    <button id="curtir">
      Curtir
    </button>
  </div>
</div>
<!-- um clique no botão é
     também no card e na seção -->
```

## As três fases
O evento faz uma viagem de **ida e volta**:

1. **captura** (capturing): desce do `document` até o elemento clicado;
2. **alvo**: chega ao elemento clicado, o `e.target`;
3. **bolha** (bubbling): sobe de volta, do alvo até o `document`, como uma bolha subindo na água.

Por padrão, os ouvintes rodam na **bolha**: primeiro o de dentro, depois os de fora.
||| >
```term
     document
  1 ↓        ↑ 3
     seção
  1 ↓        ↑ 3
     card
  1 ↓        ↑ 3
     botão  ← 2 (alvo)

1 = captura · 3 = bolha
```

## A bolha na prática
Com um ouvinte de clique no botão, no card e na seção, um clique no botão roda os **três**, de dentro para fora.

Um clique **no card** (fora do botão) roda só o do card e o da seção: o botão não está no caminho.
||| >
```javascript
btn.addEventListener("click",
  () => anotar("botão"));
card.addEventListener("click",
  () => anotar("card"));
secao.addEventListener("click",
  () => anotar("seção"));

// clique no botão:
// botão → card → seção
```

## Ouvir na captura
O `addEventListener` aceita um **terceiro argumento**. Com **`true`** (ou `{ capture: true }`), o ouvinte roda na **captura**, na ida, **antes** dos de dentro.

É pouco usado no dia a dia. Serve quando um elemento de fora precisa agir antes de todos.
||| >
```javascript
secao.addEventListener("click",
  () => anotar("seção: ida"),
  true);

// clique no botão:
// seção: ida → botão → card → seção
```

## target e currentTarget
**`e.target`** é o elemento que foi **clicado**, o alvo. Não muda durante a viagem.

**`e.currentTarget`** é o elemento **dono do ouvinte** que está rodando agora. Muda a cada etapa.

No ouvinte da seção, com um clique no botão: `target` é o botão, `currentTarget` é a seção.
||| >>
```javascript
secao.addEventListener("click", (e) => {
  console.log(e.target.id);
  // curtir: quem foi clicado
  console.log(e.currentTarget.id);
  // secao: o dono do ouvinte
});
```

## stopPropagation: parar a viagem
**`e.stopPropagation()`** **para** a propagação: os elementos seguintes do caminho não ficam sabendo do evento.

Exemplo: um botão "Excluir" dentro de um card clicável. O clique no Excluir não deve abrir o card.

Não confunda com o `preventDefault` da Aula 26: ele cancela a **ação padrão** (recarregar, seguir o link), mas o evento continua viajando.
||| >
```javascript
card.addEventListener("click",
  () => abrir());

excluir.addEventListener("click",
  (e) => {
    e.stopPropagation();
    card.remove();
  });
// o abrir() não roda
```

## Os comandos da propagação
| Comando | O que faz |
|---|---|
| `addEventListener("click", f)` | ouve na **bolha**, a volta (o padrão) |
| `addEventListener("click", f, true)` | ouve na **captura**, a ida |
| `e.target` | o elemento clicado |
| `e.currentTarget` | o dono do ouvinte que está rodando |
| `e.stopPropagation()` | para a viagem |
| `e.preventDefault()` | cancela a ação padrão, sem parar a viagem |

> [!tip] Próxima aula
> A bolha permite pôr **um** ouvinte no pai para cuidar de todos os filhos: a **delegação de eventos**, da Aula 28.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Propagação** | a viagem do evento pela árvore do DOM |
| **Captura (capturing)** | a ida: do `document` até o alvo |
| **Alvo** | o elemento onde o evento aconteceu |
| **Bolha (bubbling)** | a volta: do alvo até o `document` |
| **e.target** | o elemento clicado |
| **e.currentTarget** | o elemento dono do ouvinte que está rodando |
| **stopPropagation** | para a propagação |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Propagação | o evento viaja pelo DOM
Captura | a ida, de fora para dentro | terceiro argumento `true` ;; Alvo | o elemento clicado | `e.target` ;; Bolha | a volta, de dentro para fora | o padrão
Dono do ouvinte | quem está rodando agora | `e.currentTarget` ;; Parar | `e.stopPropagation()` | os de fora não rodam ;; Cancelar | `e.preventDefault()` | a ação padrão
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Ouvinte no pai roda com clique no filho | é a bolha | confira `e.target` ;; stopPropagation x preventDefault | parar a viagem x cancelar a ação | são coisas diferentes ;; stopPropagation demais | quebra ouvintes de fora | use só quando precisar
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Toque no Curtir e depois no Só eu, como na foto. Toque também no card, fora dos botões.
|||
{{tela}}

## O coração do exemplo (1/5)
Dois botões dentro do card, e o card dentro da seção. A lista `log` vai mostrar o caminho dos cliques.
||| >>
{{codigo:9-15}}

## O coração do exemplo (2/5)
A função `anotar` acrescenta uma linha na lista do caminho.
||| >>
{{codigo:app.js:4-13}}

## O coração do exemplo (3/5)
Botão, card e seção têm ouvintes na **bolha**. Um clique no Curtir roda os três, de dentro para fora. A seção mostra o `e.target`: o botão.
||| >>
{{codigo:app.js:15-24}}

## O coração do exemplo (4/5)
Com o `true`, a seção também ouve na **captura**. Por isso "seção: ida" aparece **antes** do botão.
||| >>
{{codigo:app.js:26-29}}

## O coração do exemplo (5/5)
No Só eu, o `stopPropagation` para a bolha: card e seção não ficam sabendo. A captura da seção já tinha rodado, na ida.
||| >>
{{codigo:app.js:31-36}}

# Exercício
## Parte 1 · Em que ordem?
A página tem `seção > card > botão`, com ouvintes de clique na bolha nos três e mais um na captura da seção. Escreva o que roda, em ordem.

- a) Clique no botão ___
- b) Clique no card, fora do botão ___
- c) Clique no botão, com `stopPropagation` no ouvinte do card ___
- d) No ouvinte do card, com clique no botão: `e.target` e `e.currentTarget` ___

> [!tip] Dica
> Desenhe a ida (captura) e a volta (bolha) como no slide das três fases.

## Parte 2 · Card com botão de excluir
Crie no vsx uma página com três cards. Cada card tem um título e um botão "Excluir".

1. Um clique no **card** escreve num parágrafo "Abriu: " e o título.
2. Um clique no **Excluir** remove o card, **sem** abrir.
3. No fim, mostre quantos cards restam.
||| >
```term
Abriu: Robótica
Restam 2 cards
```
<p class="muted">Depois de tocar no card de Robótica e excluir o de Química.</p>

# Desafio
## Menu que fecha ao clicar fora
Crie uma página com um botão "Menu" e uma caixa de menu escondida (classe `aberto` mostra).

- O botão **abre e fecha** o menu.
- Um clique em **qualquer lugar fora** do menu o fecha: ponha o ouvinte no `document`.
- Um clique **dentro** do menu não fecha.

### Antes de entregar, confira
- [ ] O clique no botão não fecha o menu logo em seguida?
- [ ] Usei `stopPropagation` ou conferi o `e.target`?
||| <
```term
Menu
Início · Notas · Sair
Menu aberto
```
<p class="muted">Depois de tocar no botão Menu.</p>

{{proxima}}
