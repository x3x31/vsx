---
aula: 17
titulo: Generics e enum
sub: Classes e funções que servem para qualquer tipo, e listas fixas de valores com nome.
exemplo: chamados.ts
roda: sim
espera: Fila: 3\nUrgente: #2 \(Alta\)\n#1: fechado\nAtende: Ana
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar **classes** e **funções genéricas** com `<T>`.
2. **Restringir** o tipo genérico com `extends`.
3. Reconhecer os genéricos que você já usa: `Array`, `Map`, `Set`.
4. Criar **enums** de número e de texto, e usá-los com `switch`.

# Explicação
## Uma fila para cada tipo?
Uma fila de chamados, uma fila de nomes, uma fila de pedidos: o código é **o mesmo**, só muda o tipo do que entra.

Copiar a classe para cada tipo repete código. Usar **`any`** (qualquer coisa) aceita tudo, mas o compilador **para de conferir**: um número entra na fila de nomes e ninguém avisa.

A saída é deixar o **tipo** ser um **parâmetro**.
||| >
```typescript
class FilaDeNomes {
  itens: string[] = [];
}
class FilaDeChamados {
  itens: Chamado[] = [];
}

// aceita tudo, confere nada
class FilaQualquer {
  itens: any[] = [];
}
```

## Generics: o tipo como parâmetro
**Generics** (genéricos) são classes e funções com um **parâmetro de tipo**, escrito entre `< >`. Por costume, ele se chama **`T`** (de _type_, tipo).

Dentro da classe, `T` é usado como qualquer tipo. Quem cria o objeto **escolhe** o `T`: `new Fila<string>()` é uma fila só de textos.

O compilador confere tudo: na fila de textos, um número é recusado.
||| >
```typescript
class Fila<T> {
  private itens: T[] = [];
  entrar(item: T): void {
    this.itens.push(item);
  }
}

const nomes = new Fila<string>();
nomes.entrar("Ana");     // ok
nomes.entrar(42);        // recusado
```

## Funções genéricas
Uma função também pode ter um parâmetro de tipo: `primeiro<T>` devolve o primeiro item de uma lista de **qualquer** tipo, com o tipo certo.

Na chamada, quase nunca é preciso escrever o `<T>`: o compilador **deduz** pelo argumento. Isso se chama **inferência de tipo**.
||| >
```typescript
function primeiro<T>(lista: T[]): T {
  return lista[0];
}

const n = primeiro([10, 20]);
const s = primeiro(["a", "b"]);
// n é number; s é string

n.toFixed(1);       // ok
s.toUpperCase();    // ok
```

## Restringir o tipo
Às vezes a função precisa de algo do `T`. Escrever `x.prioridade` com um `T` qualquer é recusado: nem todo tipo tem prioridade.

**`T extends ComPrioridade`** (restrição) diz que `T` pode ser qualquer tipo **que tenha** prioridade. Chamados, tarefas e pedidos servem; textos, não.
||| >
```typescript
interface ComPrioridade {
  prioridade: number;
}
function urgente<
  T extends ComPrioridade,
>(x: T): boolean {
  return x.prioridade > 2;
}
urgente(chamado);   // ok
urgente("Ana");     // recusado
```

## Genéricos que você já usa
`string[]` é um jeito curto de escrever **`Array<string>`**: o array é uma classe genérica. Na aula passada, `Map<string, Livro>` e `Set<string>` também eram.

Uma classe pode ter **mais de um** parâmetro de tipo, separados por vírgula: o `Map` tem `K` (de _key_, chave) e `V` (de _value_, valor).
||| >
```typescript
const a: Array<number> = [1, 2];
const b: number[] = [1, 2];  // igual

class Par<A, B> {
  constructor(
    public primeiro: A,
    public segundo: B,
  ) {}
}
const p = new Par("Ana", 19);
```

## Enum: valores com nome
Um **enum** (enumeração) é uma lista **fixa** de valores, cada um com um **nome**: as prioridades Baixa, Média e Alta.

Sem enum, o código fica cheio de **números mágicos**: o que quer dizer prioridade `3`? Com enum, `Prioridade.Alta` se explica sozinha.

O enum de número também faz o caminho de volta: `Prioridade[3]` dá o **nome** `"Alta"`.
||| >
```typescript
enum Prioridade {
  Baixa = 1,
  Media = 2,
  Alta = 3,
}

const p = Prioridade.Alta;
console.log(p);
console.log(Prioridade[p]);
```
```term
3
Alta
```

## Enum de texto
Cada valor do enum também pode ser um **texto**. Fica mais claro ao mostrar no console ou ao salvar num arquivo.

Uma variável do tipo `Status` só aceita os valores do enum: um texto qualquer, mesmo igual, é recusado. Assim, um erro de digitação como `"fechdo"` nunca entra.
||| >
```typescript
enum Status {
  Aberto = "aberto",
  Fechado = "fechado",
}

let s: Status = Status.Aberto;
console.log(s);
s = "fechado";    // recusado
```
```term
aberto
```

## Enum com switch
O **`switch`** (escolha) combina bem com enum: um `case` para cada valor.

