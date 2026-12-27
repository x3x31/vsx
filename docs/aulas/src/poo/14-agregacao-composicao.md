---
aula: 14
titulo: Agregação e composição
sub: Objetos feitos de outros objetos: quando a parte vive sozinha e quando ela pertence ao todo.
exemplo: clube.ts
roda: sim
espera: Quadra 1: Ana\nQuadra inexistente\nAzul: 2 quadras, 2 sócios\nVerde: 3 quadras, 2 sócios\nAzul: 0 quadras, 0 sócios\nContinuam: Ana, Leo
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Reconhecer a relação **todo e parte** ("tem um").
2. Diferenciar **agregação** de **composição**.
3. Escrever cada uma em TypeScript: a parte **vem de fora** ou é **criada dentro**.
4. Preferir **composição a herança** quando a relação é "tem um".

# Explicação
## O todo e as partes
Na aula passada, objetos se **conheciam**. Agora, um objeto é **feito de** outros: o clube **tem** quadras, o time **tem** jogadores, o pedido **tem** itens.

É a relação **todo e parte** ("tem um"), um tipo especial de associação, com duas formas:

- **Agregação**: a parte existe **por conta própria** e pode estar em vários todos.
- **Composição**: a parte **pertence** ao todo e acaba junto com ele.
||| >
```term
  Agregação (a parte vive sozinha)
  Time ◇──── Jogador
  o jogador troca de time

  Composição (a parte é do todo)
  Pedido ◆──── Item
  o item não existe sem o pedido
```

## Agregação: a parte vem de fora
Na **agregação** (de agregar, juntar), o todo **recebe** partes que já existiam. Quem cria o jogador é o programa, e o time só guarda a **referência**.

O mesmo jogador pode estar no time e na seleção ao mesmo tempo. Se o time acabar, o jogador **continua existindo**.
||| >
```typescript
class Jogador {
  constructor(public nome: string) {}
}
class Time {
  jogadores: Jogador[] = [];
  contratar(j: Jogador): void {
    this.jogadores.push(j);
  }
}
const ze = new Jogador("Zé");
time.contratar(ze);
selecao.contratar(ze);  // o mesmo Zé
```

## Composição: o todo cria as partes
Na **composição** (de compor, formar), o todo **cria** as próprias partes, com `new` dentro dele. Ninguém de fora tem a referência.

A parte não tem vida própria: quando o pedido some, os itens **somem junto**.

O método recebe só os **dados** (`nome`, `preco`), não o objeto pronto.
||| >
```typescript
class Item {
  constructor(public nome: string,
              public preco: number) {}
}
class Pedido {
  private itens: Item[] = [];
  adicionar(nome: string,
            preco: number): void {
    const i = new Item(nome, preco);
    this.itens.push(i);
  }
}
```

## Como saber qual é
Faça duas perguntas sobre a parte:

1. Ela **faz sentido sozinha**, fora do todo?
2. Ela pode estar em **dois todos** ao mesmo tempo?

Se a resposta for **sim**, é agregação. Se for **não**, é composição. Na dúvida, pense no que acontece com a parte quando o todo é apagado.
||| >
| Todo · parte | Sozinha? | Relação |
|---|---|---|
| Time · jogador | sim | agregação |
| Turma · aluno | sim | agregação |
| Pedido · item | não | composição |
| Casa · cômodo | não | composição |
| Livro · capítulo | não | composição |

## Proteger as partes
Na composição, o todo é o **dono** das partes. Por isso elas ficam `private`, e o todo não entrega a lista original.

Para mostrar as partes, devolva uma **cópia**: `[...this.itens]` usa o **espalhamento** (`...`) para criar um array novo com os mesmos elementos.

Quem recebe a cópia pode mexer nela à vontade: o pedido não muda.
||| >
```typescript
class Pedido {
  private itens: Item[] = [];
  get lista(): Item[] {
    return [...this.itens];  // cópia
  }
}
const l = pedido.lista;
l.push(new Item("Bolo", 9));
console.log(pedido.lista.length);
```
```term
2
```

## Nos diagramas
Na **UML** (a linguagem dos diagramas de classes), as duas aparecem como uma linha com um **losango** do lado do todo.

- Losango **vazio** ◇: agregação.
- Losango **cheio** ◆: composição.

O losango fica sempre encostado no **todo**, e a multiplicidade vai na ponta da parte.
||| >
```term
  ┌────────┐      ┌─────────┐
  │ Clube  │◆────*│ Quadra  │
  └────────┘      └─────────┘
       ◇
       │ *
  ┌────────┐
  │ Socio  │
  └────────┘
```

## Composição em vez de herança
Herança é a relação **"é um"**: o gerente **é um** funcionário. Composição é **"tem um"**: o carro **tem um** motor.

