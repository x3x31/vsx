---
aula: 17
titulo: Automação · ganchos e CI
sub: Verificações que não dependem de lembrar: um gancho de plugin que pede os testes quando o agente para, e um CI no GitHub Actions que protege a main.
exemplo: automacao.ts | .opencode/plugins/testes.ts | .github/workflows/testes.yml | package.json
roda: sim
espera: tarefa: pede testes\nresposta: não pede\ntarefa: pede testes\nresposta: não pede\ntarefa: limite\nCI ✔ instalar\nCI ✔ tipos\nCI ✘ testes\nCI parou: sem merge
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar por que **automatizar** as verificações.
2. Usar um **gancho** de plugin que reage quando o agente para.
3. Criar um **CI** no GitHub Actions que roda tipos e testes a cada push.
4. **Proteger** a main: merge só com o CI aprovado, e os cuidados com o CI.

# Explicação
## Lembrar não funciona
*Rode os testes antes de terminar* está no AGENTS.md (aula 3). Mesmo assim, às vezes o agente esquece. E você também: com pressa, faz o push sem rodar nada.

Um **pedido** não é uma **garantia**. Automação é o computador conferir **sempre**, sem depender de alguém lembrar.
||| >>
<img class="shot" src="img/automacao.svg" alt="No seu computador, quando o agente termina a tarefa, o gancho experimental.idle acorda o plugin, que pede rode npm test, até 2 vezes; o agente roda e corrige. No GitHub, a cada push ou PR, o GitHub Actions instala, confere os tipos e roda os testes: se passar, pode o merge; se falhar, o merge fica bloqueado">

## Duas camadas
- **Gancho**, no seu computador: rápido, pega o erro **antes** do commit, enquanto o agente ainda está trabalhando;
- **CI**, no GitHub: um computador **limpo** confere **todo** push e pull request, de qualquer pessoa ou agente. É a **garantia**.

Um não substitui o outro: o gancho economiza tempo; o CI protege a main.
||| >
> [!goal] O que conferir
> - Os **tipos** (`tsc`, aula 8)
> - Os **testes** (`npm test`, aula 8)
> - Depois: formato, auditoria, segurança (aula 9)

## Ganchos de plugin
Um **gancho** (*hook*) é um código que roda num **momento** do trabalho do agente. No OpenCode, um plugin (aula 12) registra ganchos no `setup`, com o `hook` de cada parte: `ctx.session.hook`, para a sessão.

O gancho **`experimental.idle`** roda quando a sessão termina o trabalho e vai ficar **parada**, esperando você.
||| >>
{{codigo:.opencode/plugins/testes.ts:35-43}}

> [!fora] Experimental
> O nome e o formato ainda podem mudar. Confira a documentação antes de usar.

## O gancho por dentro (1/3)
`aoParar` recebe o **evento**: o `sessionID` e o trabalho que ainda roda em segundo plano (`background`).

Se um **subagente** da sessão ainda trabalha (aula 10), não é hora: `return` sai sem fazer nada.
||| >>
{{codigo:.opencode/plugins/testes.ts:13-21}}

## O gancho por dentro (2/3)
`ctx.session.synthetic` põe uma **mensagem** na sessão, como se fosse um pedido: *Rode npm test...*. O agente acorda e trabalha de novo.

O plugin anota o pedido: um a mais em `pedidos` e a sessão em `pendentes`.
||| >>
{{codigo:.opencode/plugins/testes.ts:24-33}}

## O gancho por dentro (3/3) · O laço
Cuidado: quando o agente termina de rodar os testes, ele **para de novo**, e o gancho roda **outra vez**. Sem cuidado, ele pede os testes para sempre: um **laço infinito**, gastando tokens.
- `pendentes`: a parada que é a **resposta** ao nosso pedido não gera outro pedido;
- `LIMITE`: no máximo **2** pedidos por sessão.
||| >>
{{codigo:.opencode/plugins/testes.ts:6-11}}
{{codigo:.opencode/plugins/testes.ts:22-25}}

## Gancho não é permissão
O gancho **pede**; não **garante**. O agente pode responder *não consegui rodar*. Para **impedir** algo, como ler o `.env`, use as **permissões** (aula 5), com `deny`.

E o gancho roda **no seu computador**, com os seus poderes, como toda ferramenta (aula 12): só use plugins que você leu.
||| >
> [!tip] Cada coisa no seu lugar
> - **Permissão**: impede ou pergunta
> - **Gancho**: lembra e pede
> - **CI**: confere tudo, sempre

## Integração contínua
**CI** (*Continuous Integration*, integração contínua) é conferir **cada** mudança assim que ela chega ao repositório: um servidor **limpo** baixa o código, instala e roda as verificações.

No GitHub, o CI é o **GitHub Actions**: cada arquivo YAML em `.github/workflows/` é um **workflow** (fluxo de trabalho). O resultado aparece no commit e no pull request: ✔ ou ✘.
||| >
> [!goal] Por que um servidor limpo
> No seu computador, *funciona*: há um arquivo esquecido, uma versão diferente, uma variável de ambiente. O CI mostra se funciona **para qualquer um**.

## O workflow (1/3)
O **nome** do workflow e **on**: **quando** ele roda. Aqui, a cada push na main e a cada pull request, para qualquer branch.
||| >>
{{codigo:.github/workflows/testes.yml:1-7}}

## O workflow (2/3)
- **permissions**: o que o workflow pode fazer no repositório. Só **ler** o código: menor privilégio (aula 5);
- **jobs**: os trabalhos. Aqui, um só, `testes`, num computador Ubuntu (`runs-on`).
||| >>
{{codigo:.github/workflows/testes.yml:9-15}}

