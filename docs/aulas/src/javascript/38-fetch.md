---
aula: 38
titulo: Fetch API e requisições HTTP
sub: Pedir dados a um servidor pela internet com fetch e ler a resposta em JSON.
exemplo: endereco.js
roda: sim
internet: sim
aguarde: 4000
espera: Buscando o CEP\.\.\.\nStatus: 200\nRua: Praça da Sé\nBairro: Sé\nCidade: São Paulo\nEstado: SP
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar **cliente**, **servidor**, **requisição** e **resposta**.
2. Ler as partes de uma **URL** de uma **API**.
3. Fazer uma requisição com `fetch`.
4. Ler o **status** e o **corpo** da resposta com `json()`.
5. Reconhecer os principais **códigos de status** do HTTP.

# Explicação
## Cliente e servidor
O **cliente** é o programa que **pede**: o seu navegador, o seu app. O **servidor** é o computador que **responde**, lá na internet.

O pedido é a **requisição** (request). O que volta é a **resposta** (response).

As regras dessa conversa são o **HTTP** (Protocolo de Transferência de Hipertexto): a "língua" da web.
||| >
```term
cliente (navegador)
   │  requisição: "o CEP 01001000"
   ▼
servidor (viacep.com.br)
   │  resposta: 200 + os dados
   ▼
cliente mostra o endereço
```

## API: o cardápio do servidor
Uma **API** (Interface de Programação de Aplicações) é o conjunto de **pedidos** que um servidor aceita, como o cardápio de um restaurante.

Cada pedido tem um endereço, o **endpoint**. A resposta costuma vir em **JSON** (Aula 30).

A ViaCEP é uma API pública e gratuita: recebe um CEP e devolve o endereço.
||| >
```json
{
  "cep": "01001-000",
  "logradouro": "Praça da Sé",
  "bairro": "Sé",
  "localidade": "São Paulo",
  "uf": "SP",
  "ddd": "11"
}
```

## As partes de uma URL
A **URL** é o endereço completo do pedido:

- o **protocolo**: `https://` (o HTTP com segurança);
- o **domínio**: o nome do servidor;
- o **caminho**: o endpoint, o que se pede;
- a **consulta** (query string), depois do `?`: opções no formato `nome=valor`, separadas por `&`.
||| >>
```term
https://viacep.com.br/ws/01001000/json/
└─┬───┘ └────┬──────┘└──────┬───────┘
protocolo  domínio       caminho

https://site.com/busca?q=gato&pag=2
                       └────┬──────┘
                         consulta
```

## fetch: fazer a requisição
A função **`fetch(url)`** manda a requisição e devolve uma **Promise** (Aula 36) da resposta.

Com `await` (Aula 37), a `const` recebe a resposta quando ela chega. O programa não trava enquanto isso.

A resposta é um objeto **`Response`**, que traz o status e os cabeçalhos, mas ainda **não** os dados.
||| >>
```javascript
const api = "https://viacep.com.br/ws/";

async function buscar() {
  const url = api + "01001000/json/";
  const resp = await fetch(url);

  console.log(resp.status);   // 200
  console.log(resp.ok);   // true
}
buscar();
```

## Ler o corpo da resposta
Os dados vêm no **corpo** (body) da resposta. Para ler:

- **`resp.json()`**: lê o JSON e devolve o objeto;
- **`resp.text()`**: devolve o texto puro.

Os dois também devolvem uma **Promise**: precisam de outro `await`.

Os **cabeçalhos** (headers) são informações sobre a resposta, como o tipo: `resp.headers.get("content-type")`.
||| >
```javascript
const resp = await fetch(url);
const dados = await resp.json();

console.log(dados.localidade);
// São Paulo
console.log(dados.uf);
// SP
```

## O mesmo com then
Sem `async`, o `fetch` também funciona com o `then` da Aula 36: um `then` para a resposta, outro para os dados.

O `catch` pega o erro de **rede**: sem internet ou com o servidor fora do ar.
||| >>
```javascript
fetch(url)
  .then((resp) => resp.json())
  .then((dados) => {
    console.log(dados.localidade);
  })
  .catch((e) => {
    console.log("Sem rede:", e.message);
  });
```

## Os códigos de status
O **status** é um número que diz como foi o pedido. O primeiro algarismo diz o tipo.

O **`resp.ok`** é `true` quando o status vai de 200 a 299.
||| >
| Status | Quer dizer |
|---|---|
| **200** OK | deu certo |
| **201** Created | criado |
| **400** Bad Request | pedido mal feito |
| **401** Unauthorized | falta login |
| **404** Not Found | não existe |
| **500** Server Error | erro no servidor |

