---
aula: 32
titulo: Classes, objetos e construtores
sub: Um molde para criar vários objetos do mesmo tipo, cada um com os seus dados e as mesmas ações.
exemplo: bichinho.js
roda: sim
espera: Mimi \(gato\): fome 1\nTufão \(cão\): fome 5\ntrue\ntrue
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar a diferença entre **classe** e **objeto**.
2. Escrever uma classe com `constructor` e métodos.
3. Criar objetos com **`new`** e usar o `this`.
4. Conferir o tipo de um objeto com `instanceof`.

# Explicação
## O problema: muitos objetos iguais
Na Aula 16, cada objeto era escrito à mão. Para 30 bichinhos de um jogo, seriam 30 objetos com as **mesmas** chaves e os **mesmos** métodos copiados.

Uma **classe** é um **molde**: descreve uma vez quais dados e quais ações todo objeto daquele tipo tem.

Cada objeto criado a partir dela é uma **instância** da classe.
||| >
```term
classe Bichinho  (o molde)
  dados:  nome, espécie, fome
  ações:  comer(), status()
       │
   new │ new
       ▼
 Mimi (gato)    Tufão (cão)
  fome 1         fome 5
 (instâncias: os objetos)
```

## Escrever uma classe
A palavra **`class`** cria a classe. O nome começa com **maiúscula**, por costume: `Bichinho`, `Aluno`, `Produto`.

Dentro das chaves vão o **construtor** e os **métodos**, sem vírgula entre eles e sem a palavra `function`.
||| >
```javascript
class Aluno {
  constructor(nome) {
    this.nome = nome;
  }

  saudar() {
    return `Oi, ${this.nome}!`;
  }
}
```

## constructor e this
O **`constructor`** é o método que roda **uma vez**, no momento em que o objeto é criado. Ele recebe os dados iniciais e guarda no objeto.

Dentro da classe, **`this`** é o **objeto que está sendo criado** ou usado. `this.nome = nome` cria a propriedade `nome` naquele objeto.

Uma propriedade pode começar com um valor fixo, como `this.fome = 5`.
||| >
```javascript
class Conta {
  constructor(dono, saldo) {
    this.dono = dono;
    this.saldo = saldo;
    this.ativa = true;   // fixo
  }
}
```

## new: criar o objeto
**`new Classe(...)`** cria um objeto novo: chama o `constructor` com os argumentos e devolve o objeto pronto.

Cada `new` cria um objeto **diferente**, com os seus próprios dados. Mudar um não muda o outro.
||| >
```javascript
const c1 = new Conta("Ana", 50);
const c2 = new Conta("Caio", 10);

c1.saldo += 20;
console.log(c1.saldo);   // 70
console.log(c2.saldo);   // 10
console.log(c1.dono);    // Ana
```

## Métodos: as ações
Os **métodos** são as funções da classe. Todos os objetos usam os mesmos métodos, mas cada um com os **seus** dados, por causa do `this`.

Um método pode mudar as propriedades, devolver um valor ou chamar outro método com `this.outro()`.
||| >
```javascript
class Conta {
  constructor(dono, saldo) {
    this.dono = dono;
    this.saldo = saldo;
  }
  depositar(valor) {
    this.saldo += valor;
    return this.saldo;
  }
}
```

## instanceof
**`objeto instanceof Classe`** responde se o objeto foi criado por aquela classe.

Os métodos ficam guardados **uma vez só**, na classe, e não copiados em cada objeto: `a.comer === b.comer` dá `true`. Por isso a classe gasta menos memória que objetos escritos um a um.
||| >
```javascript
const c = new Conta("Bia", 5);

console.log(c instanceof Conta);
// true
console.log([] instanceof Conta);
// false
```

## Objeto literal ou classe?
| Use | Quando |
|---|---|
| objeto literal `{ }` | é **um** objeto só: as configurações, um ponto no mapa |
| classe | vai haver **vários** objetos do mesmo tipo: alunos, produtos, inimigos |

