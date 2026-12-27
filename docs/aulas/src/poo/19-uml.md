---
aula: 19
titulo: UML e diagramas de classes
sub: Desenhar as classes e as ligações entre elas antes de programar, e ler o desenho para escrever o código.
exemplo: emprestimo.ts
roda: sim
espera: Ana levou Iracema \(7 dias\)\nAna levou Sapiens \(7 dias\)\nAna: limite cheio\nRui levou O Hobbit \(15 dias\)\nEmpréstimos: 3
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é a **UML** e para que serve o **diagrama de classes**.
2. Ler e desenhar a **caixa** de uma classe, com visibilidade e tipos.
3. Reconhecer as **setas**: associação, agregação, composição, herança, implementação e dependência.
4. Passar um diagrama para **código** TypeScript.

# Explicação
## Um desenho antes do código
A **UML** (_Unified Modeling Language_, linguagem de modelagem unificada) é um jeito **padrão** de desenhar sistemas: qualquer pessoa da área lê o mesmo desenho do mesmo jeito.

Ela tem vários diagramas. O mais usado em orientação a objetos é o **diagrama de classes**: mostra as classes, o que cada uma tem e como elas se ligam.

Desenhar antes ajuda a **pensar** e a **combinar** com a equipe.
||| >
| Diagrama | Mostra |
|---|---|
| de classes | classes e ligações |
| de casos de uso | o que cada usuário faz |
| de sequência | a ordem das chamadas |
| de atividades | os passos de um processo |

## A caixa da classe
Cada classe é uma **caixa** com três partes, de cima para baixo:

1. o **nome** da classe;
2. os **atributos**, com o tipo depois de `:`;
3. os **métodos**, com os parâmetros e o tipo devolvido.

É a mesma ordem do código: nome, atributos, métodos.
||| >>
```term
┌─────────────────────────────┐
│           Conta             │
├─────────────────────────────┤
│ + titular: string           │
│ - saldo: number             │
├─────────────────────────────┤
│ + depositar(v: number): void│
│ + extrato(): string         │
└─────────────────────────────┘
```

## Os sinais da caixa
Antes de cada membro vem a **visibilidade**, com um sinal:

- **`+`** público; **`-`** privado; **`#`** protegido.

Outras marcas: membro **estático** vem **sublinhado**; classe ou método **abstrato** vem em _itálico_ ou com **«abstract»**; interface vem com **«interface»**.
||| >
| UML | TypeScript |
|---|---|
| `+ nome` | `public nome` |
| `- saldo` | `private saldo` |
| `# limite` | `protected limite` |
| «abstract» | `abstract class` |
| «interface» | `interface` |

## Do desenho ao código
Passar a caixa para o código é **traduzir** linha por linha: cada atributo vira um atributo com a visibilidade do sinal, cada método vira um método com a mesma assinatura.

O diagrama não mostra o **corpo** dos métodos: isso é decidido na hora de programar.
||| >>
```typescript
class Conta {
  constructor(
    public titular: string,
    private saldo: number,
  ) {}
  depositar(v: number): void {
    this.saldo += v;
  }
  extrato(): string {
    return `R$ ${this.saldo}`;
  }
}
```

## As setas
As **linhas** entre as caixas dizem como as classes se ligam. Cada tipo de ponta tem um sentido.

A **dependência** é a mais fraca: a classe só **usa** a outra por um momento, num parâmetro ou numa variável, sem guardá-la num atributo.
||| >
| Seta | Ligação | No código |
|---|---|---|
| `A ─── B` | associação | atributo do tipo B |
| `A ◇── B` | agregação | recebe B pronto |
| `A ◆── B` | composição | cria B dentro |
| `A ──▷ B` | herança | `extends B` |
| `A ┄┄▷ B` | implementação | `implements B` |
| `A ┄┄> B` | dependência | usa B num método |

## Herança e interface
Na **herança**, a seta tem a ponta de **triângulo vazio** e aponta para a **mãe**. Na **implementação**, a linha é **tracejada** e aponta para a interface.

