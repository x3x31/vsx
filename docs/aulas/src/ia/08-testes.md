---
aula: 8
titulo: Testes, TDD, análise estática e auditoria
sub: O teste como verificação objetiva do trabalho do agente, o ciclo vermelho, verde e refatorar, e as ferramentas que acham erros sem rodar o programa.
exemplo: tests/notas.test.ts | tests/mini.ts | src/notas.ts | tsconfig.json
roda: sim
espera: ✔ média de 8, 7 e 9 é 8\n✔ nota 11 é recusada\n✔ lista vazia é recusada\n✔ recuperação maior vale\n✔ média maior vale\n5 de 5
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Escrever **testes** com as três partes: preparar, executar e conferir.
2. Diferenciar teste **unitário**, de **integração** e de **ponta a ponta**.
3. Usar o **TDD** com o agente: o teste primeiro, e o agente faz passar.
4. Usar **análise estática**, **revisão** e **auditoria** para achar erros antes de rodar.

# Explicação
## Por que testes, com agentes
O agente diz "pronto, funciona". Mas, como vimos na aula 2, ele escolhe o **provável**, não o **verdadeiro**. Quem decide se está certo é uma **verificação objetiva**: o teste.

Com testes, o agente **confere o próprio trabalho**: roda `npm test`, vê o que falhou e corrige. No loop engineering (aula 18), os testes passando são a **condição de parada**.
||| >
> [!goal] A regra
> Código do agente sem teste é **promessa**. Com teste passando, é **evidência**.

> [!fora] Cuidado
> O agente também escreve testes errados. Leia o teste: ele confere o que a **spec** pede?

## O que é um teste
Um **teste automatizado** é um código que **usa** o seu código e **confere** o resultado. Ele tem três partes:
1. **Preparar**: os dados de entrada;
2. **Executar**: chamar a função;
3. **Conferir**: comparar o obtido com o **esperado**.

O nome do teste diz o **comportamento**: quem lê "nota 11 é recusada" sabe o que quebrou sem abrir o código.
||| >>
{{codigo:tests/notas.test.ts:7-13}}

## Tipos de teste
Os testes variam em **tamanho**. Os **unitários** são muitos, rápidos e apontam o erro com precisão. Os de **ponta a ponta** são poucos e lentos, mas pegam o que só aparece com tudo junto.

Peça ao agente **muitos unitários**; os de ponta a ponta, só para os caminhos principais.
||| >
| Tipo | Testa | Exemplo |
|---|---|---|
| **Unitário** | uma função sozinha | `media([8, 7, 9])` |
| **Integração** | peças juntas | o relatório com o repositório |
| **Ponta a ponta** | o sistema todo, como o usuário | abrir o app e tocar em Calcular |

## TDD: vermelho, verde, refatorar
**TDD** (*test-driven development*, desenvolvimento guiado por testes) inverte a ordem: o **teste vem antes** do código.
1. **Vermelho**: escreva um teste para o comportamento novo e veja-o **falhar**.
2. **Verde**: escreva o **mínimo** de código para ele passar.
3. **Refatorar**: melhore o código, com todos os testes verdes.
||| >>
<img class="shot" src="img/tdd.svg" alt="Ciclo do TDD: vermelho, o teste falha; verde, o mínimo que passa; refatorar, melhorar sem quebrar; e o próximo teste">

## TDD com o agente
O TDD combina com agentes: o **teste** é a spec em forma de código. Você escreve (ou revisa) o teste, confere que ele **falha**, e pede ao agente para fazê-lo **passar**.

A regra de ouro: o agente **não pode mudar o teste** para passar. Um agente "esperto" troca o esperado de 8 para o valor errado que a função devolve, e tudo fica verde. Escreva isso no AGENTS.md e confira no diff.
||| >
```text
Em @tests/frequencia.test.ts há
um teste novo, que falha.
Faça-o passar mudando só
src/frequencia.ts. Não mude
nenhum teste. Rode npm test.
```

## Os testes no Codespace
No Codespace, os testes rodam com o **testador do Node** (`node:test`), sem instalar nada: o Node 22.18 ou mais novo roda TypeScript direto. No import, escreva a extensão `.ts`.

