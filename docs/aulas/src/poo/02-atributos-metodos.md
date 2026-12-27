---
aula: 2
titulo: Atributos, métodos e propriedades
sub: O que cada objeto guarda (o estado), o que ele faz (as ações) e como acessar tudo com o ponto.
exemplo: celular.ts
roda: sim
espera: Moto G: 70%\nMoto G: 10% \(carregue\)\nWhatsApp, TikTok\nMoto G: 100% Bia\nbateria, apps, modelo, dono
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Declarar **atributos** com tipo, valor inicial e como **opcionais**.
2. Explicar o que é o **estado** de um objeto.
3. Escrever **métodos** que mudam o estado e métodos que só consultam.
4. Acessar as **propriedades** de um objeto com o ponto.

# Explicação
## Atributos: o estado do objeto
**Atributo** é um dado que **cada objeto** guarda: o modelo do celular, a bateria, os apps abertos. Também se diz **campo**.

O conjunto dos valores dos atributos num momento é o **estado** do objeto. Quando a bateria cai de 100 para 70, o estado do celular mudou.

Dois celulares da mesma classe têm os **mesmos** atributos, mas cada um com os **seus** valores.
||| >
```term
classe Celular
  modelo, bateria, apps

cel1 (estado agora)
  modelo  = "Moto G"
  bateria = 70
  apps    = ["WhatsApp"]

cel2 (estado agora)
  modelo  = "iPhone"
  bateria = 100
  apps    = []
```

## Declarar com tipo e valor inicial
No TypeScript, cada atributo é **declarado** no corpo da classe, com o **tipo** depois dos dois-pontos.

O atributo pode já começar com um **valor inicial** na declaração: `bateria: number = 100`. Assim, o construtor não precisa repetir esse valor.

Um array vazio também é um valor inicial: `apps: string[] = []` (um array de textos que começa sem nada).
||| >
```typescript
class Celular {
  modelo: string;
  bateria: number = 100;
  apps: string[] = [];

  constructor(modelo: string) {
    this.modelo = modelo;
  }
}
```

## Atributo opcional
Com o **`?`** depois do nome, o atributo é **opcional**: pode ficar sem valor, e aí vale **`undefined`** (indefinido, sem valor).

Sem o `?` e sem valor inicial nem no construtor, o compilador reclama: ele exige que todo atributo comece com um valor.

O tipo de um atributo opcional é, na prática, `string | undefined`: o texto **ou** nada.
||| >
```typescript
class Celular {
  modelo: string;
  dono?: string;   // opcional
  cor: string;     // sem valor
}
```
```term
$ tsc celular.ts
error TS2564: Property 'cor' has no
initializer and is not definitely
assigned in the constructor.
```

## Métodos: as ações
**Método** é uma função que fica dentro da classe: é o que o objeto **sabe fazer**. Escreve-se sem a palavra `function`.

Os métodos costumam ser de dois tipos:
- **Comandos**: mudam o estado e não devolvem nada (tipo de retorno **`void`**, vazio).
- **Consultas**: não mudam nada e devolvem uma resposta.
||| >
```typescript
class Lampada {
  ligada: boolean = false;

  // comando: muda o estado
  ligar(): void {
    this.ligada = true;
  }

  // consulta: só responde
  estaLigada(): boolean {
    return this.ligada;
  }
}
```

## Um método chama outro
Dentro de um método, **`this.outro()`** chama outro método do **mesmo** objeto. Assim, uma regra fica escrita em um lugar só.

No exemplo da aula, `abrir` registra o app e chama `gastar(15)`; `status` pergunta a `fraco()` antes de montar o texto.

O tipo de retorno é conferido pelo compilador: um método `: boolean` que devolve um texto dá erro.
||| >
```typescript
abrir(app: string): void {
  this.apps.push(app);
  this.gastar(15);
}

fraco(): boolean {
  return "sim";   // erro de tipo
}
```
```term
error TS2322: Type 'string' is not
assignable to type 'boolean'.
```

## Propriedades e o ponto
**Propriedade** é o que se acessa com o **ponto**: atributos (`cel.bateria`) e métodos (`cel.status()`). Muitas vezes, é sinônimo de atributo.

Um atributo **público** (o padrão) pode ser lido e mudado de fora da classe. Na Aula 05, você vai protegê-los.

