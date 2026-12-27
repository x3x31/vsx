---
aula: 8
titulo: Herança e reutilização de código
sub: Criar classes a partir de outras, aproveitando o que já existe e acrescentando o que é novo.
exemplo: funcionarios.ts
roda: sim
espera: Ana: R\$ 8800\.00\nBônus: 1760\.00\nLéo: R\$ 1200\.00\nLéo estuda TI\nBia: R\$ 3000\.00\ntrue\nfalse
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar **herança** e a relação **"é um"**.
2. Criar uma classe **filha** com **`extends`**.
3. Chamar o construtor da classe **mãe** com **`super(...)`**.
4. Usar **`protected`** e conferir a hierarquia com `instanceof`.

# Explicação
## O problema: código repetido
Uma empresa tem funcionários comuns, gerentes e estagiários. Os três têm **nome**, **salário**, **aumento** e **ficha**.

Escrever três classes com tudo isso copiado é perigoso: uma correção na ficha teria que ser feita em três lugares, e um deles sempre fica para trás.

**Herança** resolve: o que é comum fica numa classe só, e as outras **herdam** dela.
||| >
```term
        Funcionario
   nome, salario, aumentar(),
   ficha()
       ▲             ▲
       │ extends     │ extends
   Gerente        Estagiario
   equipe,        curso,
   contratar(),   estudo()
   bonus()
```

## Mãe e filha
A classe que **dá** a herança é a **classe mãe**, também chamada de **superclasse** ou **classe base**.

A que **recebe** é a **classe filha**: **subclasse** ou **classe derivada**. Ela tem tudo o que a mãe tem e acrescenta o que é dela.

Use herança só quando a frase **"a filha é um tipo de mãe"** for verdadeira: um gerente **é um** funcionário. Isso se chama relação **"é um"**.
||| >
| Frase | Herança? |
|---|---|
| Gerente é um Funcionário | sim |
| Carro é um Veículo | sim |
| Carro é um Motor | não: o carro **tem** um motor |
| Aluno é uma Turma | não: a turma **tem** alunos |

## extends
**`class Gerente extends Funcionario`** cria a filha. A palavra **`extends`** quer dizer "estende": a filha estende a mãe.

Sem escrever nada, o gerente já tem `nome`, `salario`, `aumentar()` e `ficha()`. No corpo, vem só o que é **novo**: a equipe, `contratar()` e `bonus()`.

Se a filha não precisa de dados novos no `new`, ela nem escreve construtor: **herda** o da mãe.
||| >
```typescript
class Gerente extends Funcionario {
  equipe: string[] = [];

  contratar(nome: string): void {
    this.equipe.push(nome);
  }
}

const ana = new Gerente("Ana", 8000);
ana.contratar("Bia");   // da filha
ana.aumentar(10);       // herdado
```

## super: o construtor da mãe
Quando a filha **tem** construtor, ele precisa chamar **`super(...)`**: é o construtor da mãe, que prepara a parte herdada (nome e salário).

O `super(...)` vem **antes** de usar o `this`. Sem ele, o compilador recusa, e no vsx o programa para no `new`.

||| >
```typescript
class Estagiario extends Funcionario {
  constructor(
    nome: string, bolsa: number,
    public curso: string,
  ) {
    super(nome, bolsa);
  }
}
```
```term
error TS2377: Constructors for
derived classes must contain a
'super' call.
```

## protected na herança
O que é **`private`** na mãe **não** chega à filha: só a própria mãe usa. O que é **`protected`** chega: a filha usa, mas quem está de fora não.

No exemplo, `salario` é `protected`: o gerente calcula o bônus com `this.salario`, e o programa principal continua sem poder mexer no salário.
||| >
```typescript
class Funcionario {
  constructor(
    public nome: string,
    protected salario: number,
  ) {}
}
class Gerente extends Funcionario {
  bonus(): number {
    return this.salario * 0.1;  // ok
  }
}
ana.salario = 0;  // erro: protected
```

## A hierarquia e o instanceof
Um gerente é um `Gerente` **e também** um `Funcionario`. Por isso, `ana instanceof Funcionario` dá `true`.

O contrário não vale: um funcionário comum **não** é gerente.

E onde o programa espera um `Funcionario`, aceita qualquer filha: uma variável `Funcionario` pode guardar um gerente. Essa ideia é a base do **polimorfismo**, na Aula 10.
||| >
```typescript
const ana = new Gerente("Ana", 8000);
const bia = new Funcionario("Bia", 1);

ana instanceof Gerente;      // true
ana instanceof Funcionario;  // true
bia instanceof Gerente;      // false

const f: Funcionario = ana;  // ok
```

## Uma mãe só
No TypeScript, cada classe estende **uma** mãe só: `extends A, B` não existe. Isso se chama **herança simples**.

Mas a herança pode ter **vários níveis**: `Estagiario` estende `Funcionario`, que poderia estender `Pessoa`. A filha herda de todos acima dela.

