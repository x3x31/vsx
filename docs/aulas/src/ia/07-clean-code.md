---
aula: 7
titulo: Desenvolvimento incremental, clean code e SOLID
sub: Passos pequenos e conferidos, código que pessoas e agentes entendem e os cinco princípios SOLID, numa refatoração que muda a estrutura sem mudar o resultado.
exemplo: main.ts | antes.ts | src/notas.ts | src/repositorio.ts | src/relatorio.ts | banco/agenda.sql
roda: sim
espera: Ana: 8\.0 \(aprovado\)\nRui: 5\.0 \(recuperação\)\nIgual ao antes: true
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Trabalhar em **passos pequenos**, cada um testado e guardado num commit.
2. **Refatorar**: melhorar o código sem mudar o que ele faz.
3. Aplicar regras de **clean code**: nomes, funções pequenas, sem números mágicos.
4. Reconhecer os cinco princípios **SOLID** e usá-los para revisar o código do agente.

# Explicação
## Desenvolvimento incremental
**Desenvolvimento incremental** é construir o sistema em **passos pequenos**: cada passo acrescenta pouco, **funciona**, é testado e vira um **commit**. Se um passo der errado, você perde só ele.

Com um agente, isso vale ainda mais: **uma tarefa por pedido**. Um pedido enorme gera um diff enorme, que ninguém confere direito.
||| >
```text
git log --oneline

a41c9e2 situação com constante MINIMA
7d02f1b média em src/notas.ts
3b8e550 teste da nota inválida
19fa7c4 tipo Aluno
```
> [!goal] Um bom passo
> Cabe num pedido, num commit e numa frase de mensagem.

## Primeiro funcionar, depois melhorar
Um ditado da programação: **faça funcionar, depois faça direito**. Primeiro o código resolve o problema; depois, com os testes passando, você melhora a estrutura.

Melhorar a estrutura **sem mudar o comportamento** se chama **refatoração**. O teste é a garantia: antes e depois, o resultado tem de ser **igual**. O exemplo desta aula faz isso: compara o relatório antigo com o novo.
||| >
> [!fora] Refatorar sem teste
> É trocar o motor com o carro andando: você só descobre o erro quando ele já quebrou.

> [!tip] Com o agente
> *Refatore @src/relatorio.ts sem mudar o comportamento; rode npm test antes e depois.*

## Clean code: o problema (1/2)
**Clean code** (código limpo) é código fácil de **ler** e de **mudar**. O código é lido muito mais vezes do que é escrito, por pessoas e agora por agentes.

O `antes.ts` funciona, mas é difícil de ler: `d`, `r`, `l`, `p` e `s` não dizem nada.
||| >>
{{codigo:antes.ts:1-9}}

## Clean code: o problema (2/2)
Continua: `m` e `x` também não dizem nada, o 6 aparece **sem explicação**, e uma função só lê o texto, calcula, decide e formata. Para mudar qualquer coisa, é preciso entender tudo.
||| >>
{{codigo:antes.ts:10-17}}

## Clean code: as regras (1/2)
1. **Nomes que dizem** o que a coisa é: `soma`, `media`, `situacao`.
2. **Funções pequenas**, que fazem **uma coisa só**.
3. **Sem número mágico**: um número solto vira constante com nome, como `MINIMA`.
||| >>
{{codigo:src/notas.ts:1-10}}

