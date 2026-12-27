---
aula: 1
titulo: Classes, objetos e instanciação
sub: O que é a Orientação a Objetos, o TypeScript e como criar objetos a partir de uma classe.
exemplo: personagens.ts
roda: sim
espera: Lia, maga, vida 100\nRex, ogro, vida 80\ntrue\nobject\nfalse
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é a **Programação Orientada a Objetos** (POO).
2. Dizer o que o **TypeScript** acrescenta ao JavaScript.
3. Diferenciar **classe**, **objeto** e **instância**.
4. Criar objetos com **`new`** (instanciar) e conferir com `instanceof`.

# Explicação
## Programação Orientada a Objetos
**Paradigma** é um jeito de organizar um programa. Na programação **estruturada**, o programa é uma sequência de passos e funções que mexem em variáveis soltas.

Na **Orientação a Objetos** (POO), o programa é um conjunto de **objetos**. Cada objeto junta os seus **dados** e as **ações** que mexem nesses dados.

Num jogo, heróis e itens; numa escola, alunos e turmas: cada coisa dessas vira um objeto.
||| >
```term
Estruturada:
  nomes = ["Lia", "Rex"]
  vidas = [100, 80]
  atacar(i), curar(i)
  (dados e funções separados)

Orientada a Objetos:
  objeto Lia: nome, vida, atacar()
  objeto Rex: nome, vida, atacar()
  (cada um com os seus)
```

## Por que TypeScript
O **TypeScript** é o JavaScript com **tipos**. Você escreve o tipo de cada variável, parâmetro e atributo: `nome: string`, `vida: number`. Isso se chama **anotação de tipo**.

O **compilador** (`tsc`, ou o próprio VS Code) lê o código **antes** de rodar e avisa quando um tipo não combina. Depois, ele tira os tipos e gera JavaScript comum, que é o que roda.

Em projetos grandes com POO, o erro aparece enquanto você digita, e não na mão do usuário.
||| >
```typescript
let nome: string = "Lia";
let vida: number = 100;
let viva: boolean = true;

vida = "cem";   // erro de tipo
```
```term
$ tsc personagens.ts
error TS2322: Type 'string' is not
assignable to type 'number'.
```

## O TypeScript no vsx
O vsx roda o TypeScript **sem conferir os tipos**: ele tira os tipos e executa. Um erro de tipo, como `vida = "cem"`, **não** para o programa no vsx.

Por isso, nas aulas, quando um erro só aparece no compilador, ele vem mostrado assim, num quadro de terminal com `tsc`.

Para ver esses erros no seu computador, use o VS Code ou instale o TypeScript (`npm install -g typescript`) e rode `tsc arquivo.ts`.
||| >
| Onde | Confere os tipos? |
|---|---|
| vsx (Executar) | não: só roda |
| VS Code | sim, enquanto digita |
| `tsc arquivo.ts` | sim, antes de gerar o .js |

> [!tip] Tipos são para quem escreve
> Os tipos não mudam o que o programa faz: servem para achar os enganos antes de rodar.

## Classe e objeto
**Classe** é o **molde**: descreve uma vez quais dados e quais ações todo objeto daquele tipo tem.

**Objeto** é cada coisa criada a partir do molde, com os seus próprios dados. Dizemos que o objeto é uma **instância** da classe.

Pense na planta de uma casa (a classe) e nas casas construídas com ela (os objetos): a mesma planta, casas diferentes, cada uma com a sua cor e os seus moradores.
||| >
```term
classe Heroi   (o molde)
  dados:  nome, tipo, vida
  ações:  apresentar()
        │
    new │ new
        ▼
  Lia (maga)     Rex (ogro)
  vida 100       vida 80
  (instâncias: os objetos)
```

## Escrever uma classe
A palavra **`class`** cria a classe. O nome começa com **maiúscula**, por costume: `Heroi`, `Aluno`, `Produto`.

No TypeScript, os **atributos** (os dados de cada objeto) são **declarados** no começo da classe, com o tipo: `nome: string;`.

Depois vêm o **construtor** e os **métodos** (as ações), sem a palavra `function`.
||| >
```typescript
class Aluno {
  nome: string;
  nota: number;

  constructor(nome: string) {
    this.nome = nome;
    this.nota = 0;
  }

  aprovado(): boolean {
    return this.nota >= 6;
  }
}
```

## constructor e this
O **`constructor`** (construtor) é o método que roda **uma vez**, no momento em que o objeto é criado. Ele recebe os dados iniciais e guarda no objeto.

Dentro da classe, **`this`** é o **próprio objeto** que está sendo criado ou usado. `this.nome = nome` guarda o parâmetro `nome` no atributo `nome` deste objeto.

Um atributo pode começar com um valor fixo, como `this.vida = 100`.
||| >
```typescript
class Conta {
  dono: string;
  saldo: number;

  constructor(dono: string) {
    this.dono = dono;
    this.saldo = 0;   // fixo
  }
}
```

## new: instanciar
**Instanciar** é criar um objeto a partir da classe. Quem faz isso é o **`new`**: `new Classe(...)` chama o `constructor` com os argumentos e devolve o objeto pronto.

Cada `new` cria um objeto **diferente**, com os seus próprios dados. Mudar um não muda o outro.

O tipo da variável pode ser a própria classe: `const c: Conta = new Conta("Ana")`. Normalmente o TypeScript **deduz** esse tipo sozinho (**inferência de tipo**).
||| >
```typescript
const c1 = new Conta("Ana");
const c2 = new Conta("Caio");

c1.saldo = 70;
console.log(c1.saldo);   // 70
console.log(c2.saldo);   // 0
console.log(c1.dono);    // Ana
```

