---
aula: 35
titulo: "Módulos JavaScript: import e export"
sub: Dividir o programa em arquivos, cada um com uma parte, e juntar as partes com import e export.
exemplo: main.js | precos.js | moeda.js
roda: sim
espera: Lanche: R\$ 20\.00\nPromoção: R\$ 15\.00\nCom taxa: R\$ 16\.50\nTaxa: 10%
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **módulo** e por que dividir o programa em arquivos.
2. **Exportar** com `export` e `export default`.
3. **Importar** com `import`, com chaves, sem chaves e com `* as`.
4. Trocar o nome do que foi importado com `as`.
5. Ligar um módulo numa página com `type="module"`.

# Explicação
## Por que dividir em arquivos?
Um programa grande num arquivo só fica difícil de ler e de consertar.

Um **módulo** é um arquivo `.js` que guarda uma parte do programa: os preços num, a moeda noutro.

Cada módulo escolhe o que **mostra** para os outros, com **`export`**, e o que **usa** dos outros, com **`import`**.
||| >
```term
caixa/
├── main.js     usa as partes
├── precos.js   as contas
└── moeda.js    o R$
```

## export: o que o módulo mostra
Um **`export`** na frente de uma `const`, `function` ou `class` deixa outros arquivos usarem. É a **exportação nomeada**: vai com o próprio nome.

O que **não** tem `export` fica **privado** do arquivo: ninguém de fora enxerga.
||| >
```javascript
// precos.js
export const TAXA = 0.1;

export function comTaxa(v) {
  return v + v * TAXA;
}

// sem export: só deste arquivo
function arredondar(v) {
  return Math.round(v);
}
```

## import: usar o que outro mostra
O **`import`** traz o que outro arquivo exportou. Os nomes vão entre **chaves** e precisam ser **iguais** aos do `export`.

O caminho começa com **`./`** (a mesma pasta) ou **`../`** (a pasta de cima) e termina com **`.js`**.

O `import` fica no **topo** do arquivo.
||| >
```javascript
// main.js
import { TAXA, comTaxa }
  from "./precos.js";

console.log(TAXA);   // 0.1
console.log(comTaxa(10));   // 11
```

## export default: o principal
Cada módulo pode ter **um** **`export default`**: a exportação **padrão**, o principal do arquivo.

No `import`, ele vem **sem chaves**, e quem importa escolhe o nome.

Um arquivo pode ter o `default` e também exportações nomeadas.
||| >
```javascript
// moeda.js
export default function real(v) {
  return "R$ " + v.toFixed(2);
}

// main.js
import real from "./moeda.js";
import dinheiro from "./moeda.js";

console.log(real(5));   // R$ 5.00
```

## Trocar o nome e trazer tudo
Com **`as`**, o nome muda na importação: útil quando dois módulos usam o mesmo nome.

Com **`* as nome`**, vem **tudo** o que o módulo exportou, dentro de um objeto: `precos.TAXA`, `precos.comTaxa()`.
||| >
```javascript
import { comTaxa as taxar }
  from "./precos.js";
console.log(taxar(10));   // 11

import * as precos
  from "./precos.js";
console.log(precos.TAXA);   // 0.1
```

## Módulos numa página
Numa página, o arquivo principal entra com **`type="module"`**. Ele importa os outros sozinho: só ele vai no HTML.

Um módulo roda depois que a página carrega, como o `defer`, e roda **uma vez só**, mesmo que vários arquivos o importem.

No vsx, rode o arquivo principal: os imports dele são lidos do projeto.
||| >
```html
<body>
  <p id="total"></p>

  <script type="module"
    src="main.js"></script>
</body>
```

## Regras dos módulos
| Regra | O que acontece se esquecer |
|---|---|
| o caminho começa com `./` ou `../` | erro: o navegador não acha o arquivo |
| o caminho termina com `.js` | erro: o arquivo não é encontrado |
| o nome entre chaves é igual ao do `export` | erro: o nome não existe |
| o que foi importado não muda | erro ao tentar `TAXA = 0.2` |
| cada arquivo tem as próprias variáveis | uma `const` de um não aparece no outro |

