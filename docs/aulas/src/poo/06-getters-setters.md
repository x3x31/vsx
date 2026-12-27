---
aula: 6
titulo: Getters, setters e atributos privados
sub: Ler e mudar dados privados como se fossem atributos, com a classe conferindo cada mudança.
exemplo: termostato.ts
roda: sim
espera: 40 °C: recusado\n25\n77\nSala: 18 °C\nMudanças: 2
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Escrever um **getter** (`get`) e um **setter** (`set`).
2. Proteger um atributo **privado** com get e set que **validam**.
3. Criar propriedades **só de leitura** e **calculadas**.
4. Escolher entre get/set e métodos comuns.

# Explicação
## O problema dos métodos verX e mudarX
Na Aula 05, o saldo ficou privado e ganhou o método `verSaldo()`. Com muitos atributos, a classe enche de pares de métodos: `verTemp()`, `mudarTemp(v)`, `verNome()`...

Em linguagens como o Java, esse é o padrão: métodos **getX** (pegar) e **setX** (definir).

O TypeScript tem um jeito mais limpo: **acessores**, que parecem atributos para quem usa, mas rodam um método por baixo.
||| >
```typescript
// com métodos comuns
t.mudarTemp(25);
console.log(t.verTemp());

// com get e set
t.temperatura = 25;
console.log(t.temperatura);
```

## get: o getter
**Getter** é um método marcado com **`get`** que roda quando alguém **lê** a propriedade. Quem usa escreve `t.temperatura`, **sem parênteses**.

O getter não recebe parâmetros e precisa devolver um valor com `return`.

Por baixo, ele lê o atributo privado, que guarda o valor de verdade.
||| >
```typescript
class Termostato {
  #temp: number = 22;

  get temperatura(): number {
    return this.#temp;
  }
}

const t = new Termostato();
console.log(t.temperatura); // 22
```

## set: o setter
**Setter** é um método marcado com **`set`** que roda quando alguém **atribui** um valor: `t.temperatura = 25`.

Ele recebe **um** parâmetro, o valor novo, e não tem tipo de retorno. É o lugar certo para **validar**: se o valor não serve, o setter recusa e o atributo não muda.

Assim, o objeto continua encapsulado, mas é usado como se o atributo fosse público.
||| >
```typescript
class Termostato {
  #temp: number = 22;

  set temperatura(v: number) {
    if (v < 16 || v > 30) {
      console.log(v, "recusado");
      return;
    }
    this.#temp = v;
  }
}
t.temperatura = 40;  // recusado
```

## O atributo por trás
O get, o set e o atributo guardado **não podem ter o mesmo nome**. Por isso, o valor de verdade fica num nome parecido.

Há dois costumes: o **`#temp`** (privado também ao rodar) ou **`private _temp`**, com um sublinhado na frente, muito comum em códigos mais antigos.

O get e o set de uma mesma propriedade usam o **mesmo** nome e o **mesmo** tipo.
||| >
```typescript
class Termostato {
  private _temp: number = 22;

  get temp(): number {
    return this._temp;
  }
  set temp(v: number) {
    if (v >= 16) this._temp = v;
  }
}
```

## Só leitura
Uma propriedade com **get e sem set** é **só de leitura**: de fora, dá para ler, mas não para mudar.

O compilador recusa a atribuição. No vsx, a linha roda e para o programa com um erro, porque não há setter para chamar.

Use para dados que só a classe pode mudar, como um contador de mudanças.
||| >
```typescript
class Termostato {
  #mudancas = 0;
  get mudancas(): number {
    return this.#mudancas;
  }
}
t.mudancas = 100;
```
```term
error TS2540: Cannot assign to
'mudancas' because it is a
read-only property.
```

## Propriedade calculada
Uma **propriedade calculada** não é guardada: o getter **calcula** o valor toda vez que alguém lê.

A temperatura em Fahrenheit sai da temperatura em Celsius: `°F = °C × 1,8 + 32`. Guardar as duas seria arriscado, porque uma poderia mudar sem a outra.

Com o getter, o valor está **sempre certo**, e quem usa nem sabe que foi calculado.
||| >
```typescript
class Termostato {
  #temp: number = 25;

  get fahrenheit(): number {
    return this.#temp * 1.8 + 32;
  }
}

console.log(t.fahrenheit);  // 77
```

## Get e set ou métodos?
Os acessores servem para o que **parece um dado**: a temperatura, o nome, o total. Eles devem ser **rápidos** e sem surpresas.

Para uma **ação** ou algo demorado, use um **método** com nome de verbo: `ligar()`, `carregarDados()`.

