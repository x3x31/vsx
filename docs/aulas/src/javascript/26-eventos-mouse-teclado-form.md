---
aula: 26
titulo: Eventos de mouse, teclado e formulários
sub: Reagir ao que se digita, às teclas, ao mouse e ao envio de um formulário, usando o objeto do evento.
exemplo: index.html | app.js | estilo.css
roda: sim
tela: 480x320
acoes: #nome=Ana Souza; #nome Enter; #nome=Caio; #nome Enter; #nome=Bia
espera: Oficina de robótica\s+Inscrever\s+3/20 letras\s+Ana Souza\s+Caio\s+Passe o mouse
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Usar o **objeto do evento** (`e`) e as propriedades `target` e `key`.
2. Reagir à digitação com `input` e às teclas com `keydown`.
3. Tratar o envio de um formulário com `submit` e `preventDefault`.
4. Reagir ao mouse com `mouseenter`, `mouseleave` e `dblclick`.

# Explicação
## O objeto do evento
Quando um evento acontece, o navegador chama o ouvinte e passa um **objeto** com os detalhes: o **objeto do evento**.

Para recebê-lo, a função ganha um parâmetro, que costuma se chamar **`e`** (de evento).

**`e.target`** é o elemento onde o evento aconteceu; **`e.type`** é o nome do evento.
||| >
```javascript
btn.addEventListener("click", (e) => {
  console.log(e.type);     // click
  console.log(e.target);   // o botão
  e.target.textContent = "Ok!";
});
```

## Digitação: input e change
O evento **`input`** acontece **a cada mudança** no campo: cada letra digitada ou apagada.

O **`change`** acontece só quando a pessoa **termina**: sai do campo, ou escolhe uma opção num `<select>` ou numa caixa de marcar.

Nos dois, o valor está em **`campo.value`**.
||| >>
```javascript
nome.addEventListener("input", () => {
  eco.textContent = nome.value;
});

turno.addEventListener("change", () => {
  aviso.textContent =
    `Turno: ${turno.value}`;
});
```

## Teclado: keydown e e.key
O **`keydown`** acontece quando uma tecla é **apertada**; o **`keyup`**, quando é **solta**.

**`e.key`** diz qual tecla foi: `"a"`, `"Enter"`, `"Escape"`, `"ArrowUp"` (seta para cima)...

Com um `if` no `e.key`, cada tecla pode ter a sua ação.
||| >>
```javascript
// txt: o campo de texto
txt.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    enviar();
  } else if (e.key === "Escape") {
    txt.value = "";
  }
});
```

## Formulário: submit
Num **`<form>`**, apertar o botão ou dar Enter num campo **envia** o formulário: acontece o evento **`submit`**, no `form`.

Por padrão, o envio **recarrega a página**, e tudo o que o JavaScript fez se perde.

**`e.preventDefault()`** cancela essa ação padrão: a página fica, e o JavaScript trata os dados.
||| >>
```javascript
form.addEventListener("submit", (e) => {
  e.preventDefault();   // não recarrega
  const n = nome.value.trim();
  if (n === "") {
    aviso.textContent = "Digite o nome";
    return;
  }
  aviso.textContent = `Bem-vinda, ${n}`;
  form.reset();   // limpa os campos
});
```

## Por que submit e não click?
Ouvir o **`submit`** do formulário é melhor que ouvir o `click` do botão:

- o Enter no campo também envia;
- o `form.reset()` limpa todos os campos de uma vez;
- os atributos do HTML, como `required`, continuam funcionando.

A Aula 29 usa isso para **validar** os campos antes de aceitar.
||| >
```html
<form id="form">
  <input id="nome" required>
  <button>Enviar</button>
</form>
<!-- o botão dentro do form
     já envia: não precisa
     de ouvinte de clique -->
```

## Mouse
| Evento | Acontece quando o mouse |
|---|---|
| `click` / `dblclick` | clica / clica duas vezes |
| `mouseenter` / `mouseleave` | entra em cima / sai de cima do elemento |
| `mouseover` / `mouseout` | como os de cima, mas também nos filhos |
| `mousemove` | se mexe em cima do elemento |
|||
> [!tip] No celular
> Não existe "passar por cima" com o dedo: o toque vira `click`. Use o mouse para enfeites, e o clique para o que importa.

> [!note] Onde o mouse está
> No `mousemove`, `e.clientX` e `e.clientY` dão a posição do mouse na janela, em pixels.

