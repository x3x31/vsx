---
aula: 4
titulo: Parâmetros, argumentos e retorno de métodos
sub: Como os métodos recebem dados, devolvem respostas e trabalham com outros objetos.
exemplo: carrinho.ts
roda: sim
espera: Itens: 4\nTotal: R\$ 167\.00\nCupom: R\$ 150\.30\nMais caro: Mochila\nMochila: R\$ 96\.00\nAgora: R\$ 143\.00
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Diferenciar **parâmetro** de **argumento**.
2. Dar tipo aos parâmetros e ao **retorno** de um método.
3. Receber e devolver **objetos**, e **encadear** chamadas com `return this`.
4. Usar o **parâmetro rest** (`...itens`) e o **retorno antecipado**.

# Explicação
## Parâmetro e argumento
**Parâmetro** é o nome que o método **declara** para receber um dado: em `add(item: Item)`, o parâmetro é `item`.

**Argumento** é o valor que você **passa** na chamada: em `c.add(caderno)`, o argumento é `caderno`.

Os argumentos entram **pela ordem**. O compilador confere a quantidade e o tipo de cada um.
||| >
```typescript
class Termometro {
  converter(graus: number): number {
    return graus * 1.8 + 32;
  }
}
const t = new Termometro();
t.converter(25);   // ok
t.converter("25");
```
```term
error TS2345: Argument of type
'string' is not assignable to
parameter of type 'number'.
```

## O tipo do retorno
O **retorno** é o valor que o método devolve com **`return`**. O tipo vem depois dos parênteses: `total(): number`.

Quando o método não devolve nada, o tipo é **`void`**. O `return` sozinho também serve para **sair** do método antes do fim.

Se você não escrever o tipo, o TypeScript **deduz** pelo `return`. Escrever ajuda: o compilador avisa se algum caminho devolve outra coisa.
||| >
```typescript
class Nota {
  constructor(public valor: number) {}

  aprovado(): boolean {
    return this.valor >= 6;
  }

  mostrar(): void {
    console.log(this.valor);
  }
}
```

## Objetos como parâmetro
Um parâmetro pode ser de uma **classe**: `add(item: Item)` só aceita objetos `Item`. Dentro do método, você usa os atributos e métodos dele.

Atenção: o método recebe o **mesmo** objeto, e não uma cópia. Isso se chama **passagem por referência**: mudar o objeto lá dentro muda o original.

Números e textos são diferentes: chegam como **cópia** (passagem por valor), e mudar o parâmetro não muda a variável de fora.
||| >
```typescript
class Loja {
  promocao(i: Item, pct: number) {
    i.preco *= 1 - pct / 100;
  }
}

const m = new Item("Mochila", 120);
new Loja().promocao(m, 20);
console.log(m.preco);   // 96
```

## Devolver objetos e encadear
Um método também pode **devolver um objeto**: `maisCaro(): Item` devolve um dos itens do carrinho.

Quando o método devolve o **próprio objeto** (`return this`), dá para **encadear** as chamadas: `c.add(a).add(b)`. Cada chamada devolve o carrinho, e a próxima continua nele.

Esse estilo é chamado de **interface fluente**.
||| >
```typescript
class Carrinho {
  itens: Item[] = [];

  add(item: Item): Carrinho {
    this.itens.push(item);
    return this;
  }
}

const c = new Carrinho();
c.add(caderno).add(caneta);
```

## Parâmetro rest
Com **`...`** antes do nome, o parâmetro recebe **quantos argumentos vierem**, juntos num array. Esse é o **parâmetro rest** (o resto).

O tipo é de array: `...novos: Item[]`. Só pode haver um rest, e ele vai **no fim** da lista.

Com a mesma ideia, `...lista` na **chamada** espalha um array em argumentos (o **spread**).
||| >
```typescript
class Carrinho {
  addVarios(...novos: Item[]): void {
    for (const i of novos) {
      this.add(i);
    }
  }
}

c.addVarios(a);
c.addVarios(a, b, c);
c.addVarios(...lista);   // spread
```

## Retorno antecipado e "talvez nada"
**Retorno antecipado** é sair do método logo no começo, quando não há o que fazer: um carrinho vazio não tem item mais caro.

O tipo **`Item | undefined`** quer dizer "um `Item` **ou** nada". A barra `|` junta dois tipos, e isso se chama **união de tipos**.

