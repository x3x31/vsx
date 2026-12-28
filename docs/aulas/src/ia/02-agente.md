---
aula: 2
titulo: LLM, chatbot e agente
sub: O que é um modelo de linguagem, por que ele erra, o que um agente acrescenta e o ciclo percepção, planejamento e execução, com os agentes Build e Plan do OpenCode.
exemplo: agente.ts
roda: sim
espera: 1\. testar: falhou\n2\. ler: soma / 2\n3\. editar: editado\n4\. testar: passou\nObjetivo cumprido
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **LLM** e por que ele **prevê** em vez de **saber**.
2. Diferenciar **LLM**, **chatbot** e **agente**.
3. Descrever o ciclo do agente: **percepção**, **planejamento** e **execução**.
4. Usar os agentes **Build** e **Plan** do OpenCode e saber quando usar cada um.

# Explicação
## O que é um LLM
**LLM** (*Large Language Model*, modelo de linguagem grande) é um programa treinado com uma quantidade enorme de textos para uma única tarefa: **prever o próximo pedaço de texto**.

Ele não consulta um banco de respostas: calcula a **probabilidade** de cada continuação e escolhe uma das mais prováveis, pedaço por pedaço, até a resposta ficar pronta.
||| >>
<img class="shot" src="img/proximo-token.svg" alt="A frase A média de 8, 7 e 9 é, com as continuações possíveis e a probabilidade de cada uma em barras">

## Tokens
O pedaço de texto que o modelo lê e escreve se chama **token**: uma palavra curta, parte de uma palavra ou um sinal. Uma palavra longa pode virar dois ou três tokens.

Tudo no modelo é contado em tokens: o tamanho do pedido, o tamanho da resposta, o **limite** de uso e o **preço**.
||| >
```text
Frase:  A média de 8, 7 e 9 é 8
Tokens: A | média | de | 8 | , | 7
        | e | 9 | é | 8

Palavra: aprovado
Tokens:  apro | vado
```
> [!tip] Por exemplo
> Cada modelo corta o texto do seu jeito; a divisão acima é só uma ilustração.

## Contexto e janela de contexto
**Contexto** é tudo o que o modelo enxerga num pedido: as instruções, a conversa até ali e os arquivos lidos. A **janela de contexto** é o limite de tokens que cabe nesse pedido.

O modelo **não tem memória** entre um pedido e outro: o programa reenvia a conversa toda a cada mensagem. O que ficou fora do contexto, para o modelo, **não existe**.
||| >
> [!goal] O que o modelo sabe
> - O que estava nos textos do **treino**, até a **data de corte** (o último dia dos textos usados)
> - O que está no **contexto** do pedido

> [!fora] O que ele não sabe
> - O seu projeto, se ninguém mostrar
> - O que aconteceu depois da data de corte

## Por que ele erra
O modelo escolhe o **provável**, não o **verdadeiro**. Quando não sabe, ele não fica em silêncio: inventa uma resposta com a mesma confiança. Isso se chama **alucinação**.

E a mesma pergunta pode ter respostas **diferentes**, porque há um sorteio entre as continuações prováveis. Por isso, em código, quem decide se está certo são os **testes**, não o tom da resposta.
||| >
> [!fora] Alucinações comuns em código
> - Uma função ou biblioteca que **não existe**
> - Uma opção de comando **inventada**
> - O jeito **antigo** de usar uma biblioteca
> - "Testei e funciona", sem ter rodado nada

## Chatbot e agente (1/2)
Um **chatbot** é o LLM com uma **conversa**: entra texto, sai texto. Ele não abre os seus arquivos nem roda o programa. Quem copia, cola e testa é você, como na programação por conversa da aula 1.

Um **agente** é o LLM com **ferramentas** e um **laço**. **Ferramenta** (*tool*) é uma função que o programa do agente oferece ao modelo: ler um arquivo, editar, rodar um comando.
||| >>
<img class="shot" src="img/chatbot-agente.svg" alt="À esquerda o chatbot, em que texto entra e texto sai; à direita o agente, em que o modelo pede ferramentas que leem e editam o projeto e rodam comandos">

## Chatbot e agente (2/2)
O modelo **não executa** nada. Ele responde com um **pedido de ferramenta**, a **chamada de ferramenta** (*tool calling*): o nome da ferramenta e os argumentos, num formato combinado, como o JSON.

O programa do agente **executa** a ferramenta, devolve o **resultado** ao modelo, e o modelo decide o próximo passo. É assim que o OpenCode lê e edita o seu projeto.
||| >>
```json
{
  "ferramenta": "read",
  "argumentos": {
    "caminho": "src/media.ts"
  }
}
```
```term
O programa executa e devolve
o conteúdo de src/media.ts
```

