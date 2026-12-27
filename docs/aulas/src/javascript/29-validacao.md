---
aula: 29
titulo: Validação de formulários
sub: Conferir o que foi digitado antes de aceitar, mostrando ao lado de cada campo o que está errado.
exemplo: index.html | app.js | estilo.css
roda: sim
tela: 480x430
acoes: #nome=Rafa; #email=rafa@email; #idade=11; #form button
espera: Nome\s+E-mail\s+E-mail inválido\s+Idade\s+Só de 12 a 18 anos\s+Cadastrar\s+Confira os campos
estilo: #nome border-top-color rgb(10, 122, 61); #email border-top-color rgb(176, 0, 32); #idade border-top-color rgb(176, 0, 32)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **validar** e por que fazer isso no navegador.
2. Usar os atributos de validação do HTML: `required`, `minlength`, `type`, `min` e `max`.
3. Escrever as **regras** de validação no JavaScript, com mensagens próprias.
4. Mostrar o erro ao lado do campo e só aceitar quando tudo estiver certo.

# Explicação
## O que é validar
**Validar** é conferir se os dados digitados seguem as regras **antes** de aceitar: nome não vazio, e-mail com `@`, idade dentro da faixa.

No navegador, a validação dá a resposta **na hora**, sem esperar o servidor.

Mas ela **não substitui** a do servidor: quem sabe programar consegue enviar dados sem passar pela página. O servidor sempre confere de novo.
||| >
```term
a pessoa aperta Cadastrar
  → submit
  → preventDefault: segura
  → confere cada campo
     ├─ algum errado?
     │    mostra o erro
     │    ao lado do campo
     └─ tudo certo?
          aceita e avisa
```

## Validação do próprio HTML
O HTML já valida sozinho com **atributos** nos campos:

- **`required`**: obrigatório;
- **`minlength`** / **`maxlength`**: mínimo e máximo de letras;
- **`type="email"`** e **`type="number"`**: o formato;
- **`min`** / **`max`**: a faixa do número.

Com um campo errado, o navegador **não envia** e mostra um balão com a mensagem dele.
||| >
```html
<form>
  <input required minlength="3">
  <input type="email" required>
  <input type="number"
         min="12" max="18">
  <button>Cadastrar</button>
</form>
```

## novalidate: as mensagens são suas
O balão do navegador muda de navegador para navegador, e nem sempre é claro.

O atributo **`novalidate`** no `<form>` desliga o balão. Aí o **JavaScript** confere e mostra as mensagens **do seu jeito**, ao lado de cada campo.

Os atributos continuam úteis: `type="email"` abre o teclado com `@` no celular.
||| >
```html
<form id="form" novalidate>
  <label for="nome">Nome</label>
  <input id="nome">
  <small id="e-nome"></small>
  <button>Cadastrar</button>
</form>
<!-- o small mostra o erro -->
```

## Uma regra, uma função
Cada regra vira uma **função** que recebe o valor e devolve a **mensagem de erro**, ou um texto vazio (`""`) quando está certo.

Assim, cada regra fica pequena e fácil de testar, e a mesma função serve para vários formulários.
||| >
```javascript
function erroSenha(v) {
  if (v.length < 6) {
    return "Mínimo de 6 letras";
  }
  if (!/[0-9]/.test(v)) {
    return "Precisa de um número";
  }
  return "";
}
```

## Expressões regulares, o básico
O `/[0-9]/` do slide anterior é uma **expressão regular**: um **padrão** de texto, escrito entre barras.

**`padrao.test(texto)`** responde se o texto tem o padrão.

| Padrão | Combina com |
|---|---|
| `/[0-9]/` | qualquer dígito |
| `/[A-Z]/` | uma letra maiúscula |
| `/^\d{5}-\d{3}$/` | um CEP: 5 dígitos, hífen, 3 dígitos |
|||
> [!tip] Não precisa decorar
> Expressões regulares são um assunto próprio. Aqui, basta saber ler as mais comuns e usar o `test`.

> [!note] Os sinais
> `\d` é um dígito; `{5}` é "5 vezes"; `^` e `$` são o começo e o fim do texto.

## Números: Number e isNaN
O `value` de um campo é sempre **texto**. Para conferir uma faixa, transforme com `Number`.

Se o texto não é um número, `Number` devolve **`NaN`** (Not a Number, "não é um número"). **`isNaN(n)`** responde se deu `NaN`.

Atenção: `Number("")` dá `0`. Confira o vazio antes.
||| >
```javascript
console.log(Number("15"));    // 15
console.log(Number("abc"));   // NaN
console.log(Number(""));      // 0

const n = Number("abc");
console.log(isNaN(n));        // true
```

