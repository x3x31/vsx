---
aula: 5
titulo: Encapsulamento e modificadores de acesso
sub: Esconder os dados do objeto e deixar de fora só as operações que respeitam as regras.
exemplo: conta.ts
roda: sim
espera: Depósito: true\nDepósito -50: false\nSenha errada: false\nSaque: true\nSaldo: 70\nExtrato: \+100, -30\ntitular, saldo, extrato
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **encapsulamento** e por que ele protege o objeto.
2. Usar os modificadores **`public`**, **`private`** e **`protected`**.
3. Diferenciar `private` (só no compilador) de **`#campo`** (vale também ao rodar).
4. Criar **métodos privados** e expor só as operações certas.

# Explicação
## O que é encapsulamento
**Encapsular** é guardar os dados **dentro** do objeto, como numa cápsula, e deixar de fora só as **operações** que podem mexer neles.

Pense no caixa eletrônico: você não abre a gaveta do dinheiro. Você usa os botões (depositar, sacar), e o caixa confere as regras antes de mexer no saldo.

Assim, nenhum código de fora consegue deixar o objeto num estado errado, como um saldo negativo.
||| >
```term
        ┌──────── Conta ────────┐
 fora   │  dentro (escondido)   │
        │    saldo              │
 ──────►│    extrato            │
depositar│    senha             │
 ──────►│                       │
 sacar  │  confere as regras    │
        └───────────────────────┘
```

## Por que esconder
Com os dados **públicos**, qualquer linha do programa pode fazer `conta.saldo = -500`. A regra "o saldo nunca fica negativo" teria que ser lembrada em todo lugar.

Com os dados **escondidos**, a regra fica num lugar só: no método. Outra vantagem: dá para mudar o jeito de guardar (um array, um número) sem quebrar quem usa a classe.

O conjunto do que é público (os métodos de fora) é a **interface pública** da classe.
||| >
```typescript
// sem encapsulamento
class Conta1 {
  saldo: number = 0;
}
const a = new Conta1();
a.saldo = -500;   // ninguém impede
// com encapsulamento
class Conta2 {
  private saldo: number = 0;
  depositar(v: number): void {
    if (v > 0) this.saldo += v;
  }
}
```

## Os modificadores de acesso
**Modificador de acesso** é a palavra antes do atributo ou do método que diz **quem** pode usá-lo.

Sem modificador, o membro é **`public`**. **Membro** é qualquer atributo ou método da classe.

O `protected` aparece de verdade na Aula 08, com a herança.
||| >
| Modificador | Quem pode usar |
|---|---|
| `public` | todo mundo (o padrão) |
| `private` | só a própria classe |
| `protected` | a classe e as filhas dela |
| `#nome` | só a classe, também ao rodar |

## private
Com **`private`**, o membro só pode ser usado **dentro** da classe, pelos métodos dela.

De fora, o compilador recusa tanto ler quanto mudar. Para consultar o valor, a classe oferece um método público, como `verSaldo()`.

Um atributo privado pode aparecer como propriedade de parâmetro: `constructor(private senha: string)`.
||| >
```typescript
class Conta {
  private saldo: number = 0;
  verSaldo(): number {
    return this.saldo;   // ok
  }
}
const c = new Conta();
c.saldo = 1000000;
```
```term
error TS2341: Property 'saldo' is
private and only accessible within
class 'Conta'.
```

## private no vsx e o #campo
O `private` é conferido **só pelo compilador**. Como o vsx não confere os tipos, `c.saldo = 1000000` **roda** no vsx. O erro aparece no VS Code e no `tsc`.

Para esconder **também ao rodar**, o JavaScript tem o **`#campo`** (campo privado de verdade). Usar `c.#senha` fora da classe para o programa, até no vsx.

O `#campo` também não aparece no `Object.keys` nem no `JSON.stringify`.
||| >
```typescript
class Conta {
  #senha: string;
  constructor(senha: string) {
    this.#senha = senha;
  }
}
const c = new Conta("1234");
console.log(c.#senha);
```
```term
Erro: Private field '#senha' must
be declared in an enclosing class
```

## Métodos privados
Um **método** também pode ser `private`: é um **ajudante** interno, que só a classe chama.

No exemplo da aula, `registrar` anota cada operação no extrato. Quem usa a conta não precisa (nem deve) chamá-lo: ele acontece sozinho dentro de `depositar` e `sacar`.

Assim, a interface pública fica pequena e fácil de entender.
||| >
```typescript
class Conta {
  private extrato: string[] = [];

  depositar(v: number): void {
    this.registrar(`+${v}`);
  }

  private registrar(t: string) {
    this.extrato.push(t);
  }
}
```

## protected
**`protected`** fica no meio: de fora, ninguém usa; mas as **classes filhas** (as que herdam, na Aula 08) podem usar.

