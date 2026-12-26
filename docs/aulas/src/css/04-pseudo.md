---
aula: 4
titulo: Pseudo-classes e pseudo-elementos
sub: Estilo para um estado (mouse em cima, campo em uso), para uma posição (o primeiro, os pares) e para uma parte do elemento.
exemplo: index.html | estilo.css
roda: sim
tela: 520x340
espera: Gincana da escola: confira o placar\.[\s\S]*Azul\s+30[\s\S]*Corrida do saco
estilo: tr:nth-child(even) background-color rgb(232, 235, 247); li:first-child font-weight 700; li:last-child color rgb(136, 136, 136); p::first-letter font-size 28px; .feito::before content "✔ "; input::placeholder color rgb(232, 32, 42)
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Diferenciar **pseudo-classe** (`:`) de **pseudo-elemento** (`::`).
2. Estilizar estados: `:hover`, `:focus` e `:checked`.
3. Escolher pela posição: `:first-child`, `:last-child` e `:nth-child()`.
4. Criar conteúdo com `::before` e `::after` e estilizar partes do texto.

# Explicação
## Pseudo-classe e pseudo-elemento
**Pseudo** quer dizer "falso": não existe uma classe ou tag de verdade no HTML, mas o CSS age **como se** existisse.

| | Pseudo-classe | Pseudo-elemento |
|---|---|---|
| Sinal | **um** dois-pontos `:` | **dois** dois-pontos `::` |
| Escolhe | um **estado** ou **posição** | uma **parte** do elemento |
| Exemplo | `a:hover` | `p::first-letter` |
|||
```scheme
= `seletor:estado` | `seletor::parte`
`:hover` | mouse em cima ;; `::before` | antes do conteúdo
`:first-child` | o primeiro filho ;; `::first-letter` | a primeira letra
```

## Estados: hover e focus
```css small
a:hover { color: #e8202a; }
input:focus {
  outline: 3px solid #ffe600;
}
```

Um **estado** é uma situação que muda enquanto a pessoa usa a página: o mouse chega, o campo é tocado.
|||
| Pseudo-classe | Quando vale |
|---|---|
| `:hover` | o **mouse** está em cima |
| `:focus` | o campo está **em uso** (foi tocado ou recebeu o Tab) |

> [!tip] No celular
> Não existe mouse: o `:hover` aparece só por um instante, ao tocar. Não esconda nada importante atrás dele.

## Estados: checked e disabled
```css small
input:checked + label {
  font-weight: bold;
}
input:disabled {
  opacity: 0.5;
}
```
|||
| Pseudo-classe | Quando vale |
|---|---|
| `:checked` | a caixinha ou opção está **marcada** |
| `:disabled` | o campo está **desligado** |

> [!note] input:checked + label
> O `+` é o combinador de irmão da Aula 03: pega o `label` que vem **logo depois** da caixinha marcada.

## Posição: first, last, nth
| Pseudo-classe | Pega |
|---|---|
| `li:first-child` | o **primeiro** filho |
| `li:last-child` | o **último** filho |
| `tr:nth-child(2)` | o **2º** filho |
| `tr:nth-child(even)` | os **pares**: 2º, 4º… |
| `tr:nth-child(odd)` | os **ímpares**: 1º, 3º… |
| `li:nth-child(3n)` | de **3 em 3**: 3º, 6º… |
|||
```css small
tr:nth-child(even) {
  background: #e8ebf7;
}
```

> [!note] Linhas zebradas
> Cores alternadas nas linhas (efeito **zebra**) ajudam a ler a tabela sem se perder.

> [!tip] Conta pelo pai
> `li:first-child` é o `li` que é o **primeiro filho** do seu pai.

## Antes e depois: ::before e ::after
Criam um pedaço de conteúdo **antes** ou **depois** do que está na tag. A propriedade `content` diz o quê.

```css small
.feito::before {
  content: "✔ ";
  color: #0a7a3d;
}
```
|||
- Sem `content`, o pseudo-elemento **não aparece**.
- O texto criado é só **enfeite**: não dá para selecionar e o leitor de tela pode ignorar.
- Bom para ícones, aspas, setas e marcadores.

