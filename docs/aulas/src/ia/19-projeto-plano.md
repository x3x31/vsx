---
aula: 19
titulo: Projeto · planejamento
sub: O projeto final, do problema às tarefas: spec com critérios de aceite, plano, tarefas rastreáveis, decisões em ADR e o repositório pronto para os agentes.
exemplo: planejamento.ts | specs/spec.md | specs/plano.md | specs/tarefas.md | docs/adr/0001-repositorio-em-memoria.md | AGENTS.md
roda: sim
espera: ✔ C1: T1 emprestar\n✔ C2: T2 limite\n✔ C3: T1 emprestar\n✔ C4: T3 devolver\n✘ C5: sem tarefa\n✘ T4 tela bonita cobre 0\nPlano: 4 de 5
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Escolher um projeto do **tamanho certo** e escrever a **spec** com critérios de aceite.
2. Fazer o **plano** e as **tarefas** pequenas, com **rastreabilidade**.
3. Registrar as decisões em **ADRs**.
4. Deixar o **repositório pronto** para trabalhar com agentes.

# Explicação
## O projeto final
Nas aulas 19 e 20, você junta tudo num projeto: **spec**, agentes, testes, segurança, automação. Nesta aula, o **planejamento**; na próxima, a **construção** e a **entrega**.

O exemplo é o projeto **Empréstimos da biblioteca**: a biblioteca da turma anota tudo num caderno, e livros somem. Você pode fazer este ou escolher o seu.
||| >
> [!goal] O caminho
> 1. **Spec**: o quê e por quê
> 2. **Plano**: como, em módulos
> 3. **Tarefas**: passos pequenos
> 4. **ADRs**: as decisões
> 5. **Repositório** pronto
> 6. Construir (aula 20)

## O tamanho certo
Um bom projeto final resolve um problema **real** e **pequeno**: cerca de cinco critérios de aceite, que dá para testar.
- Bom: *empréstimos da biblioteca*, *escala de limpeza da sala*, *controle de presença do clube*;
- Grande demais: *a rede social da escola*, *um sistema de notas com login*.

Na dúvida, **corte**: entregar pequeno e certo vale mais que grande pela metade.
||| >
> [!fora] Evite no primeiro projeto
> - Login e senhas
> - Pagamentos
> - Dados reais de pessoas
> - Depender de um serviço pago

## A spec (1/2)
A spec (aula 6) começa pelo **problema**: o **objetivo** e **quem usa**. Escreva como se explicasse a alguém de fora: o agente também é de fora.
||| >>
{{codigo:specs/spec.md:1-12}}

## A spec (2/2)
Os **critérios de aceite** dizem quando está **pronto**: cada um vira um **teste**. O C5 traz a **LGPD** (aula 9): só as iniciais.

O **fora do escopo** é tão importante quanto: ele impede que o projeto cresça, e que o agente invente funções.
||| >>
{{codigo:specs/spec.md:14-26}}

## Critérios que dá para testar
Um critério bom é **verificável**: alguém lê, testa e diz *passou* ou *não passou*.
- Ruim: *o sistema deve ser fácil e rápido*;
- Bom: *cada aluno tem no máximo 2 livros ao mesmo tempo*;
- Bom: *a lista de atrasados mostra só as iniciais*.

Se você não sabe escrever o teste, o critério ainda está **vago**.
||| >
> [!tip] Peça ajuda ao Plan
> *Leia @specs/spec.md e aponte critérios vagos, contraditórios ou que faltam.* O agente Plan não edita (aula 2): só aponta.

## O plano (1/2)
O **plano** diz **como**. Primeiro, os **módulos** e o que cada um faz. As regras não sabem onde os dados ficam: só falam com o `Repositorio` (aula 7).
||| >>
{{codigo:specs/plano.md:1-10}}

## O plano (2/2)
Depois, a **ordem** e os **riscos**. Riscos escritos viram decisões **conscientes**: *datas sem fuso horário, nesta versão*.
||| >>
{{codigo:specs/plano.md:12-19}}

## Tarefas e rastreabilidade
Cada tarefa cita os **critérios** que ela cumpre. Assim, dá para seguir o fio: **critério → tarefa → teste**. É a **rastreabilidade**.

Ela mostra dois problemas do plano do exemplo: o **C5** não tem tarefa, e a **T4** não cumpre critério nenhum: está **fora da spec**.
||| >>
<img class="shot" src="img/rastreio.svg" alt="Os critérios C1 a C5 da spec ligados às tarefas: C1 e C3 à T1 emprestar, C2 à T2 limite, C4 à T3 devolver; cada tarefa ligada ao seu teste. O C5 não tem tarefa, e a T4 tela bonita não tem critério: está fora da spec">

## A lista de tarefas
As tarefas ficam em `specs/tarefas.md`, com a caixa `- [ ]` que o agente marca (aula 18). Cada uma é **pequena**: no máximo dois critérios.

A T4 *tela bonita* parece inocente, mas não está na spec: ou vira um critério, ou sai.
||| >>
{{codigo:specs/tarefas.md}}

## Decisões em ADR (1/2)
Um **ADR** (*Architecture Decision Record*, registro de decisão de arquitetura) guarda **uma** decisão importante: o **contexto**, a **decisão** e as **consequências**. A skill `adr` da aula 11 escreve neste formato.

Daqui a seis meses, ninguém vai lembrar **por que** os dados estão na memória. O ADR lembra.
||| >>
{{codigo:docs/adr/0001-repositorio-em-memoria.md:1-13}}

## Decisões em ADR (2/2)
As **consequências** contam o lado bom **e** o ruim: *os dados somem ao fechar*. Uma decisão sem lado ruim provavelmente não foi pensada.

