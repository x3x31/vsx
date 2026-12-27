---
aula: 13
titulo: Associação entre objetos
sub: Objetos que conhecem outros objetos: professor, aluno e disciplina ligados entre si.
exemplo: escola.ts
roda: sim
espera: Matemática: Rita · 2\nFísica: Rita · 1\nQuímica: a definir · 0\nRita: 140h, 2 turmas\nAna Souza
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **associação** entre objetos.
2. Criar ligações de **um sentido** e de **dois sentidos**.
3. Ler a **multiplicidade** (1, 0..1, muitos) de uma ligação.
4. Tratar ligações **opcionais** com `?`, `?.` e `??`.

# Explicação
## Objetos que se conhecem
Num sistema de verdade, os objetos não vivem sozinhos: a disciplina **tem** um professor, o professor **dá** várias disciplinas, a disciplina **tem** alunos.

Essa ligação entre objetos de classes diferentes se chama **associação**. Um objeto guarda, num atributo, **o outro objeto** (ou uma lista deles).

Cada um continua existindo por conta própria: se a disciplina acabar, o professor e os alunos continuam.
||| >
```term
  Professor ─── dá ─── Disciplina
  Rita                 Matemática
                       Física
                          │ tem
                          ▼
                        Aluno
                        Ana, Bia
```

## Um atributo que é um objeto
Até aqui, os atributos eram texto, número ou booleano. Um atributo também pode ter como **tipo uma classe**: `professor: Professor`.

Ele guarda o **objeto inteiro**, com tudo o que ele tem. Pela disciplina, chega-se ao nome do professor: `mat.professor.nome`.

Esse caminho de ponto em ponto se chama **navegação**: de um objeto, você navega até o outro.
||| >
```typescript
class Professor {
  constructor(public nome: string) {}
}

class Disciplina {
  professor: Professor;
  constructor(public nome: string,
              p: Professor) {
    this.professor = p;
  }
}
```

## Navegar de um objeto ao outro
Criado o professor e entregue à disciplina, a disciplina **conhece** o professor.

A ligação vale **num sentido só**: a disciplina sabe quem é o professor, mas o professor não sabe quais disciplinas dá. É a associação **unidirecional** (de uma direção).
||| >
```typescript
const rita = new Professor("Rita");
const mat =
  new Disciplina("Matemática", rita);

console.log(mat.professor.nome);
```
```term
Rita
```

## A mesma referência
O atributo não guarda uma **cópia** do professor: guarda uma **referência**, o endereço do mesmo objeto na memória.

Por isso, se o nome mudar em `rita`, a disciplina **vê a mudança**: as duas variáveis apontam para o mesmo objeto.

Duas disciplinas podem apontar para o mesmo professor, e o professor continua sendo um objeto só.
||| >
```typescript
const fis =
  new Disciplina("Física", rita);

rita.nome = "Rita Lima";
console.log(mat.professor.nome);
console.log(fis.professor.nome);
console.log(mat.professor === rita);
```
```term
Rita Lima
Rita Lima
true
```

## Dois sentidos
Na associação **bidirecional** (de duas direções), os dois lados se conhecem: a disciplina tem o professor e o professor tem a **lista** das disciplinas.

O cuidado é manter os dois lados **combinando**. Por isso, um método só liga as duas pontas de uma vez: `atribuir` grava o professor na disciplina **e** a disciplina no professor.

Se alguém ligasse só um lado, o sistema ficaria contraditório.
||| >
```typescript
class Professor {
  disciplinas: Disciplina[] = [];
  constructor(public nome: string) {}
}

class Disciplina {
  professor?: Professor;
  constructor(public nome: string) {}
  atribuir(p: Professor): void {
    this.professor = p;
    p.disciplinas.push(this);
  }
}
```

## Multiplicidade
A **multiplicidade** diz **quantos** objetos ficam de cada lado da ligação. Ela vem escrita nos diagramas e decide o tipo do atributo.

- **1**: exatamente um, sempre. Atributo comum: `professor: Professor`.
- **0..1**: nenhum ou um. Atributo opcional: `professor?: Professor`.
- **muitos** (`*` ou `0..*`): uma lista. `alunos: Aluno[] = []`.
||| >
| Lado | Multiplicidade | Tipo |
|---|---|---|
| disciplina → professor | 0..1 | `Professor?` |
| professor → disciplinas | * | `Disciplina[]` |
| disciplina → alunos | * | `Aluno[]` |
| aluno → disciplinas | não guarda | (um sentido) |

## A ligação opcional
Com `professor?: Professor`, o atributo pode estar **vazio** (`undefined`, sem valor). Usar `d.professor.nome` direto é recusado: o compilador sabe que pode não haver professor.

O **encadeamento opcional `?.`** só continua se houver objeto: `d.professor?.nome` dá o nome ou `undefined`.

O operador **`??`** (coalescência nula) dá um valor de reserva quando o da esquerda é `undefined` ou `null`.
||| >
```typescript
const qui = new Disciplina("Química");

qui.professor.nome;   // recusado
const p = qui.professor?.nome
  ?? "a definir";
console.log(p);
```
```term
error TS18048: 'qui.professor' is
possibly 'undefined'.
```

## Uma lista de objetos
O lado **muitos** é um array de objetos. Um método adiciona (`matricular`), e um laço `for...of` percorre a lista.

