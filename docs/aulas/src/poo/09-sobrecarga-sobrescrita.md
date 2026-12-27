---
aula: 9
titulo: Sobrecarga e sobrescrita de métodos
sub: Um método com várias formas de chamar, e a filha trocando o comportamento que herdou da mãe.
exemplo: notificacao.ts
roda: sim
espera: Para Ana: Oi!\n\[Escola\] Para Bia: Nota 9\nSMS Caio: Sua encomenda chegou\.\.\.\nBia às 08:30\nAna às 14:05
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Diferenciar **sobrecarga** (overload) de **sobrescrita** (override).
2. **Sobrescrever** um método herdado com **`override`**.
3. Reaproveitar o método da mãe com **`super.metodo()`**.
4. Escrever **assinaturas de sobrecarga** no TypeScript e comparar com Java e C#.

# Explicação
## Dois nomes parecidos
**Sobrescrita** (em inglês, *override*): a **filha** escreve de novo um método que **herdou**, com o mesmo nome e os mesmos parâmetros. Ela **troca** o comportamento da mãe.

**Sobrecarga** (*overload*): **o mesmo método** aceita **formas diferentes** de chamar, com parâmetros diferentes. Não depende de herança.

Os dois existem no exemplo da aula: o `enviar` é sobrescrito nas filhas, e o `agendar` tem sobrecarga.
||| >
| | Sobrescrita | Sobrecarga |
|---|---|---|
| Onde | na filha | na mesma classe |
| Nome | o mesmo | o mesmo |
| Parâmetros | os mesmos | diferentes |
| Para quê | trocar o que herdou | várias formas de chamar |

## Sobrescrita com override
A filha declara o método de novo, com a palavra **`override`** na frente. Ela avisa: "este método substitui o da mãe".

Quando alguém chama `e.enviar()` num `Email`, roda a versão do **Email**. Num `Aviso` comum, roda a da mãe.

O método sobrescrito tem o **mesmo nome** e os **mesmos parâmetros** do método da mãe.
||| >>
```typescript
class Sms extends Aviso {
  override enviar(): string {
    const c = this.texto.slice(0, 20);
    return `SMS ${this.para}: ${c}...`;
  }
}

const s = new Sms("Caio", "Oi!");
s.enviar();   // a versão do Sms
```

## O override confere
O `override` ajuda o compilador: se a mãe **não** tiver esse método, por um erro de digitação, por exemplo, ele avisa.

Sem o `override`, o erro passaria: a filha ganharia um método novo, `enviarr`, e o `enviar` da mãe continuaria rodando.
||| >
```typescript
class Sms2 extends Aviso {
  override enviarr(): string {
    return "...";
  }
}
```
```term
error TS4113: This member cannot
have an 'override' modifier because
it is not declared in the base
class 'Aviso'.
```

## super.metodo(): aproveitar a mãe
Muitas vezes, a filha não quer **jogar fora** o que a mãe faz: quer **acrescentar**. Para isso, chama a versão da mãe com **`super.enviar()`**.

No exemplo, o `Email` pega o texto pronto da mãe e só põe o assunto na frente.

Atenção: `super(...)` sozinho é o **construtor** da mãe; `super.metodo()` é um **método** da mãe.
||| >>
```typescript
class Email extends Aviso {
  override enviar(): string {
    const base = super.enviar();
    return `[${this.assunto}] ${base}`;
  }
}
```
```term
Aviso: Para Bia: Nota 9
Email: [Escola] Para Bia: Nota 9
```

## O herdado chama o sobrescrito
Um método herdado que chama `this.outro()` usa a versão **do objeto**, mesmo que esteja escrito na mãe.

Se a mãe tem `descrever()` chamando `this.nome()`, e a filha sobrescreve só `nome()`, o `descrever` da filha já usa o nome novo.

Essa é uma das ideias mais poderosas da POO, e a base do **polimorfismo** da próxima aula.
||| >
```typescript
class Forma {
  nome(): string { return "forma"; }
  descrever(): string {
    return `Sou: ${this.nome()}`;
  }
}
class Circulo extends Forma {
  override nome(): string {
    return "círculo";
  }
}
new Circulo().descrever();
// "Sou: círculo"
```

## Sobrecarga em Java e C#
Em **Java** e **C#**, a sobrecarga é escrever **o mesmo método várias vezes**, cada um com os seus parâmetros e o **seu corpo**. O compilador escolhe qual roda pelos argumentos.

O **JavaScript** não tem isso: se você escrever dois métodos com o mesmo nome, o segundo **apaga** o primeiro.

O TypeScript fica no meio, como você vai ver a seguir.
||| >
```term
// Java: dois corpos
String agendar(String hora) {
  return para + " às " + hora;
}
String agendar(int h, int m) {
  return agendar(h + ":" + m);
}
```

## Sobrecarga no TypeScript
No TypeScript, você escreve **várias assinaturas** (só a primeira linha, sem corpo) e **um corpo só** no fim, que trata todas as formas.

As **assinaturas** são o que quem chama enxerga: o compilador aceita `agendar("08:30")` e `agendar(14, 5)`, e recusa o resto.