## e.target: quem foi clicado
O **`e.target`** permite usar **uma função** para vários elementos: ela descobre qual recebeu o evento.

Aqui, a mesma função atende três botões, e cada um mostra o próprio texto.
||| >>
```javascript
function escolher(e) {
  const t = e.target.textContent;
  saida.textContent = `Escolheu ${t}`;
}

const botoes =
  document.querySelectorAll("button");
botoes.forEach((b) => {
  b.addEventListener("click", escolher);
});
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Objeto do evento (`e`)** | os detalhes do evento, passados ao ouvinte |
| **e.target** | o elemento onde o evento aconteceu |
| **e.key** | a tecla apertada |
| **input / change** | cada mudança no campo / mudança terminada |
| **keydown / keyup** | tecla apertada / solta |
| **submit** | o envio do formulário |
| **preventDefault** | cancela a ação padrão, como recarregar |
| **mouseenter / mouseleave** | o mouse entra / sai de cima |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= O objeto do evento | o parâmetro `e`
Quem | `e.target` | o elemento do evento ;; Tecla | `e.key` | `"Enter"` · `"Escape"` ;; Cancelar | `e.preventDefault()` | a ação padrão
= Os eventos | digitar, teclar, enviar, mouse
Campo | `input` · `change` | a cada letra · no fim ;; Teclado | `keydown` · `keyup` | apertou · soltou ;; Formulário | `submit` | no `form`, com `preventDefault`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Esqueceu o preventDefault | a página recarrega | e tudo some ;; submit no botão | o evento é do `form` | `form.addEventListener` ;; Mouse no celular | não existe "passar por cima" | use clique
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Digite dois nomes, dando Enter, e comece um terceiro: a foto mostra esse momento.
|||
{{tela}}

## O coração do exemplo (1/5)
O campo e o botão estão dentro de um `form`: o Enter no campo envia. O `contador`, a `lista` e a `dica` mudam com os eventos.
||| >>
{{codigo:10-16}}

## O coração do exemplo (2/5)
O `input` roda a cada letra: conta as letras e, passando de 20, liga a classe `erro`.
||| >>
{{codigo:app.js:15-20}}

## O coração do exemplo (3/5)
No `submit`, o `preventDefault` impede o recarregamento. Um nome vazio não entra; os outros viram um `li`, e o `reset` limpa o campo.
||| >>
{{codigo:app.js:22-31}}

## O coração do exemplo (4/5)
O `keydown` recebe o objeto do evento: se a tecla foi `Escape`, apaga o que foi digitado.
||| >>
{{codigo:app.js:33-39}}

## O coração do exemplo (5/5)
Com o mouse em cima da dica, ela mostra o prazo; quando o mouse sai, volta ao texto de antes.
||| >>
{{codigo:app.js:41-51}}

# Exercício
## Parte 1 · Qual evento?
Escreva o evento que você usaria em cada caso.

- a) Mostrar a prévia do texto enquanto a pessoa digita ___
- b) Fechar uma janela quando apertar Esc ___
- c) Salvar um formulário sem recarregar a página ___
- d) Trocar a cor de um card com o mouse em cima ___
- e) Avisar quando escolher uma opção num `<select>` ___
- f) Saber qual de dez botões foi clicado, com uma função só ___

> [!tip] Dica
> Pense no **momento**: a cada letra, numa tecla, no envio, ao terminar, com o mouse.

## Parte 2 · Prévia do recado
Crie no vsx uma página com um `<textarea id="recado">`, um parágrafo `previa` e um parágrafo `restam`.

1. A cada mudança no texto, mostre o recado na prévia e quantas letras ainda cabem (limite de 50).
2. Quando faltarem menos de 10, o `restam` fica vermelho.
3. Com **Escape** no textarea, o recado é apagado.
||| >
```term
Oi turma, prova amanhã!
Restam 27 letras
```
<p class="muted">A prévia e o contador depois de digitar o recado.</p>

# Desafio
## Lista de tarefas com formulário
Crie uma página com um `form` (campo + botão) e uma lista. A cada envio:

- sem recarregar, acrescente a tarefa na lista, se não estiver vazia;
- limpe o campo e mostre num parágrafo quantas tarefas há.

Com **dois cliques** numa tarefa, ela é **riscada** (uma classe do CSS), usando `e.target`.

### Antes de entregar, confira
- [ ] Usei `submit` no `form` e `preventDefault`?
- [ ] O `dblclick` usa o `e.target`?
||| <
```term
Estudar DOM
Fazer o trabalho
2 tarefas
```

{{proxima}}
