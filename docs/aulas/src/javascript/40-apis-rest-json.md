---
aula: 40
titulo: Consumo de APIs REST e manipulação de JSON
sub: Ler a documentação de uma API REST, buscar os dados e transformar o JSON no que a página precisa mostrar.
exemplo: index.html | app.js | estilo.css
roda: sim
internet: sim
aguarde: 4000
tela: 640x330
estilo: li.longo font-weight 700; li.domingo color rgb(153, 153, 153)
espera: Feriados nacionais de 2026\s+14 feriados · 8 emendam · 2 no domingo\s+Primeiro feriadão: Carnaval\s+01/01 qui · Confraternização mundial\s+16/02 seg · Carnaval[\s\S]*25/12 sex · Natal
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma API **REST**.
2. Ler a **documentação** de uma API para montar o pedido.
3. Descobrir o **formato** do JSON que chega.
4. Transformar os dados com `filter`, `map`, `find`, `sort` e `reduce`.
5. Ler campos que podem faltar com `?.` e `??`.

# Explicação
## REST: um jeito de organizar a API
**REST** (Transferência de Estado Representacional) é um **estilo** de organizar uma API. Quase todas as APIs da web seguem esse estilo:

- cada tipo de dado é um **recurso**, com um nome no plural na URL: `/alunos`;
- o **método** (Aula 39) diz o que fazer;
- cada pedido é **completo**: o servidor não lembra do anterior.
||| >
| Pedido | Faz |
|---|---|
| `GET /alunos` | a lista |
| `GET /alunos/7` | o aluno 7 |
| `POST /alunos` | cria um |
| `PUT /alunos/7` | troca o 7 |
| `DELETE /alunos/7` | apaga o 7 |

## A documentação da API
A **documentação** é o manual da API: os endpoints, o que cada um recebe e o formato da resposta. Leia **antes** de programar.

A BrasilAPI, gratuita, tem CEPs, bancos e feriados. A documentação dos feriados diz:

- o endpoint: `/api/feriados/v1/{ano}`;
- o `{ano}` é trocado pelo ano;
- o `v1` é a **versão** da API.
||| >>
```json
[
  {
    "date": "2026-01-01",
    "name": "Confraternização mundial",
    "type": "national",
    "weekday": "quinta-feira"
  },
  …
]
```

## Descobrir o formato do JSON
Antes de usar os dados, **olhe** o que chegou. Mostre no console:

- `console.log(dados)` mostra tudo;
- `Array.isArray(dados)` diz se é uma lista;
- `Object.keys(dados[0])` (Aula 17) diz os campos de um item.

Quase sempre, uma lista de recursos chega como um **array de objetos**.
||| >
```javascript
const r = await fetch(url);
const dados = await r.json();

console.log(Array.isArray(dados));
// true
console.log(dados.length);   // 14
console.log(Object.keys(dados[0]));
// date, name, type, weekday
```

## Filtrar e transformar
Os métodos de array das Aulas 14 e 15 funcionam igual com os dados da API:

- **`filter`**: só os que passam no teste;
- **`map`**: transforma cada um;
- **`find`**: o primeiro que passa no teste.
||| >
```javascript
const sextas = dados.filter(
  (f) => f.weekday === "sexta-feira",
);
const nomes = sextas.map(
  (f) => f.name,
);
const natal = dados.find(
  (f) => f.name === "Natal",
);
console.log(natal.date);
// 2026-12-25
```

## Ordenar e somar
- **`sort`** ordena. Com textos, use `a.localeCompare(b)`, que conhece os acentos do português.
- **`reduce`** junta tudo num valor só: uma soma ou uma contagem.

O `sort` **muda** o array original. Para não mudar, ordene uma cópia: `[...dados].sort(...)`.
||| >
```javascript
const nomes = dados
  .map((f) => f.name)
  .sort((a, b) => a.localeCompare(b));

const porTipo = dados.reduce(
  (conta, f) => {
    conta[f.type] =
      (conta[f.type] ?? 0) + 1;
    return conta;
  },
  {},
);
```

## Campos que podem faltar: ?. e ??
Dados de fora podem vir **incompletos**. Ler um campo de algo que não existe dá **erro**.

- **`?.`** (encadeamento opcional): se o que vem antes não existe, dá `undefined`, sem erro.
- **`??`** (coalescência nula): usa o valor da direita quando o da esquerda é `null` ou `undefined`.
||| >
```javascript
const u = { nome: "Ana" };

u.endereco.cidade;   // erro!
u.endereco?.cidade;   // undefined

const cidade =
  u.endereco?.cidade ?? "sem cidade";
console.log(cidade);
// sem cidade
```

## Dos dados para a página
Para mostrar, transforme cada objeto num elemento com **`map`** e ponha todos na página com o **espalhamento** (Aula 18): `lista.append(...itens)`.

