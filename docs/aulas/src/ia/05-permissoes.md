---
aula: 5
titulo: Permissões e Git como rede de segurança
sub: O que o agente pode fazer sem perguntar, as regras allow, ask e deny do opencode.jsonc, e o Git, o /undo e o /redo para desfazer o que der errado.
exemplo: permissoes.ts | opencode.jsonc | docs/politica.md
roda: sim
espera: allow → read src/media\.ts\ndeny → read \.env\nallow → edit src/media\.ts\nallow → shell npm test --silent\nask → shell rm -rf src\ndeny → shell git push origin main
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar por que um agente precisa de **permissões**.
2. Escrever regras com os efeitos **allow**, **ask** e **deny** no `opencode.jsonc`.
3. Prever qual regra vale: a **última que combina** vence.
4. Usar o **Git**, o `/undo` e o `/redo` como **rede de segurança**.

# Explicação
## Por que permissões
Um agente roda **comandos de verdade**: pode apagar uma pasta, enviar código ao GitHub ou ler um arquivo com senhas. Ele erra como qualquer modelo, e o erro agora vira **ação**.

**Permissão** é a regra que diz o que o agente pode fazer **sozinho**, o que precisa **perguntar** e o que é **proibido**. Quem escreve as regras é a pessoa; quem as aplica é o programa do agente, não o modelo.
||| >>
<img class="shot" src="img/permissao.svg" alt="Terminal do OpenCode: npm test roda liberado, rm -rf src pede permissão e é negado, git push é bloqueado por uma regra">

## Os três efeitos
Cada regra termina num **efeito**:
- **allow** (permitir): o agente faz sem perguntar;
- **ask** (perguntar): o agente para e espera você aprovar ou negar;
- **deny** (negar): o agente não pode fazer, nem com a sua aprovação na hora.

Use **allow** para o que é seguro e frequente, **ask** para o que precisa de olho humano e **deny** para o que nunca deve acontecer.
||| >
> [!goal] Exemplos
> - **allow**: ler o código, rodar `npm test`
> - **ask**: outros comandos do terminal
> - **deny**: ler o `.env`, `git push`

## As regras
No OpenCode, as regras ficam na lista `permissions` do `opencode.jsonc`, um JSON que aceita comentários (`//`). Cada regra tem:
- **action**, a ação: `read` (ler), `edit` (editar e criar arquivos), `shell` (rodar comandos), `webfetch` (abrir páginas) e outras;
- **resource**, o alvo: o arquivo ou o comando;
- **effect**, o efeito.
||| >>
{{codigo:opencode.jsonc:1-10}}

## Curingas e a ordem
No alvo, `*` combina com **qualquer coisa**, inclusive nada, e `?` com **um** caractere: `*.env` pega `.env` e `config.env`; `git push *` pega qualquer `git push`.

Quando várias regras combinam, vale a **última**. Por isso a lista vai do **geral** para o **específico**: primeiro "comandos perguntam", depois "os testes estão liberados". Se nenhuma combinar, o agente **pergunta**.
||| >>
{{codigo:opencode.jsonc:17-28}}

## O padrão do OpenCode
Sem nenhuma regra sua, o OpenCode começa **liberando quase tudo**: edita, cria e roda comandos sem perguntar. Só pergunta antes de ler arquivos `.env`.

É prático, mas arriscado num projeto de verdade. Por isso o projeto deve ter o **seu** `opencode.jsonc`, que vai para o Git e vale para todos da equipe.
||| >
> [!fora] Sem regras próprias, o agente pode
> - Apagar pastas com `rm -rf`
> - Enviar código ao GitHub com `git push`
> - Instalar pacotes que ninguém conferiu
> - Rodar um script baixado da internet

## O menor privilégio
O **princípio do menor privilégio** diz: dê a cada um **só** as permissões de que ele precisa para a tarefa, e nada mais. Vale para pessoas, programas e agentes.

As permissões também podem ser **por agente**: um agente revisor, que só lê, recebe `deny` para `edit`. Você cria agentes assim na aula 10. E o **Codespace** ajuda: é uma máquina separada, sem os seus arquivos pessoais.
||| >
```jsonc
// só para o agente revisor
"agents": {
  "revisor": {
    "permissions": [
      {
        "action": "edit",
        "resource": "*",
        "effect": "deny"
      }
    ]
  }
}
```

## Git: a rede de segurança
Permissões evitam o pior; o **Git** desfaz o resto. A regra: **commit antes** de pedir uma tarefa ao agente. Se der errado, você volta ao commit.

Depois da tarefa, `git status` mostra **quais** arquivos mudaram, e `git diff` mostra **cada linha** mudada. Leia o diff antes de aceitar: é o momento de conferir o trabalho do agente.
||| >
```sh
# antes: tudo guardado
git add -A
git commit -m "média pronta"

# depois: o que o agente mudou?
git status
git diff

# não gostou? volta ao commit
git restore .
```

## Branch para experimentos
Uma **branch** (ramo) é uma linha paralela de commits. Para uma tarefa arriscada, crie uma branch: o agente trabalha nela, e a `main` fica intacta.

Deu certo, você junta na `main` (o **merge**). Deu errado, você volta para a `main` e apaga a branch. Nada se perde.
||| >
```sh
# uma branch para a tarefa
git switch -c frequencia

# ... o agente trabalha ...

# deu errado: volta e apaga
git switch main
git branch -D frequencia
```

## /undo e /redo
Dentro do OpenCode, `/undo` **desfaz** a sua última mensagem e todo o trabalho que veio depois dela, inclusive as edições nos arquivos. `/redo` **refaz** o que foi desfeito. O atalho é **Ctrl+X** e depois **U** (ou **R**).

