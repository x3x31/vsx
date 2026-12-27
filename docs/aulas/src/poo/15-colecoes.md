---
aula: 15
titulo: Coleções de objetos
sub: Arrays, Map e Set para guardar, buscar, filtrar e ordenar muitos objetos.
exemplo: biblioteca.ts
roda: sim
espera: Iracema: emprestado\nIracema: já saiu\nZ9: não existe\nLivres: 3\nPassa de 300: O Cortiço\nTotal: 1368 páginas\nMenor: Iracema\nGêneros: Romance, História, Fantasia
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Escolher entre **array**, **Map** e **Set**.
2. Buscar, filtrar, transformar e somar com `find`, `filter`, `map` e `reduce`.
3. **Ordenar** objetos por um atributo com `sort`.
4. Guardar a coleção **dentro** de uma classe, protegida.

# Explicação
## Três coleções
Uma **coleção** é um objeto que guarda **muitos** outros. O TypeScript traz três prontas:

- **Array**: uma lista em ordem, com repetidos. Acha pela **posição**.
- **Map** (mapa): pares **chave → valor**. Acha pela **chave**, como o código do livro.
- **Set** (conjunto): valores **sem repetição**.
||| >
| Preciso de | Use |
|---|---|
| uma lista em ordem | `Livro[]` |
| achar pela chave | `Map<string, Livro>` |
| não repetir | `Set<string>` |

## Um array de objetos
`Livro[]` é um array em que **cada posição é um objeto** `Livro`. O compilador só deixa entrar livros.

O laço **`for...of`** passa por cada objeto, em ordem. Dentro dele, use os atributos e os métodos do objeto.

`length` dá a quantidade e `push` põe mais um no fim.
||| >
```typescript
const livros: Livro[] = [
  new Livro("A1", "Iracema", 256),
  new Livro("B2", "Sapiens", 464),
];
const h =
  new Livro("C3", "Hobbit", 336);
livros.push(h);

for (const l of livros) {
  console.log(l.titulo, l.paginas);
}
```

## Funções curtas
Os métodos das coleções recebem uma **função de seta** (_arrow function_): `(l) => l.paginas > 300`.

Leia assim: "para cada livro `l`, devolva `l.paginas > 300`". O que vem antes da seta são os **parâmetros**; depois dela, o **valor devolvido**.

O array chama essa função **uma vez por objeto**. Ela costuma ser chamada de **callback** (função que você entrega para ser chamada depois).
||| >
```typescript
// a forma longa
function grande(l: Livro): boolean {
  return l.paginas > 300;
}

// a mesma, com seta
const grande2 =
  (l: Livro) => l.paginas > 300;
```

## Buscar e filtrar
- **`find`**: o **primeiro** objeto que passa no teste, ou `undefined` se nenhum passar.
- **`filter`**: um array **novo** com **todos** que passam.
- **`some`**: algum passa? **`every`**: todos passam? Os dois dão `true` ou `false`.

Como `find` pode não achar, use `?.` para ler o atributo.
||| >
```typescript
const g = livros.find(
  (l) => l.paginas > 300);
console.log(g?.titulo);

const curtos = livros.filter(
  (l) => l.paginas < 400);
console.log(curtos.length);

livros.some((l) => l.emprestado);
livros.every((l) => l.paginas > 0);
```

## Transformar e somar
**`map`** cria um array novo do **mesmo tamanho**, trocando cada objeto pelo que a função devolve: de livros para títulos.

**`reduce`** junta tudo num **valor só**. A função recebe o **acumulado** e o objeto da vez; o último argumento (`0`) é o valor do começo.
||| >
```typescript
const titulos = livros.map(
  (l) => l.titulo);
console.log(titulos.join(", "));

const total = livros.reduce(
  (soma, l) => soma + l.paginas, 0);
console.log(total);
```
```term
Iracema, Sapiens, Hobbit
1056
```

