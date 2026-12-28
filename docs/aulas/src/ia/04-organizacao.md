---
aula: 4
titulo: Organização de pastas e Markdown
sub: Um lugar para cada coisa, src, tests, docs, specs e os arquivos da raiz, e o Markdown que pessoas e agentes leem, do README ao diário.
exemplo: src/main.ts | src/media.ts | src/situacao.ts | tests/media.test.ts | README.md | AGENTS.md | .gitignore | .env.example | docs/diario.md | specs/spec.md
roda: sim
espera: Ana: 8\.0 \(aprovado\)\nRui: 5\.0 \(recuperação\)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Organizar um projeto em **pastas** com papéis claros: `src`, `tests`, `docs`, `specs`.
2. Explicar para que servem os arquivos da **raiz**: README.md, AGENTS.md, `.gitignore`, `.env.example`.
3. Escrever **Markdown**: títulos, listas, código, tabelas, links e checklists.
4. Usar a organização para dar ao agente **menos adivinhação** e **menos contexto**.

# Explicação
## Por que organizar
Num projeto organizado, cada coisa tem **um lugar** e um **nome** que diz o que ela é. Quem chega, pessoa ou agente, acha o que procura sem abrir tudo.

Para o agente, isso é **engenharia de contexto**: em vez de ler o projeto inteiro, ele lê `src/media.ts` e `tests/media.test.ts`. Menos leitura, menos tokens, menos chance de mexer no lugar errado.
||| >
> [!fora] Projeto bagunçado
> - `teste2_final_AGORAVAI.ts` na raiz
> - Código, testes e anotações misturados
> - Ninguém sabe qual arquivo é o certo
> - O agente lê tudo para achar uma função

## A estrutura do projeto
A agenda escolar segue uma estrutura comum em projetos TypeScript. Cada pasta tem **um papel**, escrito no README e no AGENTS.md.

A pasta `.opencode/` chega nas aulas 10 a 12, com os agentes, comandos, skills e plugins do projeto.
||| >
```text
agenda/
├── src/          o código
│   ├── main.ts
│   ├── media.ts
│   └── situacao.ts
├── tests/        os testes
├── docs/         diário e decisões
├── specs/        o que o sistema faz
├── README.md
├── AGENTS.md
├── .gitignore
└── .env.example
```

## src: o código
Em `src/` (de *source*, fonte) fica o código, **um assunto por arquivo**. Cada arquivo é um **módulo**: ele **exporta** (`export`) o que os outros podem usar.

O `main.ts` é o **ponto de entrada**, o arquivo que começa o programa: ele **importa** (`import`) os módulos. Com arquivos pequenos, o agente lê só o que precisa.
||| >>
{{codigo:src/main.ts:1-3}}
{{codigo:src/situacao.ts:1-8}}

## tests: os testes
Em `tests/` ficam os testes, **espelhando** o `src/`: para `src/media.ts`, `tests/media.test.ts`. Quem procura o teste de um arquivo sabe onde ele está.

O teste **usa** o módulo e confere o resultado. Aqui ele roda sozinho no vsx; na aula 8, os testes rodam com `npm test`, e o agente roda os testes para conferir o próprio trabalho.
||| >>
{{codigo:tests/media.test.ts:1-2}}
{{codigo:tests/media.test.ts:17-23}}

## docs e specs
Em `docs/` fica o que conta a **história** do projeto para pessoas: o **diário de bordo** e as **decisões** tomadas, com o motivo de cada uma.