Um setter que faz muito mais do que guardar o valor confunde quem lê `t.temperatura = 25`.
||| >
| Use | Quando |
|---|---|
| `get` | ler um dado ou um valor calculado |
| `set` | mudar um dado, com validação |
| método | uma ação: `ligar()`, `sacar(v)` |
| só `get` | um dado que só a classe muda |

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Acessor** | um get ou um set: parece atributo, roda um método |
| **Getter (`get`)** | roda quando a propriedade é lida |
| **Setter (`set`)** | roda quando a propriedade recebe um valor |
| **Só de leitura** | tem get e não tem set: não muda de fora |
| **Propriedade calculada** | o get calcula o valor; nada é guardado |
| **`_nome`** | costume antigo para o atributo privado por trás do get |
| **Validar no set** | conferir o valor novo antes de guardar |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Acessores | parecem atributos
Guardado | `#temp: number = 22` | privado ;; Ler | `get temperatura()` | `t.temperatura` ;; Mudar | `set temperatura(v)` | `t.temperatura = 25`
Validar | no `set` | recusa o inválido ;; Só leitura | só o `get` | não muda de fora ;; Calculada | `get fahrenheit()` | nada guardado
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Mesmo nome | get e atributo iguais | use `#temp` ou `_temp` ;; Parênteses | `t.temperatura()` | lê sem `( )` ;; Set pesado | faz muito escondido | use um método
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/6)
Os valores de verdade ficam em dois `#campos`. O cômodo é público.
||| >>
{{codigo:4-8}}

## O coração do exemplo (2/6)
O getter devolve a temperatura guardada; quem usa lê `t.temperatura`.
||| >>
{{codigo:10-13}}

## O coração do exemplo (3/6)
O setter recusa valores fora de 16 a 30. Quando aceita, guarda e conta a mudança.
||| >>
{{codigo:15-23}}

## O coração do exemplo (4/6)
Duas propriedades só com get: `fahrenheit` é calculada; `mudancas` é só de leitura.
||| >>
{{codigo:25-32}}

## O coração do exemplo (5/6)
As atribuições chamam o set: 25 passa, 40 é recusado. As leituras chamam o get.
||| >>
{{codigo:34-38}}

## O coração do exemplo (6/6)
Duas mudanças aceitas. A última linha está comentada: ela para o programa, porque `fahrenheit` não tem set.
||| >>
{{codigo:40-44}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com a classe ao lado e `const p = new Produto()`, responda.

- a) `p.preco` ___
- b) `p.preco = 50` e `p.preco` ___
- c) `p.preco = -10` e `p.preco` ___
- d) `p.dobro` ___
||| >
```typescript
class Produto {
  #preco = 0;
  get preco(): number {
    return this.#preco;
  }
  set preco(v: number) {
    if (v >= 0) this.#preco = v;
  }
  get dobro(): number {
    return this.#preco * 2;
  }
}
```

## Parte 1 · O que aparece? (2/2)
Continue, com o mesmo objeto `p`.

- e) `p.dobro = 1` no `tsc` ___
- f) `p.preco()`, com parênteses ___
- g) `Object.keys(p)` ___
- h) qual propriedade é calculada? ___
||| >
```typescript
class Produto {
  #preco = 0;
  get preco(): number {
    return this.#preco;
  }
  set preco(v: number) {
    if (v >= 0) this.#preco = v;
  }
  get dobro(): number {
    return this.#preco * 2;
  }
}
```

## Parte 2 · Nota do aluno
Crie no vsx o arquivo `aluno.ts` com a classe `Aluno`: `nome` público e a nota num `#campo`.

1. `get nota` e `set nota`: o set só aceita de 0 a 10; fora disso, mostra o aviso e não muda.
2. `get situacao` (calculada): Aprovado com 6 ou mais, Recuperação com 4 ou mais, senão Reprovado.
3. `get conceito` (calculada): A (9+), B (7+), C (5+) ou D.
||| >
```term
Nota 11 recusada
Ana: 8.5 · Aprovado · B
Caio: 4.5 · Recuperação · D
```

# Desafio
## Cronômetro
Crie a classe `Cronometro`, que guarda só os segundos num `#campo`.

- Método `passar(s)` soma segundos.
- `get minutos` devolve os minutos (com fração); `set minutos` troca o tempo e recusa valores negativos.
- `get texto` (calculada) devolve `mm:ss`, com zero à esquerda.

### Antes de entregar, confira
- [ ] Só os segundos são guardados?
- [ ] `set minutos` recusa `-5`?
||| >
```term
00:00
02:30
Minutos: 2.5
10:00
-5 minutos: recusado
10:00
```

{{proxima}}
