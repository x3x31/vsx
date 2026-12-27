---
aula: 39
titulo: "Métodos HTTP: GET, POST, PUT, PATCH e DELETE"
sub: Ler, criar, trocar, mudar e apagar dados num servidor, cada pedido com o seu método.
exemplo: tarefas.js
roda: sim
internet: sim
aguarde: 6000
espera: GET 200 delectus aut autem\nPOST 201\nNovo id: 201\nPUT 200 Revisar fetch\nPATCH 200\nFeita: true\nDELETE 200
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **método HTTP** e o **CRUD**.
2. Passar as **opções** do `fetch`: `method`, `headers` e `body`.
3. **Mandar** dados em JSON para o servidor.
4. Diferenciar **PUT** de **PATCH**.
5. Testar os pedidos numa **API de testes**.

# Explicação
## O método: o verbo do pedido
Todo pedido HTTP tem um **método**: o **verbo** que diz o que o cliente quer fazer com os dados.

Quase todo sistema faz quatro coisas com os dados, o **CRUD**: criar (Create), ler (Read), atualizar (Update) e apagar (Delete).

Cada uma tem o seu método.
||| >
| CRUD | Método | Faz |
|---|---|---|
| criar | **POST** | um dado novo |
| ler | **GET** | traz os dados |
| atualizar | **PUT** | troca tudo |
| atualizar | **PATCH** | muda uma parte |
| apagar | **DELETE** | apaga |

## GET: ler
O **GET** é o método **padrão**: o `fetch(url)` sozinho já é um GET (Aula 38).

Ele só **lê**: não muda nada no servidor. Por isso não tem corpo. As opções da busca vão na **consulta** da URL.
||| >
```javascript
// a tarefa 1
await fetch(API + "/1");

// as tarefas do usuário 1
await fetch(API + "?userId=1");
```

## As opções do fetch
Para os outros métodos, o `fetch` recebe um **segundo** parâmetro: um objeto de **opções**.

- **`method`**: o método, em maiúsculas;
- **`headers`**: os **cabeçalhos** do pedido;
- **`body`**: o **corpo**, os dados que vão.
||| >
```javascript
await fetch(API, {
  method: "POST",
  headers: {
    "Content-Type":
      "application/json",
  },
  body: JSON.stringify(nova),
});
```

## Mandar JSON
O corpo vai como **texto**. Para mandar um objeto, transforme em JSON com **`JSON.stringify`** (Aula 30).

O cabeçalho **`Content-Type`** (tipo do conteúdo) avisa o servidor que o texto é JSON: `application/json`.

Sem ele, muitos servidores **ignoram** o corpo.
||| >
```javascript
const nova = {
  title: "Estudar HTTP",
  completed: false,
};

JSON.stringify(nova);
// '{"title":"Estudar HTTP",
//   "completed":false}'
```

## POST: criar
O **POST** manda um dado **novo**. O servidor guarda e devolve o dado criado, quase sempre com o **id** que ele deu.

O status de quem criou é o **201** (Created).
||| >
```javascript
const r = await fetch(API, {
  method: "POST",
  headers: CABECALHOS,
  body: JSON.stringify(nova),
});
const t = await r.json();
console.log(r.status);   // 201
console.log(t.id);   // 201
```

## PUT ou PATCH?
Os dois **atualizam** um dado que já existe, indicado na URL: `API + "/1"`.

- O **PUT** **troca tudo**: manda o dado inteiro. O que faltar, se perde.
- O **PATCH** muda **só uma parte**: manda só o que mudou.
||| >
```javascript
// PUT: o dado inteiro
body: JSON.stringify({
  title: "Revisar fetch",
  completed: false,
  userId: 1,
}),

// PATCH: só o que mudou
body: JSON.stringify({
  completed: true,
}),
```

## DELETE: apagar
O **DELETE** apaga o dado indicado na URL. Não precisa de corpo.

O servidor responde com **200** (OK) ou **204** (No Content: deu certo, sem corpo).
||| >
```javascript
const r = await fetch(API + "/1", {
  method: "DELETE",
});
console.log(r.status);   // 200
```

## A API de testes
A **JSONPlaceholder** é uma API **de mentira**, para treinar. Ela **responde** como uma de verdade, mas **não grava** nada.

Por isso, depois de um DELETE, um GET da mesma tarefa ainda a encontra. E os textos são em **latim inventado**, o "lorem ipsum".
||| >
| Endpoint | Tem |
|---|---|
| `/todos` | 200 tarefas |
| `/posts` | 100 posts |
| `/comments` | 500 comentários |
| `/users` | 10 usuários |

