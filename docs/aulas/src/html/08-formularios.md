---
aula: 8
titulo: Formulários com form, label e input
sub: Pedir dados a quem visita a página: o formulário, os campos de texto, os rótulos e o botão de enviar.
exemplo: inscricao.html
roda: sim
tela: 480x290
espera: Torneio de xadrez\s+Preencha para se inscrever\.\s+Nome completo\s+Turma\s+Inscrever
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar para que serve um **formulário** e para onde vão os dados.
2. Criar campos com `<input>` e o atributo `name`.
3. Ligar o **rótulo** ao campo com `label for` e `id`.
4. Enviar o formulário com um **botão**.

# Explicação
## O que é um formulário
O **formulário** é a parte da página em que a pessoa **digita ou escolhe** dados: login, cadastro, busca, pesquisa de opinião.

Ao enviar, o navegador manda os dados para um **servidor**, que os guarda ou responde.

```scheme
Página | a pessoa preenche -> Navegador | envia `nome=Ana&turma=1A` -> Servidor | um programa recebe e guarda -> Resposta | "Inscrição feita!"
```

> [!note] Front-end e back-end
> O HTML é o **front-end** (o que roda no navegador). O programa do servidor é o **back-end**: PHP, Python, Node…

## O elemento form
O `<form>` **agrupa** os campos que serão enviados juntos:

```html
<form action="/inscricao"
      method="post">
  … campos e botão …
</form>
```
|||
- `action`: **para onde** os dados vão (o endereço do programa no servidor). Sem `action`, vão para a própria página.
- `method`: **como** vão: `get` (no endereço, visível) ou `post` (escondidos, no corpo da mensagem).

> [!tip] get ou post?
> `get` para **buscas** (o endereço pode ser salvo). `post` para **cadastros e senhas**.

## O campo: input {.compact}
O `<input>` é uma **tag vazia** que cria um campo. O `type="text"` faz uma caixa de texto de uma linha:

```html
<input type="text"
       id="nome" name="nome">
```

> [!goal] Sem name, não vai
> Campo **sem `name`** não é enviado: o servidor não sabe como chamar aquele dado.
|||
| Atributo | Para que serve |
|---|---|
| `type` | o **tipo** do campo (próxima aula: vários) |
| `name` | o **nome do dado** enviado: `nome=Ana` |
| `id` | o nome único, para o `label` achar o campo |
| `placeholder` | dica dentro do campo, que some ao digitar |

## O rótulo: label
O `<label>` é o **rótulo**: o texto que diz o que vai no campo. O `for` do label é o `id` do campo:

```html small
<label for="nome">Nome completo</label>
<input type="text" id="nome" name="nome">
```
||| <<
Com a ligação certa:

- tocar no **rótulo** coloca o cursor no campo (bom no celular);
- o **leitor de tela** diz "Nome completo, campo de texto".

> [!tip] placeholder não é rótulo
> A dica some quando a pessoa começa a digitar. O `label` fica sempre à vista.

## O botão de enviar
O `<button type="submit">` **envia** o formulário. O texto do botão diz a ação:

```html
<button type="submit">
  Inscrever
</button>
```

Apertar **Enter** num campo também envia.

> [!goal] Teste o envio
> Antes de enviar, o navegador **confere** o formulário. Na aula 11, você vai exigir campos preenchidos.
|||
> [!note] No vsx
> O vsx não tem servidor. Ao tocar em **Inscrever**, o formulário é enviado para a própria página, que **recarrega** com os campos vazios. Os dados não ficam guardados: para isso é preciso um back-end.

## Organizar os campos
`label` e `input` são elementos **em linha**: ficam lado a lado. Para um campo por linha, use um `<p>` para cada par e um `<br>` entre rótulo e campo:

```html small
<p>
  <label
    for="turma">Turma</label><br>
  <input type="text" id="turma"
    name="turma"
         placeholder="Ex.: 1A">
</p>
```
||| <
> [!tip] Outro jeito de ligar
> O campo pode ficar **dentro** do label, sem `for` nem `id`:
> `<label>Turma <input name="turma"></label>`

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Formulário** (`form`) | parte da página que pede dados e os envia |
| **Servidor** / **back-end** | computador e programa que recebem os dados |
| **Front-end** | o que roda no navegador: HTML, CSS e JavaScript |
| `action` / `method` | para onde os dados vão / como vão (`get` ou `post`) |
| `input` | um campo; o `type` diz qual |
| `name` | nome do dado enviado; sem ele, o campo não vai |
| `label` | rótulo do campo; `for` = `id` do campo |
| `placeholder` | dica dentro do campo, que some ao digitar |
| **Enviar** (submit) | mandar os dados do formulário |

# Resumo esquematizado
## A aula em um slide
```scheme
= `<form>` | junta os campos e envia ao servidor
`action` e `method` | para onde e como | `get` busca · `post` cadastro ;; `input` | o campo | `type`, `name`, `id` ;; `label` | o rótulo | `for` = `id` do campo
Botão | `<button type="submit">` | ou Enter num campo ;; No vsx | envia e recarrega | sem servidor, nada fica guardado ;; Cuidado | sem `name`, não vai | placeholder não é rótulo
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Toque em **Turma**, o rótulo: o cursor vai para o campo. Depois, preencha e toque em **Inscrever**.
|||
{{tela}}

## O coração do exemplo (1/3)
{{codigo:14-24}}
||| <
`form` junta os campos que serão enviados.

`label` é o nome do campo. O `for` dele é o `id` do `input`: tocar no nome põe o cursor no campo.

## O coração do exemplo (2/3)
{{codigo:25-31}}
||| <
`placeholder` é a dica que aparece dentro do campo vazio.

`name` é o nome com que o dado é enviado.

## O coração do exemplo (3/3)
{{codigo:32-36}}
||| <
O `button` com `type="submit"` **envia** o formulário.

# Exercício
## Parte 1 · Ache os erros
```html small
<form>
  <label for="email">E-mail</label>
  <input type="text" id="mail">

  <label>Senha</label>
  <input type="text" name="senha">

  <button>Entrar</p>
</form>
```
||| <
- a) o que impede o rótulo E-mail de achar o campo? ___
- b) o campo de e-mail será enviado? Por quê? ___
- c) o que falta no rótulo Senha? ___
- d) o que está errado no botão? ___

## Parte 2 · Fale conosco
Crie `contato.html` com um formulário de contato:

1. campos **Nome**, **E-mail** e **Assunto**, cada um com `label` ligado pelo `for`;
2. todos com `name`, e um `placeholder` no Assunto;
3. um botão **Enviar mensagem**;
4. `method="post"` no `form`.
|||
> [!tip] Confira
> Toque em cada rótulo: o cursor tem de ir para o campo certo.

# Desafio
## Busca com get
Crie `busca.html` com um formulário de **busca** que manda a pessoa para o Google:

1. `method="get"` e `target="_blank"`;
2. no `action`, o endereço da busca:
   `https://www.google.com/search`
3. um campo `name="q"` (o nome que o Google espera) com o rótulo **Buscar**;
4. um botão **Pesquisar**.
|||
> [!goal] O que observar
> Depois de enviar, veja o endereço da aba: `…/search?q=` + o que você digitou. É o `get` em ação.

> [!tip] target no form
> Como no link, `target="_blank"` abre a resposta numa aba nova. Sem ele, o Google recusaria aparecer dentro do vsx.

{{proxima}}