O `package.json` liga o comando `npm test` ao `node --test`. O exemplo desta aula usa um testador mínimo, que roda também no vsx; a ideia é a mesma.
||| >
```ts
import { test } from "node:test";
import assert from "node:assert";
import { media }
  from "../src/notas.ts";

test("média de 8, 7 e 9 é 8", () => {
  assert.equal(media([8, 7, 9]), 8);
});
```
```json
"scripts": { "test": "node --test" }
```

## Bons testes
1. **Um comportamento** por teste, com um nome que o descreve.
2. **Casos de borda**: lista vazia, zero, o limite exato (6,0), valores inválidos. É neles que o agente mais erra.
3. **Independentes**: um teste não depende do resultado de outro.
4. Um teste que **nunca falha** não testa nada: quebre o código de propósito e veja se algum teste fica vermelho.
||| >
> [!goal] Casos de borda da média
> - `[]`: lista vazia
> - `[10, 10]`: o máximo
> - `[6]`: o limite da aprovação
> - `[-1]` e `[11]`: fora da faixa

## Análise estática
**Análise estática** procura erros **sem rodar** o programa, só lendo o código. A mais simples é o próprio TypeScript: `npx tsc --noEmit` confere os **tipos** de todo o projeto, sem gerar arquivos.

O `tsconfig.json` com `"strict": true` liga as conferências mais rigorosas. Um **linter**, como o ESLint, acrescenta regras de estilo e de erros comuns. Peça ao agente para rodar os dois antes de terminar.
||| >>
{{codigo:tsconfig.json}}

## Revisão de código
**Revisão de código** (*code review*) é outra pessoa ler a mudança antes de ela entrar no projeto. Com agentes, você é o revisor de **todo** o código que ele escreve.

Um segundo agente também pode revisar: no **Plan**, *Revise o git diff contra a spec e o AGENTS.md*. Ele aponta; quem **decide** é você. Na aula 10, você cria um agente revisor próprio.
||| >
> [!goal] Checklist de revisão
> - Atende a **spec** e os critérios?
> - Os **testes** cobrem os casos de borda?
> - Algum teste foi **mudado**? Por quê?
> - Mexeu só no **necessário**?
> - Instalou algum **pacote** novo?

## Auditoria de dependências
Uma **dependência** é um pacote de outra pessoa que o projeto usa. `npm audit` confere as dependências contra uma lista de **falhas de segurança** conhecidas e sugere a correção.

Com agentes há um risco a mais: o modelo pode **inventar** o nome de um pacote que parece real. Se alguém registrar esse nome com código malicioso, o `npm install` instala o ataque. Antes de aceitar um pacote novo, confira se ele **existe** e quem mantém.
||| >
```sh
# falhas conhecidas nas dependências
npm audit

# o que está instalado, e por quê
npm ls --depth=0
```
> [!fora] Pacote novo no diff?
> Pergunte: era mesmo necessário? Ele existe? É mantido?

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Teste automatizado** | código que usa o seu código e confere o resultado |
| **Preparar, executar, conferir** | as três partes de um teste |
| **Unitário / integração** | uma função sozinha / peças juntas |
| **Ponta a ponta** | o sistema todo, como o usuário usa |
| **Caso de borda** | entrada no limite: vazio, zero, o valor exato |
| **TDD** | o teste antes do código: vermelho, verde, refatorar |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **node:test** | o testador que vem no Node |
| **Análise estática** | achar erros lendo o código, sem rodar |
| **tsc --noEmit** | conferir os tipos sem gerar arquivos |
| **Linter** | ferramenta de regras de estilo e erros comuns |
| **Revisão de código** | ler a mudança antes de aceitá-la |
| **npm audit** | confere as dependências contra falhas conhecidas |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Testes | promessa vira evidência
Partes | preparar, executar | conferir ;; Tipos | muitos unitários | poucos de ponta a ponta ;; Bons | um comportamento | casos de borda
TDD | vermelho, verde | refatorar ;; Com o agente | o teste primeiro | ele faz passar ;; Regra de ouro | não mudar o teste | conferir no diff
```

## A aula em um slide (2/2)
```scheme
= Antes de rodar | e antes de aceitar
Análise estática | tsc --noEmit | strict ;; Linter | estilo e erros comuns ;; Revisão | checklist | você decide
Auditoria | npm audit | falhas conhecidas ;; Pacote novo | existe? | é mantido? ;; node:test | npm test | Node 22.18+
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/8)
O testador mínimo conta os testes **certos** e **errados**. `teste` recebe o nome e o **corpo**, uma função com o teste dentro.
||| >>
{{codigo:tests/mini.ts:1-8}}

