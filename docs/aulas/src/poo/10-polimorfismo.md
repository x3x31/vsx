---
aula: 10
titulo: Polimorfismo
sub: A mesma chamada, com o comportamento certo para cada tipo de objeto, sem if para cada caso.
exemplo: pagamentos.ts
roda: sim
espera: Pix: R\$ 100\.00\nBoleto: R\$ 103\.50\nCartão 3x: R\$ 106\.00\nTotal: 309\.50\nParcela: 35\.33
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **polimorfismo**.
2. Diferenciar o **tipo da variável** do **tipo do objeto**.
3. Escrever funções e arrays que aceitam **qualquer filha** de uma classe.
4. Usar `instanceof` para chegar a um método que só a filha tem.

# Explicação
## Muitas formas
**Polimorfismo** vem do grego: "muitas formas". Na POO, é quando **a mesma chamada** faz coisas diferentes, conforme o **objeto** que a recebe.

No caixa da loja, todo pagamento responde a `total()`. O Pix não cobra taxa, o boleto cobra R$ 3,50 e o cartão cobra por parcela.

Quem soma o caixa só escreve `p.total()`. Cada objeto sabe calcular o seu.
||| >
```term
p.total()
   │
   ├─ Pix     → 100.00
   ├─ Boleto  → 103.50
   └─ Cartão  → 106.00

a mesma chamada,
três comportamentos
```

## Sem polimorfismo
Sem polimorfismo, o código precisa perguntar **o tipo** de cada pagamento e ter um `if` para cada caso.

Cada forma nova de pagamento obriga a mexer nesse `if`, e em todos os outros lugares que fazem a mesma pergunta. Esquecer um deles é erro na certa.

Com polimorfismo, a regra de cada tipo fica **dentro da classe dele**.
||| >
```typescript
// sem polimorfismo
function total(p: any): number {
  if (p.tipo === "pix") {
    return p.valor;
  } else if (p.tipo === "boleto") {
    return p.valor + 3.5;
  } else if (p.tipo === "cartao") {
    return p.valor * 1.06;
  }
  return 0;
}
```

## Tipo da variável e tipo do objeto
Uma variável do tipo da **mãe** pode guardar um objeto da **filha**: `const p: Pagamento = new Cartao(100, 3)`.

Na chamada `p.total()`, quem decide qual código roda é o **objeto** (um cartão), e não o tipo da variável. Isso se chama **ligação dinâmica**: a escolha acontece na hora de rodar.

Por isso, o `total()` da mãe chama o `taxa()` **do cartão**.
||| >
```typescript
const p: Pagamento =
  new Cartao(100, 3);

p.taxa();    // 6: a do Cartao
p.total();   // 106
```
```term
variável p: tipo Pagamento
objeto:     um Cartao
quem roda:  o método do Cartao
```

## Funções e arrays com o tipo da mãe
Com o parâmetro do tipo da mãe, a função aceita **qualquer filha**: `recibo(p: Pagamento)` serve para Pix, boleto e cartão.

O mesmo vale para arrays: um `Pagamento[]` guarda pagamentos de todos os tipos, e um único `for` trata todos.

E o melhor: uma classe **nova** (`Vale`, por exemplo) funciona com essa função **sem mudar uma linha** dela.
||| >
```typescript
function recibo(p: Pagamento) {
  const t = p.total().toFixed(2);
  return `${p.nome()}: R$ ${t}`;
}

const caixa: Pagamento[] = [
  new Pix(100),
  new Cartao(100, 3),
];
for (const p of caixa) {
  console.log(recibo(p));
}
```

## Só o que a mãe tem
Pela variável do tipo da mãe, o compilador só deixa usar o que **a mãe** tem. `parcela()` é só do cartão: `p.parcela()` é recusado.

Para usar, confira antes com **`instanceof`**. Dentro do `if`, o TypeScript sabe que `p` é um `Cartao` e libera o método. Isso se chama **estreitamento de tipo**.

Se o programa precisa de muitos `instanceof`, é sinal de que o método deveria estar na mãe.
||| >
```typescript
const p: Pagamento = caixa[2];
p.parcela();          // recusado

if (p instanceof Cartao) {
  p.parcela();        // ok
}
```
```term
error TS2339: Property 'parcela'
does not exist on type 'Pagamento'.
```

## As formas de polimorfismo
O que você viu nesta aula é o **polimorfismo de subtipo**: filhas que sobrescrevem métodos da mãe. É o mais comum na POO.

Há outras formas: a **sobrecarga** (Aula 09), um método com várias formas de chamar, e os **generics** (Aula 17), um código que serve para vários tipos.