Em `specs/` fica o que o sistema **deve fazer** e como saber se está certo: a **spec**, o plano e as tarefas, que você escreve na aula 6. O agente lê as specs antes de programar.
||| >
> [!goal] A diferença
> - **docs/**: o que **aconteceu** e por quê
> - **specs/**: o que **deve** acontecer

## Os arquivos da raiz
Na **raiz**, a pasta principal do projeto, ficam os arquivos que valem para tudo:
- **README.md**: a porta de entrada para **pessoas**: o que é o projeto e como rodar;
- **AGENTS.md**: as regras para os **agentes** (aula 3);
- **.gitignore**: o que o Git deve **ignorar**;
- **.env.example**: as **variáveis de ambiente** que o projeto usa, sem os valores.
||| >>
{{codigo:README.md:1-9}}

## .gitignore e .env
Uma **variável de ambiente** é um valor que o programa lê do sistema, fora do código, como uma chave de API. Os valores ficam no arquivo `.env`, que **nunca** vai para o Git: o `.gitignore` o deixa de fora.

O `.env.example` vai para o Git **sem os valores**: mostra quais variáveis existem. Quem baixa o projeto copia para `.env` e preenche.
||| >
```text
# .gitignore
node_modules/
dist/
.env
```
```text
# .env.example
CHAVE_DA_API=
BANCO=banco/agenda.db
```

## Nomes de arquivos e pastas
Bons nomes dizem o **conteúdo**: `frequencia.ts`, e não `arquivo2.ts`. Use **minúsculas**, sem espaços nem acentos, que dão problema em comandos e na internet. Para separar palavras, use o hífen: `nota-final.ts`.

Mantenha as pastas **rasas**: duas ou três camadas bastam. Cada nível a mais é mais caminho para digitar, e para o agente adivinhar.
||| >
| ✘ Evite | ✔ Prefira |
|---|---|
| `Média Final.ts` | `media.ts` |
| `teste2.ts` | `media.test.ts` |
| `coisas/` | `docs/` |
| `src/a/b/c/d/` | `src/` |

## Markdown (1/2)
**Markdown** é um jeito de escrever texto com formatação usando só símbolos: `#` para títulos, `-` para listas, `**` para negrito. O arquivo termina em `.md` e é texto puro.

Pessoas leem fácil, o GitHub mostra formatado, e os agentes leem e escrevem Markdown muito bem. Por isso README, AGENTS.md, specs e diário são `.md`.
||| >
```md
# Título
## Subtítulo

Texto com **negrito** e *itálico*.

- item de lista
- outro item

1. passo um
2. passo dois

Código: `npm test`
```

## Markdown (2/2)
Três recursos muito usados em projetos: a **tabela**, com `|` separando as colunas; o **link**, com o texto entre colchetes e o endereço entre parênteses; e a **checklist**, com `[ ]` para o que falta e `[x]` para o que está feito.

No vsx, um arquivo `.md` tem **prévia**: você vê o texto formatado, como no GitHub.
||| >>
{{codigo:README.md:11-23}}

## O agente e a organização
Com a estrutura no AGENTS.md, o agente sabe **onde** criar cada coisa. Peça no **Plan**: *Proponha onde criar a frequência, seguindo as pastas do AGENTS.md*.

Confira se ele respeitou o padrão: módulo em `src/`, teste em `tests/`, nada solto na raiz. Se ele criar fora do lugar, **corrija o AGENTS.md**, não só o arquivo: assim o erro não volta.
||| >
> [!goal] A regra
> Organização que só existe na sua cabeça **não existe** para o agente. Escreva no AGENTS.md.

> [!tip] Pastas vazias
> O Git não guarda pasta vazia. Para guardar `specs/` antes da spec, crie um arquivo dentro dela.

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Raiz** | a pasta principal do projeto |
| **src** | de *source* (fonte): a pasta do código |
| **Módulo** | arquivo que exporta funções para outros usarem |
| **import / export** | trazer de outro módulo / oferecer para outros |
| **Ponto de entrada** | o arquivo que começa o programa: `main.ts` |
| **README.md** | a porta de entrada do projeto para pessoas |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **.gitignore** | lista do que o Git deve ignorar |
| **Variável de ambiente** | valor lido do sistema, fora do código |
| **.env / .env.example** | os valores (fora do Git) / os nomes, sem valores |
| **Markdown** | texto formatado com símbolos: `#`, `-`, `**` |
| **Checklist** | lista com `[ ]` a fazer e `[x]` feito |
| **Prévia** | o Markdown mostrado já formatado |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= As pastas | um lugar para cada coisa
src | o código | um assunto por arquivo ;; tests | os testes | espelham o src ;; docs | o que aconteceu | diário e decisões
specs | o que deve acontecer | aula 6 ;; .opencode | agentes e skills | aulas 10 a 12 ;; Para o agente | menos leitura | menos adivinhação
```

## A aula em um slide (2/2)
```scheme
= A raiz e o Markdown
README.md | para pessoas | o que é e como rodar ;; AGENTS.md | para agentes | as regras ;; .gitignore + .env | segredos fora do Git | .env.example sem valores
Nomes | minúsculas, sem acento | dizem o conteúdo ;; Markdown | # títulos, - listas | **negrito** ;; Mais Markdown | tabelas, links | checklists
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

> [!tip] Rode também o teste
> Abra `tests/media.test.ts` e toque em ▶ Executar.

## O coração do exemplo (1/5)
O `main.ts` importa as duas funções. O caminho `"./media"` quer dizer "o arquivo `media.ts` **nesta** pasta"; não precisa escrever o `.ts`.
||| >>
{{codigo:src/main.ts:1-8}}

## O coração do exemplo (2/5)
Para cada aluno, `main.ts` só **junta** as peças: a média vem de um módulo, a situação de outro.
||| >>
{{codigo:src/main.ts:10-17}}

## O coração do exemplo (3/5)
O módulo `media.ts` só calcula a média e recusa nota inválida. O `export` deixa a função ser importada por outros arquivos.
||| >>
{{codigo:src/media.ts}}

## O coração do exemplo (4/5)
A função `teste` mostra ✔ ou ✘ com o nome do teste. O caminho `"../src/media"` **sobe** uma pasta (`..`) e entra em `src`.
||| >>
{{codigo:tests/media.test.ts:1-10}}

## O coração do exemplo (5/5)
O primeiro teste confere a conta. O segundo confere o erro: `try` tenta a média com a nota 11; se ela lançar o erro, o `catch` marca que a nota foi **recusada**.
||| >>
{{codigo:tests/media.test.ts:12-23}}

# Exercício
## Parte 1 · Onde fica cada arquivo? (1/2)
Diga a pasta ou o arquivo de cada item:

- a) A função `frequencia` ___
- b) O teste da função `frequencia` ___
- c) A chave da API, com o valor ___
- d) Como instalar e rodar o projeto ___
||| >
> [!goal] Pergunte
> - É código, teste ou texto?
> - É para pessoas ou para agentes?
> - Pode ir para o Git?

## Parte 1 · Onde fica cada arquivo? (2/2)
Continue:

- e) "A frequência acima de 100% deve ser recusada" ___
- f) "Escolhemos SQLite porque roda sem servidor" ___
- g) O agente revisor da equipe, `revisor.md` ___
||| >
> [!tip] Atenção
> Uma delas é uma **decisão** que já foi tomada, e outra é algo que o sistema **deve** fazer.

## Parte 2 · Organize o seu repositório
No seu repositório, crie as pastas `src`, `tests`, `docs` e `specs`, com o README.md, o `.gitignore` e o `.env.example` a partir do exemplo. Mova o `media.ts` da aula 1 para `src/` e o diário para `docs/`.

No OpenCode, no **Plan**, peça: *Confira se o projeto segue as pastas do AGENTS.md e liste o que está fora do lugar*. Corrija e anote no diário.
||| >>
```md
## Aula 04 · Organização
- O que mudei de lugar:
- O agente achou algo fora
  do lugar? O quê?
- Uma regra que acrescentei
  ao AGENTS.md:
```

# Desafio
## O módulo da frequência
Crie `src/frequencia.ts` com `frequencia(presencas, aulas)`, que devolve a **porcentagem** de presença. Com zero aulas ou presenças a mais que as aulas, lance um erro.

Crie `tests/frequencia.test.ts` com três testes, como em `media.test.ts`, e marque a frequência como feita no README.

### Antes de entregar, confira
- [ ] Os três testes mostram ✔?
||| >
> [!tip] Pense
> - 15 presenças em 20 aulas dão quanto?
> - Que nome de teste explica o caso do erro?
> - O `main.ts` precisa mudar? Por quê?

{{proxima}}
