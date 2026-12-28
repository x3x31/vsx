---
aula: 3
titulo: Engenharia de contexto e AGENTS.md
sub: O que o agente enxerga em cada pedido, por que contexto demais também atrapalha e como o AGENTS.md e a hierarquia de instruções dão ao agente as regras do projeto.
exemplo: contexto.ts | AGENTS.md
roda: sim
espera: Regras: 22 tokens\nLembrada: Crie a função frequencia\.\nLembrada: O teste falhou\.\nEsquecida: Agora a função media\.\nEsquecida: Crie o tipo Aluno\.\nTotal: 33 de 36 tokens
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar a diferença entre **engenharia de prompt** e **engenharia de contexto**.
2. Dizer o que entra no **contexto** do agente e por que **contexto demais** atrapalha.
3. Escrever um **AGENTS.md** curto, específico e sem segredos.
4. Usar a **hierarquia de instruções**: global, projeto, pasta e `instructions`.

# Explicação
## Do prompt ao contexto
**Engenharia de prompt** é cuidar do **pedido**: as palavras de uma mensagem. Ajuda, mas um agente enxerga muito mais que o pedido.

**Engenharia de contexto** é decidir **tudo** o que o modelo vê: o que entra, em que ordem e o que **fica de fora**, para ele ter o necessário e nada de sobra. Na aula 2, vimos que, para o modelo, o que está fora do contexto **não existe**.
||| >
> [!goal] A pergunta da engenharia de contexto
> O modelo tem, **neste pedido**, tudo o que precisa para acertar, e **só** isso?

## O que entra no contexto
A cada pedido, o programa do agente monta o contexto com várias partes:
- as **instruções** do próprio agente e a descrição das **ferramentas**;
- as **regras do projeto**, como o AGENTS.md;
- a **conversa** até ali;
- os **arquivos** lidos e as **saídas** dos comandos.

Tudo divide a mesma **janela de contexto**.
||| >>
<img class="shot" src="img/contexto.svg" alt="A janela de contexto como uma barra dividida em instruções do agente, ferramentas, AGENTS.md, conversa, arquivos lidos, saídas dos comandos e espaço livre">

## Contexto demais atrapalha
Encher a janela não deixa o agente mais esperto. Com muito texto, a **atenção se dilui**: o modelo dá menos peso a cada parte e pode ignorar justo a regra importante. Cada token também custa **tempo** e **dinheiro**.

Quando a janela enche, o agente faz a **compactação**: troca a conversa antiga por um **resumo**. Os detalhes do começo, como a decisão que você explicou, **se perdem**.
||| >
> [!fora] Sinais de contexto ruim
> - O agente esquece uma regra que você disse no começo
> - Mistura assuntos de tarefas diferentes
> - Lê o projeto inteiro para uma mudança pequena
> - Repete um erro que já tinha sido corrigido

## Boas práticas de contexto
1. **Uma sessão por tarefa**: terminou, comece outra, sem a conversa velha.
2. **Aponte os arquivos**: no OpenCode, `@` e o nome inclui o arquivo no pedido.
3. **Guarde as decisões em arquivo** (AGENTS.md, specs, diário), não só na conversa: o arquivo não é esquecido.
4. **Peça pouco de cada vez**: um passo, conferido, depois o próximo.
||| >
> [!tip] Um bom pedido tem
> - **Objetivo**: o que fazer
> - **Onde**: os arquivos
> - **Restrições**: o que não mudar
> - **Como conferir**: o teste ou o resultado esperado

## Pedido vago × pedido com contexto
O pedido vago obriga o agente a **adivinhar**: em que arquivo, com que regra, como saber se deu certo. Cada adivinhação é uma chance de erro.

O pedido com contexto diz o **objetivo**, o **arquivo**, a **restrição** e **como conferir**. Ele é maior, mas economiza voltas de correção.
||| >
```text
✘ faz a frequência aí

✔ Em @src/frequencia.ts, crie
  frequencia(presencas, aulas),
  que devolve a porcentagem com
  uma casa decimal. Com 0 aulas,
  lance um erro. Não mude outros
  arquivos. Rode npm test.
```