Use `protected` quando o dado é interno, mas uma versão especial da classe vai precisar dele, como uma poupança que calcula juros sobre o saldo.
||| >
```typescript
class Conta {
  protected saldo: number = 0;
}
const c = new Conta();
console.log(c.saldo);
```
```term
error TS2445: Property 'saldo' is
protected and only accessible
within class 'Conta' and its
subclasses.
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Encapsular** | esconder os dados e expor só as operações |
| **Membro** | qualquer atributo ou método da classe |
| **Modificador de acesso** | diz quem pode usar o membro |
| **`public`** | todo mundo pode usar (o padrão) |
| **`private`** | só a classe; conferido pelo compilador |
| **`protected`** | a classe e as filhas dela |
| **`#campo`** | campo privado que vale também ao rodar |
| **Interface pública** | o que a classe deixa usar de fora |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Encapsulamento | dados dentro, operações fora
Público | `titular: string` | todo mundo ;; Privado | `private saldo` | só a classe ;; Protegido | `protected saldo` | classe e filhas
Ao rodar | `#senha` | barra até no vsx ;; Método ajudante | `private registrar()` | uso interno ;; Consultar | `verSaldo()` | método público
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Tudo público | qualquer um muda | esconda os dados ;; private no vsx | roda mesmo assim | confira no `tsc` ;; Esconder demais | sem método, ninguém usa | exponha as operações
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/6)
Saldo e extrato privados; a senha num `#campo`. O titular é público, como propriedade de parâmetro.
||| >>
{{codigo:4-14}}

## O coração do exemplo (2/6)
`depositar` é a porta de entrada: recusa valores negativos antes de mexer no saldo.
||| >>
{{codigo:16-22}}

## O coração do exemplo (3/6)
`sacar` confere a senha e o saldo. O tipo de retorno não foi escrito: o TypeScript deduz `boolean`.
||| >>
{{codigo:24-32}}

## O coração do exemplo (4/6)
Os métodos públicos de consulta e o ajudante privado `registrar`.
||| >>
{{codigo:34-45}}

## O coração do exemplo (5/6)
Quatro operações: duas passam nas regras, duas são recusadas.
||| >>
{{codigo:47-51}}

## O coração do exemplo (6/6)
O saldo só muda pelos métodos. O `Object.keys` mostra os atributos com `private`, mas **não** o `#senha`.
||| >>
{{codigo:53-61}}

# Exercício
## Parte 1 · Passa ou não passa? (1/2)
Para cada linha, de fora da classe, diga: **passa**, **erro só no `tsc`** ou **erro também ao rodar**.

- a) `c.dono = "Bia"` ___
- b) `c.moedas = 10` ___
- c) `c.guardar(5)` ___
||| >
```typescript
class Cofre {
  private moedas: number = 0;
  #codigo: string;
  constructor(
    public dono: string,
    codigo: string,
  ) {
    this.#codigo = codigo;
  }
  guardar(n: number): void {
    this.moedas += n;
  }
}
```

## Parte 1 · Passa ou não passa? (2/2)
Continue, com o mesmo objeto `c`.

- d) `console.log(c.#codigo)` ___
- e) `Object.keys(c)` ___
- f) por que `moedas` deveria ser privado? ___
||| >
```typescript
class Cofre {
  private moedas: number = 0;
  #codigo: string;
  constructor(
    public dono: string,
    codigo: string,
  ) {
    this.#codigo = codigo;
  }
  guardar(n: number): void {
    this.moedas += n;
  }
}
```

## Parte 2 · Cofre com código
Crie no vsx o arquivo `cofre.ts` com a classe `Cofre`: `dono` público, `moedas` e `erros` privados, código num `#campo`.

1. `guardar(v)`: soma só valores positivos.
2. `abrir(codigo)`: com o código certo, devolve o total e zera; errado, devolve 0 e conta o erro.
3. Com 3 erros, o cofre **bloqueia**: nunca mais abre.
||| >
```term
Cofre da Ana: abriu com R$ 40
Cofre do Caio: 3 erros, bloqueado
Código certo agora: R$ 0
```

# Desafio
## Usuário com senha
Crie a classe `Usuario` com `login` público e a senha num `#campo`.

Métodos: `entrar(senha)` devolve `true` ou `false`; `trocar(atual, nova)` só troca se a atual estiver certa **e** a nova for forte; o método **privado** `forte(s)` exige 6 letras ou mais e pelo menos um número.

### Antes de entregar, confira
- [ ] A senha nunca aparece no `Object.keys`?
- [ ] `forte` é privado?
||| >
```term
Entrar com 1234: true
Trocar para abc: false
Trocar para abc123: true
Entrar com 1234: false
Entrar com abc123: true
```

{{proxima}}
