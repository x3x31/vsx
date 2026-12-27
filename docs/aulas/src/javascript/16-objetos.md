---
aula: 16
titulo: Objetos literais, propriedades e métodos
sub: Guardar as informações de uma coisa num valor só, com um nome para cada parte, e dar ações a esse valor.
exemplo: ficha.js
roda: sim
espera: Nome: Rafa\nTurma: 2º A\nIdade: 17\nfalse\nSaldo: 13\.5\nAna e Caio
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar um **objeto literal** com propriedades.
2. Ler, mudar, acrescentar e remover propriedades.
3. Escrever **métodos** e usar o **`this`** dentro deles.
4. Trabalhar com um **array de objetos**.

# Explicação
## Uma coisa, várias informações
Um aluno tem nome, idade e turma. Com variáveis soltas, seriam três nomes sem ligação entre si.

Um **objeto** junta todas as informações de uma coisa num valor só. Cada informação é uma **propriedade**, com uma **chave** (o nome) e um **valor**.

O objeto escrito direto no código, entre `{ }`, se chama **objeto literal**.
||| >
```javascript
// variáveis soltas
const nome = "Rafa";
const idade = 16;

// um objeto
const aluno = {
  nome: "Rafa",
  idade: 16,
  turma: "2º A",
};
```

## Como se escreve
Cada propriedade é um par **chave: valor**, separado da próxima por **vírgula**.

A chave é um nome, como o de uma variável. O valor pode ser de qualquer tipo: texto, número, boolean, array e até outro objeto.

A vírgula depois da última propriedade é opcional, e ajuda a acrescentar outras depois.
||| >
```javascript
const livro = {
  titulo: "Iracema",
  paginas: 180,
  emprestado: false,
  autores: ["José de Alencar"],
  editora: { nome: "Clássicos" },
};
```

## Ler uma propriedade
Com **ponto**: `aluno.nome`. É o jeito mais comum.

Com **colchetes** e a chave em texto: `aluno["nome"]`. Serve quando a chave está numa **variável**, ou tem espaço ou acento.

Uma chave que não existe dá `undefined`.
||| >
```javascript
const aluno = {
  nome: "Rafa",
  idade: 16,
};

console.log(aluno.nome);      // Rafa
console.log(aluno["idade"]);  // 16

const campo = "nome";
console.log(aluno[campo]);    // Rafa
// chave que não existe
console.log(aluno.email); // undefined
```

## Mudar, acrescentar e remover
Atribuir numa chave que existe **muda** o valor; numa que não existe, **acrescenta** a propriedade.

**`delete`** remove a propriedade. O operador **`in`** responde se a chave existe.

Como no array, um objeto em `const` pode ter as propriedades mudadas.
||| >
```javascript
const p = { nome: "Bia", idade: 15 };

p.idade = 16;        // muda
p.cidade = "Natal";  // acrescenta
delete p.nome;       // remove

console.log("nome" in p);    // false
console.log("cidade" in p);  // true
```

## Métodos: ações do objeto
Uma propriedade pode guardar uma **função**: ela se chama **método**. É uma ação que o objeto sabe fazer.

Dentro do método, **`this`** é o **próprio objeto**: `this.saldo` é o saldo deste objeto.

Você já usou métodos: `console.log` é o método `log` do objeto `console`.
||| >
```javascript
const conta = {
  saldo: 50,
  depositar(valor) {
    this.saldo += valor;
  },
};

conta.depositar(20);
console.log(conta.saldo);   // 70
```

## Array de objetos
Uma lista de alunos, de produtos ou de jogos vira um **array de objetos**: cada elemento é um objeto com as mesmas chaves.

Os métodos da Aula 14 funcionam igual: o callback recebe um objeto de cada vez.
||| >
```javascript
const turma = [
  { nome: "Ana", nota: 8 },
  { nome: "Bia", nota: 5 },
];

turma.forEach((a) => {
  console.log(`${a.nome}: ${a.nota}`);
});
```

## Percorrer as chaves com for...in
O laço **`for...in`** passa por cada **chave** do objeto.

Com a chave, os colchetes pegam o valor: `objeto[chave]`.

Na Aula 17 você vai ver outros jeitos de percorrer um objeto.
||| >
```javascript
const placar = { azul: 3, verde: 5 };

for (const time in placar) {
  console.log(time, placar[time]);
}
```

```term
azul 3
verde 5
```

