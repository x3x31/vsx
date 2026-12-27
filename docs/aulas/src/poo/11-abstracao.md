---
aula: 11
titulo: Abstração e classes abstratas
sub: Modelar só o essencial e criar moldes gerais que obrigam as filhas a completar o que falta.
exemplo: formas.ts
roda: sim
espera: Círculo: A = 28\.27, P = 18\.85\nRetângulo: A = 20\.00, P = 18\.00\nTriângulo: A = 15\.59, P = 18\.00\nMaior área: Círculo
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **abstração** na POO.
2. Criar uma **classe abstrata** com **`abstract`**.
3. Declarar **métodos abstratos**, que as filhas são obrigadas a escrever.
4. Juntar métodos abstratos e **concretos** na mesma classe.

# Explicação
## Abstração: só o essencial
**Abstrair** é ficar só com o que **importa** para o problema e deixar o resto de fora.

Num sistema de escola, um aluno tem nome, matrícula e notas. A cor dos olhos e o time do coração existem, mas não interessam ao sistema: ficam fora da classe.

Abstração também é pensar numa **ideia geral**: "forma" junta círculo, retângulo e triângulo, que têm área e perímetro, cada um calculado do seu jeito.
||| >
```term
o aluno de verdade
  nome, matrícula, notas,
  altura, cor dos olhos,
  time, comida favorita...
          │  abstrair
          ▼
classe Aluno (no sistema)
  nome, matrícula, notas
```

## Uma ideia sem objeto
Ninguém desenha "uma forma": desenha um **círculo** ou um **retângulo**. "Forma" é uma ideia geral, que não deveria virar objeto.

Uma **classe abstrata** é exatamente isso: um **molde incompleto**, que só serve para ser herdado. Ela reúne o que as filhas têm em comum, mas não pode ser instanciada.

As classes que **podem** virar objeto são chamadas de **concretas**.
||| >
```term
       Forma  (abstrata)
       nome, area(), perimetro(),
       descrever()
     ▲        ▲          ▲
 Circulo  Retangulo  Triangulo
        (concretas)
```

## abstract class
Com **`abstract`** antes de `class`, a classe vira abstrata. O compilador recusa qualquer `new Forma(...)`.

Ela continua sendo um **tipo**: uma variável `Forma` ou um array `Forma[]` guardam qualquer filha concreta, como no polimorfismo da Aula 10.

No vsx, que não confere os tipos, o `new Forma(...)` roda. O aviso aparece no VS Code e no `tsc`.
||| >
```typescript
abstract class Forma {
  constructor(public nome: string) {}
}

const f = new Forma("?");
const lista: Forma[] = [];  // ok
```
```term
error TS2511: Cannot create an
instance of an abstract class.
```

## Métodos abstratos
Um **método abstrato** tem só a **assinatura**, sem corpo: `abstract area(): number;`. Ele diz "toda forma tem área", sem dizer como calcular.

Toda filha **concreta** é obrigada a escrever os métodos abstratos. Se esquecer um, o compilador avisa, e o erro não chega ao usuário.

Métodos abstratos só existem dentro de classes abstratas.
||| >
```typescript
abstract class Forma {
  abstract area(): number;
}

class Quadrado extends Forma {
  // esqueceu a area
}
```
```term
error TS2515: Non-abstract class
'Quadrado' does not implement
inherited abstract member 'area'
from class 'Forma'.
```

## Abstrato e concreto juntos
A classe abstrata também pode ter métodos **concretos**, com corpo, que as filhas herdam prontos.

O mais útil: um método concreto que **chama** os abstratos. `descrever()` está escrito uma vez só na mãe e usa `this.area()`, que cada filha escreveu do seu jeito.

Assim, a mãe define **o roteiro**, e as filhas completam **os detalhes**.
||| >
```typescript
abstract class Forma {
  abstract area(): number;
  descrever(): string {
    const a = this.area().toFixed(2);
    return `Área: ${a}`;
  }
}
class Quadrado extends Forma {
  constructor(public lado: number) {
    super();
  }
  area() { return this.lado ** 2; }
}
```

## Abstrata ou comum?
Use uma classe **comum** (concreta) como mãe quando ela faz sentido sozinha: um `Funcionario` comum existe.

Use uma classe **abstrata** quando a mãe é só uma ideia geral, e cada filha **precisa** completar alguma parte.

Na Aula 12, você vai ver as **interfaces**, que são só contrato, sem nenhum código.
||| >
| | Comum | Abstrata |
|---|---|---|
| `new` | pode | não pode |
| métodos com corpo | sim | sim |
| métodos sem corpo | não | sim (`abstract`) |
| obriga a filha | não | sim |

## Barrar o new também ao rodar
O `abstract` só é conferido pelo compilador. Quando é importante barrar também ao rodar (no vsx, por exemplo), o construtor da mãe pode conferir quem está sendo criado.

