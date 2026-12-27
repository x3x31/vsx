---
aula: 30
titulo: Manipulação de dados com JSON
sub: O formato de texto que guarda e transporta objetos e arrays entre páginas, arquivos e servidores.
exemplo: mochila.js
roda: sim
espera: string\n54 letras\nmapa\n150\n\{\n  "dono": "Rafa",\n  "moedas": 120,\n  "itens": \[\n    "espada",\n    "mapa"\n  \]\n\}\nJSON inválido!
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **JSON** e para que serve.
2. Reconhecer as regras do formato JSON.
3. Transformar objeto em texto com `JSON.stringify` e texto em objeto com `JSON.parse`.
4. Tratar um JSON inválido com `try...catch`.

# Explicação
## O que é JSON
**JSON** (JavaScript Object Notation, notação de objetos do JavaScript) é um formato de **texto** para guardar dados, escrito como os objetos e arrays do JavaScript.

Um objeto só existe na memória do programa. Para **guardar** (num arquivo, no navegador) ou **enviar** (para um servidor), ele precisa virar **texto**: o JSON.

Quase toda API da internet conversa em JSON, como você vai ver nas Aulas 38 a 41.
||| >
```term
programa A           programa B
{ objeto }           { objeto }
    │                    ▲
stringify              parse
    ▼                    │
'{"nome":"Ana"}' ──────► texto
    (arquivo, internet,
     LocalStorage)
```

## As regras do formato
O JSON parece um objeto do JavaScript, mas é mais **rígido**:

- as chaves vão **sempre** entre **aspas duplas**;
- os textos também, só com aspas duplas;
- valores aceitos: texto, número, `true`, `false`, `null`, array e objeto;
- **não** aceita funções, `undefined`, comentários nem vírgula depois do último item.
||| >
```json
{
  "nome": "Ana",
  "idade": 16,
  "aprovada": true,
  "notas": [8, 9.5, 7],
  "endereco": {
    "cidade": "Natal"
  },
  "apelido": null
}
```

## JSON.stringify: objeto → texto
**`JSON.stringify(valor)`** transforma um objeto ou array num **texto JSON**.

O resultado é uma **string**: dá para guardar, enviar ou mostrar, mas não dá para ler `.nome` direto nele.

As funções e os `undefined` do objeto **somem** no texto.
||| >
```javascript
const aluno = {
  nome: "Ana",
  nota: 9,
  falar() { return "oi"; },
};

const t = JSON.stringify(aluno);
console.log(t);
// {"nome":"Ana","nota":9}
console.log(typeof t);   // string
```

## JSON arrumado
Com mais dois argumentos, o `stringify` **arruma** o texto: `JSON.stringify(valor, null, 2)`.

O `2` é o número de espaços do recuo. O `null` do meio é um filtro, que aqui não é usado.

Fica mais fácil de ler, por exemplo, para salvar num arquivo `.json`.
||| >
```javascript
const p = { nome: "Bia", nota: 8 };

console.log(
  JSON.stringify(p, null, 2)
);
```

```term
{
  "nome": "Bia",
  "nota": 8
}
```

## JSON.parse: texto → objeto
**`JSON.parse(texto)`** faz o caminho de volta: lê o texto JSON e monta o **objeto** (ou array).

Depois do `parse`, as propriedades voltam a funcionar: `.nome`, `[0]`, `map`, `filter`...

O objeto novo é uma **cópia**: mudar um não muda o outro.
||| >
```javascript
const t =
  '{"nome":"Caio","notas":[7,9]}';

const obj = JSON.parse(t);
console.log(obj.nome);       // Caio
console.log(obj.notas[1]);   // 9

const soma = obj.notas
  .reduce((a, n) => a + n, 0);
console.log(soma);   // 16
```

## try...catch: quando o texto está errado
Se o texto não segue as regras, o `JSON.parse` **lança um erro** e o programa **para**.

O **`try...catch`** protege esse trecho: o código do `try` roda; se der erro, em vez de parar, o programa pula para o `catch`, que recebe o erro.
||| >
```javascript
const t = "{ nome: 'Bia' }";

try {
  const obj = JSON.parse(t);
  console.log(obj.nome);
} catch (erro) {
  console.log("Texto inválido");
}
console.log("O programa segue");
```

