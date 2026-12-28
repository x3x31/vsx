---
aula: 16
titulo: RAG · indexar e avaliar
sub: Preparar os documentos em trechos com fonte e contexto, montar o índice e a busca, e medir a qualidade com perguntas de gabarito antes de mudar qualquer coisa.
exemplo: rag/avaliar.ts | rag/indexar.ts | rag/buscar.ts | rag/vetor.ts | rag/documentos.ts | rag/perguntas.md | docs/escola/provas.md | docs/escola/recuperacao.md | docs/escola/biblioteca.md
roda: sim
espera: Índice: 6 trechos\n✘ Quando é a prova de história\?\n✔ provas.md#Segunda chamada\n✔ recuperacao.md#Aprovação\n✔ biblioteca.md#Horário\n✘ Prazo do empréstimo do livro\?\n✔ \(nada\)\nAcertos: 4 de 6
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Dividir documentos em **trechos**, com **fonte** e **contexto**.
2. Montar o **índice** e a **busca** em módulos separados.
3. **Avaliar** a busca com perguntas de gabarito e uma **métrica**.
4. Melhorar a busca **medindo** antes e depois de cada mudança.

# Explicação
## Documentos bons para o RAG
O RAG não conserta documento ruim: se a resposta não está escrita, ou está espalhada em três lugares, a busca não acha.
- **Markdown** com títulos (aula 4): cada seção, **uma** ideia;
- Frases **completas**: *a nota mínima na recuperação é 5*, e não só *5*;
- Uma pasta só para eles: `docs/escola/`.
||| >>
{{codigo:docs/escola/provas.md}}
{{codigo:docs/escola/biblioteca.md}}

## Dividir em trechos
Dividir em trechos é o *chunking*. O tamanho importa:
- **Pequeno demais**: *Peça em até 2 dias*, sozinho, não diz **do quê**;
- **Grande demais**: mistura assuntos e gasta tokens no prompt.

O exemplo divide **por seção** (`##`). Outro jeito: por **tamanho**, com uma **sobreposição** entre trechos vizinhos, para não cortar uma ideia.
||| >>
<img class="shot" src="img/trechos.svg" alt="O arquivo provas.md, com o título Provas e duas seções, Datas e Segunda chamada, vira dois trechos; cada trecho tem a fonte, como provas.md#Datas, o título junto com o texto da seção, e um vetor">

## Fonte e contexto
Cada trecho guarda a **fonte**: `provas.md#Segunda chamada`. Com ela, a resposta **cita** de onde veio, e você **confere**.

E o **título** vai junto do texto: *Provas › Segunda chamada: Peça em até 2 dias...*. Assim, o trecho se explica sozinho, e a pergunta *como pedir segunda chamada de prova?* tem mais palavras em comum.
||| >>
{{codigo:rag/indexar.ts:8-12}}

## O índice (1/2)
`indexar` percorre os documentos. A primeira linha é o título: `slice(2)` tira o `# `.

Depois, as linhas vêm **de 2 em 2**: o título da seção e o seu texto.
||| >>
{{codigo:rag/indexar.ts:14-25}}

## O índice (2/2)
Cada trecho junta o título, a seção e o texto, e ganha a fonte e o **vetor**. O índice é a lista de todos os trechos.
||| >>
{{codigo:rag/indexar.ts:26-38}}

## O índice de verdade
No exemplo, os textos estão no código, para rodar no vsx. No projeto, `indexar` lê os arquivos de `docs/escola/` com `readFileSync`, e o índice:
- usa **embeddings** de um modelo, no lugar da contagem de palavras;
- fica guardado num **banco de vetores**, que busca entre milhões de trechos;
- é **refeito** quando um documento muda: só os trechos daquele arquivo.
||| >
> [!tip] Separe as partes
> Como na aula 7, cada módulo faz **uma** coisa:
> - `vetor.ts`: texto → vetor, cosseno
> - `indexar.ts`: documentos → trechos
> - `buscar.ts`: pergunta → trecho
> - `avaliar.ts`: mede a busca

## A busca (1/2)
`buscar` recebe o índice e a pergunta, e transforma a pergunta em vetor.

`Trecho | undefined` diz ao TypeScript que pode não haver trecho. `maior` começa no **limite mínimo**: só passa quem chegar a ele.
||| >>
{{codigo:rag/buscar.ts:8-16}}

## A busca (2/2)
Compara a pergunta com cada trecho e fica com o **mais parecido**. Se nenhum passar do limite, devolve `undefined`: o RAG diz *não sei*.
||| >>
{{codigo:rag/buscar.ts:17-25}}

## "Parece bom" não é medida
Você testa três perguntas, a busca acerta, e você acha que está pronto. Aí muda o tamanho dos trechos para melhorar uma pergunta, e **outras duas** param de funcionar, sem ninguém ver.

Como nos testes (aula 8), a busca precisa de um **gabarito**.
||| >
> [!goal] Avaliação
> 1. Uma lista de **perguntas** reais
> 2. A **fonte certa** de cada uma
> 3. Inclua perguntas **sem resposta** nos documentos
> 4. Uma **métrica**: quantas a busca acerta

## O conjunto de avaliação
O `rag/perguntas.md` guarda as perguntas e a fonte certa de cada uma, e o **histórico** das medidas. É documentação: vai para o Git, e a equipe inteira mede do mesmo jeito.

Pergunte a quem vai **usar**: as perguntas reais são melhores que as que você inventa.
||| >>
{{codigo:rag/perguntas.md:1-6}}
{{codigo:rag/perguntas.md:17-20}}

## A métrica
A **taxa de acerto**: das perguntas, em quantas a busca trouxe a fonte certa. No exemplo, **4 de 6**, cerca de 67%.

