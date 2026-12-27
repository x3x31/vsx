---
aula: 36
titulo: "Promises: then, catch e finally"
sub: Representar um resultado que ainda vai chegar e tratar o sucesso e o erro sem empilhar callbacks.
exemplo: pedidos.js
roda: sim
aguarde: 1500
espera: Pedido 1: R\$ 80\nA loja segue atendendo\nPago!\nPedido 1 separado\nFim do pedido 1\nPedido 2: R\$ 150\nErro: Recusado\nFim do pedido 2
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **Promise** e os seus três **estados**.
2. Criar uma Promise com `resolve` e `reject`.
3. Tratar o resultado com `then`, o erro com `catch` e o fim com `finally`.
4. **Encadear** tarefas, uma depois da outra.
5. Esperar várias tarefas juntas com `Promise.all`.

# Explicação
## O problema: callbacks dentro de callbacks
Na Aula 10, o `setTimeout` agendava um **callback** para depois. Com várias tarefas em sequência, um callback fica **dentro** do outro.

O código vai para a direita e forma uma **pirâmide**: o "inferno dos callbacks" (callback hell). Fica difícil de ler e de tratar os erros.

A **Promise** resolve isso.
||| >
```javascript
pagar(80, () => {
  separar(1, () => {
    enviar(1, () => {
      avisar(1, () => {
        console.log("Fim!");
      });
    });
  });
});
```

## O que é uma Promise?
Uma **Promise** (promessa) é um objeto que representa um resultado que **ainda vai chegar**.

É como a senha da lanchonete: você recebe a senha na hora, e o lanche vem depois. Ou dá certo, ou avisam que acabou.

Toda Promise está num de três **estados**.
||| >
| Estado | Quer dizer |
|---|---|
| **pendente** (pending) | ainda esperando |
| **cumprida** (fulfilled) | deu certo, com um valor |
| **rejeitada** (rejected) | deu errado, com um erro |

## Criar uma Promise
`new Promise(tarefa)` recebe uma função, o **executor**, que roda **na hora**. Ela recebe duas funções:

- **`resolve(valor)`**: cumpre a promessa, com o valor;
- **`reject(erro)`**: rejeita, com o erro.

Depois de cumprida ou rejeitada, a Promise não muda mais.
||| >
```javascript
const p = new Promise(
  (resolve, reject) => {
    setTimeout(() => {
      const sorte = 7;
      if (sorte > 5) resolve(sorte);
      else reject(new Error("Azar"));
    }, 500);
  },
);
```

## then: quando der certo
O **`then`** recebe um callback que roda quando a Promise é **cumprida**, com o valor do `resolve`.

O programa **não para** no `then`: ele segue, e o callback roda depois. Por isso o "Esperando..." aparece primeiro.
||| >
```javascript
p.then((n) => {
  console.log("Deu", n);
});
console.log("Esperando...");

// Esperando...
// Deu 7
```

## catch e finally
O **`catch`** roda quando a Promise é **rejeitada**, com o erro do `reject`. Ele também pega um **`throw`** feito dentro de um `then`.

O **`finally`** roda **sempre**, deu certo ou não. Serve para o que vale nos dois casos, como esconder um "carregando".
||| >
```javascript
p.then((n) => console.log("Deu", n))
  .catch((e) => {
    console.log("Erro:", e.message);
  })
  .finally(() => {
    console.log("Acabou");
  });
```

## Encadear: uma tarefa depois da outra
Cada `then` **devolve uma Promise nova**. Por isso dá para escrever um `then` depois do outro.

O que um `then` **devolve** com `return` vai para o próximo. Se devolver uma Promise, o próximo **espera** por ela.

Um `catch` no fim pega o erro de **qualquer** passo antes dele.
||| >
```javascript
pagar(80)
  .then(() => separar(1))
  .then(() => enviar(1))
  .then(() => avisar(1))
  .then(() => console.log("Fim!"))
  .catch((e) => {
    console.log("Erro:", e.message);
  });
```

## Esperar várias: Promise.all
**`Promise.all(lista)`** recebe uma lista de Promises e devolve **uma** Promise, que é cumprida quando **todas** forem.

O valor é uma lista com os resultados, **na ordem da lista**, e não na ordem em que chegaram.

Se **uma** for rejeitada, o `Promise.all` é rejeitado na hora.
||| >
```javascript
Promise.all([
  buscar("arroz"),
  buscar("feijão"),
])
  .then((itens) => {
    console.log(itens.join(" e "));
  })
  .catch((e) => {
    console.log("Erro:", e.message);
  });
```

## Os enganos mais comuns
| Engano | O que acontece | Como fica certo |
|---|---|---|
| esquecer o `return` no `then` | o próximo `then` não espera | `return separar(1)` |
| usar o valor fora do `then` | ele ainda não chegou | use dentro do `then` |
| não ter `catch` | o erro aparece sem tratamento | um `catch` no fim |
| achar que o executor espera | ele roda na hora | só o `then` fica para depois |