O corpo descobre qual forma veio com **`typeof`**, que devolve o tipo do valor: `"string"` ou `"number"`.
||| >
```typescript
agendar(hora: string): string;
agendar(h: number, m: number): string;
agendar(a: string | number, m = 0) {
  let hora = String(a);
  if (typeof a === "number") {
    hora = `${a}:${m}`;
  }
  return `${this.para} às ${hora}`;
}
```

## Quando a chamada não combina
Uma chamada que não bate com **nenhuma** assinatura é recusada pelo compilador, mesmo que o corpo pudesse tratar.

Por isso, as assinaturas documentam o método: dizem exatamente as formas de chamar.

Muitas vezes, um parâmetro **opcional** ou um **valor padrão** já resolve sem sobrecarga. Use a sobrecarga quando as formas são bem diferentes.
||| >
```typescript
e.agendar("08:30");   // ok
e.agendar(14, 5);     // ok
e.agendar(true);
```
```term
error TS2769: No overload matches
this call.
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Sobrescrita (override)** | a filha escreve de novo um método herdado |
| **`override`** | marca o método que substitui o da mãe |
| **`super.metodo()`** | chama a versão da mãe |
| **Sobrecarga (overload)** | o mesmo método com formas diferentes de chamar |
| **Assinatura** | a primeira linha do método: nome, parâmetros e retorno |
| **`typeof`** | devolve o tipo de um valor: `"string"`, `"number"` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Sobrescrita | a filha troca o herdado
Trocar | `override enviar()` | na filha ;; Aproveitar | `super.enviar()` | a versão da mãe ;; Herdado | `this.nome()` na mãe | usa o da filha
= Sobrecarga | várias formas de chamar
Assinaturas | `agendar(hora: string)` | só a linha ;; Corpo | um só, no fim | trata todas ;; Descobrir | `typeof a === "number"` | qual forma veio
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Nome errado | `override enviarr()` | o `tsc` avisa ;; Dois corpos | como no Java | no TS, um só ;; super(...) e super.x() | construtor e método | não confunda
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/7)
A mãe `Aviso`, com o `enviar` que as filhas vão sobrescrever.
||| >>
{{codigo:4-13}}

## O coração do exemplo (2/7)
A sobrecarga do `agendar`: duas assinaturas, uma com texto e outra com hora e minuto.
||| >>
{{codigo:15-18}}

## O coração do exemplo (3/7)
O corpo único: com número, monta a hora com dois dígitos nos minutos; com texto, usa como veio.
||| >>
{{codigo:19-28}}

## O coração do exemplo (4/7)
`Email` recebe o assunto a mais e passa o resto ao construtor da mãe.
||| >>
{{codigo:30-36}}

## O coração do exemplo (5/7)
A sobrescrita do `Email` aproveita o texto da mãe com `super.enviar()`.
||| >>
{{codigo:38-43}}

## O coração do exemplo (6/7)
A sobrescrita do `Sms` troca tudo: corta o texto em 20 letras.
||| >>
{{codigo:45-50}}

## O coração do exemplo (7/7)
Cada objeto roda a sua versão de `enviar`. O `agendar` aceita as duas formas.
||| >>
{{codigo:52-62}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com as classes ao lado, responda.

- a) `new Forma().descrever()` ___
- b) `new Circulo().descrever()` ___
- c) `new Circulo().nome()` ___
||| >
```typescript
class Forma {
  nome(): string { return "forma"; }
  descrever(): string {
    return `Sou: ${this.nome()}`;
  }
}
class Circulo extends Forma {
  override nome(): string {
    return "círculo";
  }
}
```

## Parte 1 · O que aparece? (2/2)
Continue, com as mesmas classes.

- d) o `nome` do `Circulo` é sobrecarga ou sobrescrita? ___
- e) `override cor()` no `Circulo`, sem `cor` na mãe ___
- f) no Java, dois `area` com parâmetros diferentes são ___
||| >
```typescript
class Forma {
  nome(): string { return "forma"; }
  descrever(): string {
    return `Sou: ${this.nome()}`;
  }
}
class Circulo extends Forma {
  override nome(): string {
    return "círculo";
  }
}
```

## Parte 2 · Área do terreno
Crie no vsx o arquivo `area.ts` com a classe `Terreno` e o método `area` com **três** assinaturas:

1. `area(lado: number)`: um quadrado.
2. `area(frente: number, fundo: number)`: um retângulo.
3. `area(medida: string)`: um texto como `"8x15"`.

Um corpo só trata as três. Dica: `"8x15".split("x")` dá `["8", "15"]`.
||| >
```term
Quadrado de 12 m: 144 m²
Retângulo 10 x 25: 250 m²
Texto "8x15": 120 m²
```

# Desafio
## Tipos de frete
Mãe `Frete`: `peso`, `valor()` (R$ 10 + R$ 2 por quilo), `nome()` e `descricao()`, que usa `this.nome()` e `this.valor()`.

Filhas com **sobrescrita** de `nome` e `valor`: `Expresso` (`super.valor()` × 1,5 + 5) e `Retirada` (0).

### Antes de entregar, confira
- [ ] Todas as sobrescritas têm `override`?
- [ ] `descricao()` foi escrito só na mãe?
||| >
```term
Normal: R$ 20.00
Expresso: R$ 35.00
Retirada na loja: R$ 0.00
```

{{proxima}}
