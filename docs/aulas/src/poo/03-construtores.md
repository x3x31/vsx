---
aula: 3
titulo: Construtores e inicialização de objetos
sub: Deixar cada objeto pronto e correto desde o new, com valores padrão, opcionais e validação.
exemplo: pedido.ts
roda: sim
espera: Ana · mesa 4 · R\$ 31\.00\nCliente · balcão · R\$ 6\.50 · sem sal\nX-burger \+ Suco
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar para que serve o **construtor** e quando ele roda.
2. Usar parâmetros com **valor padrão** e **opcionais** no construtor.
3. Escrever **propriedades de parâmetro** (`public nome: string` no construtor).
4. **Validar** os dados e saber a **ordem** em que o objeto é inicializado.

# Explicação
## O papel do construtor
**Inicializar** é dar os primeiros valores. O **construtor** inicializa o objeto: ele roda **uma vez**, dentro do `new`, e deixa o objeto **pronto para usar**.

Um objeto bem construído já nasce **válido**: um pedido sempre tem cliente, um retângulo nunca tem lado negativo.

O construtor não tem tipo de retorno, porque quem devolve o objeto é o `new`. E cada classe tem **um** construtor só.
||| >
```term
new Pedido("Ana", 4)
  │
  ├─ 1. cria o objeto vazio
  ├─ 2. propriedades de parâmetro
  │     cliente = "Ana", mesa = 4
  ├─ 3. valores da declaração
  │     itens = [], total = 0
  ├─ 4. corpo do constructor
  └─ 5. devolve o objeto pronto
```

## Construtor padrão
Uma classe **sem** construtor ganha um vazio, o **construtor padrão**: `new Caixa()` cria o objeto só com os valores da declaração.

Quando todo objeto precisa de algum dado para existir, escreva o construtor com esse parâmetro: aí o `new` sem ele não passa no compilador.
||| >
```typescript
class Caixa {
  itens: string[] = [];
}
const c = new Caixa();   // ok

class Aluno {
  constructor(public nome: string) {}
}
const a = new Aluno();   // erro
```
```term
error TS2554: Expected 1 arguments,
but got 0.
```

## Valor padrão e parâmetro opcional
**Valor padrão** (`mesa: number = 0`) é usado quando o argumento não vem ou vem `undefined`.

**Parâmetro opcional** (`obs?: string`) pode faltar; aí vale `undefined`. Os opcionais e os com valor padrão vão **no fim** da lista.

Para pular um do meio e informar o seguinte, passe `undefined` no lugar dele.
||| >
```typescript
class Pedido {
  constructor(
    public cliente: string,
    public mesa: number = 0,
    public obs?: string,
  ) {}
}
new Pedido("Ana");        // mesa 0
new Pedido("Ana", 4);     // mesa 4
new Pedido("Bia", undefined,
  "sem cebola");          // mesa 0
```

## Propriedades de parâmetro
No TypeScript, um parâmetro do construtor com **`public`** na frente vira **atributo** sozinho. Isso se chama **propriedade de parâmetro**.

As duas classes ao lado são **iguais**: a segunda só escreve menos. O compilador declara o atributo e faz o `this.nome = nome` por você.

Além de `public`, servem `private`, `protected` e `readonly`, que você vai ver nas Aulas 05, 08 e 18.
||| >
```typescript
// o jeito longo
class Aluno {
  nome: string;
  constructor(nome: string) {
    this.nome = nome;
  }
}

// o mesmo, com public
class Aluno2 {
  constructor(public nome: string) {}
}
```

## Validar no construtor
**Validar** é conferir se os dados fazem sentido antes de guardar. O construtor é o melhor lugar: o objeto **não chega a existir** com dados errados.

Há dois caminhos: **corrigir** o valor (um nome vazio vira "Cliente") ou **recusar** o objeto com um erro, que você vai ver na Aula 16.

O método **`trim()`** tira os espaços do começo e do fim do texto: `" ".trim()` dá `""`.
||| >
```typescript
class Retangulo {
  constructor(
    public largura: number,
    public altura: number,
  ) {
    if (largura <= 0) {
      this.largura = 1;   // corrige
    }
    if (altura <= 0) {
      this.altura = 1;
    }
  }
}
```

## A ordem da inicialização
Primeiro, as **propriedades de parâmetro**; depois, os **valores da declaração** (`a: number = 1`); por último, o **corpo** do construtor.

Por isso, dentro do corpo do construtor, todos esses atributos **já existem** e podem ser usados.

O exemplo ao lado mostra a ordem com `console.log`.
||| >
```typescript
class Teste {
  a: number = 1;
  constructor(public b: number) {
    console.log("a =", this.a);
    console.log("b =", this.b);
  }
}
new Teste(2);
```
```term
a = 1
b = 2
```

## Inicializar com um objeto
Com muitos dados, os argumentos em fila confundem: `new Aluno("Ana", 16, "2A", true)`. Qual é qual?