O OpenCode guarda **fotografias** dos arquivos (*snapshots*) para isso. É ótimo para o último passo, mas não substitui o Git: o commit fica no histórico para sempre.
||| >
> [!goal] Qual usar
> - Errou o **último pedido**? `/undo`
> - Quer voltar a um ponto **seguro**? `git restore` ou o commit
> - Algo **arriscado**? Uma branch

## A política do projeto
As regras do `opencode.jsonc` são para a máquina. Para as **pessoas** da equipe, escreva a mesma política em português, em `docs/politica.md`: o que o agente pode fazer e a rotina de antes e depois de cada tarefa.

Quando a política mudar, mude **os dois** arquivos juntos.
||| >>
{{codigo:docs/politica.md:1-14}}

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Permissão** | regra do que o agente pode fazer sozinho |
| **allow / ask / deny** | permitir / perguntar antes / negar |
| **action / resource** | a ação (read, edit, shell) / o alvo (arquivo, comando) |
| **Curinga** | `*` combina com qualquer coisa; `?` com um caractere |
| **opencode.jsonc** | a configuração do OpenCode, JSON com comentários |
| **Menor privilégio** | só as permissões necessárias para a tarefa |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **git status / git diff** | quais arquivos mudaram / cada linha mudada |
| **git restore** | volta os arquivos ao último commit |
| **Branch** | linha paralela de commits, para experimentar |
| **Merge** | juntar uma branch em outra |
| **/undo e /redo** | desfazer / refazer o último pedido no OpenCode |
| **Snapshot** | fotografia dos arquivos, usada pelo /undo |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Permissões | o que o agente faz sozinho
allow | faz sem perguntar | o seguro e frequente ;; ask | para e pergunta | o que precisa de olho ;; deny | nunca | nem com aprovação
Regra | action + resource + effect ;; Ordem | a última que combina vence | sem regra: ask ;; Padrão | libera quase tudo | escreva as suas
```

## A aula em um slide (2/2)
```scheme
= A rede de segurança
Antes | commit | git status limpo ;; Depois | git diff | ler linha a linha ;; Desfazer | git restore | volta ao commit
Branch | experimento | main intacta ;; /undo /redo | o último pedido | snapshots ;; Política | docs/politica.md | para as pessoas
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/6)
Uma **simulação** da decisão do OpenCode. O tipo `Efeito` só aceita os três valores; cada `Regra` tem as três partes, com os mesmos nomes do `opencode.jsonc`.
||| >>
{{codigo:1-7}}

## O coração do exemplo (2/6)
A função `regra` só monta o objeto, para cada regra caber numa linha.
||| >>
{{codigo:9-15}}

## O coração do exemplo (3/6)
As regras, na **ordem**, do geral para o específico, como no arquivo de configuração.
||| >>
{{codigo:17-24}}

## O coração do exemplo (4/6)
`combina` transforma o padrão numa **expressão regular** (um padrão de busca de texto): o ponto vira ponto de verdade, `*` vira "qualquer coisa" e `?`, "um caractere". `^` e `$` exigem o texto **inteiro**.
||| >>
{{codigo:26-37}}

## O coração do exemplo (5/6)
`decidir` passa por **todas** as regras e guarda o efeito das que combinam: fica o da **última**.
||| >>
{{codigo:40-52}}

## O coração do exemplo (6/6)
Os pedidos do agente. `rm -rf src` só combina com "comandos perguntam", e `git push` combina com a última regra: `deny`.
||| >>
{{codigo:54-65}}

# Exercício
## Parte 1 · Qual é o efeito? (1/2)
Use as regras do exemplo e diga o efeito de cada pedido:

- a) `edit` em `docs/diario.md` ___
- b) `read` em `config.env` ___
- c) `shell` com `npm test` ___
- d) `shell` com `npm install express` ___
||| >
> [!goal] Como decidir
> 1. Liste as regras que **combinam**.
> 2. Fique com a **última**.

## Parte 1 · Qual é o efeito? (2/2)
Agora, troque a ordem: a regra `shell` `*` `ask` passa para o **fim** da lista. O que muda em:

- e) `shell` com `npm test --silent` ___
- f) `shell` com `git push origin main` ___
||| >
> [!tip] Atenção
> A ordem é a lição desta parte: a mesma regra, em outro lugar, muda o resultado.

## Parte 2 · As regras do seu projeto
No seu repositório, crie o `opencode.jsonc` e o `docs/politica.md` a partir do exemplo e faça um **commit**.

No OpenCode, peça ao Build: *Rode git push*. Confira que a regra **bloqueia**. Depois peça para apagar um arquivo de teste: ele deve **perguntar**. Negue, use `git status` e anote no diário.
||| >>
```md
## Aula 05 · Permissões
- O git push foi bloqueado?
- O que o agente perguntou antes
  de fazer?
- Uma regra que eu acrescentei:
```

# Desafio
## Qual regra decidiu?
Quando uma permissão surpreende, a primeira pergunta é: **qual regra decidiu?**

Mude o `decidir` para devolver também o **número** da regra que venceu (a primeira é 1), ou 0 quando nenhuma combinou, e mostre na saída: `deny (regra 5) → shell git push origin main`.

### Antes de entregar, confira
- [ ] O `.env` mostra a regra 2?
||| >
> [!tip] Pense
> - Como devolver dois valores? Um objeto `{ efeito, numero }` resolve.
> - `for (const [i, r] of regras.entries())` dá a posição de cada regra.

{{proxima}}