## O ciclo do agente
O agente trabalha num **ciclo**: na **percepção**, lê o pedido, os arquivos e as saídas; no **planejamento**, decide o próximo passo; na **execução**, chama a ferramenta.

O resultado vira **nova percepção**, e o ciclo recomeça. Ele **para** quando cumpre o objetivo, quando precisa de você ou num **limite** de passos.
||| >>
<img class="shot" src="img/ciclo.svg" alt="Ciclo com percepção, planejamento e execução ligados por setas, com o resultado voltando para a percepção e as três saídas: objetivo cumprido, pedir ajuda e limite">

## LLM, chatbot e agente
Os três usam o **mesmo** tipo de modelo. O que muda é o que existe **em volta** dele.

Quanto mais o sistema **age** sozinho, mais importa **conferir**: o chatbot erra numa resposta que você lê; o agente pode errar num arquivo que você **não** abriu.
||| >
| | Entra | Sai | Age no projeto? |
|---|---|---|---|
| **LLM** | texto | o próximo token | não |
| **Chatbot** | conversa | resposta em texto | não: você copia |
| **Agente** | pedido + projeto | arquivos e comandos | sim, com ferramentas |

## OpenCode: Build e Plan
O OpenCode tem **agentes primários**, os que conversam com você. Dois vêm prontos:
- **Build**, o padrão: usa todas as ferramentas, **edita** arquivos e **roda** comandos;
- **Plan**, para **planejar e analisar**: lê o projeto e propõe um plano, mas **não edita** os arquivos.

A tecla **Tab** (ou `/agents`) alterna entre os dois; o nome do agente ativo aparece na tela.
||| >>
<img class="shot" src="img/build-plan.svg" alt="Terminal do OpenCode com o agente Plan respondendo com um plano em passos, sem editar arquivos, e a dica Tab para alternar para o Build">

## Subagentes
Um **subagente** é um agente que o primário chama para uma tarefa **à parte**, com um contexto próprio, e que devolve só o resultado. Assim o contexto principal não enche com a busca inteira.

Dois vêm prontos: **General**, para pesquisas e tarefas de vários passos, e **Explore**, que explora o projeto **sem editar** nada, para encontrar coisas depressa. Para usar um, peça ao agente principal pelo nome do subagente.
||| >
```text
Use o subagente explore para
achar onde a média das notas
é calculada neste projeto.
```
> [!tip] Na aula 10
> Você vai criar os seus próprios agentes e subagentes, cada um com uma função.

## Boas práticas
1. **Comece no Plan**: peça para entender o projeto e propor um plano.
2. **Leia o plano** e corrija o que estiver errado, antes de qualquer edição.
3. Passe para o **Build** com **Tab** e peça **um passo de cada vez**.
4. **Confira** cada edição e rode os **testes**.
5. Anote no **diário** o que deu certo e o que deu errado.
||| >
> [!goal] A regra
> **Plan** para pensar, **Build** para fazer, **você** para conferir.

> [!fora] Evite
> Um pedido enorme no Build, aceitando tudo sem ler: é o vibe coding da aula 1.

## Abrir o OpenCode
O OpenCode roda no **Codespace**, a máquina na nuvem do seu repositório. No vsx, ligue o Codespace e abra o **Terminal**.

Digite `opencode` para abrir. Na primeira vez, escolha um modelo com o comando `/models`. Depois, escreva o pedido e tecle Enter; o **Tab** troca de agente.
||| >>
```sh
# no Terminal do Codespace
opencode
```
```text
/models    escolher o modelo
Tab        alternar Build e Plan
/agents    ver e escolher agentes
```

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **LLM** | modelo de linguagem grande: prevê o próximo pedaço de texto |
| **Token** | o pedaço de texto que o modelo lê e escreve |
| **Contexto** | tudo o que o modelo enxerga num pedido |
| **Janela de contexto** | o limite de tokens que cabe num pedido |
| **Data de corte** | o último dia dos textos usados no treino |
| **Alucinação** | resposta inventada com confiança |
| **Chatbot** | LLM com conversa: entra texto, sai texto |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Agente** | LLM com ferramentas e um laço |
| **Ferramenta** (*tool*) | função que o agente oferece ao modelo, como ler um arquivo |
| **Chamada de ferramenta** | o pedido do modelo: nome da ferramenta e argumentos |
| **Percepção, planejamento, execução** | as três etapas do ciclo do agente |
| **Agente primário** | o que conversa com você: Build e Plan |
| **Subagente** | agente chamado pelo primário para uma tarefa à parte |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= O modelo | prevê, não sabe
LLM | o próximo token | o mais provável ;; Contexto | o que ele enxerga | sem memória entre pedidos ;; Alucinação | inventa com confiança | quem decide são os testes
Chatbot | texto entra, texto sai | você copia e testa ;; Agente | LLM + ferramentas + laço | lê, edita, roda ;; Tool calling | o modelo pede | o programa executa
```

## A aula em um slide (2/2)
```scheme
= O agente | o ciclo e o OpenCode
Percepção | lê pedido, arquivos e saídas ;; Planejamento | decide o próximo passo ;; Execução | chama a ferramenta
Build | edita e roda | o padrão ;; Plan | planeja | não edita o projeto ;; Subagentes | General e Explore | pedidos pelo nome
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/6)
Uma **simulação** do ciclo, sem IA de verdade. A `Acao` é a chamada de ferramenta: o nome (`usar`) e o argumento opcional (`?`). O "projeto" é uma linha com um erro: divide por 2 em vez de 3.
||| >>
{{codigo:1-9}}

