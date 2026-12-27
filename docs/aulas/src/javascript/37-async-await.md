---
aula: 37
titulo: Async e Await
sub: Escrever código assíncrono como se fosse uma receita, linha por linha, esperando cada passo com await.
exemplo: delivery.js
roda: sim
aguarde: 1500
espera: Pedido 1: R\$ 80\nA loja segue atendendo\nPago!\nPedido 1 separado\nFim do pedido 1\nPedido 2: R\$ 150\nErro: Recusado\nFim do pedido 2\nFrete: R\$ 7\nPrazo: 30 min
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar uma **função assíncrona** com `async`.
2. **Esperar** uma Promise com `await`.
3. Tratar os erros com `try`, `catch` e `finally`.
4. Escolher entre esperar **um de cada vez** ou **todos juntos**, com `Promise.all`.
5. Evitar os enganos mais comuns com o `await`.

# Explicação
## async: uma função que devolve Promise
Uma função com **`async`** na frente é uma **função assíncrona**: ela **sempre** devolve uma Promise.

- O **`return`** dela **cumpre** a Promise, com o valor.
- Um **`throw`** dentro dela **rejeita** a Promise, com o erro.

Por isso, quem chama pode usar o `then` e o `catch` da Aula 36.
||| >
```javascript
async function nota() {
  return 8;
}

nota().then((n) => {
  console.log("Nota:", n);
});
// Nota: 8
```

## await: esperar o resultado
O **`await`** na frente de uma Promise **espera** ela terminar e entrega o **valor**, como se fosse uma conta comum.

Ele pausa só a **função async**, e não o programa todo: o resto do programa segue.

O `await` só pode ser usado **dentro** de uma função `async` (ou no topo de um **módulo**, da Aula 35).
||| >
```javascript
async function pedir() {
  console.log("Pagando...");
  const msg = await pagar(80);
  console.log(msg);
  const n = await separar(1);
  console.log(n);
}

pedir();
```

## Then ou await?
Os dois fazem a **mesma coisa**. Com `await`, o código fica **de cima para baixo**, como uma receita.

Cada `await` substitui um `then`, e o valor vai direto para uma `const`.

Por baixo, continuam sendo **Promises**: o `async` e o `await` são só outro jeito de **escrever** o mesmo código.
||| >
```javascript
// com then
pagar(80)
  .then(() => separar(1))
  .then((n) => console.log(n));

// com await
async function pedir() {
  await pagar(80);
  const n = await separar(1);
  console.log(n);
}
```

## try, catch e finally
Com `await`, uma Promise **rejeitada** vira um **erro** na linha do `await`. Para tratar, use o **`try`** e o **`catch`** (Aula 29):

- o **`try`** tem os passos que podem falhar;
- o **`catch`** recebe o erro, e os passos que faltavam no `try` são pulados;
- o **`finally`** roda sempre, no fim.
||| >
```javascript
async function pedir(valor) {
  try {
    const msg = await pagar(valor);
    console.log(msg);
  } catch (e) {
    console.log("Erro:", e.message);
  } finally {
    console.log("Fim");
  }
}
```

## Um de cada vez ou todos juntos?
Um `await` depois do outro: o segundo só **começa** quando o primeiro termina. Use quando um precisa do outro.

Tarefas que **não dependem** uma da outra podem ir juntas, com **`await Promise.all([...])`**: o tempo total é o da mais demorada.

Os valores vêm na ordem da lista e podem ser **desestruturados** (Aula 18).
||| >
```javascript
// um de cada vez: 1 s + 1 s
const a = await buscar("arroz");
const b = await buscar("feijão");

// juntos: só 1 s
const [x, y] = await Promise.all([
  buscar("arroz"),
  buscar("feijão"),
]);
```

## Arrow async e await no laço
Uma **arrow function** também pode ser async: `const frete = async () => 7;`.

Num **`for...of`**, o `await` espera cada volta antes da próxima.

O **`forEach`** **não** espera: ele chama todos de uma vez. Para esperar em ordem, use o `for...of`.
||| >
```javascript
const ids = [1, 2, 3];

async function listar() {
  for (const id of ids) {
    const nome = await buscar(id);
    console.log(id, nome);
  }
  console.log("Pronto");
}
```