## O AGENTS.md
**AGENTS.md** é um arquivo Markdown, na **raiz** do projeto, com as **regras** que o agente deve seguir. O OpenCode o coloca no contexto **no começo de toda sessão**, sem você pedir.

É um padrão aberto, lido por vários agentes de código. Em geral tem: o que é o projeto, os **comandos** (como testar), as **pastas** e as **regras**.
||| >>
{{codigo:AGENTS.md:1-8}}

## Um bom AGENTS.md
As regras dizem coisas **verificáveis**: "rode npm test", "nota de 0 a 10". Uma regra vaga, como "escreva código bom", não muda nada, porque o modelo já tenta fazer isso.

Cada linha entra em **toda** sessão e gasta tokens: ele deve ser **curto**. E vai para o Git: **nunca** coloque senhas, chaves ou dados de alunos. O pedido do dia também fica fora: ele vai no prompt.
||| >>
{{codigo:AGENTS.md:10-20}}

## A hierarquia de instruções
As instruções vêm em **camadas**, da mais geral à mais específica:
1. **Global**: as suas preferências, em todos os projetos;
2. **Projeto**, o AGENTS.md da raiz: as regras da equipe;
3. **Pasta**, um AGENTS.md numa subpasta: regras só daquela parte;
4. **`instructions`**: arquivos extras do `opencode.json`.
||| >>
<img class="shot" src="img/hierarquia.svg" alt="Quatro camadas de instruções, da global à mais específica: global, projeto, pasta e instructions, somadas no contexto">

## Camadas que se somam
As camadas **se somam** no contexto: a pasta **completa** o projeto, que completa o global. Por isso uma camada não deve **contradizer** outra: diante de duas regras opostas, o modelo escolhe uma, e você não sabe qual.

Com `instructions`, no `opencode.json` da raiz, o AGENTS.md continua curto e aponta para documentos maiores, como o guia de estilo.
||| >>
```json
{
  "instructions": [
    "docs/estilo.md"
  ]
}
```

## Quem escreve o AGENTS.md
Você pode escrever do zero ou pedir um **rascunho** ao agente, no **Plan**: *Leia o projeto e proponha um AGENTS.md curto, com comandos, pastas e regras*.

O rascunho é um ponto de partida: **leia**, corte o que é vago, acrescente o que só você sabe e **confira** se os comandos funcionam. O AGENTS.md é do projeto e muda junto com ele.
||| >
> [!goal] Teste o seu AGENTS.md
> Numa sessão nova, pergunte ao agente: *Quais são as regras deste projeto?* Se ele não souber responder, o arquivo não está sendo lido.

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Engenharia de prompt** | cuidar das palavras do pedido |
| **Engenharia de contexto** | decidir tudo o que o modelo vê, e o que fica de fora |
| **Sessão** | uma conversa com o agente, do começo ao fim |
| **Compactação** | trocar a conversa antiga por um resumo quando a janela enche |
| **Atenção** | o peso que o modelo dá a cada parte do contexto |
| **Referência a arquivo** | `@arquivo` no pedido, que inclui o arquivo no contexto |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **AGENTS.md** | arquivo com as regras do projeto, lido em toda sessão |
| **Padrão aberto** | formato público, que várias ferramentas seguem |
| **Instrução global** | regras suas, em `~/.config/opencode/AGENTS.md` |
| **Instrução de pasta** | um AGENTS.md numa subpasta, só para aquela parte |
| **`instructions`** | lista de arquivos extras no `opencode.json` |
| **Regra verificável** | regra que dá para conferir, como "rode npm test" |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Contexto | o que o modelo vê
Prompt | as palavras do pedido ;; Contexto | regras, conversa, arquivos, saídas ;; Janela | todos dividem o mesmo espaço
Demais atrapalha | atenção dilui | custa tempo ;; Compactação | resume o antigo | detalhes se perdem ;; Boas práticas | sessão por tarefa | @arquivo | decisões em arquivo
```

## A aula em um slide (2/2)
```scheme
= AGENTS.md | as regras do projeto
O que tem | projeto, comandos | pastas, regras ;; Como é | curto, verificável | sem segredos ;; Teste | sessão nova | "quais as regras?"
Global | ~/.config/opencode ;; Projeto e pasta | raiz e subpastas ;; instructions | opencode.json | arquivos extras
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/6)
O programa simula a **janela de contexto**. A função `tokens` estima o tamanho de um texto: cerca de 1 token a cada 4 caracteres. `Math.ceil` arredonda para cima.
||| >>
{{codigo:1-5}}