## O coração do exemplo (2/6)
A **execução**: o programa roda a ferramenta pedida e devolve o resultado em texto. `ler` devolve o código; `editar` troca o código. O operador `??` usa o código antigo quando não vem argumento.
||| >>
{{codigo:11-18}}

## O coração do exemplo (3/6)
`testar` confere se o código ficou certo. Uma ferramenta que o programa não conhece não roda: o modelo só pode usar o que foi **oferecido**.
||| >>
{{codigo:19-25}}

## O coração do exemplo (4/6)
O **planejamento**: o "modelo" olha a **última** linha do contexto e escolhe a próxima ação. Num LLM de verdade, essa escolha é a previsão; aqui são regras fixas. Sem nada no contexto, ele começa testando.
||| >>
{{codigo:27-39}}

## O coração do exemplo (5/6)
Depois de ler, edita; depois de editar, testa de novo. `null` quer dizer "não há mais nada a fazer": os testes passaram.
||| >>
{{codigo:40-48}}

## O coração do exemplo (6/6)
O **ciclo**: planeja, executa e guarda o resultado no contexto, que é a **percepção** da volta seguinte. O `LIMITE` garante que o laço **nunca** roda para sempre.
||| >>
{{codigo:50-62}}

# Exercício
## Parte 1 · LLM, chatbot ou agente? (1/2)
Diga quem faz cada coisa: o **LLM** sozinho, o **chatbot** ou o **agente**:

- a) Recebe "A média de 8, 7 e 9 é" e devolve o próximo token ___
- b) Responde com um código que você copia para o projeto ___
- c) Lê `src/media.ts`, edita a linha e roda `npm test` ___
||| >
> [!goal] Use a tabela
> - Ele **age** no projeto?
> - Ele usa **ferramentas**?

## Parte 1 · LLM, chatbot ou agente? (2/2)
Continue:

- d) Pede uma ferramenta e espera o resultado para decidir ___
- e) Esquece a conversa se o programa não reenviar o histórico ___
||| >
> [!tip] Atenção
> A **e)** vale para mais de um.

## Parte 2 · Plan e Build no OpenCode
No Codespace, abra o OpenCode na pasta da aula 1. No **Plan**, peça: *Explique o que faz media.ts e proponha um teste para a nota inválida*. Leia o plano: o Plan não muda nenhum arquivo.

Depois, com **Tab**, passe para o **Build** e peça só o **primeiro passo** do plano. No `docs/diario.md`, anote as ferramentas que o agente chamou, em ordem, e em que etapa do ciclo estava cada uma.
||| >>
```md
## Aula 02 · O agente
- Pedido no Plan:
- Ferramentas chamadas (em ordem):
  1. read: percepção
  2. ...
- O que o Build mudou:
- Precisei corrigir algo?
```

# Desafio
## O agente que pede ajuda
No exemplo, troque a correção do modelo para `"soma / 4"`. O teste nunca passa, o ciclo dá voltas e acaba no `LIMITE` **sem avisar** nada.

Mude o programa para que, quando o limite acabar sem cumprir o objetivo, ele escreva `Limite atingido: preciso de ajuda`. Rode com `"soma / 4"` e com `"soma / 3"`.

### Antes de entregar, confira
- [ ] Com `"soma / 3"`, a saída continua igual à do exemplo?
||| >
> [!tip] Pense
> - Como saber, **depois** do `for`, se o laço parou pelo `break`?
> - Uma variável `cumprido` ajuda?
> - Por que um agente de verdade deve **parar e perguntar**, em vez de continuar tentando?

{{proxima}}
