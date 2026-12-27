---
aula: 24
titulo: Persistência de objetos
sub: Guardar os objetos num arquivo para eles continuarem lá na próxima vez que o programa rodar.
exemplo: tarefas.ts
roda: sim
espera: Sem arquivo: do zero\nExecução 1\n\[x\] Estudar POO\n\[ \] Fazer o exercício\n\[ \] Revisar a aula 23\nSalvo: 245 caracteres
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **persistência** e onde os dados podem ficar.
2. **Serializar** objetos em JSON e **reconstruí-los** depois.
3. Usar **`async`** e **`await`** para esperar a leitura e a gravação.
4. Trocar o repositório da memória por um **repositório em arquivo**.

# Explicação
## Os objetos somem
Todos os objetos das aulas anteriores viviam na **memória**: quando o programa termina, eles **somem**. Rodar de novo começa do zero.

**Persistência** é guardar os dados num lugar que **dura**, para o programa encontrá-los na próxima vez.

Os lugares mais comuns estão ao lado. Nesta aula, um **arquivo JSON**; na próxima disciplina, um **banco de dados**.
||| >
| Onde | Exemplo | Bom para |
|---|---|---|
| arquivo | `tarefas.json` | programas pequenos |
| navegador | `localStorage` | preferências |
| banco de dados | SQLite, PostgreSQL | muitos dados e usuários |

## Serializar: objeto em texto
Um arquivo guarda **texto** (ou bytes), não objetos. **Serializar** é transformar o objeto num texto que guarda os dados dele.

**`JSON.stringify(obj, null, 2)`** faz isso. O `2` põe dois espaços de recuo, para o arquivo ficar fácil de ler.

Só os **atributos** vão para o texto: os **métodos** ficam de fora.
||| >
```typescript
const dados = {
  titulo: "Estudar POO",
  feita: true,
};
const t =
  JSON.stringify(dados, null, 2);
console.log(t);
```
```term
{
  "titulo": "Estudar POO",
  "feita": true
}
```

## Desserializar: texto em objeto
**`JSON.parse(texto)`** faz o caminho de volta. Mas o resultado é um **objeto simples**: tem os atributos, e **não tem** os métodos da classe.

Por isso, a classe oferece um **método de fábrica** (aula 18) que recebe os dados simples e cria um objeto de verdade: `Tarefa.deDados(d)`.

E um método que faz o contrário, `paraDados()`, devolve só o que vai para o arquivo.
||| >
```typescript
const d = JSON.parse(t);
d.texto();            // erro: não tem

class Tarefa {
  static deDados(d: TarefaDados) {
    return new Tarefa(
      d.titulo, d.feita);
  }
}
Tarefa.deDados(d).texto();   // ok
```

## A forma do arquivo
O `JSON.parse` não sabe a forma do que leu. Uma **interface** descreve o formato do arquivo, para o compilador conferir o uso: `Dados` tem `execucoes` e uma lista de `TarefaDados`.

Ao lado, o `tarefas.json` depois da primeira execução.
||| >>
```term
{
  "execucoes": 1,
  "tarefas": [
    { "titulo": "Estudar POO",
      "feita": true },
    { "titulo": "Fazer o exercício",
      "feita": false },
    { "titulo": "Revisar a aula 23",
      "feita": false }
  ]
}
```

## Esperar: async e await
Ler e gravar um arquivo **demora**: o programa pede, e a resposta vem depois. Por isso, essas funções devolvem uma **`Promise`** (promessa): um valor que **vai chegar**.

**`await`** (esperar) para a função até a promessa se cumprir e entrega o valor. Ele só pode ser usado dentro de uma função marcada com **`async`**, que também passa a devolver uma `Promise`.
||| >
```typescript
async function main() {
  const repo =
    new RepositorioArquivo("t.json");
  // espera a leitura terminar
  const salvo = await repo.carregar();
  console.log(salvo);
}

main();
```

## Os arquivos no vsx
No vsx, o programa lê e grava arquivos do próprio projeto com **`vsx.lerArquivo(nome)`** e **`vsx.salvarArquivo(nome, texto)`**.

**`declare const vsx`** (declarar) **avisa** o compilador que o `vsx` existe e diz os tipos, sem criar nada.

`lerArquivo` devolve **bytes** (`Uint8Array`), ou `null` se o arquivo não existe. Um **`TextDecoder`** transforma os bytes em texto.
||| >
```typescript
declare const vsx: {
  lerArquivo(nome: string):
    Promise<Uint8Array | null>;
  salvarArquivo(nome: string,
    conteudo: string):
    Promise<void>;
};

const b = await
  vsx.lerArquivo("t.json");
```

## Um repositório em arquivo
O **repositório** da aula 23 guardava num `Map`. Agora, o `RepositorioArquivo` faz o mesmo papel, num arquivo: `carregar` lê e desserializa; `salvar` serializa e grava.

O resto do programa **não sabe** onde os dados ficam. Trocar o arquivo por um banco é trocar **só o repositório**.
||| >
| Camada de dados | Guarda em |
|---|---|
| `RepositorioMemoria` | um `Map` (some) |
| `RepositorioArquivo` | `tarefas.json` |
| `RepositorioSQLite` | um banco de dados |

## Bancos de dados
Com muitos dados ou muitas pessoas ao mesmo tempo, um arquivo JSON não basta. Um **banco de dados** guarda os dados em **tabelas** e responde a perguntas na linguagem **SQL**.

