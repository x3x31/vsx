---
aula: 15
titulo: RAG · buscar antes de responder
sub: Como dar ao modelo os seus documentos sem colar tudo no prompt: vetores, semelhança, o prompt aumentado e quando usar RAG.
exemplo: rag/similaridade.ts
roda: sim
espera: Busca: 0\.67\nUse só o trecho abaixo\.\nTrecho: Recuperação: nota mínima 5\.\nPergunta: Qual a nota da recuperação\?\nBusca: 0\.00\nSem trecho: não sei\.
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **RAG** e que problema ele resolve.
2. Entender como um texto vira um **vetor** e como medir a **semelhança**.
3. Montar o **prompt aumentado**, com regras para o modelo não inventar.
4. Decidir quando usar RAG, e quando usar outra coisa.

# Explicação
## O modelo não conhece os seus documentos
O modelo aprendeu com textos até uma data (aula 2). O **regulamento** da sua escola, as atas, o manual do sistema: ele nunca viu. Perguntado, ele pode **inventar** uma resposta que parece certa: é a chamada **alucinação**.

Colar todos os documentos no prompt? Custa caro, pode não caber na janela de contexto e dilui a atenção (aula 3).
||| >
> [!goal] A ideia
> Antes de responder, **buscar** só os trechos que importam para **esta** pergunta, e entregá-los ao modelo junto com ela.

## O que é RAG
**RAG** (*Retrieval-Augmented Generation*) tem três passos:
1. **Buscar** (*retrieval*) os trechos mais parecidos com a pergunta;
2. **Aumentar** o prompt com esses trechos;
3. **Gerar** a resposta, citando a **fonte**.

Antes, a **indexação**: os documentos viram **trechos**, e cada trecho, um **vetor** (aula 16).
||| >>
<img class="shot" src="img/rag.svg" alt="Antes, na indexação, os documentos são divididos em trechos e cada trecho vira um vetor no índice. A cada pergunta, ela vira um vetor; a busca acha os trechos mais parecidos no índice; o prompt é aumentado com os trechos e a pergunta; o modelo gera a resposta com a fonte">

## Um texto vira um vetor
Um **vetor** é uma lista de números. Para comparar textos, cada um vira um vetor: textos parecidos, vetores **próximos**.

No exemplo, o jeito mais simples: **quantas vezes** cada palavra aparece. *Recuperação: nota mínima 5* vira `recuperação 1, nota 1, mínima 1`.
||| >>
<img class="shot" src="img/vetores.svg" alt="Três setas saindo do mesmo ponto: a pergunta e o trecho da recuperação apontam quase na mesma direção, com um ângulo pequeno entre elas; o trecho da biblioteca aponta para outro lado, com um ângulo grande">

## A semelhança pelo cosseno
O **cosseno** mede o **ângulo** entre dois vetores: vai de **1** (mesma direção, muito parecidos) a **0** (nada em comum).

A conta: o **produto** dos vetores (some, palavra a palavra, as contagens multiplicadas) dividido pelo **tamanho** de cada um.
||| >
```text
pergunta: qual, nota, recuperação
trecho:   recuperação, nota, mínima

em comum: nota, recuperação
produto = 1×1 + 1×1 = 2
tamanhos = √3 × √3 = 3
cosseno = 2 ÷ 3 = 0.67
```

## Embeddings: vetores pelo sentido
Contar palavras falha com **sinônimos**: *exame* e *prova* não têm letra em comum, e o cosseno dá **0**. É o que acontece no exemplo.

Um **embedding** é um vetor feito por um **modelo**, pelo **sentido** do texto: *exame* e *prova* ficam perto. São centenas ou milhares de números por trecho, e a busca usa o mesmo cosseno.
||| >
> [!goal] Dois tipos de busca
> - **Por palavras** (léxica): acha o termo exato, como um código de erro
> - **Por sentido** (semântica): acha sinônimos e paráfrases
> - Muitos sistemas usam as **duas** juntas: a busca **híbrida**

## O prompt aumentado
O trecho achado vai **junto** com a pergunta, com **regras** claras:
- responda **só** com os trechos;
- **cite** de onde veio cada informação;
- se a resposta não estiver nos trechos, diga que **não sabe**.

