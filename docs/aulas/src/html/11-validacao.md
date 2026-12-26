---
aula: 11
titulo: Validação de formulários
sub: required, minlength, maxlength, min, max, pattern e os tipos de campo fazem o navegador conferir os dados antes de enviar.
exemplo: biblioteca.html
roda: sim
tela: 500x300
espera: Cartão da biblioteca\s+Nome\s+Matrícula\s+E-mail\s+Idade\s+Pedir cartão
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **validar** um formulário e por que fazer.
2. Exigir campos com `required`.
3. Limitar o **tamanho** do texto e o **valor** dos números.
4. Exigir um **formato** com `pattern` e explicar o erro com `title`.

# Explicação
## O que é validar
**Validar** é conferir se os dados estão **certos antes de enviar**: campo vazio, e-mail sem @, idade negativa.

No HTML5, o próprio **navegador** confere. Se algo estiver errado, ele **não envia**, marca o campo e mostra uma mensagem, como *Preencha este campo*.
|||
```scheme
Toca em Enviar
v
O navegador confere cada campo
v
# Tudo certo?
Sim | envia ;; Não | não envia e aponta o 1º erro
```

## Campo obrigatório: required
`required` (exigido) é um **atributo booleano**: o campo não pode ficar **vazio**.

```html small
<input id="nome" name="nome" required>
```
||| <<
Funciona em `input`, `select` e `textarea`.

- No `select`, a primeira opção precisa ter `value=""` (o "Escolha…") para contar como vazio.
- Num grupo de `radio`, basta `required` em **um** deles.

> [!tip] Avise quem preenche
> Marque os obrigatórios no rótulo, como **Nome \***, e diga no topo: "\* obrigatório".

## Tamanho do texto: minlength e maxlength
```html small
<input id="nome" name="nome" required
       minlength="3" maxlength="60">
```
||| <
| Atributo | Faz |
|---|---|
| `minlength` | exige **pelo menos** N letras |
| `maxlength` | **não deixa** digitar mais de N |

> [!note] Diferença
> `maxlength` **impede** de digitar a mais. `minlength` deixa digitar e **reclama** ao enviar.

## Valor dos números: min, max e step
Em `number`, `range`, `date` e `time`, os limites também **validam**:

```html small
<input type="number" id="idade"
  name="idade"
       min="10" max="99">
```
|||
- Idade **5**: o navegador recusa (menor que 10).
- Em `date`: `min="2025-01-01"` não aceita data antes disso.
- `step="0.5"` recusa 7,3, mas aceita 7,5.

## Tipos que validam sozinhos
| `type` | O que confere |
|---|---|
| `email` | tem **@** e um domínio: `ana@escola.br` |
| `url` | começa com `http://` ou `https://` |
| `number` | só números |

> [!goal] Vazio passa
> Os tipos conferem o **formato**, não a presença. Um `email` **vazio** é aceito, a não ser que tenha `required`.

## Formato próprio: pattern
`pattern` (padrão) exige um **formato** descrito por uma **expressão regular**: uma forma curta de descrever textos.

```html small
<input id="mat" name="mat" required
       pattern="[0-9]{8}"
       title="8 números, sem pontos">
```
||| <
| Pedaço | Quer dizer |
|---|---|
| `[0-9]` | um número de 0 a 9 |
| `{8}` | 8 vezes |
| `[A-Z]` | uma letra maiúscula |
| `[0-9]{5}-[0-9]{3}` | um CEP: 59000-000 |

O `title` aparece junto da mensagem de erro e diz **o que fazer**.

## A validação do navegador basta?
**Não.** Quem entende de HTML pode apagar o `required` da página no próprio navegador e enviar o que quiser.

```scheme
Navegador | ajuda **quem preenche**: avisa na hora -> Servidor | **protege o sistema**: confere de novo
```

> [!goal] As duas
> A validação no HTML é para a **pessoa**. A do servidor (back-end) é para a **segurança**. Um sistema de verdade faz as duas.
|||
> [!note] novalidate
> O atributo `novalidate` no `form` **desliga** a validação do navegador. É usado quando o JavaScript faz a sua própria.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Validar** | conferir os dados antes de aceitar |
| `required` | campo obrigatório |
| `minlength` / `maxlength` | tamanho mínimo / máximo do texto |
| `min` / `max` / `step` | menor / maior valor / o passo |
| `pattern` | formato exigido, numa expressão regular |
| **Expressão regular** | forma curta de descrever textos: `[0-9]{8}` |
| `title` | dica que aparece com a mensagem de erro |
| `novalidate` | desliga a validação do navegador no `form` |

# Resumo esquematizado
## A aula em um slide
```scheme
= Validação no HTML5 | o navegador confere antes de enviar
Obrigatório | `required` | input, select, textarea ;; Tamanho | `minlength` · `maxlength` | max impede, min reclama ;; Números e datas | `min` · `max` · `step` | idade, nota, data
Tipos | `email` · `url` · `number` | vazio passa, sem `required` ;; Formato | `pattern` + `title` | `[0-9]{8}`, CEP ;; Segurança | o servidor confere de novo | `novalidate` desliga
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Toque em **Pedir cartão** com tudo vazio. Depois digite `123` na matrícula, `ana` no e-mail e `5` na idade, e veja cada aviso.
|||
{{tela}}

## O coração do exemplo (1/2)
{{codigo:19-28}}
||| <
`required`: o campo é obrigatório. `pattern`: o formato aceito; `[0-9]{8}` são 8 números.

`title` é a dica que aparece quando o valor não serve.

## O coração do exemplo (2/2)
{{codigo:37-41}}
||| <
`min` e `max`: a idade tem de ficar entre 10 e 99.

O navegador confere de cima para baixo e aponta o **primeiro** erro. Corrigido esse, aponta o próximo.

# Exercício
## Parte 1 · Passa ou não passa?
Para cada campo e valor, diga se o navegador **envia** ou **recusa**:

| Campo | Valor digitado |
|---|---|
| a) `<input required>` | (vazio) |
| b) `<input type="email">` | (vazio) |
| c) `<input type="email">` | `ana.escola.br` |
| d) `<input minlength="4">` | `Bia` |
| e) `<input type="number" min="0" max="10" step="0.5">` | `9.5` |
| f) `<input pattern="[A-Z]{3}[0-9]{4}">` | `ABC1234` |
| g) a mesma do f | `abc1234` |

## Parte 2 · Cadastro com regras
Crie `cadastro.html` com validação:

1. **Nome**: obrigatório, de 3 a 50 letras;
2. **CPF**: obrigatório, 11 números (`pattern`), com `title` explicando;
3. **E-mail**: obrigatório e do tipo `email`;
4. **Nota de 0 a 10**, de meio em meio ponto;
5. **Turno** com 3 `radio`, obrigatório.
|||
> [!tip] Teste o erro
> Para cada campo, tente **um valor errado** e veja a mensagem. Um teste que passa de primeira não prova nada.

# Desafio
## Placa de carro
Crie `placa.html` com um campo **Placa** que aceite o formato **Mercosul**: 3 letras, 1 número, 1 letra, 2 números (exemplo: `BRA2E19`).

1. Escreva o `pattern` e um `title` com um exemplo.
2. Teste `BRA2E19` (passa), `BRA2019` (recusa) e `bra2e19` (recusa).
|||
> [!goal] O que observar
> `[A-Z]` é só **maiúscula**. Para aceitar minúscula também: `[A-Za-z]`.

{{proxima}}