> [!tip] Um assunto por arquivo
> Dê ao módulo o nome do que ele faz: `precos.js`, `moeda.js`, `notas.js`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Módulo** | arquivo `.js` com uma parte do programa |
| **`export`** | deixa outros arquivos usarem um nome |
| **`import`** | traz o que outro arquivo exportou |
| **Exportação nomeada** | `export` com o próprio nome; importada entre chaves |
| **`export default`** | a exportação padrão; importada sem chaves, com qualquer nome |
| **`as`** | troca o nome na importação |
| **`* as`** | traz tudo o que foi exportado, num objeto |
| **`type="module"`** | diz à página que o script é um módulo |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Exportar | o que o módulo mostra
Nomeada | `export function comTaxa` | com o próprio nome ;; Padrão | `export default` | um por arquivo ;; Sem export | fica privado | só daquele arquivo
= Importar | usar o que outro mostra
Nomeada | `import { comTaxa }` | entre chaves ;; Padrão | `import real` | sem chaves, qualquer nome ;; Tudo | `import * as precos` | `precos.TAXA`
```

## A aula em um slide (2/2)
```scheme
= Na página | o arquivo principal
HTML | `type="module"` | só o principal ;; Roda | depois da página | uma vez só
= Cuidados | os enganos mais comuns
Sem `./` | `from "precos.js"` | erro ;; Nome diferente | `import { taxa }` | erro: não existe ;; Mudar o importado | `TAXA = 0.2` | erro
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
`precos.js` **exporta** a taxa e duas funções. A `comTaxa` usa a `TAXA` do próprio arquivo.
||| >>
{{codigo:precos.js:4-12}}

## O coração do exemplo (2/4)
`moeda.js` tem uma função só, e ela é o **`export default`**: o principal do arquivo.
||| >>
{{codigo:moeda.js:4-6}}

## O coração do exemplo (3/4)
`main.js` importa o padrão **sem chaves**, as funções **entre chaves** e, de novo, tudo com **`* as precos`**.
||| >>
{{codigo:main.js:4-9}}

## O coração do exemplo (4/4)
Daqui em diante, o que veio de fora é usado como se estivesse no arquivo: 25% de desconto em 20 dá 15, e com a taxa, 16.50.
||| >>
{{codigo:main.js:11-19}}

# Exercício
## Parte 1 · O que acontece? (1/2)
Com o `utils.js` ao lado, escreva o resultado. Todos os imports terminam com `from "./utils.js"`.

- a) `import { dobro }` e `dobro(4)` ___
- b) `import oi` e `oi("Ana")` ___
- c) `import { segredo }` ___
||| >
```javascript
// utils.js
export const PI = 3.14;

export function dobro(n) {
  return n * 2;
}

const segredo = 42;

export default function ola(n) {
  return "Olá, " + n;
}
```

## Parte 1 · O que acontece? (2/2)
Continue com o mesmo `utils.js`.

- d) `import { PI as pi }` e `pi` ___
- e) `import * as u` e `u.dobro(5)` ___
- f) o import do item a, mas com `from "utils.js"`, sem o `./` ___
||| >
```javascript
// utils.js
export const PI = 3.14;

export function dobro(n) {
  return n * 2;
}

const segredo = 42;

export default function ola(n) {
  return "Olá, " + n;
}
```

## Parte 2 · O boletim em módulos
Crie no vsx dois arquivos na mesma pasta:

1. `notas.js` exporta a `MINIMA` (6), a função `media(lista)` e a função `situacao(m)`, que devolve `"aprovado"` ou `"recuperação"`.
2. `boletim.js` importa o que precisa de `notas.js` e mostra a média e a situação de dois alunos: Ana (8, 7) e Caio (4, 6).

Rode o `boletim.js`.
||| >
```term
Ana: 7.50 (aprovado)
Caio: 5.00 (recuperação)
Mínima: 6
```

# Desafio
## Kit de conversões
Crie a pasta `conversor` com três módulos:

- `temperatura.js`: `cParaF(c)` e `fParaC(f)`.
- `distancia.js`: `kmParaMilhas(km)` (1 km = 0,621371 milha).
- `index.js`: **reexporta** tudo dos dois com `export * from "./temperatura.js";`.

Fora da pasta, o `app.js` importa só o `./conversor/index.js`, com `* as conv`.

### Antes de entregar, confira
- [ ] O `app.js` não importa os arquivos de dentro da pasta?
||| <
```term
25 °C = 77.0 °F
98.6 °F = 37.0 °C
10 km = 6.2 milhas
```

{{proxima}}