## Por que esse texto é inválido?
| Texto | Problema |
|---|---|
| `{ nome: "Bia" }` | chave sem aspas |
| `{ "nome": 'Bia' }` | aspas simples |
| `{ "nota": 8, }` | vírgula depois do último |
| `[1, 2, 3]` | nenhum: um array também é JSON válido |

> [!tip] Copiar um objeto
> `JSON.parse(JSON.stringify(obj))` faz uma cópia completa, inclusive dos objetos de dentro. Mas as funções se perdem.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **JSON** | formato de texto para dados, como objetos do JavaScript |
| **JSON.stringify** | transforma objeto ou array em texto JSON |
| **JSON.parse** | transforma texto JSON em objeto ou array |
| **Serializar** | transformar um valor em texto para guardar ou enviar |
| **null** | o valor "nada", aceito no JSON |
| **try...catch** | roda um trecho e, se der erro, pula para o `catch` |
| **API** | serviço que um programa usa pela internet, quase sempre com JSON |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= JSON | dados em forma de texto
Formato | como objeto do JS | chaves e textos com aspas duplas ;; Aceita | texto · número · boolean · null · array · objeto | sem funções ;; Para quê | guardar e enviar | arquivo, navegador, internet
= Ida e volta | stringify e parse
Objeto → texto | `JSON.stringify(obj)` | uma string ;; Arrumado | `JSON.stringify(obj, null, 2)` | com recuo ;; Texto → objeto | `JSON.parse(texto)` | com `try...catch`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Aspas simples ou chave sem aspas | JSON inválido | o parse dá erro ;; Ler `.nome` no texto | o texto é string | faça o `parse` antes ;; Funções no objeto | somem no stringify | JSON guarda só dados
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
O objeto `mochila` tem texto, número e array. O `stringify` transforma tudo num texto só, do tipo `string`, com 54 letras.
||| >>
{{codigo:5-14}}

## O coração do exemplo (2/4)
O `parse` monta o objeto de novo: os itens voltam a ser um array, e as moedas, um número que aceita contas.
||| >>
{{codigo:16-19}}

## O coração do exemplo (3/4)
Com `null, 2`, o JSON sai arrumado, com recuo e um item por linha.
||| >>
{{codigo:21-24}}

## O coração do exemplo (4/4)
O texto tem chave sem aspas e aspas simples: não é JSON. O `try...catch` segura o erro e mostra o aviso, sem parar o programa.
||| >>
{{codigo:26-31}}

# Exercício
## Parte 1 · Válido ou inválido?
Diga se cada texto é um JSON válido e, se não for, o problema.

- a) `{"cor": "azul"}` ___
- b) `{cor: "azul"}` ___
- c) `["a", "b",]` ___
- d) `{"ok": true, "n": null}` ___
- e) `{"nome": 'Ana'}` ___
- f) `42` ___
||| >
> [!tip] Dica
> Confira as aspas das chaves, as aspas dos textos e a última vírgula.

## Parte 2 · Ficha do jogador
Crie no vsx o arquivo `jogador.js` com um objeto do jogador (nome, nível, itens e se está on-line).

1. Transforme em JSON e mostre o tipo e o tamanho do texto, em letras.
2. Faça o `parse` do texto, suba o nível em 1 e acrescente um item.
3. Mostre o JSON novo, arrumado com 2 espaços.
||| >
```term
string
Tamanho: 55 letras
{
  "nome": "Bia",
  "nivel": 4,
  "itens": [
    "arco",
    "escudo"
  ],
  "online": true
}
```

# Desafio
## Ler um boletim em JSON
Crie `boletim.js` que **pergunta** com `prompt` um texto JSON com nome e notas.

- Com o `parse` dentro de um `try...catch`, mostre "JSON inválido" se o texto estiver errado.
- Se estiver certo, mostre o nome, a média com duas casas e se foi aprovado (6 ou mais).

### Antes de entregar, confira
- [ ] Testei com um texto certo e um errado?
- [ ] O `parse` está dentro do `try`?
||| >
```term
JSON? {"nome":"Caio","notas":[7,9]}
Caio: média 8.00
Aprovado
```

{{proxima}}