Use **`textContent`** para o texto que vem da API, e **não** o `innerHTML`: um texto com uma tag de `<script>` poderia rodar código na página.
||| >
```javascript
function item(f) {
  const li =
    document.createElement("li");
  li.textContent = f.name;
  return li;
}

const itens = dados.map(item);
lista.append(...itens);
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **REST** | estilo de API: recursos na URL e métodos HTTP |
| **Recurso** | um tipo de dado da API, como `/alunos` |
| **Documentação** | o manual da API: endpoints, parâmetros e respostas |
| **Versão (`v1`)** | a edição da API; uma nova não quebra quem usa a antiga |
| **Array de objetos** | a forma mais comum de uma lista em JSON |
| **`?.`** | encadeamento opcional: `undefined` em vez de erro |
| **`??`** | coalescência nula: um valor para quando falta |
| **`localeCompare`** | compara textos com as regras do idioma |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= REST | o estilo das APIs
Recurso | `/alunos`, `/alunos/7` | substantivo no plural ;; Método | GET, POST, PUT, DELETE | o verbo ;; Pedido completo | o servidor não lembra | cada um tem tudo
= Antes de programar | conhecer os dados
Documentação | endpoints e respostas | leia primeiro ;; Formato | `console.log(dados)` | `Object.keys(dados[0])` ;; Lista | array de objetos | o mais comum
```

## A aula em um slide (2/2)
```scheme
= Transformar | os métodos de array
Filtrar | `filter` | e achar com `find` ;; Transformar | `map` | dados viram elementos ;; Ordenar e juntar | `sort` com `localeCompare` | `reduce` para contar
= Com cuidado | dados de fora
Pode faltar | `a?.b ?? "padrão"` | sem erro ;; Na página | `textContent` | nunca `innerHTML` com dados de fora
```

# No vsx
## Abra e rode o exemplo
{{passos}}

É preciso estar com **internet**. Os feriados em **verde** emendam com o fim de semana.
|||
{{tela}}

## O coração do exemplo (1/9)
Na página, o resumo começa com "Carregando...": é o que aparece enquanto a resposta não chega.
||| >>
{{codigo:9-12}}

## O coração do exemplo (2/9)
O servidor da BrasilAPI e os três lugares da página que vão mudar.
||| >>
{{codigo:app.js:5-11}}

## O coração do exemplo (3/9)
A data vem no formato ano-mês-dia: o `split` separa, e a desestruturação pula o ano. O dia da semana vira só as 3 primeiras letras.
||| >>
{{codigo:app.js:13-21}}

## O coração do exemplo (4/9)
`emenda` diz se o feriado cai na segunda ou na sexta: é ela que os `filter` e o `find` usam.
||| >>
{{codigo:app.js:23-27}}

## O coração do exemplo (5/9)
`item` transforma um feriado num `li`, com o texto pelo `textContent`.
||| >>
{{codigo:app.js:29-36}}

## O coração do exemplo (6/9)
As classes pintam o `li`: verde para o que emenda, cinza para o domingo.
||| >>
{{codigo:app.js:37-42}}

## O coração do exemplo (7/9)
Dois `filter` contam os que emendam e os de domingo. O resumo é uma lista de textos unida com `join`.
||| >>
{{codigo:app.js:44-53}}

## O coração do exemplo (8/9)
O `find` acha o primeiro feriadão. O `map` faz um `li` por feriado, e o espalhamento põe todos na lista.
||| >>
{{codigo:app.js:55-60}}

## O coração do exemplo (9/9)
`carregar` monta o endpoint da documentação, pede, lê o JSON e passa para o `mostrar`.
||| >>
{{codigo:app.js:62-69}}

# Exercício
## Parte 1 · O que acontece? (1/2)
Com o array `dados` ao lado, escreva o resultado:

- a) `dados.length` ___
- b) `dados[1].name` ___
- c) um `map` que pega só o `name` de cada um ___
||| >
```json
[
  { "date": "2026-04-21",
    "name": "Tiradentes" },
  { "date": "2026-05-01",
    "name": "Dia do trabalho" },
  { "date": "2026-12-25",
    "name": "Natal" }
]
```

## Parte 1 · O que acontece? (2/2)
Continue com o mesmo `dados`.

- d) o `date` do que o `find` acha com o `name` "Natal" ___
- e) `dados[5].name` ___
- f) `dados[5]?.name` com `?? "não tem"` ___
||| >
```json
[
  { "date": "2026-04-21",
    "name": "Tiradentes" },
  { "date": "2026-05-01",
    "name": "Dia do trabalho" },
  { "date": "2026-12-25",
    "name": "Natal" }
]
```

## Parte 2 · Os usuários de teste
Crie no vsx o arquivo `usuarios.js`, com o recurso `/users` da JSONPlaceholder:

1. Mostre quantos usuários vieram.
2. Os 3 primeiros nomes em **ordem alfabética**, com `localeCompare`.
3. Quantos e-mails terminam com `.biz`.
4. O nome da empresa (`company`) do usuário de id 5, com `find` e `?.`.
||| >
```term
Usuários: 10
1. Chelsey Dietrich
2. Clementina DuBuque
3. Clementine Bauch
E-mails .biz: 3
Empresa do 5: Keebler LLC
```

# Desafio
## Quem fez mais tarefas?
Busque **juntos**, com `Promise.all`, os recursos `/users` e `/todos` da JSONPlaceholder.

1. Mostre quantas tarefas são e quantas estão feitas (`completed`), com a porcentagem.
2. Com `reduce`, conte as tarefas feitas de cada usuário.
3. Mostre os 3 primeiros do ranking, com o nome. No empate, o de menor id vem antes.
||| <
```term
200 tarefas, 90 feitas
Feitas: 45%
1º Chelsey Dietrich: 12
2º Clementina DuBuque: 12
3º Leanne Graham: 11
```

{{proxima}}
