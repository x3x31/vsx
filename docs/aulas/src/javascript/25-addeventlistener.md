---
aula: 25
titulo: Eventos com addEventListener
sub: Fazer a página reagir ao que a pessoa faz: um clique chama uma função, e a tela muda.
exemplo: index.html | app.js | estilo.css
roda: sim
tela: 480x290
acoes: #mais; #mais; #mais; #mais; #menos; #tema
espera: Copos de água hoje\s+3 copos
estilo: #total color rgb(10, 122, 61); body background-color rgb(20, 24, 58)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **evento**.
2. Usar `addEventListener` para reagir a um clique.
3. Guardar o **estado** numa variável e atualizar a tela.
4. Tirar um ouvinte com `removeEventListener`.

# Explicação
## O que é um evento
Até agora, o JavaScript rodava uma vez, de cima para baixo, quando a página abria.

Um **evento** é algo que acontece na página **depois**: um clique, uma tecla, o envio de um formulário, o mouse passando por cima.

O JavaScript pode **esperar** um evento e rodar uma função quando ele acontecer.
||| >
```term
a página abre
  → o app.js roda de cima a baixo
  → prepara os "ouvintes"
  → fica esperando...

a pessoa clica no botão
  → o navegador avisa: "click!"
  → a função do ouvinte roda
  → a tela muda
```

## addEventListener
**`addEventListener`** registra um **ouvinte** (listener) no elemento: uma função que roda **cada vez** que o evento acontece nele.

O primeiro argumento é o nome do evento, em texto: `"click"`.

O segundo é a função, que é um **callback**, como na Aula 10.
||| >
```javascript
const btn =
  document.querySelector("#oi");

btn.addEventListener("click", () => {
  btn.textContent = "Clicou!";
});
```

## Passe a função, não o resultado
Com uma função com nome, passe **só o nome**, sem parênteses: `salvar`.

Com parênteses, `salvar()` roda **na hora**, antes de qualquer clique, e o ouvinte recebe o que ela devolveu.
||| >>
```javascript
function salvar() {
  aviso.textContent = "Salvo!";
}

// certo: roda a cada clique
btn.addEventListener("click", salvar);

// errado: roda já, uma vez
btn.addEventListener("click", salvar());
```

## Estado: o que a página lembra
Os dados que mudam com os cliques (uma contagem, um item escolhido) ficam numa variável **fora** da função: o **estado**.

O caminho é sempre o mesmo: o evento **muda o estado**, e uma função **mostra o estado** na tela.

Assim, todos os botões usam a mesma função de mostrar.
||| >
```javascript
let pontos = 0;   // o estado

function mostrar() {
  placar.textContent = pontos;
}

btn.addEventListener("click", () => {
  pontos += 10;   // muda o estado
  mostrar();      // mostra
});
```

## toggle com condição
O `toggle` da Aula 23 aceita um **segundo argumento**, um boolean: `toggle("meta", condicao)`.

Com `true`, a classe é **colocada**; com `false`, é **tirada**. Não depende de como estava antes.

É ótimo para ligar um visual de acordo com o estado.
||| >
```javascript
const passou = nota >= 6;

caixa.classList.toggle("ok", passou);
// nota 7 → põe "ok"
// nota 4 → tira "ok"
```

## Vários ouvintes, um elemento
Um elemento pode ter **vários** ouvintes, até para o mesmo evento. Todos rodam, na ordem em que foram registrados.

**`removeEventListener("click", funcao)`** tira um ouvinte. Precisa ser a **mesma** função, com nome: uma função anônima escrita de novo é outra função.
||| >
```javascript
function contar() {
  cliques++;
  if (cliques === 3) {
    btn.removeEventListener(
      "click", contar);
  }
}

btn.addEventListener("click", contar);
```

