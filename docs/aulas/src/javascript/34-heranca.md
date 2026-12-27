---
aula: 34
titulo: Herança, polimorfismo e métodos estáticos
sub: Criar classes a partir de outras, trocar o comportamento herdado e guardar dados na própria classe.
exemplo: herois.js
roda: sim
espera: Lia usa a espada\nTom dá um soco e solta fogo\nBia dá um soco\nHeróis: 3\ntrue
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar uma classe **filha** com `extends`, que **herda** da classe **pai**.
2. Chamar o construtor e os métodos do pai com `super`.
3. **Sobrescrever** um método e usar o **polimorfismo**.
4. Conferir o tipo de um objeto com `instanceof`.
5. Criar propriedades e métodos **estáticos** (`static`).

# Explicação
## Herança: aproveitar uma classe
**Herança** é criar uma classe nova a partir de outra que já existe. A nova recebe **tudo** o que a outra tem.

A classe de origem é a **pai** (ou superclasse). A nova é a **filha** (ou subclasse), criada com **`extends`**.

Assim, o código comum fica num lugar só.
||| >
```javascript
class Animal {
  constructor(nome) {
    this.nome = nome;
  }
  comer() {
    return this.nome + " come";
  }
}

class Cao extends Animal { }

const c = new Cao("Rex");
console.log(c.comer());   // Rex come
```

## super: chamar o construtor do pai
Se a filha tem o **próprio construtor**, ele precisa chamar **`super(...)`** antes de usar o `this`.

O `super(nome)` roda o construtor do pai, que guarda o nome. Depois a filha guarda o que é só dela.

Sem o `super`, o JavaScript dá **erro** ao usar o `this`.
||| >
```javascript
class Cao extends Animal {
  constructor(nome, raca) {
    super(nome);   // pai: nome
    this.raca = raca;
  }
}

const c = new Cao("Rex", "vira-lata");
console.log(c.nome);   // Rex
console.log(c.raca);   // vira-lata
```

## Sobrescrever um método
**Sobrescrever** (override) é a filha escrever um método com o **mesmo nome** de um método do pai. Vale o da filha.

Para **aproveitar** o método do pai dentro do novo, use **`super.metodo()`**: ele roda a versão do pai.
||| >
```javascript
class Animal {
  falar() { return "..."; }
}
class Gato extends Animal {
  falar() { return "Miau"; }
}
class Leao extends Gato {
  falar() {
    return super.falar() + "! Rrr";
  }
}
// Leao: "Miau! Rrr"
```

## Polimorfismo: o mesmo chamado
**Polimorfismo** ("muitas formas") é chamar o **mesmo método** em objetos de classes diferentes e cada um responder do **seu jeito**.

O laço ao lado não pergunta qual é o bicho: só chama `falar()`. Cada classe decide a resposta.

Para incluir um bicho novo, basta criar a classe: o laço não muda.
||| >
```javascript
const bichos = [
  new Gato(),
  new Leao(),
  new Animal(),
];

for (const b of bichos) {
  console.log(b.falar());
}
// Miau
// Miau! Rrr
// ...
```

## instanceof: de que classe é?
O operador **`instanceof`** responde `true` ou `false`: o objeto foi criado por essa classe, **ou por uma filha** dela?

Um leão é um `Leao`, também é um `Gato` e também é um `Animal`. Mas um gato **não** é um `Leao`.
||| >
```javascript
const l = new Leao();
const g = new Gato();

console.log(l instanceof Leao);
// true
console.log(l instanceof Animal);
// true
console.log(g instanceof Leao);
// false
```

## Estáticos: da classe, não do objeto (1/2)
Uma propriedade com **`static`** pertence à **classe**, e não a cada objeto. Ela é usada pelo nome da classe: `Aluno.total`.

Serve para o que é **de todos**, como um contador de objetos criados.

Um objeto **não** enxerga o estático: `a.total` dá `undefined`.
||| >
```javascript
class Aluno {
  static total = 0;

  constructor(nome) {
    this.nome = nome;
    Aluno.total++;
  }
}

const a = new Aluno("Ana");
new Aluno("Caio");
console.log(Aluno.total);   // 2
console.log(a.total);   // undefined
```

## Estáticos: da classe, não do objeto (2/2)
Um **método estático** também é chamado pelo nome da classe, sem criar objeto: `Nota.media(6, 8)`.

Serve para uma conta ou uma regra geral, que não depende de um objeto só. O `Math.max()` que você já usa é um método estático.
||| >
```javascript
class Nota {
  static media(a, b) {
    return (a + b) / 2;
  }
  static aprovado(m) {
    return m >= 6;
  }
}

const m = Nota.media(6, 8);
console.log(m);   // 7
console.log(Nota.aprovado(m));
// true
```

## Quando usar herança?
| Use herança | Não use herança |
|---|---|
| a filha **é um** tipo do pai: o gato **é um** animal | uma coisa só **tem** a outra: o carro **tem um** motor |
| as classes repetem o mesmo código | as classes só se parecem no nome |
| o laço trata todas do mesmo jeito | a filha precisaria apagar o que herdou |

> [!tip] Regra prática
> Pergunte: "X **é um** Y?". Se a resposta for sim, a herança cabe.