## Ordenar objetos
**`sort`** recebe uma função que **compara** dois objetos, `a` e `b`. Resultado **negativo**: `a` vem antes; **positivo**: `b` vem antes; **zero**: tanto faz.

`a.paginas - b.paginas` põe o menor primeiro. Para texto, use `localeCompare`, que respeita os acentos.

Cuidado: `sort` **muda o próprio array**. Para manter o original, ordene uma cópia: `[...livros].sort(...)`.
||| >
```typescript
const menor = [...livros].sort(
  (a, b) => a.paginas - b.paginas);

const az = [...livros].sort(
  (a, b) =>
    a.titulo.localeCompare(b.titulo));

console.log(menor[0].titulo);
console.log(az[0].titulo);
```

## Map: achar pela chave
O **Map** guarda pares **chave → valor**. `Map<string, Livro>` diz, entre os sinais `< >`, o tipo da chave e o do valor.

- `set(chave, valor)` guarda; `get(chave)` devolve, ou `undefined`;
- `has(chave)` diz se existe; `delete(chave)` apaga;
- `size` dá a quantidade.

Achar pela chave é direto: não precisa percorrer a lista.
||| >
```typescript
const acervo =
  new Map<string, Livro>();
acervo.set("A1", iracema);
acervo.set("B2", sapiens);

console.log(acervo.get("A1")?.titulo);
console.log(acervo.has("Z9"));
console.log(acervo.size);
```
```term
Iracema
false
2
```

## Percorrer um Map
O `for...of` num Map dá, a cada volta, o par `[chave, valor]`. Escrever `const [cod, l]` separa o par em duas variáveis: é a **desestruturação**.

`values()` dá só os valores e `keys()` só as chaves. Para virar um array e usar `filter` ou `sort`, espalhe: `[...acervo.values()]`.
||| >
```typescript
for (const [cod, l] of acervo) {
  console.log(cod, l.titulo);
}

const lista = [...acervo.values()];
console.log(lista.length);
```
```term
A1 Iracema
B2 Sapiens
2
```

## Set: sem repetidos
O **Set** guarda cada valor **uma vez só**: adicionar de novo não muda nada.

- `add` põe, `has` confere, `delete` tira e `size` conta.
- `new Set(array)` cria o conjunto já **sem os repetidos**.

Para objetos, o Set compara a **referência**: dois livros iguais, criados com `new` separados, contam como dois.
||| >
```typescript
const generos = new Set<string>();
generos.add("Romance");
generos.add("História");
generos.add("Romance");   // ignora
console.log(generos.size);

const notas = [7, 9, 7, 10, 9];
const unicas = new Set(notas);
console.log([...unicas]);
```
```term
2
[ 7, 9, 10 ]
```

## A coleção dentro da classe
Quando a coleção é o coração de uma classe, deixe-a **`private`** e ofereça **métodos**: `adicionar`, `buscar`, `emprestar`.