> [!tip] Leia como uma frase
> "Pague, **então** separe, **então** envie; se der erro, **pegue** o erro; **no fim**, avise."

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Promise** | objeto que representa um resultado que ainda vai chegar |
| **Pendente / cumprida / rejeitada** | os três estados de uma Promise |
| **Executor** | a função que a Promise recebe; roda na hora |
| **`resolve` / `reject`** | cumprem ou rejeitam a Promise |
| **`then`** | roda quando a Promise é cumprida |
| **`catch`** | roda quando ela é rejeitada |
| **`finally`** | roda sempre, no fim |
| **Encadear** | um `then` depois do outro, cada um esperando o anterior |
| **`Promise.all`** | espera todas as Promises de uma lista |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Promise | um resultado que vai chegar
Criar | `new Promise((resolve, reject) => {})` | o executor roda na hora ;; Estados | pendente, cumprida, rejeitada | depois não muda ;; Cumprir | `resolve(valor)` | rejeitar: `reject(erro)`
= Tratar | o sucesso, o erro e o fim
Deu certo | `.then((v) => {})` | recebe o valor ;; Deu errado | `.catch((e) => {})` | também pega o `throw` ;; Sempre | `.finally(() => {})` | sem valor
```

## A aula em um slide (2/2)
```scheme
= Encadear | uma depois da outra
Cada `then` | devolve uma Promise | o próximo espera ;; `return` | passa o valor adiante | ou uma Promise ;; Um `catch` no fim | pega o erro | de qualquer passo
= Várias | ao mesmo tempo
Todas | `Promise.all([...])` | resultados na ordem da lista ;; Uma falha | rejeita tudo | vai para o `catch`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/5)
`pagar` devolve uma Promise. O executor, `tarefa`, espera 300 ms: acima de R$ 100 **rejeita**, senão **cumpre**.
||| >>
{{codigo:5-16}}

## O coração do exemplo (2/5)
`separar` também devolve uma Promise, que só pode dar certo: ela usa só o `resolve`.
||| >>
{{codigo:18-24}}

## O coração do exemplo (3/5)
O pedido começa pelo pagamento. O primeiro `then` mostra o "Pago!" e **devolve** a Promise de `separar`: o próximo `then` espera por ela.
||| >>
{{codigo:26-32}}

## O coração do exemplo (4/5)
O último `then` mostra o "separado". Se o pagamento falhar, os `then` são pulados e o `catch` mostra o erro. O `finally` roda nos dois casos.
||| >>
{{codigo:33-40}}

## O coração do exemplo (5/5)
O pedido 2 só começa quando o 1 termina. A última linha **não espera**: por isso "A loja segue atendendo" aparece logo no começo.
||| >>
{{codigo:42-44}}

# Exercício
## Parte 1 · Em que ordem? (1/2)
Escreva o que aparece, na ordem.

- a) A saída do código ao lado ___
- b) Por que o `B` aparece antes do `E`? ___
||| >>
```javascript
console.log("A");
const p = new Promise((resolve) => {
  console.log("B");
  resolve(10);
});
p.then((n) => {
  console.log("C", n);
  return n * 2;
}).then((n) => console.log("D", n));
console.log("E");
```

## Parte 1 · Em que ordem? (2/2)
Agora com um erro no caminho.

- c) A saída do código ao lado ___
- d) E se fosse `Promise.resolve(20)`? ___

O **`Promise.resolve(5)`** cria uma Promise já cumprida, com o valor 5.
||| >>
```javascript
Promise.resolve(5)
  .then((n) => {
    if (n < 10) {
      throw new Error("pouco");
    }
    return n;
  })
  .then((n) => console.log("ok", n))
  .catch((e) => {
    console.log("erro", e.message);
  })
  .finally(() => console.log("fim"));
```

## Parte 2 · Busca de CEP
Crie no vsx o arquivo `cep.js` com a função `buscarCep(cep)`, que devolve uma Promise:

1. Depois de 200 ms, ela **cumpre** com a cidade, se o CEP estiver num objeto de CEPs conhecidos, ou **rejeita** com o erro "CEP não encontrado".
2. Busque `59000-000` e, **depois**, `00000-000`, cada uma com `then`, `catch` e `finally`.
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
## A cozinha da lanchonete
Crie `preparar(item, ms, falta)`: uma Promise que, depois de `ms`, mostra "Pronto: item" e cumpre com o item, ou rejeita com "acabou o item", se `falta` for `true`.

1. Com `Promise.all`, prepare batata (300 ms), pão (500) e suco (200) e mostre o lanche.
2. **Depois**, prepare sorvete (50) e gelo (100, em falta).
3. Um `catch` e um `finally` no fim.
||| <
```term
Pronto: suco
Pronto: batata
Pronto: pão
Lanche: batata, pão, suco
Pronto: sorvete
Erro: acabou o gelo
Cozinha fechada
```

{{proxima}}
