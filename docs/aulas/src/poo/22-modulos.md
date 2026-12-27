---
aula: 22
titulo: Pacotes, módulos e organização
sub: Um programa em vários arquivos e pastas, ligados por export e import.
exemplo: main.ts | modelos/produto.ts | modelos/cliente.ts | modelos/index.ts | servicos/carrinho.ts | util/moeda.ts
roda: sim
espera: Cliente: Ana\nSubtotal: R\$ 85\.00\nFrete: R\$ 15\.00\nCom a caneta: R\$ 105\.00
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **módulo** e por que separar o código em arquivos.
2. Usar **`export`** e **`import`**, nomeados e **default**.
3. Organizar as classes em **pastas por assunto**.
4. Criar um **`index.ts`** que serve de porta para a pasta.

# Explicação
## Um arquivo só não cabe
Com dez classes, um arquivo só passa de mil linhas, e achar algo vira uma busca.

A saída é dividir: **um assunto por arquivo**. Cada arquivo `.ts` que exporta ou importa algo é um **módulo**: tem o **próprio escopo**, e o que está dentro dele só é visto de fora se for **exportado**.

Um **pacote** é um conjunto de módulos publicado, como o React.
||| >>
```term
loja/
├── main.ts          o começo
├── modelos/
│   ├── produto.ts
│   ├── cliente.ts
│   └── index.ts     a porta da pasta
├── servicos/
│   └── carrinho.ts
└── util/
    └── moeda.ts
```

## export: o que sai do arquivo
**`export`** antes de uma classe, função ou constante diz: "isto pode ser usado em outros arquivos".

O que não tem `export` fica **escondido** no arquivo: é um encapsulamento no nível do arquivo. Exporte só o que os outros precisam.
||| >
```typescript
// util/moeda.ts
export const FRETE_GRATIS = 100;

export function reais(v: number) {
  return `R$ ${v.toFixed(2)}`;
}

// sem export: só este arquivo vê
function arredondar(v: number) {
  return Math.round(v);
}
```

## import: o que entra
**`import { nome } from "caminho"`** traz o que outro arquivo exportou. As chaves `{ }` listam os **nomes exportados**, separados por vírgula; o nome tem de ser **igual**.

O caminho é **relativo** ao arquivo que importa:

- **`./`** é a mesma pasta;
- **`../`** sobe uma pasta.

A extensão `.ts` não se escreve.
||| >
```typescript
// servicos/carrinho.ts
import { Produto, Cliente }
  from "../modelos";
import { FRETE_GRATIS }
  from "../util/moeda";
```
```term
servicos/carrinho.ts
  ../  sobe para loja/
  ../util/moeda  →  loja/util/moeda.ts
```

## export default
Um arquivo pode ter **uma** exportação **principal**: **`export default`**. Ela é importada **sem chaves**, e quem importa escolhe o nome.

É comum quando o arquivo tem uma classe só, com o mesmo nome do arquivo. As duas formas podem conviver no mesmo arquivo.
||| >
```typescript
// servicos/carrinho.ts
export default class Carrinho {
  // ...
}

// main.ts
import Carrinho
  from "./servicos/carrinho";
```

## Importar tudo e renomear
**`import * as moeda`** traz **tudo** o que o arquivo exporta, dentro de um objeto: `moeda.reais(...)`, `moeda.FRETE_GRATIS`. Deixa claro de onde veio cada coisa.

**`as`** também **renomeia** um nome importado, para evitar choque: dois arquivos exportando `Item`, por exemplo.
||| >
```typescript
import * as moeda
  from "./util/moeda";
console.log(moeda.reais(10));

import { Produto as Item }
  from "./modelos";
const i = new Item("Caneca", 35);
```

## Pastas por assunto
Agrupe os arquivos em **pastas por assunto**. Uma divisão comum:

- **`modelos/`**: as classes de dados (produto, cliente);
- **`servicos/`**: as regras e operações (carrinho, pagamento);
- **`util/`**: funções de apoio, sem regra do negócio (formatar dinheiro).

O **`main.ts`** só **junta as peças**: cria os objetos e chama os serviços.
||| >
| Pasta | Guarda | Exemplo |
|---|---|---|
| `modelos/` | dados | `Produto` |
| `servicos/` | regras | `Carrinho` |
| `util/` | apoio | `reais()` |
| raiz | o começo | `main.ts` |

## index.ts: a porta da pasta
Um **`index.ts`** dentro da pasta **reexporta** o que ela oferece: `export { Produto } from "./produto"`. Esse arquivo costuma ser chamado de **barril** (_barrel_).

Quem importa escreve só o nome da **pasta**: `from "../modelos"`. O `index.ts` é achado sozinho, e a organização de dentro da pasta pode mudar sem quebrar os outros.
||| >
```typescript
// modelos/index.ts
export { Produto } from "./produto";
export { Cliente } from "./cliente";

// em qualquer outro arquivo
import { Produto, Cliente }
  from "../modelos";
```