> [!note] Estáticos também são herdados
> Uma filha usa os estáticos do pai pelo próprio nome: `Gato.reino()` funciona se `Animal` tiver `static reino()`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Herança** | criar uma classe a partir de outra, recebendo tudo dela |
| **Pai / filha** | a classe de origem (superclasse) e a nova (subclasse) |
| **`extends`** | palavra que diz de qual classe a nova herda |
| **`super`** | chama o construtor ou um método do pai |
| **Sobrescrever** | escrever na filha um método com o mesmo nome do pai |
| **Polimorfismo** | o mesmo chamado, uma resposta para cada classe |
| **`instanceof`** | confere se o objeto é daquela classe ou de uma filha |
| **Estático (`static`)** | da classe, e não de cada objeto |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Herança | uma classe a partir de outra
Criar | `class Gato extends Animal` | herda tudo ;; Construtor | `super(nome)` | antes do `this` ;; Sobrescrever | mesmo nome na filha | vale o da filha
= Polimorfismo | o mesmo chamado
Laço | `b.falar()` | cada classe responde ;; Pai | `super.falar()` | aproveita o do pai ;; Tipo | `l instanceof Animal` | `true` ou `false`
```

## A aula em um slide (2/2)
```scheme
= Estáticos | da classe
Propriedade | `static total = 0` | um valor para todos ;; Método | `static media(a, b)` | usado como `Nota.media()` ;; Objeto | `a.total` | `undefined`
= Cuidados | os enganos mais comuns
Esquecer o `super` | erro ao usar o `this` | chame antes ;; Herança sem "é um" | classe confusa | prefira "tem um"
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/5)
O `total` é **estático**: um contador só, da classe `Heroi`. Cada `new` soma 1 nele, pelo nome da classe.
||| >>
{{codigo:4-11}}

## O coração do exemplo (2/5)
Todo herói sabe `atacar`. O `resumo` é um **método estático**: é chamado como `Heroi.resumo()`.
||| >>
{{codigo:13-20}}

## O coração do exemplo (3/5)
`Guerreira` herda de `Heroi`. O construtor chama `super(nome)` e guarda a arma. O `atacar` dela **sobrescreve** o do pai.
||| >>
{{codigo:22-34}}

## O coração do exemplo (4/5)
`Mago` não tem construtor: usa o do pai. O `atacar` dele aproveita o do pai com `super.atacar()` e completa a frase.
||| >>
{{codigo:36-41}}

## O coração do exemplo (5/5)
**Polimorfismo:** o laço chama `atacar()` em todos, e cada um responde do seu jeito. O mago também é um `Heroi`: `true`.
||| >>
{{codigo:43-54}}

# Exercício
## Parte 1 · O que acontece? (1/2)
Com as classes ao lado, considere `g` um `new Gato("Mimi")` e `l` um `new Leao("Rei")`. Escreva o resultado:

- a) `g.falar()` ___
- b) `l.falar()` ___
- c) `l.nome` ___
||| >>
```javascript
class Animal {
  constructor(n) { this.nome = n; }
  falar() { return "..."; }
  static reino() { return "Animalia"; }
}
class Gato extends Animal {
  falar() { return "Miau"; }
}
class Leao extends Gato {
  falar() {
    return super.falar() + "! Rrr";
  }
}
```

## Parte 1 · O que acontece? (2/2)
Continue com os mesmos `g` e `l`.

- d) `Gato.reino()` ___
- e) `g.reino()` ___
- f) `l instanceof Animal` ___
||| >>
```javascript
class Animal {
  constructor(n) { this.nome = n; }
  falar() { return "..."; }
  static reino() { return "Animalia"; }
}
class Gato extends Animal {
  falar() { return "Miau"; }
}
class Leao extends Gato {
  falar() {
    return super.falar() + "! Rrr";
  }
}
```

## Parte 2 · Formas geométricas
Crie no vsx o arquivo `formas.js`:

1. A classe `Forma` guarda o `nome`, tem `area()`, que devolve 0, e `descrever()`, que mostra o nome e a área com 2 casas.
2. `Retangulo` e `Circulo` herdam de `Forma` e **sobrescrevem** `area()`.
3. O método estático `Forma.maior(lista)` devolve a forma de maior área.

Teste com um retângulo 4 × 3, um círculo de raio 2 e um retângulo 5 × 1.
||| >
```term
Retângulo: 12.00
Círculo: 12.57
Retângulo: 5.00
Maior: Círculo
```

# Desafio
## Folha de pagamento
Crie a classe `Funcionario` (nome e salário) e as filhas `Gerente` e `Estagiario`. O método `pagamento()` muda em cada uma:

- Funcionário: salário menos 10% de desconto.
- Gerente: o pagamento do pai **mais** um bônus.
- Estagiário: o salário inteiro, sem desconto.

Use um estático para contar os funcionários e outro, `Funcionario.folha(lista)`, para somar os pagamentos.

### Antes de entregar, confira
- [ ] O `Gerente` usa `super.pagamento()`?
- [ ] O `folha` funciona com qualquer filha?
||| <
```term
Ana: R$ 2700.00
Caio: R$ 5500.00
Duda: R$ 1200.00
Funcionários: 3
Folha: R$ 9400.00
```

{{proxima}}
