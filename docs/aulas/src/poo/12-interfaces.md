---
aula: 12
titulo: Interfaces e implementação de interfaces
sub: Contratos que dizem o que um objeto precisa ter, para classes sem parentesco serem usadas do mesmo jeito.
exemplo: dispositivos.ts
roda: sim
espera: Sala: true\nRobô: true\nBateria: 20\nDepois: false false\nBateria: 100
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **interface** (um contrato).
2. Declarar interfaces e **implementá-las** com **`implements`**.
3. Implementar **várias** interfaces numa classe só.
4. Usar interfaces como **tipo** e comparar com classes abstratas.

# Explicação
## Um contrato
Uma **interface** é um **contrato**: lista o que um objeto **precisa ter** (atributos e métodos), sem nenhum código dentro.

Pense na tomada: abajur, geladeira e carregador são bem diferentes, mas têm o **mesmo encaixe**.

Na casa inteligente, a lâmpada e o robô não têm parentesco, mas os dois **ligam e desligam**: os dois cumprem o contrato `Ligavel`.
||| >
```term
     contrato Ligavel
     ligado, ligar(), desligar()
       ▲               ▲
       │ implements    │ implements
   Lampada           Robo
   (sem parentesco entre elas)
```

## Declarar uma interface
A palavra **`interface`** cria o contrato. Dentro, vão os **atributos** com o tipo e os **métodos** só com a assinatura, como nos métodos abstratos.

O nome costuma dizer uma **capacidade**: `Ligavel`, `Recarregavel`, `Imprimivel`. Também é comum um nome de coisa: `Produto`, `Usuario`.

A interface **não tem** construtor nem corpo de método: ela não faz nada, só descreve.
||| >
```typescript
interface Ligavel {
  ligado: boolean;
  ligar(): void;
  desligar(): void;
}

interface Recarregavel {
  bateria: number;
  recarregar(): void;
}
```

## implements: cumprir o contrato
**`class Lampada implements Ligavel`** promete que a classe tem **tudo** o que o contrato pede. O compilador confere a promessa.

Se faltar um membro, ou se um tipo não combinar, a classe não compila, e o erro diz exatamente o que falta.

A classe pode ter **mais** do que o contrato pede: a lâmpada tem também o cômodo.
||| >
```typescript
class Lampada implements Ligavel {
  ligado = false;
  ligar() { this.ligado = true; }
  // esqueceu o desligar
}
```
```term
error TS2420: Class 'Lampada'
incorrectly implements interface
'Ligavel'. Property 'desligar' is
missing in type 'Lampada' but
required in type 'Ligavel'.
```

## Vários contratos
Uma classe **estende** uma mãe só, mas pode **implementar** quantas interfaces quiser, separadas por vírgula.

O robô é `Ligavel` **e** `Recarregavel`. Ele pode ser usado onde se espera qualquer um dos dois.

Uma classe pode também estender uma mãe **e** implementar interfaces: `class Robo extends Maquina implements Ligavel`.
||| >
```typescript
class Robo
  implements Ligavel, Recarregavel {
  ligado = false;
  bateria = 30;
  ligar() { this.ligado = true; }
  desligar() { this.ligado = false; }
  recarregar() { this.bateria = 100; }
}
```

## A interface como tipo
Uma interface é um **tipo**: serve para variáveis, parâmetros e arrays. `desligarTudo(l: Ligavel[])` aceita lâmpadas, robôs e qualquer classe futura que cumpra o contrato.

É o **polimorfismo por interface**: objetos de classes sem parentesco respondem à mesma chamada.

Pela variável `Ligavel`, só o que está no contrato pode ser usado: `l.bateria` é recusado, mesmo que o objeto seja um robô.
||| >
```typescript
function desligarTudo(l: Ligavel[]) {
  for (const i of l) i.desligar();
}
desligarTudo([sala, robo]);

const r: Recarregavel = robo;
r.recarregar();   // ok
r.ligar();        // recusado
```

## Interfaces para dados
Uma interface também descreve a **forma de um objeto** comum, sem classe nenhuma: `const p: Ponto = { x: 1, y: 2 }`.

Os atributos podem ser **opcionais** (`?`) ou **só de leitura** (`readonly`), como nas classes.

É muito usado para os dados que chegam de uma API em JSON: a interface diz quais campos o objeto tem.
||| >
```typescript
interface Aluno {
  readonly matricula: number;
  nome: string;
  apelido?: string;
}

const a: Aluno = {
  matricula: 101,
  nome: "Ana",
};
a.matricula = 5;   // recusado
```

## A interface some ao rodar
A interface existe **só para o compilador**: quando o TypeScript vira JavaScript, ela desaparece. Por isso, `obj instanceof Ligavel` **não funciona**.

Para conferir ao rodar se um objeto tem um método, use o operador **`in`**: `"recarregar" in obj` responde se o objeto tem esse membro.
||| >
```typescript
function carregar(x: object) {
  if ("recarregar" in x) {
    console.log("pode recarregar");
  }
}
robo instanceof Ligavel;  // erro
```
```term
error TS2693: 'Ligavel' only refers
to a type, but is being used as a
value here.
```