## Clean code: as regras (2/2)
4. **Sem duplicação** (DRY, *don't repeat yourself*, não se repita): a regra fica num lugar só. Quem precisar da situação chama `situacao`, em vez de repetir o `>= 6`.
5. **Comentário** explica o **porquê**, não o óbvio.
||| >>
{{codigo:src/notas.ts:12-16}}

## SOLID
**SOLID** é um conjunto de cinco princípios de projeto de código orientado a objetos, reunidos por Robert C. Martin. Cada letra é um princípio.

Eles não são regras de sintaxe: são perguntas para **revisar** um projeto. O objetivo de todos é o mesmo: que uma **mudança** mexa em **pouco** código. É exatamente o que você quer conferir no diff de um agente.
||| >
| Letra | Princípio |
|---|---|
| **S** | Responsabilidade única |
| **O** | Aberto/fechado |
| **L** | Substituição de Liskov |
| **I** | Segregação de interfaces |
| **D** | Inversão de dependência |

## S · Responsabilidade única
Cada módulo ou classe tem **uma responsabilidade**, um só motivo para mudar.

No exemplo, `notas.ts` só cuida das **regras** das notas, `repositorio.ts` só **busca** os alunos e `relatorio.ts` só **monta** o relatório. Mudou a nota mínima? Só `notas.ts` muda.
||| >
> [!fora] Sinal de que quebrou
> O nome da função tem "e": `lerECalcularEImprimir`.

> [!goal] Pergunte
> Quantos **motivos** fazem este arquivo mudar?

## O · Aberto/fechado (1/2)
O código fica **aberto para extensão** e **fechado para modificação**: para um comportamento novo, você **acrescenta** código, sem mexer no que já funciona.

Uma **interface** é um contrato: diz quais métodos existem, sem dizer como. A interface `Formato` diz que todo formato tem o método `linha`.
||| >>
{{codigo:src/relatorio.ts:7-13}}

## O · Aberto/fechado (2/2)
O `FormatoTexto` **implementa** a interface. Um formato novo, como CSV, é uma **classe nova**, ao lado desta; o `relatorio` não muda.
||| >>
{{codigo:src/relatorio.ts:15-25}}

## L · Substituição de Liskov
Princípio de Barbara Liskov: onde se espera um tipo, **qualquer implementação** dele tem de funcionar **sem surpresa**.

Se `relatorio` recebe um `Repositorio`, tanto faz o `RepositorioTexto` ou um futuro `RepositorioSqlite`: os dois devolvem os alunos do mesmo jeito. Uma implementação que lança erro onde as outras devolvem lista vazia **quebra** o princípio.
||| >
```ts
// ✘ surpresa: as outras devolvem []
class RepositorioVazio
  implements Repositorio {
  alunos(): Aluno[] {
    throw new Error("Vazio");
  }
}
```

## I · Segregação de interfaces
**Interfaces pequenas**: ninguém deve ser obrigado a implementar métodos que não usa.

`Repositorio` tem **um** método, `alunos()`, porque o relatório só precisa disso. Uma interface com doze métodos obrigaria cada implementação, até a de teste, a escrever os doze.
||| >>
{{codigo:src/repositorio.ts:1-9}}

## D · Inversão de dependência (1/2)
O código de **alto nível** (o relatório) não depende do de **baixo nível** (texto, banco): os dois dependem de uma **abstração**, a interface `Repositorio`.

O `RepositorioTexto` **implementa** a interface. `private texto` no construtor cria e guarda o atributo numa linha só.
||| >>
{{codigo:src/repositorio.ts:11-15}}

## D · Inversão de dependência (2/2)
Hoje os alunos vêm de um texto: cada linha vira um aluno. Amanhã, do SQLite, com as tabelas de `banco/agenda.sql`. O `relatorio` não muda: muda só **qual** repositório o `main.ts` entrega a ele.
||| >>
{{codigo:src/repositorio.ts:16-27}}

## O agente e o código limpo
Agentes escrevem código que **funciona**, mas costumam errar no **limpo**: funções longas, código **duplicado** em vez de reutilizado, nomes genéricos (`data`, `result`), mudanças em arquivos que não precisavam mudar.

Escreva as regras no **AGENTS.md** e use SOLID como **checklist** ao ler o diff.
||| >
```md
## Código
- Funções com até 20 linhas.
- Nomes em português que dizem
  o que a coisa é.
- Sem números mágicos: constante.
- Reutilize antes de criar.
- Refatore só com os testes
  passando antes e depois.
```

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Desenvolvimento incremental** | construir em passos pequenos, testados |
| **Refatoração** | melhorar a estrutura sem mudar o comportamento |
| **Clean code** | código fácil de ler e de mudar |
| **Número mágico** | número solto, sem nome que explique |
| **DRY** | *don't repeat yourself*: a regra num lugar só |
| **Interface** | contrato: quais métodos existem, sem dizer como |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **S · Responsabilidade única** | um só motivo para mudar |
| **O · Aberto/fechado** | acrescentar sem modificar o que funciona |
| **L · Liskov** | qualquer implementação serve, sem surpresa |
| **I · Segregação de interfaces** | interfaces pequenas |
| **D · Inversão de dependência** | depender da abstração, não do detalhe |
| **Abstração** | o que importa, sem os detalhes: a interface |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Passos e limpeza
Incremental | passos pequenos | teste e commit ;; Refatorar | estrutura nova | mesmo resultado ;; Ordem | funcionar | depois melhorar
Nomes | dizem o que é ;; Funções | pequenas, uma coisa ;; Sem mágica | constantes com nome | sem duplicação
```

## A aula em um slide (2/2)
```scheme
= SOLID | mudar mexendo em pouco
S | um motivo para mudar | notas.ts ;; O | formato novo | classe nova ;; L | qualquer implementação | sem surpresa
I | interfaces pequenas | só alunos() ;; D | depender da interface | texto hoje, SQLite amanhã ;; Agente | regras no AGENTS.md | SOLID no diff
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
O `main.ts` roda o código **antes** e o **depois** com os mesmos dados e compara: `true` quer dizer que a refatoração **não mudou** o resultado.
||| >>
{{codigo:main.ts:12-22}}

## O coração do exemplo (2/4)
Os **imports** mostram as dependências: o `main.ts` é o único que conhece o `RepositorioTexto`. É ele quem **escolhe** a implementação.
||| >>
{{codigo:main.ts:1-10}}

## O coração do exemplo (3/4)
O `FormatoTexto` monta **uma linha**; é a única parte que sabe como a linha fica escrita.
||| >>
{{codigo:src/relatorio.ts:15-25}}

## O coração do exemplo (4/4)
O `relatorio` junta as peças: alunos do **repositório**, contas de **notas.ts**, linha do **formato**. Não sabe de onde vêm os dados.
||| >>
{{codigo:src/relatorio.ts:31-39}}

# Exercício
## Parte 1 · Qual regra foi quebrada? (1/2)
Diga o princípio SOLID ou a regra de clean code quebrada:

- a) A função `processaTudo` lê o arquivo, calcula, grava no banco e imprime ___
- b) O `75` da frequência aparece em três arquivos ___
- c) Para criar o relatório em PDF, é preciso mexer no `if` do `relatorio` ___
||| >
> [!goal] Pergunte
> - Quantos motivos para mudar?
> - Um número tem nome?
> - Acrescento ou modifico?