Na chamada, **`?.`** (encadeamento opcional) só acessa o atributo se houver objeto: `caro?.nome` dá `undefined` em vez de erro.
||| >
```typescript
maisCaro(): Item | undefined {
  if (this.itens.length === 0) {
    return undefined;   // sai já
  }
  // ... procura o maior
}

const caro = c.maisCaro();
console.log(caro?.nome);
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Parâmetro** | o nome declarado no método para receber um dado |
| **Argumento** | o valor passado na chamada |
| **Retorno** | o valor que o método devolve com `return` |
| **Passagem por referência** | o método recebe o mesmo objeto, não uma cópia |
| **Encadear (fluente)** | `c.add(a).add(b)`, com `return this` |
| **Parâmetro rest** | `...novos: Item[]`: todos os argumentos que vierem |
| **União de tipos** | `Item \| undefined`: um tipo ou outro |
| **`?.`** | só acessa se houver objeto (encadeamento opcional) |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Métodos | recebem e devolvem
Parâmetro | `add(item: Item)` | o nome declarado ;; Argumento | `c.add(caderno)` | o valor passado ;; Retorno | `total(): number` | ou `void`
Objeto | `promocao(i: Item)` | o mesmo, não cópia ;; Encadear | `return this` | `c.add(a).add(b)` ;; Rest | `...novos: Item[]` | quantos vierem
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Tipo errado | `converter("25")` | o `tsc` recusa ;; Objeto mudou | era o mesmo, não cópia | cuidado ao alterar ;; Pode ser nada | `Item \| undefined` | use `?.`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/8)
A classe `Item` com três propriedades de parâmetro e o `subtotal`, que devolve um número.
||| >>
{{codigo:4-14}}

## O coração do exemplo (2/8)
`add` recebe um `Item` e devolve o próprio carrinho: por isso dá para encadear.
||| >>
{{codigo:16-23}}

## O coração do exemplo (3/8)
`addVarios` usa o parâmetro rest; `total` tem um parâmetro com valor padrão, o cupom em %.
||| >>
{{codigo:25-36}}

## O coração do exemplo (4/8)
`maisCaro` sai logo se o carrinho estiver vazio: o retorno antecipado.
||| >>
{{codigo:38-42}}

## O coração do exemplo (5/8)
Com itens, ele guarda o maior até agora e devolve esse objeto.
||| >>
{{codigo:43-50}}

## O coração do exemplo (6/8)
`promocao` muda o preço do item **recebido**: é o mesmo objeto que está no carrinho. A função `rs` formata o valor em reais.
||| >>
{{codigo:52-59}}

## O coração do exemplo (7/8)
As chamadas encadeadas e o rest com dois itens: a mochila e a régua.
||| >>
{{codigo:61-65}}

## O coração do exemplo (8/8)
O `?.` no resultado. Depois da promoção, o total muda, porque a mochila do carrinho é o **mesmo** objeto.
||| >>
{{codigo:67-75}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com a classe ao lado e `const c = new Cofre()`, responda.

- a) em `c.guardar(50)`, o parâmetro e o argumento ___
- b) `c.guardar(50).guardar(30)` e `c.saldo` ___
- c) depois disso, `c.tirar(100)` ___
||| >
```typescript
class Cofre {
  saldo: number = 0;

  guardar(v: number): Cofre {
    this.saldo += v;
    return this;
  }
  tirar(v: number): boolean {
    const ok = v <= this.saldo;
    if (ok) this.saldo -= v;
    return ok;
  }
}
```

## Parte 1 · O que aparece? (2/2)
Continue, com o mesmo objeto `c`.

- d) `c.tirar(30)` e depois `c.saldo` ___
- e) o tipo de retorno de `tirar` ___
- f) `const x = c.guardar(1)` e `x === c` ___
- g) `c.guardar("10")` no `tsc` ___
||| >
```typescript
class Cofre {
  saldo: number = 0;

  guardar(v: number): Cofre {
    this.saldo += v;
    return this;
  }
  tirar(v: number): boolean {
    const ok = v <= this.saldo;
    if (ok) this.saldo -= v;
    return ok;
  }
}
```

## Parte 2 · Calculadora encadeada
Crie `calculadora.ts` com a classe `Calculadora` e o atributo `valor` (começa 0).

1. `somar`, `subtrair`, `multiplicar` e `dividir`, com `return this`. Dividir por 0 não muda nada.
2. `resultado(casas = 2)`: o valor em texto.
3. `media(...nums)`: a média dos números.
||| >
```term
((0 + 10 + 5) x 3) - 4 = 41.00
Dividir por 0: 41.00
Média de 7, 8 e 10: 8.3
```

# Desafio
## Montador de mensagens
Crie a classe `Mensagem` com métodos encadeáveis: `para(nome)`, `assunto(t)` e `linhas(...ts)`, que acrescenta quantas linhas vierem.

Crie também `texto()`, que devolve tudo junto, uma parte por linha, e `palavras()`, que conta as palavras das linhas do corpo.

### Antes de entregar, confira
- [ ] Todos os métodos de montar terminam com `return this`?
- [ ] A mensagem inteira é montada numa só expressão encadeada?
||| >
```term
Para: Turma 2A
Assunto: Prova
Oi, pessoal!
A prova é sexta.
(6 palavras)
```

{{proxima}}