**`new.target`** é a classe que está sendo criada no `new`. Se for a própria `Forma`, o construtor lança um erro, que você vai estudar na Aula 16.
||| >
```typescript
abstract class Forma {
  constructor() {
    if (new.target === Forma) {
      throw new Error(
        "Forma é abstrata");
    }
  }
}
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Abstração** | ficar só com o essencial; pensar na ideia geral |
| **Classe abstrata** | um molde incompleto: só serve para herdar |
| **Classe concreta** | pode virar objeto com `new` |
| **`abstract`** | marca a classe ou o método abstrato |
| **Método abstrato** | só a assinatura; a filha escreve o corpo |
| **Método concreto** | tem corpo e é herdado pronto |
| **`new.target`** | a classe que está sendo criada no `new` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Abstração | o essencial e a ideia geral
Classe | `abstract class Forma` | sem `new` ;; Método | `abstract area(): number;` | sem corpo ;; Filhas | `class Circulo extends Forma` | escrevem o que falta
Concreto | `descrever()` na mãe | herdado pronto ;; Roteiro | concreto chama abstrato | `this.area()` ;; Tipo | `Forma[]` | guarda as filhas
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
new na abstrata | o `tsc` recusa | crie uma filha ;; Esqueceu o método | a filha não compila | escreva todos ;; No vsx | `new Forma()` roda | use `new.target`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/8)
`Forma` é abstrata: tem o nome e dois métodos abstratos, só com a assinatura.
||| >>
{{codigo:4-10}}

## O coração do exemplo (2/8)
`descrever` é concreto e chama os abstratos. A é a área; P, o perímetro.
||| >>
{{codigo:12-20}}

## O coração do exemplo (3/8)
O círculo passa o nome para a mãe e escreve os dois métodos com o raio.
||| >>
{{codigo:22-32}}

## O coração do exemplo (4/8)
O retângulo recebe largura e altura.
||| >>
{{codigo:34-40}}

## O coração do exemplo (5/8)
E escreve a área e o perímetro dele.
||| >>
{{codigo:41-48}}

## O coração do exemplo (6/8)
O triângulo equilátero: área = lado² × √3 ÷ 4.
||| >>
{{codigo:50-61}}

## O coração do exemplo (7/8)
O desenho é um `Forma[]`: as três filhas cabem. O mesmo `descrever` serve para todas.
||| >>
{{codigo:63-70}}

## O coração do exemplo (8/8)
O `reduce` compara as áreas e guarda a forma maior.
||| >>
{{codigo:71-73}}

# Exercício
## Parte 1 · Compila ou não? (1/2)
Com as classes ao lado, diga se cada linha **compila** no `tsc` e, se não, por quê.

- a) `const v = new Veiculo()` ___
- b) `const c = new Carro()` ___
- c) `c.descrever()` ___
||| >
```typescript
abstract class Veiculo {
  abstract rodas(): number;
  descrever(): string {
    return `${this.rodas()} rodas`;
  }
}
class Carro extends Veiculo {
  rodas() { return 4; }
}
class Moto extends Veiculo {}
```

## Parte 1 · Compila ou não? (2/2)
Continue, com as mesmas classes.

- d) a classe `Moto` ___
- e) `const lista: Veiculo[] = [new Carro()]` ___
- f) no vsx, `new Veiculo()` roda? ___
- g) o que é abstração, em uma frase ___
||| >
```typescript
abstract class Veiculo {
  abstract rodas(): number;
  descrever(): string {
    return `${this.rodas()} rodas`;
  }
}
class Carro extends Veiculo {
  rodas() { return 4; }
}
class Moto extends Veiculo {}
```

## Parte 2 · Relatórios
Crie no vsx o arquivo `relatorio.ts` com a classe **abstrata** `Relatorio`, que recebe um título e tem:

1. Os métodos abstratos `corpo(): string[]` e `rodape(): string`.
2. O método concreto `gerar()`, que junta o título em maiúsculas, as linhas do corpo e o rodapé.

Crie as filhas `Notas` e `Frequencia`.
||| >
```term
NOTAS DA TURMA
Ana: 8
Bia: 9
Média: 8.5
FREQUÊNCIA
Ana: 95%
Bia: 88%
Abaixo de 90%: 1
```

# Desafio
## Heróis do jogo
Crie a classe abstrata `Heroi` com `nome`, `vida` (100) e os abstratos `ataque(): number` e `especial(): string`.

O concreto `lutar(alvo: Heroi)` tira do alvo a vida do ataque e devolve o texto da luta. Crie `Guerreiro`, `Maga` e `Arqueiro` e faça uma rodada.

### Antes de entregar, confira
- [ ] `new Heroi(...)` não compila?
- [ ] `lutar` foi escrito só na mãe?
||| >
```term
Tor (Golpe de escudo) acerta Lia: 25
Lia (Bola de fogo) acerta Zed: 30
Zed (Chuva de flechas) acerta Tor: 20
Tor: 80 · Lia: 75 · Zed: 70
```

{{proxima}}