## Os enganos mais comuns
| Engano | O que acontece | Como fica certo |
|---|---|---|
| mandar o objeto sem `JSON.stringify` | vai o texto `[object Object]` | `body: JSON.stringify(obj)` |
| esquecer o `Content-Type` | o servidor ignora o corpo | `"Content-Type": "application/json"` |
| corpo num GET | erro: o GET não tem corpo | use a consulta da URL |
| PUT com só uma parte | o resto do dado se perde | use o PATCH |
| esquecer o id na URL | o pedido vai para a lista toda | `API + "/" + id` |

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Método HTTP** | o verbo do pedido: o que fazer com os dados |
| **CRUD** | criar, ler, atualizar e apagar |
| **GET / POST** | ler / criar |
| **PUT / PATCH** | trocar o dado inteiro / mudar só uma parte |
| **DELETE** | apagar |
| **Opções do `fetch`** | o objeto com `method`, `headers` e `body` |
| **`Content-Type`** | o cabeçalho que diz o tipo do corpo |
| **201 / 204** | criado / deu certo, sem corpo |
| **API de testes** | responde como de verdade, mas não grava |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= CRUD | os métodos
Criar | POST | 201 e o id novo ;; Ler | GET | o padrão, sem corpo ;; Atualizar | PUT troca tudo | PATCH muda uma parte ;; Apagar | DELETE | 200 ou 204
```

## A aula em um slide (2/2)
```scheme
= As opções | o 2º parâmetro do fetch
`method` | `"POST"`, `"PUT"`... | em maiúsculas ;; `headers` | `"Content-Type": "application/json"` | o tipo do corpo ;; `body` | `JSON.stringify(obj)` | os dados, em texto
= Cuidados | os enganos mais comuns
Sem `stringify` | `[object Object]` | o objeto não vai ;; Sem o id | vai para a lista | `API + "/" + id`
```

# No vsx
## Abra e rode o exemplo
{{passos}}

É preciso estar com **internet**.
||| >
{{saida}}

## O coração do exemplo (1/7)
O endereço do servidor e o endpoint das tarefas. Os cabeçalhos ficam numa `const`, para os pedidos que mandam JSON.
||| >>
{{codigo:6-11}}

## O coração do exemplo (2/7)
**GET**: o `fetch` sem opções. O título da tarefa 1 vem em latim inventado.
||| >>
{{codigo:13-18}}

## O coração do exemplo (3/7)
**POST**: manda a tarefa nova em JSON. O servidor responde 201 e o id que ele deu.
||| >>
{{codigo:20-31}}

## O coração do exemplo (4/7)
**PUT**: manda a tarefa **inteira** para o endereço da tarefa 1.
||| >>
{{codigo:33-42}}

## O coração do exemplo (5/7)
**PATCH**: manda **só** o `completed`. O resto da tarefa continua igual.
||| >>
{{codigo:44-54}}

## O coração do exemplo (6/7)
**DELETE**: só o método e o endereço, sem corpo.
||| >>
{{codigo:56-62}}

## O coração do exemplo (7/7)
Um pedido de cada vez, com `await`, na ordem do CRUD.
||| >>
{{codigo:64-75}}

# Exercício
## Parte 1 · Qual método?
Escreva o método HTTP de cada pedido:

- a) Mostrar a lista de produtos de uma loja ___
- b) Cadastrar um aluno novo ___
- c) Marcar só a tarefa 3 como feita ___
- d) Trocar todos os dados do contato 7 ___
- e) Tirar o produto 12 do carrinho ___
- f) Um POST sem o `Content-Type` manda os dados? ___

## Parte 2 · O mural de recados
Crie no vsx o arquivo `recados.js`, com a JSONPlaceholder:

1. Com **GET** em `/posts/1/comments`, mostre quantos comentários o post 1 tem.
2. Com **POST** em `/comments`, mande um recado novo: `postId` 1, `name` "Bia" e `body` "Gostei!".
3. Mostre o status, o id novo e o texto que voltou.
||| >
```term
Comentários do post 1: 5
Status: 201
Novo comentário: 501
Texto: Gostei!
```

# Desafio
## Uma função para todos os pedidos
Crie `pedir(metodo, caminho, dados)`, que faz o pedido com o método, põe o corpo em JSON só **se houver dados** e devolve `{ status, dados }`.

Com ela, na JSONPlaceholder:

1. **PATCH** em `/users/1`: o e-mail novo `leanne@escola.br`.
2. **DELETE** em `/users/1`.
3. **GET** em `/users/99`: o status 404 mostra "usuário não existe".
||| <
```term
PATCH 200: Leanne Graham
E-mail: leanne@escola.br
DELETE 200
GET 404: usuário não existe
```

{{proxima}}
