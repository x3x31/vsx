---
aula: 21
titulo: Padrões de projeto
sub: Soluções conhecidas para problemas que se repetem: Singleton, Factory, Strategy e Observer.
exemplo: loja.ts
roda: sim
espera: Mesma config\? true\nTaxa em b: 0\.2\nCorreio: R\$ 16\.00\nRetirada: R\$ 0\.00\nAna: chegou Fone\nLeo: chegou Fone
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **padrão de projeto** e os três grupos de padrões.
2. Usar o **Singleton** e o **Factory** para controlar a criação de objetos.
3. Trocar um comportamento com o **Strategy**.
4. Avisar vários objetos de uma mudança com o **Observer**.

# Explicação
## Receitas que já deram certo
Um **padrão de projeto** (_design pattern_) é uma **solução conhecida** para um problema que aparece de novo e de novo. Não é um código pronto: é uma **receita**, com nome, que você adapta.

O livro que os tornou famosos, de 1994, tem quatro autores e ficou conhecido como **GoF** (_Gang of Four_, a turma dos quatro). Ele divide os 23 padrões em três grupos.

Ter um **nome** ajuda a conversar: "aqui cabe um Observer".
||| >
| Grupo | Resolve | Nesta aula |
|---|---|---|
| criação | como criar objetos | Singleton, Factory |
| estrutura | como montar classes | (Adapter, Decorator…) |
| comportamento | como os objetos conversam | Strategy, Observer |

## Singleton: um só objeto
O **Singleton** (objeto único) garante que a classe tenha **um só objeto**, e dá um ponto para pegá-lo de qualquer lugar.

Ele junta o que você já viu: **construtor privado** (ninguém usa `new`) e um **atributo estático** que guarda o único objeto, criado na primeira vez.

Serve para configurações e registros. Use com cuidado: é um objeto **global**, e tudo o que muda nele muda para todos.
||| >
```typescript
class Config {
  private static unica?: Config;
  private constructor() {}

  static obter(): Config {
    if (!Config.unica) {
      Config.unica = new Config();
    }
    return Config.unica;
  }
}
```

## Factory: quem cria é a fábrica
No **Factory** (fábrica), um método decide **qual classe** criar, a partir de um dado: um nome, uma escolha do usuário, um tipo lido de um arquivo.

Quem usa só pede, com `criar("retirada")`. Não precisa conhecer as classes nem escrever `new`. Uma classe nova muda **só a fábrica**.
||| >
```typescript
class FabricaDeFrete {
  static criar(tipo: string): Frete {
    switch (tipo) {
      case "retirada":
        return new Retirada();
      default:
        return new Correio();
    }
  }
}
```

## Strategy: trocar o como
No **Strategy** (estratégia), cada jeito de fazer uma tarefa vira uma classe que cumpre a **mesma interface**. Quem usa recebe uma estratégia e chama o método, sem saber qual é.

Trocar o frete é trocar o **objeto**, não o código: é o **aberto e fechado** (aula 20).
||| >
```typescript
interface Frete {
  calcular(peso: number): number;
}
class Correio implements Frete {
  calcular(p: number) {
    return 10 + p * 2;
  }
}

function total(f: Frete, p: number) {
  return 50 + f.calcular(p);
}
```

## Observer: avisar quem quer saber
No **Observer** (observador), um objeto guarda uma **lista de inscritos** e, quando algo acontece, **avisa todos**, chamando um método de cada um.

O estoque não sabe quem são os inscritos: só que cumprem `Ouvinte`. Inscrever mais um não muda o estoque.

É o mesmo jeito do `addEventListener` do navegador: o botão avisa todos os que se inscreveram no clique.
||| >
```typescript
interface Ouvinte {
  avisar(produto: string): void;
}
class Estoque {
  private ouvintes: Ouvinte[] = [];
  inscrever(o: Ouvinte) {
    this.ouvintes.push(o);
  }
  chegou(produto: string) {
    for (const o of this.ouvintes)
      o.avisar(produto);
  }
}
```

## Quando usar cada um
Um padrão é uma resposta a um **problema**: sem o problema, ele só complica. Comece simples e use o padrão quando a dor aparecer.