## O coração do exemplo (2/8)
`teste` roda o corpo: se nada for lançado, passou; se houver erro, o `catch` conta e mostra o **motivo**.
||| >>
{{codigo:tests/mini.ts:9-18}}

## O coração do exemplo (3/8)
`igual` é a **conferência**: se o obtido for diferente do esperado, lança um erro que diz os dois valores. `unknown` aceita qualquer tipo.
||| >>
{{codigo:tests/mini.ts:20-29}}

## O coração do exemplo (4/8)
`lanca` confere o caso de **erro**: se a ação lançar, o `return` sai feliz; se não lançar, o teste falha. No fim, `resumo` mostra quantos passaram.
||| >>
{{codigo:tests/mini.ts:31-40}}

## O coração do exemplo (5/8)
O código testado. A lista vazia é recusada **antes** da conta: sem isso, `0 / 0` daria `NaN` (*not a number*).
||| >>
{{codigo:src/notas.ts:2-14}}

## O coração do exemplo (6/8)
`Math.max` devolve o **maior** dos dois valores: a recuperação só vale se for maior que a média.
||| >>
{{codigo:src/notas.ts:16-22}}

## O coração do exemplo (7/8)
Os testes dos casos de **erro**: cada um passa a ação dentro de uma função, `() =>`, para o `lanca` poder chamá-la.
||| >>
{{codigo:tests/notas.test.ts:11-17}}

## O coração do exemplo (8/8)
Os dois testes da nota final conferem os **dois lados** da regra da recuperação. Por último, o resumo.
||| >>
{{codigo:tests/notas.test.ts:19-27}}

# Exercício
## Parte 1 · Que teste é esse? (1/2)
Diga se é **unitário**, de **integração** ou de **ponta a ponta**:

- a) Confere `media([8, 7, 9])` ___
- b) Abre o app no navegador e toca em Calcular ___
- c) Gera o relatório com o `RepositorioTexto` de verdade ___
||| >
> [!goal] Pergunte
> Quantas peças do sistema o teste usa?

## Parte 1 · Que teste é esse? (2/2)
Agora diga o que há de **errado**:

- d) Um teste chama `media([8, 7])` e não confere nada ___
- e) O agente trocou o esperado de `8` para `7.67` e o teste passou ___
- f) Os testes só usam notas entre 5 e 8 ___
||| >
> [!tip] Lembre
> Um teste que nunca falha não testa nada.

## Parte 2 · TDD com o agente
No seu repositório, escreva em `tests/frequencia.test.ts` um teste para um **caso de borda** que ainda não existe. Rode `npm test` e confira que ele **falha**.

No **Build**: *Faça o teste novo passar mudando só o código; não mude os testes*. Leia o diff, rode `npx tsc --noEmit` e `npm audit`, e anote no diário.
||| >>
```md
## Aula 08 · Testes
- O caso de borda que testei:
- Falhou antes? (vermelho)
- O agente mexeu em algum teste?
- tsc e npm audit acharam algo?
```

# Desafio
## TDD no vsx
A escola quer `situacaoFinal(nota, frequencia)`: com frequência **abaixo de 75**, "reprovado por falta"; senão, nota **6 ou mais** é "aprovado"; senão, "reprovado".

Faça em TDD: primeiro **quatro testes** em `tests/notas.test.ts` (rode e veja falhar), depois a função em `src/notas.ts`, até tudo ficar ✔.

### Antes de entregar, confira
- [ ] Há um teste para o limite exato (75 e 6)?
||| >
> [!tip] Pense
> - Nota 9 com frequência 70: qual situação?
> - Quantos testes falharam na primeira execução?
> - Que caso de borda o seu colega esqueceria?

{{proxima}}