Um **ORM** (_Object-Relational Mapping_, mapeamento de objetos para tabelas) liga as classes às tabelas, como Prisma e TypeORM. Eles precisam de um **servidor**, por isso ficam **fora do vsx**. O SQL você vai praticar na próxima disciplina, com o **SQLite**.
||| >
```term
classe Tarefa  ⇄  tabela tarefas
┌──────────┐  ┌────┬─────────┬─────┐
│ titulo   │  │ id │ titulo  │feita│
│ feita    │  ├────┼─────────┼─────┤
└──────────┘  │ 1  │ Estudar │ 1   │
              └────┴─────────┴─────┘
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Persistência** | guardar os dados num lugar que dura |
| **Serializar** | objeto → texto (`JSON.stringify`) |
| **Desserializar** | texto → objeto simples (`JSON.parse`) |
| **`Promise`** | um valor que vai chegar depois |
| **`async` · `await`** | função que espera · esperar a promessa |
| **`declare`** | avisa o compilador que algo existe, sem criar |
| **`TextDecoder`** | transforma bytes em texto |
| **Banco de dados** | guarda tabelas e responde em SQL |
| **ORM** | liga classes a tabelas do banco |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Persistência | os dados duram
Guardar | `JSON.stringify(obj, null, 2)` | só os atributos ;; Ler | `JSON.parse(t)` | objeto sem métodos ;; Reconstruir | `Tarefa.deDados(d)` | e `paraDados()`
Esperar | `await` dentro de `async` | a `Promise` se cumpre ;; No vsx | `vsx.lerArquivo` · `salvarArquivo` | `declare const vsx` ;; Camada | `RepositorioArquivo` | o resto não muda
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Métodos no JSON | não vão | reconstrua o objeto ;; Arquivo que não existe | `lerArquivo` dá `null` | comece do zero ;; `await` sem `async` | não compila | marque a função
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## Rode de novo
Depois da primeira vez, aparece o arquivo **`tarefas.json`** na lista de Arquivos. Abra para ver os dados salvos.

Toque em **▶ Executar** outra vez: o programa **lê** o arquivo, continua de onde parou e conclui mais uma tarefa.
||| >
```term
Lido de tarefas.json
Execução 2
[x] Estudar POO
[x] Fazer o exercício
[ ] Revisar a aula 23
Salvo: 244 caracteres
```

## O coração do exemplo (1/12)
`declare` avisa o compilador que o `vsx` existe, com os tipos.
||| >>
{{codigo:4-10}}

## O coração do exemplo (2/12)
As interfaces dizem a forma do arquivo.
||| >>
{{codigo:12-20}}

## O coração do exemplo (3/12)
A tarefa tem título e se está feita.
||| >>
{{codigo:22-27}}

## O coração do exemplo (4/12)
`paraDados` vai para o arquivo; `deDados` reconstrói o objeto.
||| >>
{{codigo:28-38}}

## O coração do exemplo (5/12)
O texto da tarefa, com `[x]` quando feita.
||| >>
{{codigo:40-45}}

## O coração do exemplo (6/12)
**Carregar**: lê os bytes. Sem arquivo, devolve `null`.
||| >>
{{codigo:47-55}}

## O coração do exemplo (7/12)
Bytes → texto → objeto.
||| >>
{{codigo:56-60}}

## O coração do exemplo (8/12)
**Salvar**: objeto → texto → arquivo. Devolve o tamanho do texto.
||| >>
{{codigo:62-72}}

## O coração do exemplo (9/12)
O `main` é `async` para poder esperar a leitura.
||| >>
{{codigo:74-79}}

## O coração do exemplo (10/12)
Com arquivo, reconstrói as tarefas; sem, começa com três.
||| >>
{{codigo:81-93}}

## O coração do exemplo (11/12)
Conclui a primeira que falta e mostra a lista.
||| >>
{{codigo:95-104}}

## O coração do exemplo (12/12)
Salva tudo para a próxima vez. `{ execucoes, ... }` é o mesmo que `{ execucoes: execucoes }`.
||| >>
{{codigo:106-113}}

# Exercício
## Parte 1 · O que acontece? (1/2)
Responda sobre o código ao lado.

- a) O que tem no texto `t`? ___
- b) `JSON.parse(t).dobro()` funciona? Por quê? ___
||| >
```typescript
class Ponto {
  constructor(
    public x: number,
    public y: number) {}
  dobro() {
    return new Ponto(
      this.x * 2, this.y * 2);
  }
}
const t = JSON.stringify(
  new Ponto(1, 2));
```

## Parte 1 · O que acontece? (2/2)
Continue, com o mesmo código.

- c) Como ter de novo um `Ponto` com o método `dobro`? ___
- d) Por que `carregar` precisa de `await`? ___
||| >
```typescript
class Ponto {
  constructor(
    public x: number,
    public y: number) {}
  dobro() {
    return new Ponto(
      this.x * 2, this.y * 2);
  }
}
const t = JSON.stringify(
  new Ponto(1, 2));
```

## Parte 2 · Agenda que lembra
Crie no vsx o arquivo `agenda.ts`. A classe `Contato` (nome e telefone) tem `paraDados()` e `static deDados()`.

1. Ao rodar, lê `agenda.json` (ou começa vazia) e acrescenta o próximo contato da lista Ana, Bia, Leo.
2. Salva a agenda e mostra os nomes. Rode três vezes.
||| >
```term
Agenda vazia
Adicionado: Ana
Contatos: Ana
```

# Desafio
## Recorde que não se perde
`Placar` guarda o recorde e as partidas em `placar.json`. Cada execução é uma rodada com os pontos da lista 120, 90, 150.

Se o arquivo estiver **com defeito**, o `JSON.parse` lança um erro: trate com `try`/`catch` e comece do zero, avisando.

### Antes de entregar, confira
- [ ] O placar é reconstruído com um método de fábrica?
- [ ] Um `placar.json` com texto qualquer não derruba o programa?
||| >
```term
Arquivo com defeito: do zero
Rodada 1: 120 pontos
Novo recorde: 120
```

{{proxima}}