Os **✘** mostram **onde** olhar: *prova* × *provas*, *livro* × *livros*. A contagem de palavras trata o plural como outra palavra.
||| >
> [!tip] Uma mudança por vez
> 1. Meça (4 de 6)
> 2. Mude **uma** coisa
> 3. Meça de novo
> 4. Melhorou e nenhuma piorou? Fica. Senão, desfaça.

## Avaliar a resposta, não só a busca
A busca certa é metade. A **resposta** também precisa:
- ser **fiel** aos trechos, sem acrescentar nada;
- **citar** a fonte;
- dizer *não sei* quando os trechos não respondem.

Dá para conferir à mão, numa amostra, ou pedir a **outro modelo** que dê nota a cada resposta com uma lista de critérios (o chamado *LLM como juiz*), sempre conferindo uma parte à mão.
||| >
> [!fora] Cuidado
> - Medir só com perguntas fáceis
> - Mudar o índice sem medir de novo
> - Acreditar no juiz sem conferir

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Chunking** | dividir documentos em trechos |
| **Sobreposição** | um pedaço repetido entre trechos vizinhos |
| **Fonte** | de onde veio o trecho: `arquivo#seção` |
| **Índice** | todos os trechos com os seus vetores |
| **Banco de vetores** | guarda e busca vetores rápido |
| **undefined** | em TypeScript, "não há valor" |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Conjunto de avaliação** | perguntas com a resposta certa |
| **Métrica** | um número que mede a qualidade |
| **Taxa de acerto** | acertos ÷ perguntas |
| **Regressão** | algo que funcionava e parou |
| **Fidelidade** | a resposta só diz o que os trechos dizem |
| **LLM como juiz** | outro modelo dá nota às respostas |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Indexar
Documentos | Markdown com títulos | uma ideia por seção ;; Trechos | por seção | ou tamanho + sobreposição ;; Cada trecho | fonte | título + texto + vetor
Índice | lista de trechos | banco de vetores ;; Busca | o mais parecido | ou nada ;; Módulos | vetor, indexar | buscar, avaliar
```

## A aula em um slide (2/2)
```scheme
= Avaliar
Gabarito | perguntas reais | fonte certa ;; Sem resposta | também entram | devem dar nada ;; Métrica | taxa de acerto | 4 de 6
Melhorar | uma mudança por vez | medir de novo ;; Resposta | fiel, cita a fonte | não sei ;; Registro | perguntas.md | histórico
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/5)
O `avaliar.ts` usa os outros módulos: monta o índice e mostra quantos trechos há. Três documentos com duas seções cada: **6** trechos.
||| >>
{{codigo:1-9}}

## O coração do exemplo (2/5)
Os **casos**: cada um é a pergunta e a fonte certa, num par `[pergunta, fonte]`.
||| >>
{{codigo:11-19}}

## O coração do exemplo (3/5)
Mais três casos. A última pergunta não tem resposta nos documentos: a fonte certa é `""`, ou seja, **nada**.
||| >>
{{codigo:20-25}}

## O coração do exemplo (4/5)
Para cada caso, busca e compara a fonte achada com a certa. `t?.fonte` lê a fonte só se houver trecho (o `?.`); senão, `""`. Acertou: ✔ e a fonte. Errou: ✘ e a **pergunta**, para você investigar.
||| >>
{{codigo:27-38}}

## O coração do exemplo (5/5)
No fim, a **métrica**: acertos de total. Anote o número no `perguntas.md` antes de mudar qualquer coisa.
||| >>
{{codigo:39-41}}

# Exercício
## Parte 1 · Leia a avaliação (1/2)
Com o exemplo e a saída:

- a) Por que o trecho da segunda chamada começa com *Provas ›*? ___
- b) *Quando é a prova de história?* deu ✘. Calcule o cosseno com o trecho das datas e explique ___
- c) E se o `provas.md` inteiro fosse **um** trecho só? ___
||| >
> [!goal] Lembre
> O trecho das datas tem *dia* duas vezes: no vetor, `dia 2`.

## Parte 1 · Leia a avaliação (2/2)
Continue:

- d) O caso do celular dá ✔ com *(nada)*. Por que incluir perguntas sem resposta? ___
- e) Você acrescentou a seção *Celular: proibido em sala*. O que muda na avaliação? ___
- f) Qual a taxa de acerto, em porcentagem? ___
||| >
> [!tip] Atenção
> Em **e)**, o gabarito também precisa mudar.

## Parte 2 · A avaliação do seu projeto
No seu repositório, copie a pasta `rag/` e use os documentos de `docs/escola/` da aula 15. Peça ao OpenCode: *Mude rag/documentos.ts para ler os arquivos de docs/escola com readFileSync.*

Escreva **5** perguntas reais no `rag/perguntas.md`, com a fonte certa, rode `node rag/avaliar.ts` e anote o resultado.
||| >>
```md
## Aula 16 · Avaliação
- Acertos: ___ de 5
- Que perguntas deram ✘?
- Por quê: plural, sinônimo,
  trecho grande demais?
```

# Desafio
## Plural não é outra palavra
Os dois ✘ do exemplo são **plurais**. Na função `palavras`, tire o **s** do fim de cada palavra antes de contar: *provas* e *prova* viram a mesma.

Meça antes e depois, e registre no histórico do `perguntas.md`.

### Antes de entregar, confira
- [ ] Algum ✔ virou ✘?
||| >
> [!tip] Pense
> - `endsWith("s")` e `slice(0, -1)`
> - A pergunta e os trechos passam pela **mesma** função?
> - Que palavras sem plural também perdem o *s*? Isso atrapalha?

{{proxima}}