## Acessar e conferir
O **ponto** acessa o que o objeto tem: `lia.nome` lê o atributo, `lia.apresentar()` chama o método.

**`objeto instanceof Classe`** responde se o objeto foi criado por aquela classe. Já **`typeof`** de qualquer objeto dá só `"object"`.

Dois objetos com os mesmos dados **não** são iguais para o `===`: ele compara se são o **mesmo** objeto na memória.
||| >
```typescript
const a = new Conta("Bia");
const b = new Conta("Bia");

console.log(a instanceof Conta);
// true
console.log(typeof a);   // object
console.log(a === b);    // false
console.log(a === a);    // true
```

## O compilador avisa
Com os tipos declarados, o compilador avisa enganos comuns **antes** de rodar: um atributo que não existe, um argumento a menos, um tipo trocado.

No vsx, essas linhas rodam mesmo assim, e o resultado sai estranho (`undefined`). Os tipos servem justamente para não chegar a esse ponto.
||| >
```typescript
const c = new Conta(); // sem dono
c.salddo = 10;         // nome errado
```
```term
$ tsc conta.ts
error TS2554: Expected 1 arguments,
but got 0.
error TS2339: Property 'salddo' does
not exist on type 'Conta'.
```

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **POO** | Programação Orientada a Objetos: o programa feito de objetos |
| **Paradigma** | um jeito de organizar o programa |
| **TypeScript** | o JavaScript com tipos |
| **Anotação de tipo** | o `: string` ou `: number` depois do nome |
| **Compilador (`tsc`)** | confere os tipos e gera o JavaScript |
| **Inferência de tipo** | o TypeScript deduz o tipo sozinho |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Classe** | o molde: os dados e as ações de um tipo de objeto |
| **Objeto / instância** | cada objeto criado a partir da classe |
| **Instanciar** | criar um objeto com `new` |
| **Atributo** | um dado do objeto, como `nome` |
| **Método** | uma ação do objeto, como `apresentar()` |
| **constructor / this** | roda no `new` / o próprio objeto |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Classe | o molde dos objetos
Criar a classe | `class Heroi { }` | nome com maiúscula ;; Atributos | `vida: number;` | com o tipo ;; Construtor | `constructor(nome: string)` | roda no `new`
Instanciar | `new Heroi("Lia")` | um objeto novo ;; Usar | `lia.apresentar()` | com o ponto ;; Conferir | `lia instanceof Heroi` | `true`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Esqueceu o new | `Heroi("Lia")` dá erro | sempre `new` ;; Esqueceu o this | `nome = nome` não guarda | `this.nome = nome` ;; Tipo errado | o vsx não avisa | confira no `tsc`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
A classe `Heroi` declara três atributos com os tipos. O construtor guarda o nome e o tipo recebidos e começa a vida em 100.
||| >>
{{codigo:5-17}}

## O coração do exemplo (2/4)
O método `apresentar` monta o texto com os dados **deste** herói, usando o `this`. O `: string` diz que ele devolve um texto.
||| >>
{{codigo:19-25}}

## O coração do exemplo (3/4)
Dois `new`, dois objetos. Mudar a vida do Rex não muda a da Lia: cada objeto tem os seus dados.
||| >>
{{codigo:27-31}}

## O coração do exemplo (4/4)
O `instanceof` confirma a classe, o `typeof` diz só `object`, e o `===` mostra que são objetos diferentes.
||| >>
{{codigo:33-37}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com a classe ao lado, escreva o resultado de cada linha, em ordem.

- a) `const l = new Lampada("sala")`, depois `l.ligada` ___
- b) `l.ligar();` e `l.ligada` ___
- c) `const q = new Lampada("quarto")` e `q.ligada` ___
||| >
```typescript
class Lampada {
  comodo: string;
  ligada: boolean;

  constructor(comodo: string) {
    this.comodo = comodo;
    this.ligada = false;
  }
  ligar(): void {
    this.ligada = true;
  }
}
```

## Parte 1 · O que aparece? (2/2)
Continue, com os mesmos objetos `l` e `q`.

- d) `l.comodo` ___
- e) `typeof q` ___
- f) `l instanceof Lampada` ___
- g) `l === q` ___
- h) o que o `tsc` diz de `new Lampada()` ___
||| >
```typescript
class Lampada {
  comodo: string;
  ligada: boolean;

  constructor(comodo: string) {
    this.comodo = comodo;
    this.ligada = false;
  }
  ligar(): void {
    this.ligada = true;
  }
}
```

## Parte 2 · Classe Livro
Crie no vsx o arquivo `livro.ts` com a classe `Livro`.

1. Atributos com tipo: `titulo` e `autor` (texto), `paginas` (número) e `lidas` (número, começa em 0).
2. Construtor com título, autor e páginas.
3. Método `ficha(): string`, que devolve o texto da tela ao lado.

Crie dois livros, mude as `lidas` de um deles e mostre as duas fichas.
||| >
```term
Dom Casmurro, de Machado · 40/256
Vidas Secas, de Graciliano · 0/176
```

# Desafio
## Garagem de carros
Crie a classe `Carro` com `modelo` (texto), `ano` e `km` (números) e o método `idade(atual: number): number`, que devolve quantos anos o carro tem.

Crie **três** carros com `new` num array e mostre, com `for...of`, o modelo, a idade em 2026 e os km de cada um. No fim, mostre se o primeiro é `instanceof Carro`.

### Antes de entregar, confira
- [ ] Todos os atributos têm tipo?
- [ ] Cada carro foi criado com `new`?
||| >
```term
Fusca: 40 anos, 120000 km
Uno: 15 anos, 89000 km
Kwid: 2 anos, 21000 km
É um Carro? true
```

{{proxima}}
