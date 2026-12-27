---
aula: 41
titulo: Tratamento de respostas e erros de requisições
sub: Conferir o status e o corpo da resposta, tratar falhas de rede e demora, e mostrar uma mensagem clara para cada caso.
exemplo: index.html | app.js | estilo.css
roda: sim
internet: sim
aguarde: 4000
tela: 560x260
acoes: #cep=123; #cep Enter; #cep=00000000; #cep Enter; #cep=01001000; #cep Enter
estilo: li.ok color rgb(27, 110, 46); li.erro color rgb(179, 38, 30)
espera: Busca de CEP\s+Buscar\s+123: o CEP tem 8 números\s+00000000: não encontrado\s+01001000: Praça da Sé, São Paulo/SP
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Diferenciar erro de **rede** de erro **HTTP**.
2. Conferir o **status** com `resp.ok` e lançar o próprio erro.
3. Conferir o **corpo**: o erro também pode vir lá.
4. Desistir de um pedido demorado com um **tempo limite**.
5. Mostrar uma **mensagem clara** para cada caso.

# Explicação
## O que pode dar errado?
Um pedido pode falhar em vários pontos, e cada um pede um tratamento:

0. o dado nem deveria ser pedido: o CEP está incompleto;
1. a **rede** falha: sem internet, o servidor não responde;
2. o servidor responde com um **erro HTTP**: 404, 500;
3. o status é 200, mas o **corpo** diz que deu errado;
4. o servidor **demora** demais.
||| >
```term
você digita o CEP
   │ 0. tem 8 números?
   ▼
fetch ─── 1. sem rede? ─ 4. demorou?
   │
   ▼
resposta ─ 2. status 4xx ou 5xx?
   │
   ▼
corpo ──── 3. "erro": true?
   │
   ▼
mostra o endereço
```

## O fetch não rejeita no 404
Atenção: a Promise do `fetch` só é **rejeitada** quando **não há resposta**: falta de rede, endereço errado. Esse erro é um **`TypeError`**.

Se o servidor **responde**, mesmo com 404 ou 500, a Promise é **cumprida**. O `catch` não roda.

Por isso, confira o **`resp.ok`** e **lance** o erro com `throw`.
||| >
```javascript
const r = await fetch(url);

// 404 chega aqui, sem erro!
if (!r.ok) {
  throw new Error(
    "o servidor deu " + r.status,
  );
}
const dados = await r.json();
```

## Um erro com o status
Para saber, no `catch`, que o erro foi do HTTP e qual foi o status, crie uma **classe de erro**: uma filha de `Error` (Aula 34).

No `catch`, o `instanceof` diz de que tipo é o erro, e o `status` fica guardado nele.
||| >
```javascript
class ErroHttp extends Error {
  constructor(status) {
    super("o servidor deu " + status);
    this.status = status;
  }
}

try {
  throw new ErroHttp(404);
} catch (e) {
  console.log(e instanceof ErroHttp);
  console.log(e.status);   // 404
}
```

## O erro dentro do corpo
Algumas APIs respondem **200** mesmo quando não acharam o dado, e avisam **no corpo**.

A ViaCEP faz assim: um CEP que não existe volta com `{ "erro": "true" }`. Leia a **documentação** para saber como a API avisa.

Se o corpo não for JSON, o `json()` é rejeitado com um **`SyntaxError`**.
||| >
```javascript
const dados = await r.json();

// a ViaCEP avisa assim
if (dados.erro) {
  throw new Error("não encontrado");
}
```

## Tempo limite: não esperar para sempre
Sem resposta, um pedido pode ficar **pendente** por muito tempo. Um **tempo limite** (timeout) desiste depois de alguns segundos.

**`AbortSignal.timeout(5000)`** cria um **sinal** que cancela o pedido depois de 5 s. Ele vai nas opções do `fetch`, em `signal`.

Cancelado, o `fetch` é rejeitado com o erro **`TimeoutError`**.
||| >
```javascript
const signal =
  AbortSignal.timeout(5000);

try {
  await fetch(url, { signal });
} catch (e) {
  if (e.name === "TimeoutError") {
    console.log("Demorou demais");
  }
}
```

## Uma mensagem para cada caso
O usuário não entende `TypeError`. Traduza cada erro numa **frase clara**.

Mostre também o **estado** do pedido: "buscando" enquanto espera, e depois o resultado ou o erro. O **`finally`** é o lugar de tirar o "buscando": ele roda nos dois casos.
||| >
| Erro | Mensagem |
|---|---|
| CEP incompleto | o CEP tem 8 números |
| `TypeError` | sem internet? |
| `TimeoutError` | o servidor demorou |
| `ErroHttp` 404 | não existe |
| `ErroHttp` 500 | erro no servidor |
| `erro` no corpo | não encontrado |