## Objeto ou array?
| Use | Quando | Exemplo |
|---|---|---|
| array | uma **lista** de coisas do mesmo tipo, em ordem | as notas da turma |
| objeto | as **partes** de uma coisa, cada uma com nome | a ficha de um aluno |
| array de objetos | uma lista de coisas com várias partes | a turma inteira |
|||
> [!tip] Pergunte: tem ordem ou tem nome?
> Se as informações se distinguem pela **posição**, é array. Se cada uma tem um **nome**, é objeto.

> [!note] JSON
> O formato JSON, da Aula 30, é escrito como objetos e arrays.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Objeto** | valor que junta várias informações, cada uma com um nome |
| **Objeto literal** | objeto escrito no código, entre `{ }` |
| **Propriedade** | cada par chave: valor do objeto |
| **Chave** | o nome da propriedade |
| **Método** | propriedade que guarda uma função: uma ação do objeto |
| **this** | dentro de um método, o próprio objeto |
| **delete / in** | remove uma propriedade / responde se a chave existe |
| **for...in** | laço que passa pelas chaves do objeto |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Objetos | as informações de uma coisa num valor só
Criar | chave: valor entre `{ }` | `{ nome: "Rafa" }` ;; Ler | ponto ou colchetes | `aluno.nome` · `aluno["nome"]` ;; Mudar | atribui na chave | acrescenta se não existe
Método | função dentro do objeto | `conta.depositar(20)` ;; this | o próprio objeto | `this.saldo` ;; Array de objetos | lista de fichas | `turma.filter((a) => a.nota >= 6)`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Vírgula | entre as propriedades | não ponto e vírgula ;; Chave numa variável | use colchetes | `aluno[campo]` ;; Chave que não existe | dá `undefined` | confira com `in`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
O objeto `aluno` junta quatro propriedades.

`aluno.nome` lê com ponto; `aluno["turma"]` lê com colchetes e a chave em texto.
||| >
{{codigo:5-15}}

## O coração do exemplo (2/4)
Atribuir muda a idade e acrescenta a cidade. `delete` remove o `ativo`.

Depois disso, `"ativo" in aluno` responde `false`.
||| >
{{codigo:17-22}}

## O coração do exemplo (3/4)
O comentário lembra: método é função dentro do objeto.

`comprar` e `resumo` são **métodos**. Dentro deles, `this` é a própria `conta`.

Depois da compra de 6.50, o saldo cai de 20 para 13.5.
||| >
{{codigo:24-36}}

## O coração do exemplo (4/4)
Cada aluno da turma é um objeto. O `filter` fica com quem tem nota de 6 para cima; o `map` pega só o nome.
||| >
{{codigo:38-47}}

# Exercício
## Parte 1 · Leia o objeto
Com o objeto ao lado, escreva o resultado de cada linha.

- a) `jogo.nome` ___
- b) `jogo["ano"]` ___
- c) `jogo.notas[1]` ___
- d) `jogo.dono.nome` ___
- e) `jogo.preco` ___
- f) `jogo.descricao()` ___
||| >>
```javascript
const jogo = {
  nome: "Corrida",
  ano: 2024,
  notas: [9, 7, 10],
  dono: { nome: "Bia" },
  descricao() {
    return `${this.nome}, ${this.ano}`;
  },
};
```

## Parte 2 · Ficha do produto
Crie no vsx o arquivo `produto.js` com um objeto `produto` que tenha **nome**, **preço** e **estoque**, e dois métodos:

1. `vender(qtd)`: tira `qtd` do estoque, só se houver o suficiente, e devolve `true` ou `false`;
2. `resumo()`: devolve um texto com nome, preço e estoque.

Venda 3 unidades, tente vender 50 e mostre o resumo.
||| >
```term
Vendeu 3? true
Vendeu 50? false
Caderno: R$ 12.5 (7 no estoque)
```
<p class="muted">Um jeito possível, começando com 10 no estoque.</p>

# Desafio
## Boletim da turma
Crie `boletim.js` com um array de **quatro** alunos, cada um com `nome` e um array `notas` de três notas.

Para cada aluno, calcule a média com `reduce` e acrescente a propriedade `media` no objeto. Depois, mostre o aluno de **maior média** e a lista dos aprovados (média 6 ou mais).

### Antes de entregar, confira
- [ ] As propriedades estão separadas por vírgula?
- [ ] Usei `this` dentro dos métodos?
||| >
```term
Ana: 8.00
Bia: 5.33
Caio: 9.00
Davi: 6.67
Maior média: Caio
Aprovados: Ana, Caio, Davi
```

{{proxima}}