> [!goal] No exemplo
> Os itens com `class="feito"` ganham o ✔ verde sem ele estar escrito no HTML.

## Partes do texto
| Pseudo-elemento | Pega |
|---|---|
| `::first-letter` | a **primeira letra** |
| `::first-line` | a **primeira linha** |
| `::placeholder` | o texto de dica do campo |
| `::selection` | o trecho que o usuário **marcou** |
| `::marker` | o marcador da lista (•, 1.) |
|||
```css small
p::first-letter {
  font-size: 28px;
  color: #2e3477;
}
input::placeholder {
  color: #e8202a;
}
```

> [!note] Letra capitular
> A primeira letra grande, como em livros antigos, se chama **capitular**.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Pseudo-classe** | um estado ou posição do elemento, com `:` |
| **Pseudo-elemento** | uma parte do elemento, com `::` |
| `:hover` / `:focus` | mouse em cima / campo em uso |
| `:checked` | caixinha ou opção marcada |
| `:nth-child(n)` | o filho na posição n; `even` = pares, `odd` = ímpares |
| `::before` / `::after` | conteúdo criado antes / depois, com `content` |
| `content` | o texto que o `::before` ou `::after` mostra |
| **Zebra** | linhas com cores alternadas |
| **Capitular** | a primeira letra maior do parágrafo |

# Resumo esquematizado
## A aula em um slide
```scheme
= `:` estado ou posição | `::` parte do elemento
Estados | `:hover` `:focus` | `:checked` `:disabled` ;; Posição | `:first-child` `:last-child` | `:nth-child(even)` ;; Partes | `::first-letter` `::placeholder` | `::selection` `::marker`
Criar conteúdo | `::before` `::after` | exige `content` ;; Celular | `:hover` quase não existe | não esconda nada nele ;; Zebra | `tr:nth-child(even)` | tabela fácil de ler
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Toque no campo e veja a borda amarela do `:focus`.
|||
{{tela}}

## O coração do exemplo (1/4)
{{codigo:estilo.css:3-12}}
||| <
Uma **pseudo-classe** (com `:`) pega um **estado** do elemento.

`:hover` é o mouse em cima do link. `:focus` é o campo em que a pessoa está digitando: ele ganha a borda amarela.

## O coração do exemplo (2/4)
{{codigo:estilo.css:13-18}}
||| <
A pseudo-classe também pega uma **posição**.

`:nth-child(even)` são os filhos **pares**: as linhas da tabela se alternam. `:first-child` e `:last-child` são o primeiro e o último da lista.

## O coração do exemplo (3/4)
{{codigo:estilo.css:20-32}}
||| <
Um **pseudo-elemento** (com `::`) pega uma **parte** do elemento.

`::first-letter` é a primeira letra. `::before` cria um conteúdo antes. `::placeholder` é a dica dentro do campo.

## O coração do exemplo (4/4)
{{codigo:25-31}}
||| <
Só as duas primeiras tarefas têm `class="feito"`.

O `✔` não está no HTML: vem do `::before`. Por isso só elas ganham o `✔` verde.

# Exercício
## Parte 1 · Complete o seletor
- a) links ficam vermelhos com o mouse em cima ___
- b) o 3º item de uma lista ___
- c) linhas ímpares de uma tabela ___
- d) uma seta `→` antes de cada `.passo` ___
- e) qual a diferença entre `:` e `::`? ___
|||
> [!tip] Dica
> Na d), o `::before` precisa da propriedade `content`.

## Parte 2 · Lista de compras
Faça uma lista de compras com `estilo.css` e:

1. linhas zebradas (`:nth-child`);
2. o último item em itálico;
3. um 🛒 antes de cada item com `::before`;
4. um campo para novo item com borda verde em `:focus`;
5. um botão que muda de cor no `:hover`.

# Desafio
## Caixinhas que riscam
Monte uma lista de tarefas com `<input type="checkbox">` e um `<label>` logo depois.

Quando a caixinha for marcada, o texto fica **riscado** e cinza.
|||
> [!tip] Dica
> Junte `:checked` com o seletor de irmão `+` da aula 3. Para riscar: `text-decoration: line-through`.

> [!goal] O que observar
> CSS puro reage ao clique, sem JavaScript.

{{proxima}}