Como o enum tem um conjunto fixo de valores, fica fácil conferir se **todos** foram tratados.
||| >>
```typescript
function prazo(p: Prioridade): string {
  switch (p) {
    case Prioridade.Alta:
      return "hoje";
    case Prioridade.Media:
      return "3 dias";
    case Prioridade.Baixa:
      return "1 semana";
  }
}
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Generics** | classes e funções com um parâmetro de tipo |
| **Parâmetro de tipo** | o `T` de `Fila<T>`: quem usa escolhe o tipo |
| **Inferência de tipo** | o compilador deduz o tipo pelo valor |
| **Restrição** | `T extends X`: só tipos que têm o que `X` pede |
| **`any`** | qualquer tipo: o compilador para de conferir |
| **Enum** | lista fixa de valores, cada um com nome |
| **Número mágico** | número solto no código, sem dizer o que é |
| **`switch`** | escolhe um caminho para cada valor |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Generics | o tipo como parâmetro
Classe | `class Fila<T>` | `new Fila<string>()` ;; Função | `function primeiro<T>(l: T[])` | o tipo é deduzido ;; Restrição | `T extends ComPrioridade` | só quem tem
Já usados | `Array<T>`, `Map<K, V>`, `Set<T>` | genéricos prontos ;; Vários | `Par<A, B>` | separados por vírgula ;; Evite | `any` | não confere nada
```

## A aula em um slide (2/2)
```scheme
= Enum | valores fixos com nome
Número | `Alta = 3` | `Prioridade[3]` dá "Alta" ;; Texto | `Aberto = "aberto"` | mais claro no console ;; Uso | `switch` com um `case` por valor | sem números mágicos
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/10)
Dois enums: um de número, para a prioridade; um de texto, para o status.
||| >>
{{codigo:4-13}}

## O coração do exemplo (2/10)
Todo chamado começa aberto. A prioridade só aceita valores do enum.
||| >>
{{codigo:15-22}}

## O coração do exemplo (3/10)
A fila genérica: `T` é o tipo do que entra.
||| >>
{{codigo:24-30}}

## O coração do exemplo (4/10)
`sair` devolve um `T`, ou `undefined` se a fila estiver vazia. `shift` tira o primeiro.
||| >>
{{codigo:31-37}}

## O coração do exemplo (5/10)
A restrição: `T` pode ser qualquer tipo que tenha prioridade.
||| >>
{{codigo:39-45}}

## O coração do exemplo (6/10)
Procura o de maior prioridade, sem saber se é chamado ou outra coisa.
||| >>
{{codigo:46-53}}

## O coração do exemplo (7/10)
Três chamados, com nomes no lugar de números mágicos.
||| >>
{{codigo:55-60}}

## O coração do exemplo (8/10)
A fila de chamados, e o mais urgente. `Prioridade[3]` dá o nome "Alta".
||| >>
{{codigo:62-71}}

## O coração do exemplo (9/10)
`sair` pode dar `undefined`: por isso o `if`.
||| >>
{{codigo:73-77}}

## O coração do exemplo (10/10)
A mesma classe `Fila`, agora com textos.
||| >>
{{codigo:79-83}}

# Exercício
## Parte 1 · Compila ou não? (1/2)
Com o código ao lado, diga se cada linha **compila** e, se compilar, o que mostra.

- a) `console.log(Cor.Verde)` ___
- b) `console.log(Tam[2])` ___
- c) `const c: Cor = "azul"` ___
||| >
```typescript
enum Cor {
  Azul = "azul",
  Verde = "verde",
}
enum Tam { P = 1, M = 2, G = 3 }

function ultimo<T>(l: T[]): T {
  return l[l.length - 1];
}
const caixa = new Map<string, Tam>();
```

## Parte 1 · Compila ou não? (2/2)
Continue, com o mesmo código.

- d) `ultimo([1, 2, 3]).toFixed(1)` ___
- e) `ultimo(["a", "b"]).toFixed(1)` ___
- f) `caixa.set("Ana", Tam.G)` ___
- g) `caixa.set("Leo", "G")` ___
||| >
```typescript
enum Cor {
  Azul = "azul",
  Verde = "verde",
}
enum Tam { P = 1, M = 2, G = 3 }

function ultimo<T>(l: T[]): T {
  return l[l.length - 1];
}
const caixa = new Map<string, Tam>();
```

## Parte 2 · Um par de qualquer coisa
Crie no vsx o arquivo `par.ts` com a classe genérica `Par<A, B>`, que guarda dois valores de tipos diferentes.

1. O método `texto()` mostra `(primeiro, segundo)`.
2. O método `trocar()` devolve um **`Par<B, A>`** novo, com os dois invertidos. Teste com três pares.
||| >
```term
(Ana, 19)
(19, Ana)
(true, 3.5)
```

# Desafio
## Pedidos da loja
Um enum de texto `StatusPedido` (novo, pago, enviado, entregue) e a classe genérica `Repositorio<T extends { id: number }>`, com `salvar`, `buscar(id)` e `filtrar(teste)`.

`avancar(p)` usa `switch` para levar o pedido ao status seguinte.

### Antes de entregar, confira
- [ ] O status nunca é um texto solto?
- [ ] `Repositorio` serviria para outro tipo com `id`?
||| >
```term
#1: pago
#2: enviado
#3: novo
Enviados: 1
Busca #2: Fone
```

{{proxima}}