## O workflow (3/3)
Os **passos** (`steps`), em ordem; o primeiro que falha **para** o job:
1. `checkout`: baixa o código;
2. `setup-node`: instala o Node 22;
3. `npm ci`: instala **exatamente** as versões do `package-lock.json`;
4. `tsc --noEmit`: confere os tipos, sem gerar arquivos;
5. `npm test`: roda os testes.
||| >>
{{codigo:.github/workflows/testes.yml:16-24}}

## Proteger a main
No GitHub, em **Settings › Rules**, crie uma regra para a main: **exigir que o CI passe** antes do merge, e exigir **pull request**.

Assim, nem você, nem um colega, nem um agente põe código **quebrado** na main. O ✘ bloqueia o botão de merge.
||| >
> [!fora] Cuidados com o CI
> - Segredos só em **Settings › Secrets**, nunca no YAML
> - Não dê `contents: write` sem precisar
> - Actions de terceiros: só as conhecidas, com versão fixa (`@v5`)
> - Não imprima segredos no log

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Gancho (hook)** | código que roda num momento do trabalho |
| **experimental.idle** | gancho: a sessão vai ficar parada |
| **synthetic** | mensagem posta na sessão pelo plugin |
| **Laço infinito** | repetição que nunca termina |
| **pendentes** | sessões que esperam a resposta do pedido |
| **Experimental** | pode mudar em versões futuras |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **CI** | integração contínua: conferir cada mudança |
| **GitHub Actions** | o CI do GitHub |
| **Workflow** | o arquivo YAML com o que rodar e quando |
| **Job / step** | um trabalho / um passo dele |
| **npm ci** | instala exatamente o package-lock |
| **Regra da branch** | o merge na main só com o CI ✔ |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= O gancho
Por quê | pedido não é garantia | o computador confere ;; Plugin | ctx.session.hook | experimental.idle ;; Ação | synthetic | rode npm test
Laço | a resposta também para | pendentes + LIMITE ;; Subagente | ainda trabalha | espere ;; Limite | só pede | impedir: permissões
```

## A aula em um slide (2/2)
```scheme
= O CI
CI | servidor limpo | cada push e PR ;; Workflow | .github/workflows | on, permissions, jobs ;; Passos | checkout, setup-node | npm ci, tsc, npm test
Primeiro ✘ | para tudo | o resto não roda ;; Main | Settings › Rules | merge só com ✔ ;; Cuidados | segredos fora do YAML | só leitura
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/5)
Uma **simulação** das duas camadas. Primeiro, as vezes que a sessão parou: depois de uma **tarefa** sua ou depois da **resposta** ao pedido do plugin.
||| >>
{{codigo:8-15}}

## O coração do exemplo (2/5)
A mesma lógica do plugin. Primeiro: se a parada é a **resposta** ao pedido, não pede, e a sessão deixa de estar pendente.
||| >>
{{codigo:17-26}}

## O coração do exemplo (3/5)
Chegou ao **limite**? Não pede. Senão, pede e marca como pendente.

Veja na saída: a terceira tarefa já não pede.
||| >>
{{codigo:27-34}}

## O coração do exemplo (4/5)
O **CI**: cada passo e se ele passou. Aqui, os testes falham.
||| >>
{{codigo:36-42}}

## O coração do exemplo (5/5)
Os passos rodam **em ordem**. No primeiro ✘, o `break` para tudo: o passo *publicar* **não roda**, e o merge fica bloqueado.
||| >>
{{codigo:43-50}}

# Exercício
## Parte 1 · Gancho ou CI? (1/2)
Responda:

- a) Um colega faz push sem rodar os testes. O que o pega: o gancho ou o CI? ___
- b) Sem `pendentes`, o que aconteceria depois do primeiro pedido? ___
- c) Com `LIMITE` 0, o que o plugin faz? ___
||| >
> [!goal] Lembre
> O gancho roda no computador de **quem** usa o OpenCode com o plugin.

## Parte 1 · Gancho ou CI? (2/2)
Continue:

- d) Por que `npm ci`, e não `npm install`, no CI? ___
- e) No exemplo, o passo *tipos* falhou. Os testes rodam? ___
- f) Por que o workflow tem `contents: read`? ___
||| >
> [!tip] Atenção
> Em **e)**, os passos rodam em **ordem**.

## Parte 2 · O CI do seu projeto
No seu repositório, crie o workflow do exemplo, na mesma pasta, e faça o commit e o push. Na aba **Actions** do GitHub, acompanhe o resultado.

Depois, quebre um teste de propósito, faça um pull request e veja o ✘. Crie a regra da main e confira que o merge fica bloqueado. Anote no diário.
||| >>
```md
## Aula 17 · CI
- O workflow passou na 1ª vez?
- Quanto tempo levou?
- Com o teste quebrado, o
  merge ficou bloqueado?
```

# Desafio
## Auditoria no CI
Acrescente ao CI um passo de **auditoria** das dependências (aula 8), **antes** dos testes: `npm audit --audit-level=high` falha se houver uma falha de segurança grave.

No exemplo do vsx, acrescente o passo e mostre, no fim, os passos que **não rodaram**.

### Antes de entregar, confira
- [ ] A ordem dos passos faz sentido?
||| >
> [!tip] Pense
> - Por que auditar **antes** dos testes?
> - Como saber, depois do `break`, quais passos sobraram?
> - `--audit-level=high`: o que acontece com falhas leves?

{{proxima}}