E com **interfaces** (Aula 12), classes sem parentesco também podem responder à mesma chamada.
||| >
| Forma | Como | Aula |
|---|---|---|
| de subtipo | filhas sobrescrevem a mãe | 10 |
| sobrecarga | várias assinaturas | 09 |
| paramétrico | generics: `Caixa<T>` | 17 |
| por interface | classes sem parentesco | 12 |

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Polimorfismo** | a mesma chamada, comportamentos diferentes |
| **Tipo da variável** | o que está declarado: `p: Pagamento` |
| **Tipo do objeto** | o que foi criado: `new Cartao(...)` |
| **Ligação dinâmica** | o método que roda é escolhido pelo objeto, ao rodar |
| **Estreitamento de tipo** | depois do `instanceof`, o TS sabe o tipo exato |
| **Polimorfismo de subtipo** | filhas sobrescrevem os métodos da mãe |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Polimorfismo | a mesma chamada, muitas formas
Variável da mãe | `p: Pagamento` | guarda qualquer filha ;; Quem roda | o método do objeto | ligação dinâmica ;; Função | `recibo(p: Pagamento)` | serve para todas
Array | `Pagamento[]` | um `for` para todos ;; Só da filha | `p.parcela()` | recusado ;; Estreitar | `if (p instanceof Cartao)` | libera
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
if para cada tipo | cresce a cada classe | use sobrescrita ;; Método da filha | pela variável da mãe | confira com `instanceof` ;; Muito instanceof | regra fora do lugar | ponha o método na mãe
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/9)
A mãe `Pagamento` tem o valor e o `nome`, que as filhas vão trocar.
||| >>
{{codigo:4-9}}

## O coração do exemplo (2/9)
`total` soma o valor e a taxa. Ele chama `this.taxa()`: em cada objeto, a taxa **dele**.
||| >>
{{codigo:10-16}}

## O coração do exemplo (3/9)
O Pix só troca o nome: a taxa continua a da mãe, 0.
||| >>
{{codigo:18-22}}

## O coração do exemplo (4/9)
O boleto troca o nome e a taxa: R$ 3,50 fixos.
||| >>
{{codigo:24-31}}

## O coração do exemplo (5/9)
O cartão recebe o número de vezes.
||| >>
{{codigo:33-39}}

## O coração do exemplo (6/9)
A taxa do cartão é 2% por parcela, e só ele tem o método `parcela`.
||| >>
{{codigo:40-50}}

## O coração do exemplo (7/9)
`recibo` aceita qualquer `Pagamento`. O caixa é um array de pagamentos de três tipos.
||| >>
{{codigo:52-62}}

## O coração do exemplo (8/9)
Um `for` só: cada pagamento calcula o seu total.
||| >>
{{codigo:64-69}}

## O coração do exemplo (9/9)
Para usar `parcela`, o `instanceof` confere que é um cartão.
||| >>
{{codigo:71-75}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com as classes ao lado e `bichos: Animal[] = [new Gato(), new Vaca(), new Animal()]`:

- a) `bichos.map((b) => b.falar())` ___
- b) `const a: Animal = new Vaca()` e `a.som()` ___
||| >
```typescript
class Animal {
  som(): string { return "..."; }
  falar(): string {
    return `Faz ${this.som()}`;
  }
}
class Gato extends Animal {
  override som() { return "miau"; }
}
class Vaca extends Animal {
  override som() { return "muu"; }
  leite(): number { return 20; }
}
```

## Parte 1 · O que aparece? (2/2)
Continue, com a mesma variável `a`.

- c) `a.leite()` no `tsc` ___
- d) `if (a instanceof Vaca) a.leite()` ___
- e) uma classe `Pato` nova precisa mudar `falar`? ___
||| >
```typescript
class Animal {
  som(): string { return "..."; }
  falar(): string {
    return `Faz ${this.som()}`;
  }
}
class Gato extends Animal {
  override som() { return "miau"; }
}
class Vaca extends Animal {
  override som() { return "muu"; }
  leite(): number { return 20; }
}
```

## Parte 2 · Os animais
Crie no vsx o arquivo `animais.ts` com a mãe `Animal` (`nome`, `som()` e `mover()`) e as filhas `Cachorro`, `Passaro` e `Peixe`, que sobrescrevem os dois métodos.

Escreva a função `apresentar(a: Animal)`, que monta a frase, e chame-a para cada animal de um `Animal[]`.
||| >
```term
Rex late e corre
Piu canta e voa
Nemo faz glub e nada
```

# Desafio
## Folha de pagamento
Crie a mãe `Funcionario` (`nome`, `tipo()` e `salario()`) e as filhas:

- `Mensalista`: salário fixo.
- `Horista`: horas × valor da hora.
- `Comissionado`: um fixo mais uma porcentagem das vendas.

Num `Funcionario[]`, mostre cada um, o total da folha e quem ganha mais.
||| >
```term
Ana (mensalista): R$ 3000.00
Bia (horista): R$ 1600.00
Caio (comissionado): R$ 2500.00
Folha: R$ 7100.00
Maior: Ana
```

{{proxima}}
