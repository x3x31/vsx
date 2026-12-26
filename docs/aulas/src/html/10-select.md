---
aula: 10
titulo: Select, option, textarea e button
sub: Listas de opções, texto de várias linhas, os tipos de botão e o agrupamento de campos com fieldset.
exemplo: oficina.html
roda: sim
tela: 480x290
espera: Oficinas de férias\s+Escolha\s+Oficina\s+Robótica\s+Games\s+Teatro\s+Música\s+Por que quer participar\?\s+Limpar Inscrever
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar uma **lista de opções** com `select` e `option`.
2. Agrupar opções com `optgroup` e já trazer uma marcada com `selected`.
3. Pedir texto de **várias linhas** com `textarea`.
4. Usar os tipos de **botão** e agrupar campos com `fieldset` e `legend`.

# Explicação
## Lista de opções: select
O `<select>` mostra uma lista que **abre ao tocar**. Cada opção é um `<option>`:

```html small
<select id="oficina" name="oficina">
  <option value="robotica">
    Robótica
  </option>
  <option value="games">
    Games
  </option>
</select>
```
||| <
- O **texto** da opção é o que a pessoa **vê**: Robótica.
- O `value` é o que é **enviado**: `oficina=robotica`.

> [!tip] select ou radio?
> Poucas opções (até 4 ou 5): `radio`, todas à vista. **Muitas** opções (estados, cursos): `select`, que ocupa pouco espaço.

## Grupos e opção marcada
`<optgroup>` dá um **título** a um grupo de opções; o título não pode ser escolhido.

`selected` deixa a opção **já escolhida**: aqui, **Games** aparece marcada quando a página abre.
||| >
```html
<optgroup label="Tecnologia">
  <option value="robotica">
    Robótica
  </option>
  <option value="games" selected>
    Games
  </option>
</optgroup>
```

## Atributos do select
A tabela reúne os atributos que mudam o jeito da lista.

> [!note] Opção vazia
> Uma primeira opção `<option value="">Escolha…</option>` obriga a pessoa a **decidir**, em vez de aceitar a primeira sem ver.
||| >
| Atributo | Onde | Faz |
|---|---|---|
| `label` | `optgroup` | o título do grupo |
| `selected` | `option` | já vem escolhida |
| `multiple` | `select` | deixa escolher **várias** |
| `size` | `select` | mostra N opções abertas |

## Texto longo: textarea
O `<textarea>` é uma caixa de texto de **várias linhas**: comentário, mensagem, descrição.

```html small
<textarea id="motivo" name="motivo"
          rows="3" cols="30"></textarea>
```
||| <<
- `rows`: quantas **linhas** aparecem.
- `cols`: a largura, em **letras**.
- Não é tag vazia: o texto inicial vai **entre** a abertura e o fechamento.

> [!goal] Sem espaço dentro
> Tudo entre `<textarea>` e `</textarea>` aparece no campo, até os espaços e quebras de linha do código. Feche na mesma linha.

## Os três tipos de botão
| `type` | O que faz |
|---|---|
| `submit` | **envia** o formulário (o padrão dentro do `form`) |
| `reset` | **limpa** os campos, voltando ao que estava no começo |
| `button` | **nada** sozinho: o JavaScript decide (disciplina de JS) |
||| <
```html
<button type="reset">
  Limpar</button>
<button type="submit">
  Inscrever</button>
```

> [!tip] Cuidado com o reset
> Tocar em **Limpar** sem querer apaga tudo o que foi digitado. Use só quando fizer sentido.

## Agrupar campos: fieldset e legend
O `<fieldset>` junta campos do **mesmo assunto** e desenha uma moldura; o `<legend>` é o **título** do grupo:

```html small
<fieldset>
  <legend>Endereço</legend>
  … rua, número, bairro …
</fieldset>
```
|||
- Bom para formulários **longos**: Dados pessoais, Endereço, Pagamento.
- Bom para grupos de `radio`: a pergunta vai no `legend`, e o leitor de tela a lê antes de cada opção.

```html small
<fieldset>
  <legend>Turno</legend>
  … radios manhã, tarde, noite …
</fieldset>
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `select` | lista de opções que abre ao tocar |
| `option` | uma opção; `value` é o que vai, o texto é o que se vê |
| `optgroup` | grupo de opções com título (`label`) |
| `selected` / `multiple` | já escolhida / permite escolher várias |
| `textarea` | caixa de texto de várias linhas (`rows`, `cols`) |
| `submit` / `reset` / `button` | envia / limpa / não faz nada sem JavaScript |
| `fieldset` / `legend` | grupo de campos / o título do grupo |

# Resumo esquematizado
## A aula em um slide
```scheme
= Mais campos do formulário | escolher, escrever e agrupar
`select` + `option` | muitas opções num espaço pequeno | `value` vai, texto aparece ;; `optgroup` · `selected` | grupos e opção já escolhida | `multiple` para várias ;; `textarea` | texto de várias linhas | `rows` e `cols`
Botões | `submit` envia · `reset` limpa | `button` espera o JS ;; `fieldset` + `legend` | moldura e título do grupo | ótimo para grupos de radio ;; Cuidado | nada entre as tags do textarea | reset apaga tudo
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Escreva no campo de texto, troque a oficina e toque em **Limpar**: tudo volta ao começo, com **Games** escolhida.
|||
{{tela}}

## O coração do exemplo (1/4)
{{codigo:20-29}}
||| <
`select` é uma lista de opções que abre ao tocar.

`optgroup` separa as opções em grupos com nome (`label`). `selected` deixa Games já escolhido.

## O coração do exemplo (2/4)
{{codigo:30-37}}
||| <
Cada `option` tem um `value`: é o que vai ser enviado.

O texto entre as tags é o que a pessoa lê.

## O coração do exemplo (3/4)
{{codigo:39-47}}
||| <<
`textarea`: texto de **várias linhas**.

`rows` e `cols`: quantas linhas e colunas aparecem.

## O coração do exemplo (4/4)
{{codigo:48-54}}
||| <
`reset` limpa o formulário; `submit` envia.

# Exercício
## Parte 1 · O que é enviado?
```html small
<select name="uf">
  <option value="">Escolha…</option>
  <option value="RN" selected>Rio Grande do Norte</option>
  <option value="PB">Paraíba</option>
</select>
<textarea name="obs">Sem observação</textarea>
```

- a) sem mexer em nada, o que vai em `uf`? ___
- b) e em `obs`? ___
- c) a pessoa escolhe Paraíba e toca em **Limpar** (`reset`). O que fica em `uf`? ___
- d) que atributo faltaria para escolher vários estados? ___

## Parte 2 · Ficha de pedido
Crie `pedido.html` com o pedido de uma pizzaria:

1. `fieldset` **Pizza**: `select` **Sabor** com dois `optgroup` (**Salgadas** e **Doces**), 2 sabores em cada; e `select` **Tamanho** com uma opção vazia **Escolha…**;
2. `fieldset` **Entrega**: `textarea` **Endereço** com 3 linhas;
3. botões **Limpar** e **Fazer pedido**.

# Desafio
## Escolha múltipla
Crie `interesses.html` com um `select` **Interesses** que deixe escolher **várias** opções, mostrando **4** abertas ao mesmo tempo, com 6 opções.
|||
> [!goal] O que observar
> No computador, segure **Ctrl** para marcar várias. No celular, a lista abre com caixas de marcar. Por isso, para poucas opções, `checkbox` é mais simples.

{{proxima}}