## Cuidados
- **Importação circular**: `a.ts` importa `b.ts`, que importa `a.ts`. Um dos dois pode receber `undefined`. Se acontecer, separe o que os dois usam num terceiro arquivo.
- **Um assunto por arquivo**: se o nome do arquivo precisa de "e", talvez sejam dois.
- **Nomes iguais aos da classe**: `produto.ts` guarda `Produto`. Fica fácil de achar.
||| >
```term
✗ circular
  pedido.ts  ⇄  cliente.ts

✓ separado
  pedido.ts  →  tipos.ts
  cliente.ts →  tipos.ts
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Módulo** | arquivo com o próprio escopo, que exporta ou importa |
| **Pacote** | conjunto de módulos publicado para outros usarem |
| **`export`** | deixa usar em outros arquivos |
| **`import`** | traz o que outro arquivo exportou |
| **`export default`** | a exportação principal, importada sem chaves |
| **Caminho relativo** | `./` mesma pasta, `../` uma pasta acima |
| **Barril** | `index.ts` que reexporta o que a pasta oferece |
| **Importação circular** | dois arquivos que importam um ao outro |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Módulos | um assunto por arquivo
Sair | `export class Produto` | o resto fica escondido ;; Entrar | `import { Produto } from "./produto"` | nome igual ;; Principal | `export default` | importa sem chaves
Tudo | `import * as moeda` | `moeda.reais()` ;; Renomear | `{ Produto as Item }` | evita choque ;; Porta | `modelos/index.ts` | `from "../modelos"`
```

## A aula em um slide (2/2)
```scheme
= Organização | pastas por assunto
`modelos/` | os dados | `Produto`, `Cliente` ;; `servicos/` | as regras | `Carrinho` ;; `util/` | o apoio | `reais()`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/8)
O `util/moeda.ts` exporta uma constante e uma função, sem classe.
||| >>
{{codigo:util/moeda.ts}}

## O coração do exemplo (2/8)
Cada modelo no seu arquivo, com `export`.
||| >>
{{codigo:modelos/produto.ts}}

## O coração do exemplo (3/8)
O `index.ts` é a porta da pasta `modelos`.
||| >>
{{codigo:modelos/index.ts}}

## O coração do exemplo (4/8)
O carrinho importa da pasta `modelos` e do `util`, subindo com `../`.
||| >>
{{codigo:servicos/carrinho.ts:1-11}}

## O coração do exemplo (5/8)
O resto do carrinho é a classe de sempre.
||| >>
{{codigo:servicos/carrinho.ts:13-24}}

## O coração do exemplo (6/8)
O `main.ts` importa das três pastas, de três jeitos.
||| >>
{{codigo:1-8}}

## O coração do exemplo (7/8)
E só junta as peças: cria os objetos e mostra.
||| >>
{{codigo:10-19}}

## O coração do exemplo (8/8)
Com a caneta, o subtotal passa de R$ 100 e o frete some.
||| >>
{{codigo:21-24}}

# Exercício
## Parte 1 · O import certo (1/2)
Na estrutura ao lado, escreva o `import` que falta.

- a) Em `main.ts`, importar a classe `Aluno` (exportada com `export class`). ___
- b) Em `servicos/boletim.ts`, importar `Aluno`. ___
||| >
```term
escola/
├── main.ts
├── modelos/
│   └── aluno.ts
└── servicos/
    └── boletim.ts
```

## Parte 1 · O import certo (2/2)
Continue, com a mesma estrutura.

- c) Em `main.ts`, importar `Boletim` (com `export default`). ___
- d) Se existisse `modelos/index.ts`, como ficaria a letra b? ___
||| >
```term
escola/
├── main.ts
├── modelos/
│   └── aluno.ts
└── servicos/
    └── boletim.ts
```

## Parte 2 · Separar a escola
Crie no vsx a pasta `escola` com os arquivos da estrutura da Parte 1:

1. `modelos/aluno.ts`: a classe `Aluno` (nome e notas).
2. `servicos/boletim.ts`: `export default class Boletim`, com `media(a)` e `situacao(a)` (aprovado com 7 ou mais).
3. `main.ts`: cria dois alunos e mostra o boletim.
||| >
```term
Ana: média 8.0, aprovada
Leo: média 5.5, em recuperação
```

# Desafio
## Biblioteca em pastas
Organize em `modelos/` (`Livro`, `Leitor`, `index.ts`), `servicos/emprestimos.ts` e `util/datas.ts` (soma dias e formata).

O `main.ts` importa os modelos pela pasta e as datas com `import * as`.

### Antes de entregar, confira
- [ ] Nenhum `import` aponta para dentro de `modelos/` sem ser pelo `index.ts`?
- [ ] Algo que só um arquivo usa ficou sem `export`?
||| >
```term
Ana levou Iracema
Devolver até 15/03/2026
Leitores: 1, livros fora: 1
```

{{proxima}}