## Os enganos mais comuns
| Engano | O que acontece | Como fica certo |
|---|---|---|
| achar que o 404 vai para o `catch` | o código segue com a resposta de erro | `if (!r.ok) throw ...` |
| não conferir o corpo | mostra `undefined` na tela | confira o aviso que a API manda |
| `catch` que não mostra nada | o usuário fica esperando | mostre uma mensagem |
| sem tempo limite | o "buscando" fica para sempre | `AbortSignal.timeout(ms)` |
| pedir com dado inválido | gasta um pedido à toa | confira antes de pedir |

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Erro de rede** | não houve resposta; o `fetch` é rejeitado com `TypeError` |
| **Erro HTTP** | houve resposta, com status 4xx ou 5xx |
| **`resp.ok`** | `true` de 200 a 299 |
| **Classe de erro** | filha de `Error`, com dados a mais, como o status |
| **`SyntaxError`** | o corpo não era um JSON válido |
| **Tempo limite (timeout)** | desistir depois de um tempo sem resposta |
| **`AbortSignal.timeout`** | o sinal que cancela o pedido no tempo dado |
| **`TimeoutError`** | o erro do pedido cancelado pelo tempo |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Onde falha | cada ponto, um cuidado
Antes | dado inválido | confira antes de pedir ;; Rede | `TypeError` | o `fetch` é rejeitado ;; Status | 4xx e 5xx | `if (!r.ok) throw`
= Mais dois | o corpo e o tempo
Corpo | `{ "erro": "true" }` | leia a documentação ;; Não é JSON | `SyntaxError` | no `json()` ;; Demora | `AbortSignal.timeout` | `TimeoutError`
```

## A aula em um slide (2/2)
```scheme
= No catch | saber o que foi
Tipo | `e instanceof ErroHttp` | `e.status` ;; Nome | `e.name === "TimeoutError"` | o tempo acabou ;; Frase | uma para cada erro | nada de `TypeError` na tela
= Na tela | o estado do pedido
Buscando | antes do `await` | o usuário sabe que espera ;; `finally` | tira o "buscando" | deu certo ou não
```

# No vsx
## Abra e rode o exemplo
{{passos}}

É preciso estar com **internet**. Teste um CEP incompleto, um que não existe (`00000000`) e um de verdade.
|||
{{tela}}

## O coração do exemplo (1/10)
Na página, um formulário para o CEP e a lista do histórico das buscas.
||| >>
{{codigo:9-14}}

## O coração do exemplo (2/10)
O endereço da API, o aviso do CEP incompleto e os lugares da página.
||| >>
{{codigo:app.js:5-12}}

## O coração do exemplo (3/10)
`ErroHttp` é um erro **nosso**, filho de `Error`, que guarda o status.
||| >>
{{codigo:app.js:14-20}}

## O coração do exemplo (4/10)
O pedido vai com um **tempo limite** de 5 segundos, nas opções do `fetch`.
||| >>
{{codigo:app.js:22-28}}

## O coração do exemplo (5/10)
Duas conferências: o **status**, que não rejeita sozinho, e o **corpo**, onde a ViaCEP avisa que não achou.
||| >>
{{codigo:app.js:29-39}}

## O coração do exemplo (6/10)
`mensagem` traduz cada erro numa frase. Os nossos erros já têm uma mensagem clara.
||| >>
{{codigo:app.js:41-50}}

## O coração do exemplo (7/10)
Cada busca cria o seu `li` **na hora**, com "buscando": assim o histórico fica na ordem das buscas, mesmo que as respostas cheguem fora de ordem.
||| >>
{{codigo:app.js:52-60}}

## O coração do exemplo (8/10)
**Antes** de pedir, a expressão regular da Aula 29 confere os 8 números. Se faltar, nem pede.
||| >>
{{codigo:app.js:62-67}}

## O coração do exemplo (9/10)
No `try`, a busca. Se der certo, o endereço em verde.
||| >>
{{codigo:app.js:68-73}}

## O coração do exemplo (10/10)
No `catch`, a frase do erro em vermelho. O `finally` tira o cinza do "buscando" nos dois casos.
||| >>
{{codigo:app.js:74-83}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com a função ao lado, escreva o que aparece quando:

- a) o servidor responde **404**, com o corpo `{}` ___
- b) não há **internet** ___
- c) o servidor responde **200**, mas o corpo é uma página HTML ___
||| >>
```javascript
async function pegar(url) {
  try {
    const r = await fetch(url);
    console.log("status", r.status);
    const d = await r.json();
    console.log("ok");
  } catch (e) {
    console.log("erro:", e.name);
  }
}
```

## Parte 1 · O que aparece? (2/2)
Continue com a mesma função.

- d) a ViaCEP responde o CEP `00000000` ___
- e) O que falta para o 404 ir para o `catch`? ___
- f) Onde se tira o "carregando" da tela, para valer nos dois casos? ___
||| >>
```javascript
async function pegar(url) {
  try {
    const r = await fetch(url);
    console.log("status", r.status);
    const d = await r.json();
    console.log("ok");
  } catch (e) {
    console.log("erro:", e.name);
  }
}
```

## Parte 2 · Usuários que existem e que não
Crie no vsx o arquivo `usuarios.js`, com a JSONPlaceholder:

1. `buscarUsuario(id)` pede `/users/{id}` e, se o status não for ok, lança um `ErroHttp` com o status.
2. Busque os ids 1, 99 e 2, nessa ordem. Um erro não pode parar os outros.
3. No 404, mostre "não existe (404)".
||| >
```term
1: Leanne Graham
99: não existe (404)
2: Ervin Howell
```

# Desafio
## Tentar de novo
Servidores às vezes falham por um instante. Crie `tentar(fn, vezes, pausa)`: chama a função `fn`; se falhar, mostra o erro, espera `pausa` ms e tenta de novo, até `vezes` tentativas. Se todas falharem, lança "desisti após N".

Teste com dois servidores **de mentira**: um que falha nas 2 primeiras chamadas e outro que sempre falha.
||| <
```term
1ª falhou: ocupado
2ª falhou: ocupado
3ª: dados recebidos
1ª falhou: fora do ar
2ª falhou: fora do ar
Erro: desisti após 2
```

{{proxima}}
