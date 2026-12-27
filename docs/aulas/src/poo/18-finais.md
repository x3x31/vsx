---
aula: 18
titulo: Membros e classes finais
sub: O que não pode mudar depois de criado, e classes que ninguém estende nem cria de fora.
exemplo: configuracao.ts
roda: sim
espera: Escola v2\.1, até 50 usuários\nIdiomas: pt, en\nCongelado: não mudou\n123\.456\.789-09\nInválido: null
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um membro **final** e como o TypeScript o faz.
2. Usar **`readonly`** e **`static readonly`** para o que não muda.
3. Congelar objetos e arrays ao rodar com **`Object.freeze`**.
4. Usar o **construtor privado** para controlar a criação e impedir a herança.

# Explicação
## Final: o que não muda
Em várias linguagens, como Java, a palavra **`final`** marca o que **não pode mudar**: um atributo que não troca de valor, um método que as filhas não sobrescrevem, uma classe que ninguém estende.

O TypeScript **não tem** a palavra `final`. Ele chega ao mesmo resultado com outras ferramentas, uma para cada caso.
||| >
| Em Java | No TypeScript |
|---|---|
| atributo `final` | `readonly` |
| constante `static final` | `static readonly` |
| objeto imutável | `Object.freeze` |
| classe `final` | construtor `private` |

## readonly: só no construtor
Um atributo **`readonly`** (só de leitura) recebe valor **na declaração** ou **no construtor**, e depois nunca mais.

Tentar mudar depois é recusado pelo compilador. É ideal para o que identifica o objeto: o número da conta, o CPF, a data de criação.
||| >
```typescript
class Conta {
  readonly numero: number;
  constructor(n: number) {
    this.numero = n;      // ok
  }
}
const c = new Conta(10);
c.numero = 99;            // recusado
```
```term
error TS2540: Cannot assign to
'numero' because it is a
read-only property.
```

## Constantes da classe
**`static readonly`** cria uma **constante** que pertence à classe: um valor só, para todos os objetos, que nunca muda.

Por costume, as constantes vêm em **MAIÚSCULAS**, com `_` entre as palavras: `MAX_USUARIOS`. Assim se vê, de longe, que não mudam.

Elas trocam os **números mágicos** por nomes: `Configuracao.MAX_USUARIOS` diz o que o `50` é.
||| >
```typescript
class Configuracao {
  static readonly VERSAO = "2.1";
  static readonly MAX_USUARIOS = 50;
}

const m = Configuracao.MAX_USUARIOS;
console.log(m);
// recusado:
Configuracao.VERSAO = "3";
```

## Congelar ao rodar
O `readonly` existe **só para o compilador**: quando vira JavaScript, ele some. Para garantir **ao rodar**, use **`Object.freeze`** (congelar).

Num objeto congelado, mudar, pôr ou tirar atributos **não funciona**: num array, `push` lança um erro.

O congelamento é **raso**: só vale para o primeiro nível. Um objeto dentro do congelado continua mudável.
||| >
```typescript
const dias = Object.freeze(
  ["seg", "ter", "qua"]);

try {
  (dias as string[]).push("qui");
} catch {
  console.log("não mudou");
}
console.log(dias.length);
```
```term
não mudou
3
```

## Arrays só de leitura
**`readonly string[]`** é um array que o compilador não deixa mudar: `push`, `pop` e `sort` são recusados. Ler, percorrer e usar `map` e `filter` continuam valendo.

Atenção: `readonly idiomas: string[]` impede só **trocar** o array por outro; o `push` ainda passa. Para impedir os dois, use `readonly idiomas: readonly string[]`.
||| >
```typescript
const a: readonly string[] =
  ["pt", "en"];
a.push("es");          // recusado
const b = a.map(
  (x) => x.toUpperCase());
console.log(b);
```
```term
error TS2339: Property 'push' does
not exist on type 'readonly
string[]'.
```

## as const
**`as const`** (como constante) transforma um objeto ou array escrito no código em **todo `readonly`**, em todos os níveis, para o compilador.

Os valores também ficam **exatos**: o tipo de `tema` passa a ser `"escuro"`, e não qualquer `string`.
||| >
```typescript
const PADRAO = {
  tema: "escuro",
  idiomas: ["pt", "en"],
} as const;

// os dois são recusados:
PADRAO.tema = "claro";
PADRAO.idiomas.push("es");
```

## Construtor privado
Um **`private constructor`** impede o `new` **fora** da classe. Para criar um objeto, só pelos **métodos estáticos** que a própria classe oferece.

Esses métodos se chamam **métodos de fábrica**: eles podem **validar** antes de criar. Assim, um CPF inválido **nunca chega a existir**: `criar` devolve `null`.
||| >
```typescript
class Cpf {
  private constructor(
    readonly numero: string) {}

  static criar(t: string) {
    if (t.length !== 11) return null;
    return new Cpf(t);
  }
}
new Cpf("1");             // recusado
const c = Cpf.criar("12345678909");
```

