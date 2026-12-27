---
aula: 7
titulo: Atributos e métodos estáticos
sub: Dados e ações que pertencem à classe inteira, e não a cada objeto.
exemplo: ingresso.ts
roda: sim
espera: #1 Duna: R\$ 30\n#2 Duna: R\$ 15\n#3 Up: R\$ 30\nVendidos: 3\nMeia: 15
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Diferenciar membros **de instância** de membros **estáticos** (da classe).
2. Criar **atributos estáticos** para contar e compartilhar dados.
3. Escrever **métodos estáticos**, inclusive **fábricas** e classes utilitárias.
4. Usar **`static readonly`** para constantes.

# Explicação
## Da instância ou da classe?
Até agora, cada atributo era **de instância**: cada objeto tem o seu. Cada ingresso tem o seu filme e o seu número.

Alguns dados são da **classe inteira**: quantos ingressos foram vendidos, o preço da entrada. Guardar isso em cada objeto seria repetir e arriscar valores diferentes.

Para isso existe **`static`**: o membro pertence à **classe**, e existe uma vez só, por mais objetos que sejam criados.
||| >
```term
classe Ingresso
  static vendidos = 3    (um só)
  static PRECO   = 30    (um só)
        │
  ┌─────┼──────────┐
  #1 Duna  #2 Duna  #3 Up
  (filme e numero de cada um)
```

## Atributo estático
Declare com **`static`** na frente: `static vendidos: number = 0`.

Ele é usado pelo **nome da classe**, e não pelo `this`: `Ingresso.vendidos`. Dentro e fora da classe, é sempre assim.

O exemplo clássico é o **contador de instâncias**: o construtor soma 1 a cada `new`, e o número de cada ingresso sai desse contador.
||| >
```typescript
class Ingresso {
  static vendidos: number = 0;
  numero: number;

  constructor() {
    Ingresso.vendidos++;
    this.numero = Ingresso.vendidos;
  }
}
new Ingresso();
new Ingresso();
console.log(Ingresso.vendidos); // 2
```

## Não é do objeto
Um membro estático **não existe no objeto**. Escrever `a.vendidos` é um engano: o compilador recusa e já sugere o jeito certo.

No vsx, que não confere os tipos, `a.vendidos` roda e dá `undefined`, porque o objeto não tem esse atributo.
||| >
```typescript
const a = new Ingresso();
console.log(a.vendidos);
```
```term
error TS2576: Property 'vendidos'
does not exist on type 'Ingresso'.
Did you mean to access the static
member 'Ingresso.vendidos' instead?
```

## Método estático
Um **método estático** também é da classe: `Ingresso.precoDe(true)`. Ele é chamado **sem criar objeto nenhum**.

Por isso, ele **não tem `this`** de objeto: só pode usar o que recebe nos parâmetros e os outros membros estáticos.

Use para ações que não dependem de um objeto, como calcular um preço a partir de uma regra.
||| >
```typescript
class Ingresso {
  static readonly PRECO = 30;

  static precoDe(m: boolean): number {
    const p = Ingresso.PRECO;
    return m ? p / 2 : p;
  }
}

Ingresso.precoDe(true);   // 15
```

## Constantes com static readonly
**`readonly`** quer dizer **só de leitura**: depois de receber o valor, o atributo não muda mais.

Junto com `static`, vira uma **constante da classe**: `static readonly PRECO = 30`. Por costume, o nome das constantes vai **em maiúsculas**.

O compilador recusa qualquer tentativa de mudar o valor.
||| >
```typescript
class Ingresso {
  static readonly PRECO = 30;
}
Ingresso.PRECO = 10;
```
```term
error TS2540: Cannot assign to
'PRECO' because it is a read-only
property.
```

## Fábrica estática
Uma **fábrica** é um método estático que **cria e devolve** um objeto já configurado. O nome conta qual tipo de objeto sai.

`Ingresso.deMeia("Duna")` é mais claro que `new Ingresso("Duna", true)`: quem lê não precisa saber o que é aquele `true`.

A fábrica chama o `new` por dentro.
||| >
```typescript
class Ingresso {
  constructor(
    public filme: string,
    public meia: boolean = false,
  ) {}

  static deMeia(f: string): Ingresso {
    return new Ingresso(f, true);
  }
}
const b = Ingresso.deMeia("Duna");
```

## Classe utilitária
Uma **classe utilitária** só tem membros estáticos: é um lugar para guardar funções parecidas, sem nunca criar objeto.

Você já usa uma: **`Math`**. Ninguém escreve `new Math()`; usa `Math.max(...)`, `Math.round(...)` e a constante `Math.PI`.

