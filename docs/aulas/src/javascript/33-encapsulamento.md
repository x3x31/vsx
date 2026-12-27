---
aula: 33
titulo: Encapsulamento, getters e setters
sub: Proteger os dados de um objeto para que só mudem pelos caminhos que conferem as regras.
exemplo: cantina.js
roda: sim
espera: 13\.5\nFicaria negativo!\nFicaria negativo!\n13\.5
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **encapsulamento**.
2. Criar propriedades **privadas** com `#`.
3. Escrever **getters** (`get`) para ler e **setters** (`set`) para mudar com regras.
4. Decidir o que fica público e o que fica privado.

# Explicação
## O problema: qualquer um muda tudo
Na Aula 32, qualquer linha do programa podia escrever `conta.saldo = -1000`, e o objeto aceitava.

**Encapsulamento** é **esconder** os dados de dentro do objeto e deixar mudar só pelos **métodos** da classe, que conferem as regras.

É como o caixa eletrônico: você não mexe no cofre, só usa os botões, e eles conferem tudo.
||| >
```javascript
class Conta {
  constructor() {
    this.saldo = 0;
  }
}

const c = new Conta();
c.saldo = -1000;   // aceita!
console.log(c.saldo);   // -1000
```

## Propriedades privadas com #
Uma propriedade que começa com **`#`** é **privada**: só o código **dentro** da classe enxerga.

Ela é declarada no corpo da classe, fora do construtor: `#saldo = 0;`.

De fora, `c.#saldo` é um **erro** de sintaxe: o programa nem roda.
||| >
```javascript
class Conta {
  #saldo = 0;   // privado

  depositar(v) {
    if (v > 0) this.#saldo += v;
  }
  ver() {
    return this.#saldo;
  }
}
// fora: c.#saldo dá erro
```

## Getter: ler como propriedade
Um **getter** é um método com **`get`** na frente. Ele é usado **sem parênteses**, como se fosse uma propriedade: `c.saldo`, e não `c.saldo()`.

Serve para **ler** um dado privado, ou para calcular um valor na hora, como a média de um aluno.
||| >
```javascript
class Aluno {
  #notas = [8, 6];

  get media() {
    const s = this.#notas
      .reduce((t, n) => t + n, 0);
    return s / this.#notas.length;
  }
}

const a = new Aluno();
console.log(a.media);   // 7
```

## Setter: mudar com regras
Um **setter** é um método com **`set`** na frente, que recebe **um** valor. Ele roda quando alguém **atribui**: `c.saldo = 30`.

Dentro dele, a regra é conferida antes de guardar. Um valor errado é **recusado** e o dado privado não muda.

O getter e o setter podem ter o **mesmo nome**, mas não o mesmo nome da propriedade privada, que tem o `#`.
||| >
```javascript
class Aluno {
  #idade = 0;

  get idade() {
    return this.#idade;
  }
  set idade(v) {
    if (v < 0 || v > 120) return;
    this.#idade = v;
  }
}
```

## Getter sem setter: só leitura
Com **só o getter**, a propriedade vira **somente leitura** (read-only): dá para ler, mas atribuir não faz nada.

É útil para dados que não devem mudar de fora, como a quantidade de itens ou um código.
||| >
```javascript
class Fila {
  #itens = [];

  entrar(nome) {
    this.#itens.push(nome);
  }
  get tamanho() {
    return this.#itens.length;
  }
}
// f.tamanho = 99 não muda nada
```

## Público ou privado?
| Público | Privado (`#`) |
|---|---|
| o que quem usa a classe precisa: `dono`, `comprar()` | os dados que têm regras: `#saldo` |
| a "fachada" do objeto | os detalhes de dentro |
| pode mudar de fora | muda só pelos métodos |

> [!tip] Regra prática
> Comece com tudo privado e abra só o necessário, por métodos, getters e setters.