O mesmo aluno pode estar em **várias** listas: é o mesmo objeto, não uma cópia. Matricular a Ana em Física e em Matemática não cria duas Anas.

Para contar, use `length`: `mat.alunos.length`.
||| >
```typescript
class Disciplina {
  alunos: Aluno[] = [];
  matricular(a: Aluno): void {
    this.alunos.push(a);
  }
}

mat.matricular(ana);
fis.matricular(ana);   // a mesma Ana
console.log(mat.alunos.length);
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Associação** | ligação entre objetos de classes diferentes |
| **Referência** | o endereço de um objeto; não é uma cópia |
| **Navegação** | ir de um objeto ao outro pelo ponto: `d.professor.nome` |
| **Unidirecional** | só um lado conhece o outro |
| **Bidirecional** | os dois lados se conhecem |
| **Multiplicidade** | quantos de cada lado: 1, 0..1, muitos (`*`) |
| **`?.`** | encadeamento opcional: continua só se houver objeto |
| **`??`** | coalescência nula: valor de reserva para `undefined` ou `null` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Associação | objetos que conhecem outros
Atributo | `professor: Professor` | guarda o objeto ;; Navegar | `d.professor.nome` | de ponto em ponto ;; Referência | o mesmo objeto | não é cópia
Um sentido | só um lado guarda | unidirecional ;; Dois sentidos | os dois guardam | bidirecional ;; Ligar | um método | liga as duas pontas
```

## A aula em um slide (2/2)
```scheme
= Multiplicidade | quantos de cada lado
1 | `p: Professor` | sempre um ;; 0..1 | `p?: Professor` | `?.` e `??` ;; Muitos | `alunos: Aluno[] = []` | `push` e `for...of`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/8)
O aluno só tem nome. O professor guarda a **lista** das disciplinas que dá.
||| >>
{{codigo:4-11}}

## O coração do exemplo (2/8)
`carga` percorre as disciplinas do professor e soma as horas.
||| >>
{{codigo:13-19}}

## O coração do exemplo (3/8)
A disciplina tem **0 ou 1** professor (`?`) e **muitos** alunos (array).
||| >>
{{codigo:22-29}}

## O coração do exemplo (4/8)
`atribuir` liga as duas pontas de uma vez. `matricular` põe o aluno na lista.
||| >>
{{codigo:31-38}}

## O coração do exemplo (5/8)
Sem professor, `?.` dá `undefined` e `??` troca por "a definir".
||| >>
{{codigo:40-46}}

## O coração do exemplo (6/8)
Uma professora, três disciplinas e dois alunos: cada um é um objeto só.
||| >>
{{codigo:48-56}}

## O coração do exemplo (7/8)
Rita dá duas disciplinas; Ana está em duas, sem virar duas Anas.
||| >>
{{codigo:58-62}}

## O coração do exemplo (8/8)
A Rita sabe a própria carga. Mudar o nome da Ana aparece em Física: é a mesma referência.
||| >>
{{codigo:64-72}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com o código ao lado, diga o que cada linha mostra.

- a) `console.log(t.dono.nome)` ___
- b) `console.log(c.dono?.nome ?? "livre")` ___
- c) `console.log(t.dono === c.dono)` ___
||| >
```typescript
class Pessoa {
  constructor(public nome: string) {}
}
class Celular {
  dono?: Pessoa;
  constructor(public marca: string) {}
}
const leo = new Pessoa("Leo");
const t = new Celular("Tok");
const c = new Celular("Cel");
t.dono = leo;
```

## Parte 1 · O que aparece? (2/2)
Continue, com o mesmo código e na ordem.

- d) `leo.nome = "Léo"; console.log(t.dono?.nome)` ___
- e) `c.dono = t.dono; console.log(c.dono?.nome)` ___
- f) a ligação é de um sentido ou de dois? ___
- g) qual a multiplicidade de celular → pessoa? ___
||| >
```typescript
class Pessoa {
  constructor(public nome: string) {}
}
class Celular {
  dono?: Pessoa;
  constructor(public marca: string) {}
}
const leo = new Pessoa("Leo");
const t = new Celular("Tok");
const c = new Celular("Cel");
t.dono = leo;
```

## Parte 2 · Motorista e carro
Crie no vsx o arquivo `motorista.ts` com as classes `Motorista` (nome e CNH) e `Carro` (placa e `motorista?`).

1. O método `dirigir(m)` do carro troca o motorista, e `info()` mostra a placa e o motorista, ou "sem motorista".
2. Mostre dois carros, um sem motorista, e troque o motorista do primeiro.
||| >
```term
ABC1D23: Ana (CNH 123)
XYZ9K88: sem motorista
Agora: ABC1D23: Bia (CNH 456)
```

# Desafio
## Consultório
Classes `Medico`, `Paciente` e `Consulta` (médico, paciente e horário). Médico e paciente guardam a **lista** das suas consultas.

A função `agendar(m, p, hora)` cria a consulta e liga **os dois lados**. Mostre as consultas e quantas cada um tem.

### Antes de entregar, confira
- [ ] Um só lugar liga as duas pontas?
- [ ] A mesma Ana aparece nas duas consultas dela?
||| >
```term
Dr. Caio atende Ana às 09:00
Dr. Caio atende Leo às 10:00
Dra. Luz atende Ana às 11:00
Dr. Caio: 2 consultas
Ana: 2 consultas
```

{{proxima}}
