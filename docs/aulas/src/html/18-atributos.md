---
aula: 18
titulo: Atributos globais e data attributes
sub: id, class, title, lang, hidden, tabindex e contenteditable valem em qualquer tag; data-* guarda dados seus no HTML.
exemplo: loja.html
roda: sim
tela: 540x350
espera: ^(?![\s\S]*não aparece)Lojinha do grêmio\s+Promoção da semana\s+Camiseta\s+Caneca\s+Total: R\$ 55\s+Lema: Keep calm and code\s+Toque e escreva um recado\.\s*$
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **atributo global**.
2. Diferenciar `id` de `class`.
3. Usar `title`, `lang`, `hidden`, `tabindex` e `contenteditable`.
4. Guardar dados próprios com `data-*` e ler com JavaScript.

# Explicação
## Atributos globais
A maioria dos atributos é de **uma tag só**: `href` é do `a`, `src` é do `img`.

Os **atributos globais** valem em **qualquer** tag. Estes quatro dão **nome**, **grupo**, **dica** e **idioma** ao elemento.
||| >
| Atributo | Faz |
|---|---|
| `id` | nome **único** do elemento |
| `class` | o **grupo** do elemento (pode ter vários) |
| `title` | **dica** ao parar o mouse em cima |
| `lang` | o **idioma** daquele trecho |

## Mais atributos globais
Estes mudam o **comportamento** do elemento ou guardam **dados**.

Os próximos slides mostram cada um em ação.
||| >
| Atributo | Faz |
|---|---|
| `hidden` | **esconde** o elemento |
| `tabindex` | a ordem do **Tab** no teclado |
| `contenteditable` | deixa a pessoa **editar** o texto na tela |
| `style` | CSS direto na tag |
| `data-*` | **dados seus**, com o nome que você quiser |

## id e class
```html small
<h1 id="topo" class="titulo">
  Lojinha
</h1>
<li class="produto destaque">
  Camiseta
</li>
<li class="produto">Caneca</li>
```

> [!tip] Nomes
> Sem espaço e sem acento: `produto-destaque`, `menuPrincipal`. O nome diz **o que é**, não a cor (`aviso`, e não `vermelho`).
|||
| | `id` | `class` |
|---|---|---|
| Quantos na página | **um** só com cada nome | **vários** com o mesmo nome |
| Quantos por elemento | um | vários, separados por espaço |
| Para que | link `#topo`, `label for`, achar **um** elemento | o CSS pintar um **grupo** |

## title, lang e hidden
```html small
<p title="Vale até sexta">
  Promoção
</p>
<p>
  Lema: <span lang="en">Keep
    calm</span>
</p>
<p hidden>Este texto não aparece.</p>
```
||| <
- `title`: aparece ao **parar o mouse**; no celular, quase nunca. Não ponha informação importante só nele.
- `lang`: o leitor de tela **troca a pronúncia** para inglês naquele trecho.
- `hidden`: esconde, como se não existisse. O JavaScript pode mostrar depois.

## tabindex e contenteditable
`tabindex` muda o comportamento do **Tab**, a tecla que pula de link em link e de campo em campo:

- `tabindex="0"`: o elemento **entra** na ordem do Tab;
- `tabindex="-1"`: **sai** da ordem (o JavaScript ainda pode focar).
|||
`contenteditable="true"` deixa a pessoa **escrever** direto no elemento, como num editor:

```html small
<p contenteditable="true">
  Toque e escreva um recado.</p>
```

> [!goal] Não salva sozinho
> O texto escrito some ao recarregar a página. Guardar exige JavaScript.

## data-*: dados seus na tag
Os atributos que começam com `data-` são **livres**: você inventa o nome e guarda um dado que o **JavaScript** vai usar.

> [!tip] Regras do nome
> Só minúsculas, sem espaço: `data-preco`, `data-categoria`. `data-data-de-entrega` vira `dataset.dataDeEntrega`.
|||
```html
<li class="produto"
    data-preco="35">
  Camiseta</li>
<li class="produto"
    data-preco="20">
  Caneca</li>
```

## Lendo o data- no JavaScript
No JavaScript, o `data-preco` vira `dataset.preco`.

O laço passa por cada produto e soma os preços. Na tela: **Total: R$ 55**.
||| >>
```html
<script>
  let soma = 0;
  const itens = document
    .querySelectorAll(".produto");
  for (const item of itens) {
    soma += Number(item.dataset.preco);
  }
</script>
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Atributo global** | vale em qualquer tag |
| `id` / `class` | nome único / grupo (vários por página) |
| `title` | dica que aparece ao parar o mouse |
| `lang` | idioma de um trecho |
| `hidden` | esconde o elemento |
| `tabindex` | entra (`0`) ou sai (`-1`) da ordem do Tab |
| `contenteditable` | a pessoa edita o texto na tela |
| `data-*` / `dataset` | dados seus na tag / como o JavaScript os lê |
| **Foco** | o elemento que recebe o teclado agora |

# Resumo esquematizado
## A aula em um slide
```scheme
= Atributos globais | valem em **qualquer** tag
`id` | **um** por página | `#topo`, `label for` ;; `class` | **grupo** | vários por elemento ;; `title` · `lang` | dica · idioma | title some no celular
`hidden` · `tabindex` | esconde · ordem do Tab | `0` entra, `-1` sai ;; `contenteditable` | edita na tela | não salva sozinho ;; `data-*` | dados seus | `dataset.preco` no JS
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

> [!tip] Experimente
> Mude o `data-preco` da caneca para `25` e execute: o total vira **R$ 60**.

## O coração do exemplo (1/3)
{{codigo:20-28}}
||| <
`data-preco`: um dado seu, guardado na tag.

Ele não aparece na tela: é para o JavaScript usar.

## O coração do exemplo (2/3)
{{codigo:44-52}}
||| <<
O JavaScript pega todos os `.produto` e soma o `data-preco` de cada um.

No JavaScript, `data-preco` vira `dataset.preco`.

## O coração do exemplo (3/3)
{{codigo:53-57}}
||| <
O total vai para o parágrafo `#total`: *Total: R$ 55*.

# Exercício
## Parte 1 · id ou class?
- a) o elemento que o link `#contato` encontra ___
- b) todos os cartões de produto, para o CSS pintar ___
- c) o campo que o `label for="email"` liga ___
- d) um botão que é ao mesmo tempo `botao` e `grande` ___
|||
O que há de errado?

- e) dois `h2` com `id="secao"` ___
- f) `class="produto destaque"` ___
- g) `data-Preço="10"` ___
- h) a única forma de saber o horário é o `title` do texto ___

## Parte 2 · Cardápio com dados
Crie `cardapio.html` com uma `ul` de **4 pratos**, cada `li` com `class="prato"`, `data-preco` e `data-tipo` (`salgado` ou `doce`).

Copie o `script` do exemplo e mude para somar os preços de **todos** os pratos.
|||
> [!tip] Confira
> Faça a conta de cabeça antes de executar. O total na tela tem de bater.

# Desafio
## Só os doces
Mude o `script` da Parte 2 para somar só os pratos com `data-tipo="doce"`.

{{proxima}}
||| >>
```html
<script>
  let soma = 0;
  const pratos = document
    .querySelectorAll(".prato");
  for (const item of pratos) {
    if (item.dataset.tipo === "doce") {
      // some aqui
    }
  }
</script>
```

## Só os doces: o que observar
> [!goal] O que observar
> O HTML guarda **o que** cada prato é; o JavaScript **decide** o que fazer com isso. É a ponte entre as duas disciplinas.