## Mostrar o erro e juntar tudo
Uma função **`marcar`** aplica a regra ao campo, escreve a mensagem no `small` e pinta a borda com as classes `erro` ou `certo`.

No `submit`, **todos** os campos são conferidos, para a pessoa ver todos os erros de uma vez. Só com todos certos o cadastro é aceito.
||| >>
```javascript
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const a = marcar("nome", erroNome);
  const b = marcar("email", erroEmail);
  if (a && b) {
    aviso.textContent = "Enviado!";
  }
});
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Validar** | conferir se os dados seguem as regras antes de aceitar |
| **required / minlength** | obrigatório / mínimo de letras, no HTML |
| **novalidate** | desliga o balão do navegador; o JavaScript confere |
| **Regra** | função que devolve a mensagem de erro, ou `""` |
| **Expressão regular** | um padrão de texto entre barras: `/[0-9]/` |
| **test** | responde se o texto tem o padrão |
| **NaN / isNaN** | "não é um número" / pergunta se deu `NaN` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Validar no navegador | resposta na hora
HTML | `required` · `minlength` · `type` · `min` · `max` | valida sozinho ;; Mensagens próprias | `novalidate` no form | o JS confere ;; Servidor | confere de novo | sempre
= O caminho | regra, marcar, aceitar
Regra | função que devolve o erro | `""` = certo ;; Marcar | mensagem no `small` | borda `erro` ou `certo` ;; Aceitar | só com todos certos | `a && b && c`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
`Number("")` é 0 | o vazio passa por número | confira o vazio antes ;; Parar no primeiro erro | a pessoa conserta um por vez | confira todos ;; Só validar no navegador | dá para enviar sem a página | o servidor confere
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Preencha Rafa, rafa@email e 11, e toque em Cadastrar, como na foto. Depois, conserte os campos.
|||
{{tela}}

## O coração do exemplo (1/5)
O `novalidate` desliga o balão do navegador. Cada campo tem um `label` e um `small` para o erro.
||| >>
{{codigo:10-21}}

## O coração do exemplo (2/5)
Cada regra devolve a mensagem de erro, ou `""`. O e-mail precisa ter `@` e ponto.
||| >>
{{codigo:app.js:9-20}}

## O coração do exemplo (3/5)
A idade confere primeiro se é um número e, depois, a faixa de 12 a 18.
||| >>
{{codigo:app.js:21-30}}

## O coração do exemplo (4/5)
`marcar` aplica a regra ao valor, escreve o erro no `small` do campo e pinta a borda. Devolve `true` se o campo está certo.
||| >>
{{codigo:app.js:32-42}}

## O coração do exemplo (5/5)
No `submit`, os três campos são conferidos, e a mensagem final depende de todos estarem certos.
||| >>
{{codigo:app.js:44-52}}

# Exercício
## Parte 1 · Passa ou não passa?
Com as regras do exemplo (nome com 3 letras ou mais, e-mail com `@` e ponto, idade de 12 a 18), diga se cada valor passa e, se não, a mensagem.

- a) nome `"Bia"` ___
- b) nome `"  Al  "` (com espaços) ___
- c) e-mail `"bia@escola.br"` ___
- d) e-mail `"bia.escola.br"` ___
- e) idade `""` ___
- f) idade `"19"` ___

> [!tip] Dica
> Lembre do `trim` antes da regra e de que `Number("")` dá 0.

## Parte 2 · Troca de senha
Crie no vsx um formulário com `novalidate` e dois campos: **senha** e **repetir senha**.

1. A senha precisa de 8 letras ou mais e de pelo menos um número.
2. As duas precisam ser iguais.
3. Cada campo mostra a sua mensagem embaixo; com tudo certo, aparece "Senha trocada!".
||| >
```term
Senha
Precisa de um número
Repetir senha
As senhas não são iguais
Trocar
Confira os campos
```
<p class="muted">Com "abcdefgh" e "abc".</p>

# Desafio
## Inscrição com CEP e telefone
Crie um formulário com **nome**, **CEP** e **telefone**, com `novalidate`.

- CEP no formato `00000-000`, conferido com a expressão regular do slide.
- Telefone com 10 ou 11 dígitos: antes de contar, tire o que não é dígito com `v.replace(/\D/g, "")` (`\D` é o que **não** é dígito, e o `g` troca todos).
- Só aceite com tudo certo.

### Antes de entregar, confira
- [ ] Cada regra é uma função?
- [ ] Testei com valores certos e errados?
||| <
```term
CEP: 00000-000
Telefone inválido
Confira os campos
```

{{proxima}}