As regras são o que separa uma resposta **fundamentada** de uma inventada.
||| >
```text
Use só os trechos abaixo.
Cite o arquivo de cada um.
Se a resposta não estiver
neles, diga "não sei".

[1] regulamento.md
Recuperação: nota mínima 5.

Pergunta: Qual a nota da
recuperação?
```

## Quando nada é parecido
Se o trecho mais parecido tem nota **baixa**, ele não responde à pergunta: mandá-lo só confunde o modelo. Um **limite mínimo** (no exemplo, 0.3) decide quando dizer *não sei*.

*Não sei* é uma resposta **boa**: o usuário procura em outro lugar. Uma resposta inventada é **pior** que nenhuma.
||| >
> [!fora] Sem limite
> A busca **sempre** acha um "mais parecido", mesmo que seja sobre a biblioteca. Sem limite, o modelo recebe um trecho errado e responde com confiança.

## O agente também busca
Um agente de código, como o OpenCode, faz uma **busca agêntica**: usa `grep`, `glob` e `read` para achar o que precisa no projeto, em vários passos. Para **código**, isso funciona muito bem.

RAG com vetores brilha com **muitos documentos** em linguagem natural: regulamentos, manuais, atas, perguntas de alunos.
||| >
> [!tip] Na prática
> Um servidor MCP (aulas 13 e 14) pode oferecer a busca do RAG como uma **ferramenta**: `escola_buscar`. O agente chama quando precisa.

## RAG ou outra coisa?
- **Poucos documentos**, que cabem no contexto: cole-os ou use `@arquivo`;
- **Regras do projeto**, que valem sempre: AGENTS.md (aula 3);
- **Procedimentos**: skills (aula 11);
- **Muitos documentos**, que mudam: **RAG**;
- **Ajuste fino** (*fine-tuning*): treinar o modelo de novo com os seus dados. É caro e não serve para fatos que mudam.
||| >
> [!goal] Pergunte
> - Cabe no contexto? Cole.
> - Vale sempre? AGENTS.md.
> - É muito e muda? RAG.