## Classe que ninguém estende
Com o construtor privado, a classe também **não pode ser estendida**: a filha precisaria chamar `super()`, e o construtor da mãe está fechado.

É o jeito do TypeScript de ter uma classe **final**. Use quando a classe deve ficar **exatamente** como foi feita: um valor como CPF ou dinheiro.
||| >
```typescript
class CpfEspecial extends Cpf {}
```
```term
error TS2675: Cannot extend a class
'Cpf'. Class constructor is marked
as private.
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Final** | o que não muda, não é sobrescrito ou não é estendido |
| **`readonly`** | só de leitura: valor só na declaração ou no construtor |
| **Constante** | `static readonly`: um valor da classe que nunca muda |
| **`Object.freeze`** | congela o objeto ao rodar (só o primeiro nível) |
| **`readonly string[]`** | array que o compilador não deixa mudar |
| **`as const`** | tudo `readonly`, com os valores exatos |
| **Construtor privado** | só a própria classe usa `new` |
| **Método de fábrica** | método estático que cria o objeto, validando |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Final | o que não pode mudar
Atributo | `readonly numero` | só no construtor ;; Constante | `static readonly MAX = 50` | em MAIÚSCULAS ;; Ao rodar | `Object.freeze(obj)` | congela o 1º nível
Array | `readonly string[]` | sem `push` ;; Literal | `{ ... } as const` | tudo `readonly` ;; Classe | `private constructor` | sem `new` e sem `extends`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
`readonly` ao rodar | some | use `Object.freeze` ;; `readonly lista: T[]` | ainda aceita `push` | `readonly T[]` ;; `freeze` | é raso | o de dentro muda
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/7)
Duas constantes da classe e um array que não pode mudar.
||| >>
{{codigo:4-9}}

## O coração do exemplo (2/7)
O construtor guarda uma **cópia congelada** dos idiomas.
||| >>
{{codigo:11-18}}

## O coração do exemplo (3/7)
O resumo usa as constantes pelo nome da classe.
||| >>
{{codigo:20-27}}

## O coração do exemplo (4/7)
O construtor do CPF é privado: só `criar` faz um, e só se o número for válido.
||| >>
{{codigo:29-41}}

## O coração do exemplo (5/7)
O número é `readonly`: formatar só lê, sem mudar.
||| >>
{{codigo:43-50}}

## O coração do exemplo (6/7)
Mesmo forçando o tipo com `as`, o array congelado não aceita o `push`.
||| >>
{{codigo:52-62}}

## O coração do exemplo (7/7)
O CPF válido é criado e formatado; o inválido nem existe.
||| >>
{{codigo:64-67}}

# Exercício
## Parte 1 · Compila ou não? (1/2)
Com o código ao lado, diga se cada linha **compila**, e por quê.

- a) `const t = new Turma("A")` ___
- b) `t.codigo = "B"` ___
- c) `t.alunos.push("Ana")` ___
||| >
```typescript
class Turma {
  static readonly LIMITE = 40;
  readonly alunos: string[] = [];
  constructor(
    readonly codigo: string) {}
}
class Senha {
  private constructor(
    readonly valor: string) {}
  static gerar() {
    return new Senha("x7k2");
  }
}
```

## Parte 1 · Compila ou não? (2/2)
Continue, com o mesmo código.

- d) `Turma.LIMITE = 50` ___
- e) `new Senha("abc")` ___
- f) `Senha.gerar().valor` ___
- g) `class Forte extends Senha {}` ___
||| >
```typescript
class Turma {
  static readonly LIMITE = 40;
  readonly alunos: string[] = [];
  constructor(
    readonly codigo: string) {}
}
class Senha {
  private constructor(
    readonly valor: string) {}
  static gerar() {
    return new Senha("x7k2");
  }
}
```

## Parte 2 · Ponto imutável
Crie no vsx o arquivo `ponto.ts`. A classe `Ponto` tem `x` e `y` **`readonly`** e a constante `static readonly ORIGEM`.

1. `mover(dx, dy)` **não muda** o ponto: devolve um `Ponto` **novo**.
2. `distancia(outro)` usa `Math.hypot(dx, dy)`, que calcula a hipotenusa.
||| >
```term
A = (1, 2)
B = (4, 6)
A continua (1, 2)
Distância: 5
Origem: (0, 0)
```

# Desafio
## Dinheiro sem erro
`Dinheiro` guarda os **centavos** num `readonly`, tem **construtor privado** e as fábricas `deReais` e `deCentavos`, que lançam um erro para valor negativo.

`somar` devolve um `Dinheiro` novo. `static readonly ZERO` serve de começo para somar o carrinho.

### Antes de entregar, confira
- [ ] Nenhum método muda os centavos?
- [ ] `new Dinheiro(5)` é recusado?
||| >
```term
R$ 10.50 + R$ 2.25 = R$ 12.75
Carrinho: R$ 32.75
Erro: valor negativo
```

{{proxima}}