Cuidado para não abusar: se a classe guarda **estado de cada coisa**, ela deve ter instâncias.
||| >
```typescript
class Temperatura {
  static paraF(c: number): number {
    return c * 1.8 + 32;
  }
  static paraC(f: number): number {
    return (f - 32) / 1.8;
  }
}

Temperatura.paraF(25);   // 77
Math.max(3, 9, 4);       // 9
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Membro de instância** | cada objeto tem o seu: `this.filme` |
| **`static`** | o membro é da classe: um só para todos |
| **Atributo estático** | dado da classe: `Ingresso.vendidos` |
| **Método estático** | ação da classe, sem objeto e sem `this` |
| **`readonly`** | só de leitura: não muda depois do valor inicial |
| **Constante da classe** | `static readonly PRECO = 30` |
| **Fábrica** | método estático que cria e devolve um objeto |
| **Classe utilitária** | só membros estáticos, como `Math` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= static | da classe, não do objeto
Atributo | `static vendidos = 0` | um só ;; Usar | `Ingresso.vendidos` | pelo nome da classe ;; Constante | `static readonly PRECO` | não muda
Método | `static precoDe(m)` | sem `this` ;; Fábrica | `Ingresso.deMeia("Duna")` | cria o objeto ;; Utilitária | `Math.max(...)` | sem `new`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Pelo objeto | `a.vendidos` | use `Ingresso.vendidos` ;; this no estático | não há objeto | use parâmetros ;; Tudo estático | perde os objetos | só para utilitárias
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/6)
Dois membros estáticos, o contador e a constante do preço, e um atributo de instância, o número.
||| >>
{{codigo:4-9}}

## O coração do exemplo (2/6)
Cada `new` soma 1 no contador da classe, e o ingresso guarda esse valor como o seu número.
||| >>
{{codigo:11-17}}

## O coração do exemplo (3/6)
`valor` é de instância e chama o método estático `precoDe`, que só usa o parâmetro e a constante.
||| >>
{{codigo:19-27}}

## O coração do exemplo (4/6)
A fábrica `deMeia` cria um ingresso de meia-entrada.
||| >>
{{codigo:29-33}}

## O coração do exemplo (5/6)
Três ingressos, um deles pela fábrica. Os números saem 1, 2 e 3.
||| >>
{{codigo:35-42}}

## O coração do exemplo (6/6)
O total e o preço da meia, lidos pela classe, sem objeto nenhum.
||| >>
{{codigo:43-46}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com a classe ao lado, rode: `a` e `b` novos; `a.somar()` duas vezes e `b.somar()` uma vez.

- a) `a.valor` ___
- b) `b.valor` ___
- c) `Contador.total` ___
||| >
```typescript
class Contador {
  static total = 0;
  valor = 0;

  somar(): void {
    this.valor++;
    Contador.total++;
  }
  static zerar(): void {
    Contador.total = 0;
  }
}
```

## Parte 1 · O que aparece? (2/2)
Continue: agora rode `Contador.zerar()`.

- d) `Contador.total` ___
- e) `a.valor` ___
- f) `a.total` no `tsc` e no vsx ___
- g) `zerar` poderia usar `this.valor`? ___
||| >
```typescript
class Contador {
  static total = 0;
  valor = 0;

  somar(): void {
    this.valor++;
    Contador.total++;
  }
  static zerar(): void {
    Contador.total = 0;
  }
}
```

## Parte 2 · Classe utilitária Conversor
Crie no vsx o arquivo `conversor.ts` com a classe `Conversor`, só com membros estáticos.

1. `paraF(c)` e `paraMilhas(km)` (1 km = 0,621371 milha).
2. `cotacao` (começa 5) e `paraDolar(reais)`.
3. `usos`: quantas conversões já foram feitas.

Mude a cotação para 5,5 e converta de novo.
||| >
```term
25 °C = 77 °F
10 km = 6.21 milhas
R$ 100 = US$ 20.00
Cotação 5.5: US$ 18.18
Conversões: 4
```

# Desafio
## Senhas de atendimento
Classe `Senha` com o `codigo` (`N001`, `P001`) e, estáticos, dois contadores (normal e prioritária) e a `fila`.

`Senha.gerar(prioritaria)` cria e põe na fila. `Senha.chamar()` tira a primeira **prioritária**, ou a primeira normal.

### Antes de entregar, confira
- [ ] Os contadores são estáticos?
- [ ] Ninguém usa `new Senha` fora da classe?
||| >
```term
Geradas: N001, N002, P001, N003
Chamando: P001
Chamando: N001
Na fila: 2
```

{{proxima}}