## Interface ou classe abstrata?
As duas definem o que as filhas precisam ter. A diferença é que a **classe abstrata** pode trazer **código pronto** e atributos com valor, e a **interface** não traz nada.

Use a abstrata quando as classes são **da mesma família** e dividem código. Use a interface quando classes **diferentes** precisam de uma mesma **capacidade**.
||| >
| | Interface | Classe abstrata |
|---|---|---|
| código pronto | não | sim |
| quantas por classe | várias | uma |
| existe ao rodar | não | sim |
| parentesco | não precisa | é a mãe |

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Interface** | um contrato: o que o objeto precisa ter, sem código |
| **`implements`** | a classe promete cumprir o contrato |
| **Implementar** | escrever na classe tudo o que a interface pede |
| **Polimorfismo por interface** | classes sem parentesco respondem à mesma chamada |
| **`readonly`** | só de leitura: não muda depois de criado |
| **Operador `in`** | `"metodo" in obj`: o objeto tem esse membro? |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Interface | um contrato, sem código
Declarar | `interface Ligavel { ... }` | atributos e assinaturas ;; Cumprir | `class Lampada implements Ligavel` | o `tsc` confere ;; Vários | `implements Ligavel, Recarregavel` | vírgula
Tipo | `l: Ligavel[]` | qualquer classe que cumpra ;; Dados | `const p: Ponto = { x: 1 }` | sem classe ;; Ao rodar | some | use `in`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Faltou membro | a classe não compila | escreva tudo ;; instanceof | não existe ao rodar | use `"x" in obj` ;; Código na interface | não pode | use classe abstrata
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/6)
Dois contratos: `Ligavel` e `Recarregavel`. Só dizem o que tem, sem código.
||| >>
{{codigo:4-14}}

## O coração do exemplo (2/6)
A lâmpada cumpre `Ligavel` e ainda tem o cômodo, que o contrato não pede.
||| >>
{{codigo:16-21}}

## O coração do exemplo (3/6)
O robô cumpre os dois contratos: liga e desliga, e tem bateria. Ligar gasta 10%.
||| >>
{{codigo:23-34}}

## O coração do exemplo (4/6)
`desligarTudo` aceita qualquer `Ligavel`: não precisa saber se é lâmpada ou robô.
||| >>
{{codigo:36-39}}

## O coração do exemplo (5/6)
Os dois ligam; o robô gasta bateria.
||| >>
{{codigo:41-47}}

## O coração do exemplo (6/6)
Os dois desligam pela mesma função. Pela variável `Recarregavel`, o robô recarrega.
||| >>
{{codigo:49-55}}

# Exercício
## Parte 1 · Compila ou não? (1/2)
Com o código ao lado, diga se cada linha **compila** e, se não, por quê.

- a) a classe `Pdf` ___
- b) a classe `Foto` ___
- c) `const i: Imprimivel = new Pdf()` ___
||| >
```typescript
interface Imprimivel {
  paginas: number;
  imprimir(): string;
}
class Pdf implements Imprimivel {
  paginas = 3;
  imprimir() { return "pdf"; }
}
class Foto implements Imprimivel {
  imprimir() { return "foto"; }
}
```

## Parte 1 · Compila ou não? (2/2)
Continue, com o mesmo código.

- d) `i.paginas` e `i.imprimir()` com o `i` da letra c ___
- e) `new Imprimivel()` ___
- f) `new Pdf() instanceof Imprimivel` ___
- g) `"imprimir" in new Pdf()` ___
||| >
```typescript
interface Imprimivel {
  paginas: number;
  imprimir(): string;
}
class Pdf implements Imprimivel {
  paginas = 3;
  imprimir() { return "pdf"; }
}
class Foto implements Imprimivel {
  imprimir() { return "foto"; }
}
```

## Parte 2 · Documentos imprimíveis
Crie no vsx o arquivo `imprimivel.ts` com a interface `Imprimivel` (método `imprimir(): string`).

1. Três classes **sem parentesco** que a implementam: `Boleto` (valor e vencimento), `Recibo` (quem pagou e valor) e `Certificado` (aluno e curso).
2. A função `imprimirTodos(docs: Imprimivel[])`, que mostra cada um e a quantidade.
||| >
```term
[Boleto] R$ 150.00, vence 10/01
[Recibo] Ana pagou R$ 80.00
[Certificado] Bia concluiu Python
Documentos: 3
```

# Desafio
## Loja com contratos
Interfaces `Produto` (`nome`, `preco`), `ComDesconto` (`desconto()`, em %) e `Entregavel` (`frete()`).

`Livro` e `Curso`: Produto e ComDesconto; `Geladeira`: Produto e Entregavel. `valorFinal(p: Produto)` aplica o desconto e soma o frete, conferindo com `in`.

### Antes de entregar, confira
- [ ] Nenhuma classe estende outra?
- [ ] `valorFinal` usa `in`, e não `instanceof`?
||| >
```term
Livro: R$ 36.00
Geladeira: R$ 2580.00
Curso de TS: R$ 160.00
Total: R$ 2776.00
```

{{proxima}}