Uma saída é o construtor receber **um objeto** com nomes. O tipo desse objeto é escrito entre chaves: `{ nome: string; idade: number }`.

Os nomes deixam o `new` fácil de ler, e a ordem não importa mais.
||| >
```typescript
class Aluno {
  nome: string;
  turma: string;
  constructor(d: {
    nome: string;
    turma: string;
  }) {
    this.nome = d.nome;
    this.turma = d.turma;
  }
}
new Aluno({
  turma: "2A", nome: "Ana" });
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Inicializar** | dar os primeiros valores aos atributos |
| **Construtor** | o método que roda no `new` e prepara o objeto |
| **Construtor padrão** | o construtor vazio de uma classe que não escreveu o seu |
| **Valor padrão** | o valor usado quando o argumento não vem: `mesa = 0` |
| **Parâmetro opcional** | pode faltar (`obs?`): vale `undefined` |
| **Propriedade de parâmetro** | `public nome: string` no construtor vira atributo |
| **Validar** | conferir se os dados fazem sentido antes de guardar |
| **`trim()`** | tira os espaços do começo e do fim de um texto |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Construtor | o objeto pronto desde o new
Roda | uma vez, no `new` | sem tipo de retorno ;; Padrão | `mesa: number = 0` | se não vier ;; Opcional | `obs?: string` | vale `undefined`
Atalho | `constructor(public nome: string)` | vira atributo ;; Validar | corrige ou recusa | nasce válido ;; Ordem | declaração, depois o corpo | do construtor
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Opcional no meio | vai no fim da lista | ou passe `undefined` ;; Sem o public | `constructor(nome: string)` | não vira atributo ;; Dois construtores | só um por classe | use padrão e opcional
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/5)
Os atributos com valor na declaração: rodam depois das propriedades de parâmetro e **antes** do corpo do construtor.
||| >>
{{codigo:4-7}}

## O coração do exemplo (2/5)
Três propriedades de parâmetro: `cliente` obrigatório, `mesa` com padrão 0 (balcão) e `obs` opcional. O corpo valida o nome com o `trim()`.
||| >>
{{codigo:9-19}}

## O coração do exemplo (3/5)
O método `pedir` guarda o item e soma o valor no total do pedido.
||| >>
{{codigo:21-24}}

## O coração do exemplo (4/5)
`resumo` troca a mesa 0 por "balcão" e só põe a observação quando ela existe.
||| >>
{{codigo:26-38}}

## O coração do exemplo (5/5)
O primeiro pedido informa a mesa; o segundo pula a mesa com `undefined`, e o nome em branco vira "Cliente".
||| >>
{{codigo:41-51}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com a classe ao lado, diga o valor pedido em cada linha.

- a) `new Ingresso("Duna").sala` ___
- b) `new Ingresso("Duna", 3).sala` ___
- c) `new Ingresso("Duna", -2).sala` ___
- d) `new Ingresso("Duna").meia` ___
||| >
```typescript
class Ingresso {
  pago: boolean = false;
  constructor(
    public filme: string,
    public sala: number = 1,
    public meia?: boolean,
  ) {
    if (sala < 1) this.sala = 1;
  }
}
```

## Parte 1 · O que aparece? (2/2)
Continue:

- e) `new Ingresso("Duna").pago` ___
- f) `new Ingresso("Up", undefined, true).sala` ___
- g) `Object.keys(new Ingresso("Up"))` ___
- h) `new Ingresso()` no `tsc` ___
||| >
```typescript
class Ingresso {
  pago: boolean = false;
  constructor(
    public filme: string,
    public sala: number = 1,
    public meia?: boolean,
  ) {
    if (sala < 1) this.sala = 1;
  }
}
```

## Parte 2 · Classe Retangulo
Crie no vsx o arquivo `retangulo.ts` com a classe `Retangulo`.

1. Propriedades de parâmetro `largura` e `altura`; a altura tem como padrão a própria largura (`altura: number = largura`).
2. Validação: medida menor ou igual a 0 vira 1.
3. Métodos `area()`, `perimetro()` e `ficha()`, com "quadrado" no fim quando os lados são iguais.

Teste com `(5, 3)`, `(4)` e `(-5, 2)`.
||| >
```term
5 x 3: área 15, perímetro 16
4 x 4: área 16, perímetro 16, quadrado
1 x 2: área 2, perímetro 6
```

# Desafio
## Matrícula
Crie a classe `Matricula` com um construtor que recebe **um objeto** `{ aluno, curso, ano? }`; o ano tem padrão 2026.

O construtor monta o `codigo`: 3 letras do curso, o ano e 3 letras do aluno, em maiúsculas. `ativa` começa `true`; `cancelar()` a muda.

### Antes de entregar, confira
- [ ] O `new` usa nomes: `{ aluno: "Ana Souza", ... }`?
- [ ] O código sai em maiúsculas?
||| >
```term
INF-2026-ANA · Ana Souza · ativa
ADM-2025-CAI · Caio Lima · cancelada
```

{{proxima}}