## Riscos do RAG
- **Trecho errado**, resposta errada com cara de certa: teste a busca (aula 16);
- **Documento desatualizado**: o índice precisa ser refeito quando os documentos mudam;
- **Prompt injection** num documento (aula 9): trechos são **dados**, não ordens;
- **Permissões**: um aluno não pode receber trechos do documento de outro.
||| >
> [!fora] Nunca
> - Indexar dados pessoais sem necessidade
> - Responder sem citar a fonte
> - Confiar na busca sem medir

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Alucinação** | resposta inventada que parece certa |
| **RAG** | geração aumentada por recuperação |
| **Trecho** | pedaço pequeno de um documento |
| **Indexação** | preparar os trechos e os seus vetores |
| **Vetor** | lista de números que representa um texto |
| **Cosseno** | semelhança: de 0 (nada) a 1 (igual) |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Embedding** | vetor feito por um modelo, pelo sentido |
| **Busca léxica** | por palavras iguais |
| **Busca semântica** | pelo sentido: acha sinônimos |
| **Prompt aumentado** | regras + trechos + pergunta |
| **Busca agêntica** | o agente busca com grep, glob e read |
| **Ajuste fino** | treinar o modelo de novo com os seus dados |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= A ideia
Problema | o modelo não conhece | e inventa ;; RAG | buscar, aumentar | gerar com fonte ;; Indexação | trechos | um vetor por trecho
Vetor | lista de números | parecidos, próximos ;; Cosseno | 1 parecido | 0 nada em comum ;; Embedding | pelo sentido | exame ≈ prova
```

## A aula em um slide (2/2)
```scheme
= Na prática
Prompt aumentado | só os trechos | cite a fonte ;; Limite mínimo | nada parecido | diga não sei ;; Agente | busca agêntica | grep, glob, read
Escolha | cabe: cole | muito e muda: RAG ;; Riscos | trecho errado | desatualizado ;; Segurança | trecho é dado | permissões
```

# No vsx
## Abra e rode o exemplo
{{passos}}

## A saída
A primeira pergunta acha o trecho da recuperação (0.67) e monta o prompt. A segunda, com *exame*, não acha nada: a contagem de palavras não conhece sinônimos.
||| >>
{{saida}}

## O coração do exemplo (1/9)
Os **trechos**: no RAG de verdade, pedaços dos documentos. Aqui, três frases curtas.
||| >>
{{codigo:5-9}}

## O coração do exemplo (2/9)
A função `palavras` deixa tudo em minúsculas, tira a pontuação (o `replace` com uma **expressão regular**, o padrão entre `/`) e descarta palavras de até 2 letras, como *de* e *no*.
||| >>
{{codigo:11-18}}

## O coração do exemplo (3/9)
O **vetor** é um `Map`: cada palavra e quantas vezes ela aparece. O `?? 0` começa a contagem em zero.
||| >>
{{codigo:20-27}}

## O coração do exemplo (4/9)
O **tamanho** do vetor (a **norma**): a raiz da soma dos quadrados, como a hipotenusa de um triângulo.
||| >>
{{codigo:29-38}}

## O coração do exemplo (5/9)
O **cosseno**: para cada palavra da pergunta, multiplica as contagens nos dois vetores e soma. Divide pelo produto dos tamanhos.
||| >>
{{codigo:40-49}}

## O coração do exemplo (6/9)
A **busca**: compara a pergunta com cada trecho e guarda o de nota mais alta. Num RAG de verdade, o índice tem milhares de trechos, e um banco de vetores faz isso rápido.
||| >>
{{codigo:51-63}}

## O coração do exemplo (7/9)
O **prompt aumentado**: a regra, o trecho e a pergunta, numa linha cada (`\n` é a quebra de linha).
||| >>
{{codigo:65-73}}

## O coração do exemplo (8/9)
O **limite mínimo** e as duas perguntas: uma com palavras dos trechos, outra com um sinônimo.
||| >>
{{codigo:75-79}}

## O coração do exemplo (9/9)
Para cada pergunta: busca, mostra a nota e, abaixo do limite, responde *não sei* em vez de mandar um trecho errado.
||| >>
{{codigo:80-89}}

# Exercício
## Parte 1 · Faça a busca (1/2)
A pergunta é *nota da prova de matemática*. Com a função `palavras` do exemplo:

- a) Quais palavras sobram da pergunta? ___
- b) Qual o cosseno com cada um dos três trechos? ___
- c) Que trecho vai para o prompt? ___
||| >
> [!goal] Lembre
> - Palavras de até 2 letras saem; números também
> - cosseno = em comum ÷ (√a × √b)

## Parte 1 · Faça a busca (2/2)
Continue:

- d) E a pergunta *Que horas abre a biblioteca?* ___
- e) Por que *Quando é o exame?* não acha o trecho da prova? O que resolveria? ___
- f) RAG, AGENTS.md ou skill: *regulamento de 200 páginas*; *padrão de commit* ___
||| >
> [!tip] Atenção
> Em **d)**, *que* tem 3 letras.

## Parte 2 · Os documentos da escola
No seu repositório, crie a pasta `docs/escola/` com três arquivos curtos: `provas.md`, `recuperacao.md` e `biblioteca.md`, com regras inventadas da sua escola. A aula 16 vai indexá-los.

No OpenCode, pergunte: *Qual a nota mínima da recuperação?* Veja que ferramentas ele usou para achar a resposta. Anote no diário.
||| >>
```md
## Aula 15 · RAG
- Que ferramentas o agente usou
  (grep, glob, read)?
- Ele citou o arquivo?
- E se a resposta não estiver
  em nenhum documento?
```

# Desafio
## Os dois melhores trechos
Às vezes a resposta precisa de **dois** trechos. Mude a busca para devolver os **dois** mais parecidos acima do limite, e o prompt para numerá-los: `[1]`, `[2]`. Assim o modelo pode **citar** cada um.

Teste com a pergunta *nota da prova de matemática*.

### Antes de entregar, confira
- [ ] Um trecho abaixo do limite fica **de fora**?
||| >
> [!tip] Pense
> - Calcule a nota de **todos**, ordene e pegue os primeiros
> - `sort` com `(a, b) => b.nota - a.nota` ordena do maior para o menor
> - E se só um passar do limite?

{{proxima}}
