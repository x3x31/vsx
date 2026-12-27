---
aula: 10
titulo: Callbacks
sub: Passar uma função para outra função chamar depois: a base dos eventos, dos métodos de array e do código assíncrono.
exemplo: cozinha.js
roda: sim
aguarde: 1500
espera: Pastel pronto![\s\S]*10\n16[\s\S]*Chamando a senha 3[\s\S]*Enquanto isso, a mesa\.\.\.\nPizza assada!
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **callback**.
2. Passar uma função como argumento, com nome ou escrita na chamada.
3. Escrever funções que **recebem** e chamam um callback.
4. Diferenciar código **síncrono** de **assíncrono** com `setTimeout` e `setInterval`.

# Explicação
## Uma função dentro da outra
Na Aula 09 você viu que uma função é um **valor**: pode ir para uma variável.

Então ela também pode ir como **argumento** para outra função, como um número ou um texto.

A função que recebe pode **chamar** a função recebida quando quiser.
||| >
```javascript
function executar(tarefa) {
  tarefa();   // chama a recebida
}

const ola = () => {
  console.log("Olá!");
};

executar(ola);
// mostra: Olá!
```

## O que é um callback
**Callback** ("chamar de volta") é a função passada como argumento para outra função chamar **depois**.

Pense num pedido na lanchonete: você deixa o telefone e a lanchonete **liga de volta** quando o lanche fica pronto. O telefone é o callback.
||| >
```javascript
function fazerLanche(avisar) {
  console.log("Montando o lanche");
  avisar();
}

fazerLanche(() => {
  console.log("Seu lanche saiu!");
});
```

```term
Montando o lanche
Seu lanche saiu!
```

## Sem parênteses na hora de passar
Para **entregar** a função, escreva só o nome, **sem** parênteses: `executar(ola)`.

Com parênteses, `executar(ola())`, a função roda **na hora**, e o que vai como argumento é o **resultado** dela.

> [!goal] Entregar ≠ chamar
> `ola` é a função. `ola()` é o que ela devolve.
||| >
```javascript
const ola = () => "oi";

// entrega a função
executar(ola);

// ERRADO: roda ola na hora e
// entrega "oi", que não é função
executar(ola());
```

## O callback recebe argumentos
Quem chama o callback pode mandar **valores** para ele, como em qualquer chamada.

O callback recebe esses valores nos **parâmetros** dele.
||| >
```javascript
function sortearDado(mostrar) {
  const n = 4;   // um sorteio fixo
  mostrar(n);
}

sortearDado((valor) => {
  console.log(`Saiu ${valor}`);
});
// mostra: Saiu 4
```

## Quem decide o quê
A função que recebe decide **quando** e **quantas vezes** chamar.

O callback decide **o que fazer** a cada chamada.

Assim, uma mesma função serve para tarefas diferentes: só muda o callback.
||| >
```javascript
function cadaNumero(n, fazer) {
  for (let i = 1; i <= n; i++) {
    fazer(i);
  }
}

cadaNumero(3, (i) => console.log(i));
cadaNumero(3, (i) => {
  console.log(i * 10);
});
```

## Síncrono e assíncrono
**Síncrono** é o código que roda em ordem, linha por linha: a próxima só começa quando a anterior termina.

**Assíncrono** é o que fica para **depois**. O `setTimeout` **agenda** o callback e o programa segue na hora, sem esperar.
||| >
```javascript
console.log("1. Pedido feito");

setTimeout(() => {
  console.log("3. Entregue");
}, 2000);

console.log("2. Esperando...");
```

```term
1. Pedido feito
2. Esperando...
3. Entregue
```

## setInterval: repetir no tempo
**`setInterval`** chama o callback **de novo e de novo**, a cada intervalo de tempo.

Ele devolve um número que identifica o intervalo. **`clearInterval`** com esse número para a repetição.
||| >
```javascript
let n = 3;
const id = setInterval(() => {
  console.log(n);
  n--;
  if (n === 0) {
    clearInterval(id);
  }
}, 1000);
// mostra 3, 2 e 1: um por segundo
```