> [!tip] Na disciplina de POO
> Classes são a base da **Programação Orientada a Objetos**. Esta aula e as duas próximas são a introdução; o aprofundamento vem na disciplina de POO, com TypeScript.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Classe** | o molde que descreve os dados e as ações de um tipo de objeto |
| **Objeto / instância** | cada objeto criado a partir da classe |
| **constructor** | o método que roda ao criar o objeto |
| **new** | cria um objeto a partir da classe |
| **this** | dentro da classe, o próprio objeto |
| **Método** | função da classe: uma ação do objeto |
| **instanceof** | pergunta se o objeto foi criado pela classe |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Classe | o molde dos objetos
Criar a classe | `class Bichinho { }` | nome com maiúscula ;; Construtor | `constructor(nome)` | roda no `new` ;; Dados | `this.nome = nome` | em cada objeto
Criar objetos | `new Bichinho("Mimi")` | um objeto novo ;; Métodos | `comer() { }` | sem `function` ;; Conferir | `a instanceof Bichinho` | `true`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Esqueceu o new | `Bichinho("Mimi")` dá erro | sempre `new` ;; Esqueceu o this | `nome = nome` não guarda | `this.nome = nome` ;; Vírgula entre métodos | erro de sintaxe | na classe não tem vírgula
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/3)
A classe `Bichinho` tem o construtor, que guarda nome e espécie e começa a fome em 5.
||| >>
{{codigo:4-10}}

## O coração do exemplo (2/3)
`comer` diminui a fome, sem deixar ficar negativa. `status` monta o texto com os dados **deste** bichinho.
||| >>
{{codigo:12-24}}

## O coração do exemplo (3/3)
Dois `new`, dois objetos. A Mimi come duas vezes e fica com fome 1; o Tufão continua com 5. Os dois usam o **mesmo** método `comer`.
||| >>
{{codigo:26-36}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com a classe ao lado, escreva o resultado de cada linha, em ordem.

- a) `const p = new Placar("Azul")`, depois `p.pontos` ___
- b) `p.marcar(); p.marcar();` e `p.pontos` ___
- c) `const q = new Placar("Verde")` e `q.pontos` ___
||| >
```javascript
class Placar {
  constructor(time) {
    this.time = time;
    this.pontos = 0;
  }
  marcar() {
    this.pontos += 3;
  }
  texto() {
    const t = this.time;
    return `${t}: ${this.pontos}`;
  }
}
```

## Parte 1 · O que aparece? (2/2)
Continue, com os mesmos objetos `p` e `q`.

- d) `p.texto()` ___
- e) `p instanceof Placar` ___
- f) `Placar("Azul")`, sem o `new` ___
||| >
```javascript
class Placar {
  constructor(time) {
    this.time = time;
    this.pontos = 0;
  }
  marcar() {
    this.pontos += 3;
  }
  texto() {
    const t = this.time;
    return `${t}: ${this.pontos}`;
  }
}
```

## Parte 2 · Classe Produto
Crie no vsx o arquivo `produto.js` com a classe `Produto`: nome, preço e estoque no construtor.

1. Método `vender(qtd)`: diminui o estoque se houver o suficiente e devolve `true` ou `false`.
2. Método `repor(qtd)`: aumenta o estoque.
3. Método `resumo()`: devolve um texto com os dados.

Crie dois produtos, venda e reponha, e mostre os resumos.
||| >
```term
Caderno: R$ 12.50 · 7 no estoque
Lápis: R$ 1.20 · 50 no estoque
Vendeu 100 lápis? false
```

# Desafio
## Turma com classes
Crie a classe `Aluno` (nome e um array de notas) com os métodos `adicionarNota(n)`, `media()` e `situacao()` ("Aprovado" com média 6 ou mais).

Depois, crie um array com **três** alunos usando `new`, dê notas a cada um e mostre a situação de todos com `forEach`, e o nome de quem tem a maior média.

### Antes de entregar, confira
- [ ] Usei `this` em todos os métodos?
- [ ] Cada aluno foi criado com `new`?
||| >
```term
Ana: 8.00 · Aprovado
Bia: 5.00 · Reprovado
Caio: 9.00 · Aprovado
Maior média: Caio
```

{{proxima}}