Por isso se lê de baixo para cima: "o aluno **é um** usuário"; "o e-mail **cumpre** o contrato `Enviavel`".
||| >>
```term
   ┌───────────────┐  ┌──────────────┐
   │  «abstract»   │  │ «interface»  │
   │   Usuario     │  │  Enviavel    │
   └───────────────┘  └──────────────┘
      △         △            △
      │         │            ┊
  ┌───────┐ ┌─────────┐  ┌───────┐
  │ Aluno │ │Professor│  │ Email │
  └───────┘ └─────────┘  └───────┘
```

## Multiplicidade nas pontas
Nas pontas vai a **multiplicidade** (aula 13). Lê-se até a ponta do outro lado: "uma biblioteca tem **muitos** (`*`) empréstimos".

| Sinal | Quer dizer |
|---|---|
| `1` | exatamente um |
| `0..1` | nenhum ou um |
| `*` ou `0..*` | nenhum ou muitos |
| `1..*` | pelo menos um |
||| >>
```term
┌──────────┐ 1     * ┌────────────┐
│Biblioteca│◆────────│ Emprestimo │
└──────────┘         └────────────┘
                     *  │      │ *
                        │      │
                     1  │      │ 1
               ┌─────────┐  ┌───────┐
               │ Usuario │  │ Livro │
               └─────────┘  └───────┘
```

## Desenhar no computador
Para começar, **papel e lápis** bastam. No computador, ferramentas como o **draw.io** (gratuita, no navegador) têm as caixas e as setas prontas.

Outra opção é escrever o diagrama como **texto**, com o **Mermaid**: o texto ao lado vira o desenho. O GitHub mostra diagramas Mermaid direto nos arquivos `.md`.
||| >>
```term
classDiagram
  Usuario <|-- Aluno
  Usuario <|-- Professor
  Biblioteca *-- Emprestimo
  Emprestimo --> Usuario
  Emprestimo --> Livro
  class Usuario {
    +nome: string
    #limite: number
    +prazo() number
  }
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **UML** | linguagem padrão de desenhos de sistemas |
| **Diagrama de classes** | as classes, o que têm e como se ligam |
| **Visibilidade** | `+` público, `-` privado, `#` protegido |
| **Herança** | seta com triângulo vazio, para a mãe |
| **Implementação** | linha tracejada com triângulo, para a interface |
| **Dependência** | linha tracejada com seta: só usa por um momento |
| **Multiplicidade** | `1`, `0..1`, `*`, `1..*` nas pontas |
| **Mermaid** | diagramas escritos como texto |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Diagrama de classes | o desenho das classes
Caixa | nome · atributos · métodos | a ordem do código ;; Sinais | `+` · `-` · `#` | público, privado, protegido ;; Marcas | «abstract» · «interface» | sublinhado é estático
Ligações | ─── · ◇── · ◆── | associação, agregação, composição ;; Família | ──▷ · ┄┄▷ | herança, implementação ;; Uso | ┄┄> | dependência
```

## A aula em um slide (2/2)
```scheme
= Do desenho ao código | traduzir linha por linha
Sinal | vira `public` · `private` · `protected` | e o tipo depois de `:` ;; Seta | vira `extends` · `implements` | ou um atributo ;; `*` na ponta | vira um array | `1` é um atributo
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O diagrama do exemplo
O exemplo é este diagrama, passado para o código.
||| >>
```term
       ┌──────────────────────┐
       │ «abstract» Usuario   │
       │ + nome: string       │
       │ # limite: number     │
       │ + prazo(): number    │
       │ + podePegar(n): bool │
       └──────────────────────┘
          △              △
     ┌─────────┐   ┌───────────┐
     │  Aluno  │   │ Professor │
     └─────────┘   └───────────┘
```

## O coração do exemplo (1/8)
`+ nome` é `public`; `# limite` é `protected`. A classe abstrata deixa `prazo` para as filhas.
||| >>
{{codigo:4-14}}

## O coração do exemplo (2/8)
As setas de herança viram `extends`: cada filha dá o limite e o prazo.
||| >>
{{codigo:16-28}}

## O coração do exemplo (3/8)
O livro e o empréstimo. A ponta `1` vira um atributo comum.
||| >>
{{codigo:30-41}}