## Os enganos mais comuns
| Engano | O que acontece | Como fica certo |
|---|---|---|
| esquecer o `await` | vem a Promise, e não o valor | `const n = await nota()` |
| `await` fora de `async` | erro de sintaxe | ponha dentro de uma função `async` |
| `await` sem `try` | o erro fica sem tratamento | `try { } catch (e) { }` |
| `await` no `forEach` | ele não espera | use o `for...of` |
| um `await` por vez sem precisar | fica mais lento | `await Promise.all([...])` |

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **`async`** | marca uma função assíncrona, que sempre devolve uma Promise |
| **Função assíncrona** | função que pode esperar com `await` sem parar o programa |
| **`await`** | espera a Promise e entrega o valor |
| **`try` / `catch`** | os passos que podem falhar / o que fazer com o erro |
| **`finally`** | roda sempre, deu certo ou não |
| **Sequencial** | um depois do outro, cada um esperando o anterior |
| **Paralelo** | ao mesmo tempo, com `Promise.all` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= async | a função assíncrona
Criar | `async function f() {}` | ou `async () => {}` ;; `return` | cumpre a Promise | com o valor ;; `throw` | rejeita a Promise | com o erro
= await | esperar o valor
Usar | `const v = await p` | o valor da Promise ;; Onde | dentro de `async` | ou no topo de um módulo ;; Erros | `try`, `catch`, `finally` | como na Aula 29
```

## A aula em um slide (2/2)
```scheme
= Um de cada vez | sequencial
`await` depois de `await` | o segundo espera o primeiro | quando um precisa do outro ;; Laço | `for...of` | o `forEach` não espera
= Todos juntos | paralelo
`await Promise.all([...])` | o tempo da mais demorada | valores na ordem da lista ;; Desestruturar | `const [a, b] = await ...` | um nome para cada valor
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/6)
`esperar` devolve uma Promise que só é cumprida depois de `ms` milissegundos. É ela que faz o programa "esperar".
||| >>
{{codigo:4-8}}

## O coração do exemplo (2/6)
`pagar` é **async**: espera 300 ms com `await`. Acima de R$ 100, o `throw` **rejeita** a Promise. Senão, o `return` a **cumpre**.
||| >>
{{codigo:10-17}}

## O coração do exemplo (3/6)
No `try`, cada `await` espera um passo: o pagamento e, depois, a separação. É a mesma sequência dos `then` da Aula 36.
||| >>
{{codigo:19-25}}

## O coração do exemplo (4/6)
Se o pagamento for recusado, o `catch` recebe o erro e a separação é pulada. O `finally` roda nos dois casos.
||| >>
{{codigo:26-31}}

## O coração do exemplo (5/6)
`frete` e `prazo` são **arrow functions async**. Na `principal`, o pedido 2 só começa quando o pedido 1 termina.
||| >>
{{codigo:33-38}}

## O coração do exemplo (6/6)
O frete e o prazo vêm **juntos**, com `Promise.all`, e são desestruturados. A última linha não espera: aparece logo no começo.
||| >>
{{codigo:39-49}}

# Exercício
## Parte 1 · Em que ordem? (1/3)
Escreva o que aparece, na ordem.

- a) A saída do código ao lado ___
- b) Por que o `C` aparece antes do `D`? ___

O **`await null`** espera "nada": só deixa o resto da função para depois.
||| >>
```javascript
async function f() {
  console.log("B");
  await null;
  console.log("D");
  return 5;
}

console.log("A");
f().then((v) => console.log("E", v));
console.log("C");
```

## Parte 1 · Em que ordem? (2/3)
Agora com um erro no caminho.

- c) A saída do código ao lado ___
- d) Por que o 9 não aparece? ___
||| >>
```javascript
async function nota(n) {
  if (n < 0) throw new Error("negativa");
  return n;
}
async function main() {
  try {
    console.log(await nota(8));
    console.log(await nota(-1));
    console.log(await nota(9));
  } catch (e) { console.log(e.message); }
}
main();
```

## Parte 1 · Em que ordem? (3/3)
Continue com o mesmo código.

- e) O que muda sem o `try` e o `catch`? ___
||| >>
```javascript
async function nota(n) {
  if (n < 0) throw new Error("negativa");
  return n;
}
async function main() {
  try {
    console.log(await nota(8));
    console.log(await nota(-1));
    console.log(await nota(9));
  } catch (e) { console.log(e.message); }
}
main();
```

## Parte 2 · A busca de CEP com await
Reescreva o `cep.js` da Aula 36 com `async` e `await`:

1. `buscarCep(cep)` continua igual: devolve uma Promise.
2. `consultar(cep)` vira uma função **async**, com `try`, `catch` e `finally`, e sem nenhum `then`.
3. Uma função `principal` busca `59000-000` e, **depois**, `00000-000`.

A saída é a mesma da Aula 36.
||| >
```term
Buscando 59000-000...
Cidade: Natal/RN
Busca encerrada
Buscando 00000-000...
Erro: CEP não encontrado
Busca encerrada
```

# Desafio
## O boletim online
Crie, com Promises que esperam um pouco, `buscarAluno(id)` (o nome, ou o erro "aluno N não existe") e `buscarNotas(id)` (a lista de notas).

1. Para os ids 1, 2 e 3, busque o aluno e as notas **juntos**, com `Promise.all`, e mostre a média.
2. Um erro não pode parar o laço: o `try` vai **dentro** do `for...of`.
3. No fim, "Boletim pronto".
||| <
```term
Ana: 7.50
Caio: 6.00
Erro: aluno 3 não existe
Boletim pronto
```

{{proxima}}