## Parte 1 · Qual regra foi quebrada? (2/2)
Continue:

- d) `Repositorio` tem doze métodos; o teste só usa um ___
- e) O `relatorio` cria `new BancoSqlite("agenda.db")` dentro dele ___
- f) Um repositório lança erro; os outros devolvem `[]` ___
||| >
> [!tip] As letras
> Cada letra do SOLID aparece uma vez, mais uma regra de clean code.

## Parte 2 · Revisão com o agente
No seu repositório, acrescente ao AGENTS.md as regras de código do slide anterior. No OpenCode, no **Plan**: *Aponte, no projeto, o que quebra as regras de código do AGENTS.md ou o SOLID*.

Escolha **um** problema. No **Build**, peça a refatoração **com os testes** passando antes e depois. Leia o `git diff`, faça o commit e anote no diário.
||| >>
```md
## Aula 07 · Clean code
- Problema que o Plan apontou:
- Princípio ou regra quebrada:
- O que o diff mudou:
- Os testes passaram antes
  e depois?
```

# Desafio
## O formato CSV
A secretaria quer o relatório em **CSV** (valores separados por ponto e vírgula), uma linha por aluno: `Ana;8.0;aprovado`.

Crie a classe `FormatoCsv` e mostre os dois relatórios no `main.ts`. A regra do desafio é o **aberto/fechado**: o `relatorio`, o `notas.ts` e o `repositorio.ts` **não podem mudar**.

### Antes de entregar, confira
- [ ] O `git diff` não mostra mudança em `relatorio`?
||| >
> [!tip] Pense
> - O que a classe precisa ter para ser um `Formato`?
> - Onde ela fica: num arquivo novo ou no `relatorio.ts`? Por quê?
> - O `Igual ao antes` continua `true`?

{{proxima}}