## O coração do exemplo (4/8)
A ponta `*` da composição vira um array privado.
||| >>
{{codigo:43-46}}

## O coração do exemplo (5/8)
A biblioteca **cria** o empréstimo, dentro dela: é a composição.
||| >>
{{codigo:47-58}}

## O coração do exemplo (6/8)
Um método privado (`-` no diagrama) e o total.
||| >>
{{codigo:60-68}}

## O coração do exemplo (7/8)
Uma aluna, um professor e três livros.
||| >>
{{codigo:70-75}}

## O coração do exemplo (8/8)
A aluna para no limite de 2; o professor ainda pode levar.
||| >>
{{codigo:77-81}}

# Exercício
## Parte 1 · Lendo um diagrama (1/2)
Com o diagrama ao lado, responda:

- a) Quais atributos são privados? ___
- b) `Pedido` e `Item`: que ligação é? ___
- c) Quantos itens um pedido pode ter? ___
||| >>
```term
┌──────────────────────┐
│ Pedido               │
│ - numero: number     │
│ - itens: Item[]      │
│ + total(): number    │
└──────────────────────┘
 ◆ 1           ┊ implements
 │ 1..*        ▽ «interface» Pagavel
┌──────────────────────┐
│ Item  + nome: string │
│ - preco: number      │
└──────────────────────┘
```

## Parte 1 · Lendo um diagrama (2/2)
Continue, com o mesmo diagrama.

- d) O que liga `Pedido` a `Pagavel`, e como fica no código? ___
- e) Escreva a primeira linha da classe `Pedido` ___
- f) Um item existe sem o pedido? ___
||| >>
```term
┌──────────────────────┐
│ Pedido               │
│ - numero: number     │
│ - itens: Item[]      │
│ + total(): number    │
└──────────────────────┘
 ◆ 1           ┊ implements
 │ 1..*        ▽ «interface» Pagavel
┌──────────────────────┐
│ Item  + nome: string │
│ - preco: number      │
└──────────────────────┘
```

## Parte 2 · Do diagrama ao código
Crie no vsx o arquivo `ingresso.ts` com as classes do diagrama. `Meia` custa metade e `Vip`, uma vez e meia o preço.

Crie três ingressos para o Show (R$ 80) e mostre cada um e o total.
||| >>
```term
     ┌──────────────────────┐
     │ «abstract» Ingresso  │
     │ + evento: string     │
     │ # preco: number      │
     │ + valor(): number    │
     │ + tipo(): string     │
     └──────────────────────┘
       △        △        △
   ┌───────┐ ┌──────┐ ┌─────┐
   │Inteira│ │ Meia │ │ Vip │
   └───────┘ └──────┘ └─────┘
```

## Parte 2 · A saída esperada
Rodando o `ingresso.ts`, o console deve mostrar:
||| >
```term
Show: inteira R$ 80.00
Show: meia R$ 40.00
Show: vip R$ 120.00
Total: R$ 240.00
```

# Desafio
## O hotel do diagrama
Passe o diagrama para `hotel.ts`. O quarto custa a diária × as noites; `Reserva` cumpre `Cobravel`.

Reserve o quarto 12 para Bia (3 noites, R$ 150) e o 20 para Leo (2, R$ 250).
||| >>
```term
┌───────┐ 1     * ┌─────────┐
│ Hotel │◆────────│ Quarto  │
└───────┘         └─────────┘
  1 ◆                 1 │
    │ *                 │
┌─────────┐ *           │
│ Reserva │─────────────┘
└─────────┘ * ── 1 Hospede
     ┊ implements
     ▽
«interface» Cobravel: total()
```

## O hotel: a saída esperada
### Antes de entregar, confira
- [ ] Cada `*` virou um array?
- [ ] `Reserva` tem `implements Cobravel`?
||| >
```term
Quartos livres: 3
Bia: quarto 12, 3 noites, R$ 450.00
Leo: quarto 20, 2 noites, R$ 500.00
Quartos livres: 1
Faturamento: R$ 950.00
```

{{proxima}}