A tabela ao lado liga a pergunta ao padrão.
||| >
| Pergunta | Padrão |
|---|---|
| precisa de um objeto só? | Singleton |
| qual classe criar depende de um dado? | Factory |
| vários jeitos de fazer a mesma coisa? | Strategy |
| vários precisam saber de uma mudança? | Observer |

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Padrão de projeto** | solução conhecida, com nome, para um problema que se repete |
| **GoF** | os quatro autores do livro dos 23 padrões |
| **Singleton** | a classe tem um só objeto |
| **Factory** | um método decide qual classe criar |
| **Strategy** | cada jeito de fazer é uma classe trocável |
| **Observer** | avisa todos os inscritos quando algo muda |
| **Inscrito** | quem pediu para ser avisado |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Padrões de projeto | receitas com nome
Criação | Singleton | construtor privado e um estático ;; Criação | Factory | `criar(tipo)` escolhe a classe ;; Comportamento | Strategy | interface e classes trocáveis
Comportamento | Observer | lista de inscritos e `avisar` ;; Estrutura | Adapter, Decorator | montar classes ;; Regra | sem o problema | sem o padrão
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Singleton | é global | tudo muda para todos ;; Padrão em tudo | complica | só quando dói ;; Strategy com `if` | perde o sentido | troque o objeto
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/8)
**Singleton**: o único objeto fica num atributo estático e privado.
||| >>
{{codigo:4-16}}

## O coração do exemplo (2/8)
**Strategy**: o contrato do frete e o Correio.
||| >>
{{codigo:18-28}}

## O coração do exemplo (3/8)
A Retirada é outra estratégia, com o mesmo contrato.
||| >>
{{codigo:29-34}}

## O coração do exemplo (4/8)
**Factory**: a fábrica escolhe a classe pelo nome.
||| >>
{{codigo:36-46}}

## O coração do exemplo (5/8)
**Observer**: o contrato dos inscritos, e o cliente que o cumpre.
||| >>
{{codigo:48-58}}

## O coração do exemplo (6/8)
O estoque guarda os inscritos e avisa todos.
||| >>
{{codigo:59-69}}

## O coração do exemplo (7/8)
`a` e `b` são o mesmo objeto: mudar a taxa em um muda no outro.
||| >>
{{codigo:71-75}}

## O coração do exemplo (8/8)
A fábrica cria cada frete; depois, dois clientes recebem o aviso.
||| >>
{{codigo:77-87}}

# Exercício
## Parte 1 · Qual padrão?
Para cada situação, diga **qual padrão** resolve e por quê.

- a) O jogo tem um único placar, que várias telas leem e mudam. ___
- b) O usuário escolhe "PIX", "cartão" ou "boleto" num menu, e o sistema precisa criar o objeto certo. ___
- c) Ao publicar um vídeo, todos os seguidores do canal recebem uma notificação. ___
- d) O mapa calcula a rota a pé, de carro ou de ônibus, e o usuário troca a qualquer momento. ___
- e) Um programa com uma tela e um só cálculo: vale usar os quatro? ___

## Parte 2 · Um contador único
Crie no vsx o arquivo `contador.ts` com um **Singleton** `Contador`, que conta as visitas de um site.

1. Construtor privado, `static obter()`, `somar()` e `get total`.
2. Duas funções diferentes, `paginaInicial()` e `paginaContato()`, pegam o contador com `obter()` e somam.
||| >
```term
Início: 1 visita
Contato: 2 visitas
Início: 3 visitas
Mesmo contador? true
```

# Desafio
## Leilão com avisos
Um **Observer**: o `Leilao` guarda os `Participante` inscritos. A cada lance **maior** que o atual, avisa todos, menos quem deu o lance.

Um lance menor ou igual é recusado com uma mensagem.

### Antes de entregar, confira
- [ ] O leilão só conhece a interface `Participante`?
- [ ] Quem deu o lance não recebe o próprio aviso?
||| >
```term
Leo vê: Ana deu R$ 100
Bia vê: Ana deu R$ 100
Ana vê: Leo deu R$ 150
Bia vê: Leo deu R$ 150
Lance de Bia recusado (R$ 120)
Vencedor: Leo com R$ 150
```

{{proxima}}