## Callbacks que você vai encontrar
| Onde | Para quê | Aula |
|---|---|---|
| `setTimeout` / `setInterval` | esperar ou repetir no tempo | esta |
| `forEach`, `map`, `filter` | fazer algo com cada item de uma lista | 14 |
| `addEventListener` | reagir a um clique ou tecla | 25 |
| `then` | esperar uma resposta da internet | 36 |
||| <<
> [!tip] Saber callbacks é meio caminho
> Os métodos de array, os eventos e as Promises usam a mesma ideia desta aula: entregar uma função para ser chamada depois.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Callback** | função passada como argumento para ser chamada depois |
| **Síncrono** | roda em ordem: a próxima linha espera a anterior |
| **Assíncrono** | fica para depois; o programa segue sem esperar |
| **Agendar** | marcar uma função para rodar mais tarde |
| **setInterval** | chama o callback a cada intervalo de tempo |
| **clearInterval** | para um `setInterval` pelo número que ele devolveu |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Callbacks | uma função entregue para outra chamar
Entregar | o nome, sem parênteses | `executar(ola)` ;; Na chamada | arrow escrita ali mesmo | `fazer(() => { })` ;; Argumentos | quem chama manda valores | `mostrar(n)`
setTimeout | uma vez, depois de um tempo | assíncrono ;; setInterval | repete no tempo | `clearInterval(id)` para ;; Divisão | quem recebe: quando | callback: o quê
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Parênteses | `ola()` roda na hora | entregue `ola` ;; Ordem | o agendado vem depois | mesmo com tempo 0 ;; Intervalo sem fim | sempre guarde o id | `clearInterval(id)`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/5)
`preparar` recebe o prato e uma **função** no parâmetro `depois`. Quando termina, ela **chama** essa função.

Na chamada, `avisarMesa` vai **sem parênteses**: a função é entregue, não chamada.
||| >>
{{codigo:4-14}}

## O coração do exemplo (2/5)
Aqui o callback é uma arrow escrita **direto na chamada**, sem nome.

`preparar` faz o mesmo de antes: chama a função recebida com o prato.
||| >>
{{codigo:16-19}}

## O coração do exemplo (3/5)
`calcular` não sabe qual conta fazer: quem decide é o callback.

Com `soma`, dá 10; com `vezes`, 16.
||| >
{{codigo:21-29}}

## O coração do exemplo (4/5)
`repetir` chama o callback a cada volta do laço e manda o número da volta.

O callback só diz o que fazer com esse número.
||| >>
{{codigo:31-39}}

## O coração do exemplo (5/5)
O `setTimeout` **não espera**: agenda o callback e o programa segue.

Por isso "Enquanto isso" aparece antes de "Pizza assada!". Isso é código **assíncrono**.
||| >>
{{codigo:41-47}}

# Exercício
## Parte 1 · Em que ordem?
Sem rodar, escreva a ordem em que as letras aparecem.

> [!tip] Lembre
> O que é agendado só roda **depois** de todo o código síncrono, mesmo com tempo 0.
||| >
```javascript
console.log("A");
setTimeout(() => {
  console.log("B");
}, 0);
console.log("C");
setTimeout(() => {
  console.log("D");
}, 500);
setTimeout(() => {
  console.log("E");
}, 100);
console.log("F");
```

## Parte 2 · Contar com uma regra
Crie no vsx o arquivo `contar.js` com a função `contarSe(inicio, fim, teste)`:

1. ela passa pelos números de `inicio` até `fim`;
2. chama o callback `teste` com cada número;
3. conta quantos deram `true` e devolve a contagem.

Use a função para contar os **pares** e os **múltiplos de 3** de 1 a 20.
|||
```term
Pares de 1 a 20: 10
Múltiplos de 3: 6
```
<p class="muted">Um jeito possível de a tela ficar.</p>

> [!tip] Dica
> O callback dos pares pode ser `(n) => n % 2 === 0`.

# Desafio
## Contagem regressiva
Crie `largada.js`. Com `setInterval`, mostre **3**, **2** e **1**, um por segundo. Depois do 1, mostre **Já!** e pare o intervalo com `clearInterval`.

Desafio extra: guarde a contagem numa função `contagem(n, aoTerminar)`, que recebe de onde começar e um callback para quando chegar ao fim.
|||
```term
3
2
1
Já!
```

### Antes de entregar, confira
- [ ] Passei as funções sem parênteses?
- [ ] O intervalo para no fim?

{{proxima}}