## Eventos comuns
| Evento | Acontece quando |
|---|---|
| `click` | o elemento é clicado ou tocado |
| `input` | o texto de um campo muda |
| `change` | um campo muda e perde o foco, ou um select é escolhido |
| `submit` | um formulário é enviado |
| `keydown` | uma tecla é apertada |
| `mouseover` | o mouse passa por cima |

> [!tip] Próxima aula
> A Aula 26 mostra os eventos de mouse, teclado e formulário, e o objeto `event`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Evento** | algo que acontece na página: clique, tecla, envio |
| **Ouvinte (listener)** | a função que roda quando o evento acontece |
| **addEventListener** | registra um ouvinte num elemento |
| **removeEventListener** | tira um ouvinte, pela mesma função |
| **Callback** | função passada para ser chamada depois |
| **Estado** | os dados que mudam com o uso, guardados em variáveis |
| **click** | o evento de clique ou toque |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Eventos | a página reage
Registrar | `btn.addEventListener("click", f)` | roda a cada clique ;; Função | anônima ou com nome | sem `()` no nome ;; Tirar | `removeEventListener` | a mesma função
= Estado | o que a página lembra
Guardar | variável fora da função | `let copos = 0` ;; Mudar | dentro do ouvinte | `copos++` ;; Mostrar | uma função só | `mostrar()`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
`salvar()` no ouvinte | roda na hora, uma vez | passe `salvar` ;; Estado dentro da função | volta a 0 a cada clique | declare fora ;; Elemento `null` | o seletor não achou | confira antes de registrar
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Toque no +1 quatro vezes, uma vez no -1 e depois no Tema escuro, como na foto.
|||
{{tela}}

## O coração do exemplo (1/4)
A página tem o total e três botões, cada um com um id para o JavaScript achar.
||| >>
{{codigo:9-13}}

## O coração do exemplo (2/4)
O estado é a variável `copos`, que começa em 0, fora das funções.

`mostrar` escreve o total e, com `toggle` e condição, deixa verde quando chega a 3.
||| >>
{{codigo:app.js:12-19}}

## O coração do exemplo (3/4)
Cada botão tem o seu ouvinte. O +1 soma; o -1 subtrai, mas não deixa ficar negativo. Os dois chamam `mostrar`.
||| >>
{{codigo:app.js:21-30}}

## O coração do exemplo (4/4)
O botão do tema liga e desliga a classe `escuro` no `body` a cada clique.
||| >>
{{codigo:app.js:32-35}}

# Exercício
## Parte 1 · O que acontece?
Leia o código ao lado e responda.

- a) Ao abrir a página, o que o `p` mostra? ___
- b) Depois de 3 cliques? ___
- c) O que muda se `let n = 0` for para dentro da função? ___
- d) E se a linha fosse `addEventListener("click", somar())`? ___
||| >
```javascript
let n = 0;
const b =
  document.querySelector("button");
const p =
  document.querySelector("p");

function somar() {
  n += 2;
  p.textContent = n;
}

b.addEventListener("click", somar);
```

## Parte 2 · Curtidas
Crie no vsx uma página com um botão "Curtir" e um parágrafo com o número de curtidas.

1. A cada clique, some 1 e mostre.
2. Na **décima** curtida, o botão fica dourado (uma classe do CSS) e o texto vira "Top!".
3. Crie um botão "Zerar", que volta tudo ao começo.
||| >
```term
Curtir   Zerar
3 curtidas
```
<p class="muted">Depois de três cliques no Curtir.</p>

# Desafio
## Placar de vôlei
Crie uma página com o placar de dois times e quatro botões: +1 e -1 para cada time. O placar nunca fica negativo.

Quando um time chega a **25** pontos com 2 de vantagem, mostre o vencedor num parágrafo e **remova os ouvintes** dos botões de +1, para o jogo parar.

### Antes de entregar, confira
- [ ] O estado (os pontos) está fora das funções?
- [ ] Usei funções com nome para poder remover?
||| <
```term
Azul 25 x 22 Verde
Azul venceu o set!
```

{{proxima}}