## O coração do exemplo (2/6)
As **regras**, como as do AGENTS.md. Elas entram em todo pedido.
||| >>
{{codigo:7-12}}

## O coração do exemplo (3/6)
A **conversa**, da mensagem mais antiga à mais nova.
||| >>
{{codigo:14-20}}

## O coração do exemplo (4/6)
A janela tem só 36 tokens, para caber na aula; um modelo de verdade tem centenas de milhares. As regras entram **sempre**, primeiro.
||| >>
{{codigo:22-27}}

## O coração do exemplo (5/6)
A conversa entra da mais **nova** para a mais **antiga**: `reverse` inverte a cópia feita com `[...conversa]`. Quando uma mensagem não cabe, `cheio` vira `true`.
||| >>
{{codigo:29-37}}

## O coração do exemplo (6/6)
Depois de cheio, as mais antigas são **esquecidas**: o agente perdeu o pedido da função `media`. As regras, não: elas entraram primeiro.
||| >>
{{codigo:38-44}}

# Exercício
## Parte 1 · Onde vai cada coisa? (1/2)
Diga onde cada informação deve ficar: no **AGENTS.md** da raiz, num **AGENTS.md de pasta**, no **pedido** do dia ou em **lugar nenhum**:

- a) "Para testar, rode `npm test`" ___
- b) "Crie a função frequencia em src/frequencia.ts" ___
- c) A senha do banco de dados da escola ___
||| >
> [!goal] Pergunte
> - Vale para **toda** sessão?
> - Vale só para **uma parte** do projeto?
> - Pode ir para o **Git**?

## Parte 1 · Onde vai cada coisa? (2/2)
Continue:

- d) "Escreva sempre um código bom e limpo" ___
- e) "Em `src/`, as funções não usam `console.log`" ___
- f) "Prefiro respostas curtas, em português", para todos os seus projetos ___
||| >
> [!tip] Atenção
> Uma das respostas é "reescrever a regra".

## Parte 2 · O AGENTS.md da agenda
No seu repositório, crie o `AGENTS.md` na raiz, a partir do modelo do exemplo, com **comandos**, **pastas** e pelo menos **três regras verificáveis**.

No Codespace, abra o OpenCode numa **sessão nova** e pergunte: *Quais são as regras deste projeto?* Confira se a resposta bate com o arquivo e anote no diário.
||| >>
```md
## Aula 03 · O contexto
- Regras que escrevi no AGENTS.md:
- O agente respondeu as regras?
- Uma regra vaga que eu cortei:
```

# Desafio
## O objetivo nunca esquecido
No exemplo, a mensagem mais antiga é esquecida primeiro, mas às vezes é ela que diz o **objetivo** da tarefa.

Mude o programa para que a **primeira** mensagem da conversa entre **sempre**, logo depois das regras, e as outras sigam a regra das mais novas enquanto couber. Mostre o total de tokens no fim.

### Antes de entregar, confira
- [ ] O total nunca passa da janela?
||| >
> [!tip] Pense
> - Separe a primeira mensagem das outras com `conversa[0]` e `conversa.slice(1)`.
> - Que arquivo faz esse papel no OpenCode? Pense em onde o objetivo deveria morar.

{{proxima}}