## Cuidados com o fetch
| Cuidado | Por quê |
|---|---|
| esquecer o `await` no `json()` | vem a Promise, e não os dados |
| precisa de internet | sem rede, o `fetch` é rejeitado |
| o servidor precisa permitir | é o **CORS** (Compartilhamento entre Origens): o servidor diz quais sites podem pedir |
| usar `https://` | páginas seguras não pedem a endereços `http://` |

> [!note] No vsx
> Os exemplos com `fetch` precisam de internet. As APIs desta aula são gratuitas e não pedem cadastro.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Cliente / servidor** | quem pede / quem responde |
| **Requisição / resposta** | o pedido / o que volta |
| **HTTP** | as regras da conversa na web |
| **API** | os pedidos que um servidor aceita |
| **Endpoint** | o endereço de um pedido na API |
| **URL** | protocolo + domínio + caminho + consulta |
| **`fetch`** | faz a requisição e devolve a Promise da resposta |
| **Status** | número que diz como foi o pedido (200, 404…) |
| **Corpo / cabeçalhos** | os dados / as informações sobre a resposta |
| **CORS** | a permissão do servidor para outros sites pedirem |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= HTTP | a conversa na web
Cliente | pede | a requisição ;; Servidor | responde | a resposta ;; API | o cardápio | cada pedido é um endpoint
= URL | o endereço do pedido
Protocolo | `https://` | com segurança ;; Domínio e caminho | `viacep.com.br/ws/...` | o servidor e o pedido ;; Consulta | `?q=gato&pag=2` | as opções
```

## A aula em um slide (2/2)
```scheme
= fetch | pedir e ler
Pedir | `await fetch(url)` | a resposta ;; Ler | `await resp.json()` | os dados ;; Status | `resp.status`, `resp.ok` | como foi
= Códigos | o primeiro algarismo
2xx | deu certo | 200, 201 ;; 4xx | erro no pedido | 400, 401, 404 ;; 5xx | erro no servidor | 500
```

# No vsx
## Abra e rode o exemplo
{{passos}}

É preciso estar com **internet**.
||| >
{{saida}}

## O coração do exemplo (1/3)
O endereço da API e o CEP formam a URL. O `fetch` manda o pedido, e o `await` espera a resposta: o status 200 diz que deu certo.
||| >>
{{codigo:5-12}}

## O coração do exemplo (2/3)
O `json()` lê o corpo e devolve um objeto comum. Cada campo é lido pelo nome que a API usa: `logradouro` é a rua.
||| >>
{{codigo:14-21}}

## O coração do exemplo (3/3)
"Buscando o CEP..." aparece **primeiro**: enquanto a resposta não chega, o programa segue.
||| >>
{{codigo:23-24}}

# Exercício
## Parte 1 · O que acontece?
Responda, pensando no exemplo da aula:

- a) Na URL `https://viacep.com.br/ws/01001000/json/`, qual é o domínio? ___
- b) O que a `const resp` guarda depois do `await fetch(url)`? ___
- c) E se faltar o `await` no `resp.json()`? ___
- d) Um pedido de uma página que não existe volta com qual status? ___
- e) O `resp.ok` de um status 500 é `true` ou `false`? ___
- f) Sem internet, o que acontece com o `fetch`? ___

## Parte 2 · Um usuário de teste
A **JSONPlaceholder** é uma API de **testes**: os dados são inventados e sempre os mesmos.

Crie no vsx o arquivo `usuario.js`:

1. Peça o endpoint `/users/1` do servidor `jsonplaceholder.typicode.com`, com `https://`.
2. Mostre o status, o nome, o e-mail e a cidade. A cidade fica dentro de `address`.
||| <
```term
Status: 200
Nome: Leanne Graham
E-mail: Sincere@april.biz
Cidade: Gwenborough
```

# Desafio
## Três capitais
Com a ViaCEP, busque **ao mesmo tempo**, com `Promise.all` (Aula 37), estes CEPs:

- `59010000` (Natal)
- `40010000` (Salvador)
- `20040020` (Rio de Janeiro)

Mostre a cidade, o estado e o **DDD** (o campo `ddd`) de cada um, na ordem da lista.

### Antes de entregar, confira
- [ ] Os três pedidos saem juntos, e não um depois do outro?
||| <
```term
Natal/RN, DDD 84
Salvador/BA, DDD 71
Rio de Janeiro/RJ, DDD 21
```

{{proxima}}