**`Object.keys(obj)`** lista só os atributos: os métodos ficam **na classe**, uma vez só.
||| >
```typescript
const cel = new Celular("Moto G");

cel.bateria = 50;          // muda
console.log(cel.bateria);  // 50
console.log(cel.status()); // chama

const chaves = Object.keys(cel);
// ["bateria", "apps", "modelo"]
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Atributo (campo)** | um dado guardado em cada objeto |
| **Estado** | os valores dos atributos num momento |
| **Valor inicial** | o valor com que o atributo começa: `bateria: number = 100` |
| **Opcional (`?`)** | o atributo pode ficar sem valor (`undefined`) |
| **Método** | uma ação do objeto: função dentro da classe |
| **`void`** | o método não devolve nada |
| **Propriedade** | o que se acessa com o ponto: atributos e métodos |
| **Público** | pode ser lido e mudado de fora da classe (o padrão) |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Objeto | dados + ações
Atributo | `bateria: number = 100;` | o estado ;; Opcional | `dono?: string;` | pode ser `undefined` ;; Array | `apps: string[] = [];` | começa vazio
Comando | `gastar(p: number): void` | muda o estado ;; Consulta | `fraco(): boolean` | só responde ;; Acesso | `cel.bateria`, `cel.status()` | com o ponto
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Sem valor inicial | o `tsc` reclama | inicie ou use `?` ;; Esqueceu o this | `bateria -= 10` não acha | `this.bateria` ;; Esqueceu os ( ) | `cel.status` não chama | `cel.status()`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/6)
Os atributos com tipo: `bateria` e `apps` já começam com valor; `dono` é opcional. O construtor só precisa guardar o modelo.
||| >>
{{codigo:4-13}}

## O coração do exemplo (2/6)
Dois **comandos**: `abrir` guarda o app e chama `gastar`, que diminui a bateria sem deixar passar de 0.
||| >>
{{codigo:15-26}}

## O coração do exemplo (3/6)
A primeira **consulta**: `fraco` só responde se a bateria está abaixo de 20, sem mudar nada.
||| >>
{{codigo:28-31}}

## O coração do exemplo (4/6)
A segunda consulta: `status` pergunta a `fraco()` e monta o texto com o aviso quando precisa.
||| >>
{{codigo:33-41}}

## O coração do exemplo (5/6)
O estado muda a cada chamada: dois apps gastam 30%, e o `gastar(60)` deixa a bateria em 10%.
||| >>
{{codigo:43-50}}

## O coração do exemplo (6/6)
Os atributos públicos são mudados de fora, e o `Object.keys` mostra só os atributos, sem os métodos.
||| >>
{{codigo:52-56}}

# Exercício
## Parte 1 · O que aparece? (1/2)
Com a classe ao lado, escreva o resultado de cada linha, em ordem.

- a) `const p = new Placar()` e `p.resultado()` ___
- b) `p.golCasa(); p.golCasa();` e `p.resultado()` ___
- c) `p.golFora()` e `p.empate()` ___
||| >
```typescript
class Placar {
  casa: number = 0;
  fora: number = 0;
  golCasa(): void { this.casa++; }
  golFora(): void { this.fora++; }
  empate(): boolean {
    return this.casa === this.fora;
  }
  resultado(): string {
    const c = this.casa;
    return `${c} x ${this.fora}`;
  }
}
```

## Parte 1 · O que aparece? (2/2)
Continue, com o mesmo objeto `p`.

- d) `p.fora = 2` e `p.empate()` ___
- e) `Object.keys(p).length` ___
- f) `p.resultado` sem os parênteses: o que é? ___
- g) qual método é comando e qual é consulta? ___
||| >
```typescript
class Placar {
  casa: number = 0;
  fora: number = 0;
  golCasa(): void { this.casa++; }
  golFora(): void { this.fora++; }
  empate(): boolean {
    return this.casa === this.fora;
  }
  resultado(): string {
    const c = this.casa;
    return `${c} x ${this.fora}`;
  }
}
```

## Parte 2 · Classe Lampada
Crie no vsx o arquivo `lampada.ts` com a classe `Lampada`.

1. Atributos: `comodo` (texto), `watts` (número), `ligada` (começa `false`) e `horas` (começa 0).
2. Comandos `ligar()`, `desligar()` e `usar(h)`, que só soma as horas se estiver ligada.
3. Consulta `consumo()`, em kWh: `watts * horas / 1000`.
4. Consulta `ficha()`, com o texto ao lado (consumo com 2 casas).
||| >
```term
Sala (60 W): ligada, 3 h, 0.18 kWh
Quarto (9 W): desligada, 0 h, 0.00 kWh
```

# Desafio
## Playlist
Crie a classe `Playlist` com `nome` e dois arrays que começam vazios: `musicas` (títulos) e `segundos` (durações).

Métodos: `adicionar(titulo, seg)`, `total()` em segundos, `tempo(seg)` no formato `m:ss` e `maisLonga()`, com o título da maior. Use três músicas: 3:05, 5:02 e 2:58.

### Antes de entregar, confira
- [ ] Os arrays têm tipo e valor inicial?
- [ ] `tempo` mostra `5:02`, e não `5:2`?
||| >
```term
Estudo: 3 músicas, 11:05
Mais longa: Clair de Lune (5:02)
```

{{proxima}}