Muitos níveis deixam o código difícil de seguir. Quando a relação é **"tem um"**, use **composição** (Aula 14), e não herança.
||| >
```term
Pessoa         nome
  ▲
Funcionario    + salario
  ▲
Estagiario     + curso

um estagiário tem nome,
salário e curso
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Herança** | uma classe recebe tudo o que outra tem |
| **Classe mãe (superclasse, base)** | a classe que dá a herança |
| **Classe filha (subclasse, derivada)** | a classe que herda e acrescenta |
| **`extends`** | cria a filha: `class Gerente extends Funcionario` |
| **`super(...)`** | chama o construtor da mãe |
| **"é um"** | o teste da herança: um gerente é um funcionário |
| **`protected`** | a filha usa; quem está de fora, não |
| **Herança simples** | cada classe tem uma mãe só |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Herança | aproveitar e acrescentar
Criar | `class Gerente extends Funcionario` | filha da mãe ;; Herda | atributos e métodos | sem reescrever ;; Acrescenta | `contratar()`, `bonus()` | o que é dela
Construtor | `super(nome, bolsa)` | antes do `this` ;; protected | `protected salario` | a filha usa ;; Confere | `ana instanceof Funcionario` | `true`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Sem super | o construtor não passa | chame `super(...)` ;; private na mãe | a filha não vê | use `protected` ;; "Tem um" | carro não é motor | use composição
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/9)
A classe mãe: nome público e salário `protected`, para as filhas poderem usar.
||| >>
{{codigo:4-9}}

## O coração do exemplo (2/9)
Os dois métodos da mãe, que todas as filhas vão herdar.
||| >>
{{codigo:11-19}}

## O coração do exemplo (3/9)
`Gerente` estende `Funcionario` e acrescenta a equipe e o `contratar`. Não tem construtor: usa o da mãe.
||| >>
{{codigo:21-27}}

## O coração do exemplo (4/9)
O `bonus` usa o `salario`, que é `protected`: 10% por pessoa da equipe.
||| >>
{{codigo:29-34}}

## O coração do exemplo (5/9)
`Estagiario` recebe um dado a mais, o curso. Por isso tem construtor, e o `super` passa nome e bolsa para a mãe.
||| >>
{{codigo:36-43}}

## O coração do exemplo (6/9)
O método novo do estagiário usa o `nome`, herdado, e o `curso`, dele.
||| >>
{{codigo:45-49}}

## O coração do exemplo (7/9)
Três objetos, de três classes da mesma família.
||| >>
{{codigo:51-55}}

## O coração do exemplo (8/9)
A gerente usa os métodos dela e os herdados: com 10% de aumento, o salário vai a 8800, e o bônus a 1760.
||| >>
{{codigo:57-62}}

## O coração do exemplo (9/9)
A mesma `ficha` herdada serve para todos. O `instanceof` mostra a hierarquia.
||| >>
{{codigo:63-68}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com as classes ao lado, `c = new Cao("Rex")` e `a = new Animal("Mimi")`.

- a) `c.comer()` ___
- b) `c.latir()` ___
- c) `a.latir()`, no `tsc` e no vsx ___
- d) `c instanceof Animal` ___
||| >
```typescript
class Animal {
  constructor(public nome: string) {}

  comer(): string {
    return `${this.nome} come`;
  }
}

class Cao extends Animal {
  latir(): string {
    return "Au!";
  }
}
```

## Parte 1 · O que aparece? (2/2)
Continue, com os mesmos objetos.

- e) `a instanceof Cao` ___
- f) `Cao` precisa de construtor? Por quê? ___
- g) "Cão é um Animal" e "Animal é um Cão": qual vale? ___
||| >
```typescript
class Animal {
  constructor(public nome: string) {}

  comer(): string {
    return `${this.nome} come`;
  }
}

class Cao extends Animal {
  latir(): string {
    return "Au!";
  }
}
```

## Parte 2 · Veículos
Crie no vsx o arquivo `veiculos.ts` com a mãe `Veiculo`: `modelo`, `ano`, `km` protegido (começa 0), `rodar(km)` e `ficha()`.

1. `Carro extends Veiculo`: recebe também `portas`; método `tipo()`.
2. `Moto extends Veiculo`: recebe também `cilindradas`; método `revisao()`, `true` a partir de 1000 km.
||| >
```term
Onix (2023): 1500 km
carro de 4 portas
CG (2021): 800 km
Revisão? false
É um Veiculo? true
```

# Desafio
## Contas do banco
Mãe `Conta`: `titular`, `saldo` protegido, `depositar(v)` e `ficha()`.

- `Poupanca`: recebe a `taxa`; tem `renderJuros()`.
- `Corrente`: recebe o `limite`; `sacar(v)` aceita saldo negativo até o limite e devolve `true` ou `false`.

### Antes de entregar, confira
- [ ] As filhas chamam `super(...)`? O saldo é `protected`?
||| >
```term
Poupança Ana: R$ 1010.00
Corrente Caio: R$ -150.00
Saque além do limite: false
```

{{proxima}}