Assim, ninguém de fora apaga um livro sem querer, e cada regra fica num lugar só. Para mostrar, devolva uma **cópia**.
||| >
```typescript
class Biblioteca {
  private acervo =
    new Map<string, Livro>();

  adicionar(l: Livro): void {
    this.acervo.set(l.codigo, l);
  }
  livros(): Livro[] {
    return [...this.acervo.values()];
  }
}
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Coleção** | objeto que guarda muitos outros |
| **Map** | pares chave → valor; acha pela chave |
| **Set** | conjunto de valores sem repetição |
| **Função de seta** | `(l) => l.paginas`: uma função curta |
| **Callback** | função entregue para ser chamada depois |
| **`find` · `filter`** | o primeiro que passa · todos que passam |
| **`map` · `reduce`** | transforma cada um · junta num valor |
| **Comparador** | a função do `sort`: negativo, `a` primeiro |
| **Desestruturação** | `const [cod, l] = par`: separa em variáveis |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Coleções | guardar muitos objetos
Array | `Livro[]` | ordem e posição ;; Map | `Map<string, Livro>` | `set` · `get` · `has` ;; Set | `Set<string>` | sem repetidos
Buscar | `find` · `filter` | um · todos ;; Transformar | `map` · `reduce` | troca · junta ;; Ordenar | `[...l].sort(cmp)` | numa cópia
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
`find` não achou | dá `undefined` | use `?.` ;; `sort` | muda o original | ordene uma cópia ;; Coleção exposta | qualquer um mexe | `private` e métodos
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/8)
O livro sabe se está emprestado.
||| >>
{{codigo:4-12}}

## O coração do exemplo (2/8)
A biblioteca guarda os livros num **Map** pelo código e os gêneros num **Set**.
||| >>
{{codigo:14-24}}

## O coração do exemplo (3/8)
`get` acha o livro pelo código, sem percorrer nada.
||| >>
{{codigo:26-35}}

## O coração do exemplo (4/8)
Para usar `filter` e `sort`, a biblioteca entrega um array novo.
||| >>
{{codigo:37-40}}

## O coração do exemplo (5/8)
Quatro livros; dois do mesmo gênero. O código Z9 não existe.
||| >>
{{codigo:43-55}}

## O coração do exemplo (6/8)
`filter` pega os livres; `find`, o primeiro com mais de 300 páginas.
||| >>
{{codigo:57-65}}

## O coração do exemplo (7/8)
`reduce` soma as páginas; `sort`, numa cópia, põe o menor primeiro.
||| >>
{{codigo:67-73}}

## O coração do exemplo (8/8)
O Set ficou com três gêneros, sem repetir Romance.
||| >>
{{codigo:75-76}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com o código ao lado, diga o que cada linha mostra.

- a) `p.find((x) => x.idade > 20)?.nome` ___
- b) `p.filter((x) => x.idade < 20).length` ___
- c) `p.map((x) => x.nome).join("-")` ___
- d) `p.reduce((s, x) => s + x.idade, 0)` ___
||| >
```typescript
class Pessoa {
  constructor(
    public nome: string,
    public idade: number,
  ) {}
}
const p = [
  new Pessoa("Ana", 19),
  new Pessoa("Leo", 25),
  new Pessoa("Bia", 31),
];
```

## Parte 1 · O que aparece? (2/2)
Continue, com o mesmo código.

- e) `p.some((x) => x.idade > 30)` ___
- f) `[...p].sort((a, b) => b.idade - a.idade)[0].nome` ___
- g) `new Set(p.map((x) => x.idade > 20)).size` ___
||| >
```typescript
class Pessoa {
  constructor(
    public nome: string,
    public idade: number,
  ) {}
}
const p = [
  new Pessoa("Ana", 19),
  new Pessoa("Leo", 25),
  new Pessoa("Bia", 31),
];
```

## Parte 2 · Estoque da papelaria
Crie no vsx o arquivo `estoque.ts` com `Produto` (nome, quantidade, preço) e `Estoque`, que guarda um array **privado**.

1. Métodos `emFalta()` (quantidade zero), `valorTotal()` (com `reduce`) e `porPreco()` (do mais barato ao mais caro, numa cópia).
2. Cadastre Lápis (R$ 2, 50 un.), Caneta (R$ 4, 30), Caderno (R$ 18, 0) e Mochila (R$ 150, 2).
||| >
```term
Em falta: Caderno
Valor do estoque: R$ 520.00
Mais barato: Lápis
Mais caro: Mochila
```

# Desafio
## Agenda de contatos
`Agenda` guarda os contatos num **`Map`** pelo nome e os grupos num **`Set`**. Adicionar um nome repetido é recusado (use `has`).

Métodos para adicionar, buscar o telefone, remover e listar em ordem alfabética (`localeCompare`).

### Antes de entregar, confira
- [ ] O Map é `private`?
- [ ] O grupo "família" aparece uma vez só?
||| >
```term
Bia já está na agenda
Ana: 9999-1111
Contatos: 3
Grupos: família, trabalho
Sem o Leo: Ana, Bia
```

{{proxima}}