`class Carro extends Motor` seria errado: carro não é motor. O carro **tem** um motor e **pede** a ele o trabalho: é **delegar**.

Regra prática: **prefira composição a herança**. Trocar uma parte é mais fácil do que trocar a mãe.
||| >
```typescript
class Motor {
  ligar() { return "vrum"; }
}
class Carro {
  private motor = new Motor();
  ligar(): string {
    // delega o trabalho ao motor
    return this.motor.ligar();
  }
}
const c = new Carro();
console.log(c.ligar());   // vrum
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Todo e parte** | um objeto feito de outros; a relação "tem um" |
| **Agregação** | a parte vem de fora e vive sozinha (◇) |
| **Composição** | o todo cria a parte, que acaba junto com ele (◆) |
| **Espalhamento `...`** | `[...lista]`: um array novo com os mesmos elementos |
| **Delegar** | passar o trabalho para a parte: `this.motor.ligar()` |
| **"É um" e "tem um"** | herança e composição |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Todo e parte | a relação "tem um"
Agregação | a parte vem de fora | `contratar(j: Jogador)` ;; Vive sozinha | pode estar em dois todos | losango vazio ◇
Composição | o todo cria a parte | `new Item(...)` dentro ;; Acaba junto | `private` e cópia | losango cheio ◆
```

## A aula em um slide (2/2)
```scheme
= Escolher | perguntas sobre a parte
Faz sentido sozinha? | sim: agregação | não: composição ;; "É um" ou "tem um"? | é um: herança | tem um: composição ;; Na dúvida | prefira composição | e delegue
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/9)
O sócio e a quadra são as partes. A quadra guarda quem a reservou.
||| >>
{{codigo:4-11}}

## O coração do exemplo (2/9)
O clube tem as duas relações: quadras por **composição** (`private`) e sócios por **agregação**.
||| >>
{{codigo:13-17}}

## O coração do exemplo (3/9)
Composição: o próprio clube **cria** as quadras, com `new`, no construtor.
||| >>
{{codigo:19-26}}

## O coração do exemplo (4/9)
Agregação: `associar` recebe um sócio que já existe. `reservar` usa uma quadra do clube.
||| >>
{{codigo:28-39}}

## O coração do exemplo (5/9)
O resumo conta as partes de cada tipo.
||| >>
{{codigo:41-47}}

## O coração do exemplo (6/9)
Fechar o clube: as quadras somem junto; os sócios são devolvidos, porque continuam existindo.
||| >>
{{codigo:49-55}}

## O coração do exemplo (7/9)
Os sócios são criados **fora** dos clubes, e os mesmos dois estão nos dois.
||| >>
{{codigo:57-65}}

## O coração do exemplo (8/9)
A quadra 3 do Azul não existe: ele só criou duas.
||| >>
{{codigo:67-70}}

## O coração do exemplo (9/9)
O Azul ficou vazio, mas Ana e Leo continuam: ainda estão no Verde.
||| >>
{{codigo:72-76}}

# Exercício
## Parte 1 · Agregação ou composição?
Para cada par **todo · parte**, diga se é agregação ou composição, e por quê.

- a) Playlist · música ___
- b) Prédio · apartamento ___
- c) Empresa · funcionário ___
- d) Nota fiscal · linha da nota ___
- e) Corpo · coração ___
- f) Biblioteca · livro ___
- g) `class Bolo extends Forno`: está certo? ___

## Parte 2 · Álbum de fotos
Crie no vsx o arquivo `album.ts`. Uma `Foto` (nome do arquivo) pode estar em vários `Album`: é **agregação**.

1. O álbum tem `adicionar(f)`, `remover(f)` e `total()`. Crie três fotos e dois álbuns que dividem a `praia.jpg`.
2. Conte em quantos álbuns a `praia.jpg` está e remova-a da Viagem.
||| >
```term
Viagem: 3 fotos
Família: 2 fotos
praia.jpg está em 2 álbuns
Viagem sem praia.jpg: 2 fotos
```

# Desafio
## Montar um computador
O `Computador` **cria** seu `Processador`, `Memoria` e `Disco` a partir de números (**composição**) e **recebe** periféricos prontos (**agregação**).

`ficha()` delega a cada peça o seu texto. O mesmo mouse fica nos dois.

### Antes de entregar, confira
- [ ] As peças internas são `private` e criadas com `new` dentro?
- [ ] O mouse foi criado fora dos dois computadores?
||| >
```term
Gamer: 8 núcleos, 32 GB, 1000 GB
Periféricos: Mouse, Teclado
Escritório: 4 núcleos, 8 GB, 256 GB
Periféricos: Mouse
```

{{proxima}}