Quando criar um ADR: escolher um banco, uma biblioteca, a estrutura das pastas. Não precisa: nome de variável, cor de botão.
||| >>
{{codigo:docs/adr/0001-repositorio-em-memoria.md:15-20}}

## O AGENTS.md do projeto (1/2)
As regras que valem **sempre** (aula 3). Primeiro, a linguagem e os **comandos**: o agente roda os mesmos que você.
||| >>
{{codigo:AGENTS.md:1-8}}

## O AGENTS.md do projeto (2/2)
Depois, a ordem de trabalho e o que nunca fazer. Curto e verificável: dá para conferir se o agente seguiu.
||| >>
{{codigo:AGENTS.md:10-17}}

## O repositório pronto
Antes de construir, o repositório já tem:
- `README.md`, `.gitignore` e `.env.example` (aula 4);
- `opencode.jsonc` com as **permissões** (aula 5);
- `specs/` e `docs/adr/` (aulas 6 e 19);
- os **agentes** (aula 10) e as **skills** `testes`, `commit` e `adr` (aula 11);
- o **CI** com tipos e testes (aula 17).
||| >
> [!goal] Commit do plano
> O primeiro commit do projeto é a **spec**, antes do código.

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Projeto final** | um problema real e pequeno, do início ao fim |
| **Critério de aceite** | diz quando está pronto; vira teste |
| **Verificável** | dá para testar: passou ou não |
| **Fora do escopo** | o que o projeto não vai fazer |
| **Plano** | módulos, ordem e riscos |
| **Risco** | algo que pode dar errado, anotado antes |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Rastreabilidade** | seguir o fio critério → tarefa → teste |
| **Tarefa pequena** | no máximo dois critérios |
| **ADR** | registro de uma decisão de arquitetura |
| **Contexto** | no ADR, o problema e o que pesa |
| **Consequências** | no ADR, o lado bom e o ruim |
| **Escopo** | o tamanho do que vai ser feito |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Spec e plano
Projeto | real e pequeno | ~5 critérios ;; Spec | objetivo, quem usa | critérios, fora do escopo ;; Critério | verificável | vira teste
Plano | módulos, ordem | riscos ;; Revisão | agente Plan | aponta, não edita ;; Evite | login, pagamento | dados reais
```

## A aula em um slide (2/2)
```scheme
= Tarefas e decisões
Tarefa | até 2 critérios | - [ ] ;; Rastreio | critério → tarefa | → teste ;; Sinais | critério sem tarefa | tarefa sem critério
ADR | contexto, decisão | consequências ;; Quando | banco, biblioteca | estrutura ;; Pronto | AGENTS.md, permissões | agentes, skills, CI
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/5)
Uma **conferência** do plano. Primeiro, os critérios da spec.
||| >>
{{codigo:6-9}}

## O coração do exemplo (2/5)
As tarefas, cada uma com os critérios que **cobre**. O `as string[]` diz ao TypeScript que a lista vazia é de textos.
||| >>
{{codigo:11-21}}

## O coração do exemplo (3/5)
Para cada critério, `find` procura uma tarefa que o cubra. Nenhuma? O critério vai para `faltam`.
||| >>
{{codigo:23-34}}

## O coração do exemplo (4/5)
Para cada tarefa: se não cobre **nenhum** critério, está fora da spec; se cobre **mais de dois**, é grande demais e precisa ser dividida.
||| >>
{{codigo:36-43}}

## O coração do exemplo (5/5)
No fim, quantos critérios têm tarefa: **4 de 5**. O plano só está pronto com **5 de 5** e nenhum ✘.
||| >>
{{codigo:45-47}}

# Exercício
## Parte 1 · Revise o plano (1/2)
Responda:

- a) *O sistema deve ser fácil de usar*: é um bom critério? Reescreva ___
- b) Por que a T4 *tela bonita* é um problema, se não atrapalha nada? ___
- c) Uma tarefa *T1 fazer tudo* cobre C1 a C5. O que a conferência diz? O que fazer? ___
||| >
> [!goal] Lembre
> Critério bom: alguém **testa** e diz se passou.

## Parte 1 · Revise o plano (2/2)
Continue:

- d) Merece um ADR? *usar SQLite*; *chamar a função de emprestar*; *guardar as datas como número do dia* ___
- e) Escreva um item de **fora do escopo** para o seu projeto ___
- f) Quem deve revisar a spec antes de começar? ___
||| >
> [!tip] Atenção
> Em **d)**, pense: alguém vai perguntar **por quê** daqui a seis meses?

## Parte 2 · O plano do seu projeto
Escolha o projeto: o da biblioteca ou um seu, do tamanho certo. No repositório, escreva `specs/spec.md`, `specs/plano.md`, `specs/tarefas.md`, o primeiro ADR e o `AGENTS.md`.

Peça ao **Plan**: *Leia @specs e aponte critérios vagos e tarefas fora da spec*. Corrija e faça o commit do plano.
||| >>
```md
## Aula 19 · Plano
- Projeto: ___
- Critérios: ___
- O Plan apontou o quê?
- Primeiro ADR: ___
```

# Desafio
## O plano completo
Corrija o plano do exemplo: uma tarefa para o **C5** e nada fora da spec. Depois, melhore a conferência: ela deve acusar uma tarefa que cita um critério que **não existe**, como um C6 escrito por engano.

Teste com uma tarefa *T5 exportar* que cita o C6.

### Antes de entregar, confira
- [ ] O plano corrigido dá **5 de 5**?
||| >
> [!tip] Pense
> - O que fazer com a T4: virar critério ou sair?
> - Para cada critério **citado**, ele está na lista da spec?
> - `includes` ajuda dos dois lados

{{proxima}}