> [!note] O jeito antigo
> Em códigos antigos, um `_` na frente (`_saldo`) era só um aviso: "não mexa". O `#` é proteção de verdade.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Encapsulamento** | esconder os dados e deixar mudar só pelos métodos |
| **Privado (`#`)** | propriedade que só o código da classe enxerga |
| **Público** | o que pode ser usado de fora do objeto |
| **Getter (`get`)** | método lido como propriedade, sem parênteses |
| **Setter (`set`)** | método que roda numa atribuição e confere o valor |
| **Somente leitura** | dá para ler, mas não para mudar de fora |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Encapsulamento | os dados protegidos
Privado | `#saldo = 0` | só a classe enxerga ;; De fora | `c.#saldo` | erro ;; Mudar | pelos métodos | que conferem as regras
= get e set | parecem propriedades
Getter | `get saldo() { }` | lido como `c.saldo` ;; Setter | `set saldo(v) { }` | roda em `c.saldo = 30` ;; Só leitura | só o getter | atribuir não muda
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Mesmo nome sem `#` | o setter chama ele mesmo sem parar | guarde em `#saldo` ;; Parênteses no getter | `c.saldo()` dá erro | use `c.saldo` ;; `#` declarado fora da classe | erro | declare no corpo da classe
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
O `#saldo` é privado e começa em 0. O `dono` é público.
||| >>
{{codigo:4-10}}

## O coração do exemplo (2/4)
O getter `saldo` deixa ler. O setter confere: um valor negativo é recusado, com o aviso, e o `#saldo` não muda.
||| >>
{{codigo:12-24}}

## O coração do exemplo (3/4)
`recarregar` e `comprar` também passam pelo setter, ao atribuir `this.saldo`. Assim, a regra vale para todo mundo.
||| >>
{{codigo:26-33}}

## O coração do exemplo (4/4)
Recarrega 20 e compra 6.50: sobram 13.5. A compra de 50 e o `c.saldo = -5` são recusados, e o saldo continua 13.5.
||| >>
{{codigo:35-41}}

# Exercício
## Parte 1 · O que acontece? (1/2)
Com a classe ao lado, escreva o resultado, em ordem. Comece com `const t = new Termometro();`

- a) `t.celsius` ___
- b) `t.celsius = 30;` e `t.celsius` ___
- c) `t.celsius = -500;` e `t.celsius` ___
||| >
```javascript
class Termometro {
  #c = 20;

  get celsius() { return this.#c; }
  set celsius(v) {
    if (v < -273) return;
    this.#c = v;
  }
  get fahrenheit() {
    return this.#c * 1.8 + 32;
  }
}
```

## Parte 1 · O que acontece? (2/2)
Continue com o mesmo `t`.

- d) `t.fahrenheit` ___
- e) `t.fahrenheit = 0;` e `t.fahrenheit` ___
- f) `t.#c` ___
||| >
```javascript
class Termometro {
  #c = 20;

  get celsius() { return this.#c; }
  set celsius(v) {
    if (v < -273) return;
    this.#c = v;
  }
  get fahrenheit() {
    return this.#c * 1.8 + 32;
  }
}
```

## Parte 2 · Senha protegida
Crie no vsx o arquivo `usuario.js` com a classe `Usuario`: o nome é público e a senha é **privada**.

1. Um setter `senha` aceita só senhas com 8 letras ou mais.
2. Um método `entrar(tentativa)` devolve `true` se a tentativa for igual à senha.
3. Um getter `forte` diz se a senha tem número.

A senha nunca é mostrada.
||| >
```term
Senha recusada: curta
Entrou com 1234? false
Entrou com robo2026? true
Senha forte? true
```

# Desafio
## Termostato da estufa
Crie a classe `Estufa` com a temperatura e o histórico das mudanças, os dois privados.

- O setter `temperatura` aceita de 10 a 35 graus; fora disso, mostra um aviso e não muda.
- Cada mudança aceita entra no histórico.
- Getters: `temperatura`, `quantidade` (somente leitura) e `media`.

### Antes de entregar, confira
- [ ] O histórico não pode ser mudado de fora?
- [ ] Os valores recusados não entram no histórico?
||| <
```term
Fora da faixa: 40
Temperatura: 28
Mudanças: 3
Média: 25.00
```

{{proxima}}
