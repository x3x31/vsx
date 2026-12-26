---
aula: 20
titulo: Variáveis CSS e a função calc()
sub: Guardar cores e medidas em variáveis para trocar o visual num lugar só, e fazer contas com calc().
exemplo: index.html | estilo.css
roda: sim
tela: 460x230
espera: Inscrever\s+Doar alimentos\s+Inscrições até sexta\.
estilo: .botao background-color rgb(46, 52, 119); .verde .botao | background-color rgb(10, 122, 61); .botao border-top-left-radius 8px; .barra width 412px; .aviso color rgb(232, 32, 42); :root --espaco 12px
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar **variáveis CSS** no `:root` e usá-las com `var()`.
2. Dar um **valor reserva** à variável.
3. Mudar uma variável só numa **parte** da página.
4. Fazer contas com `calc()`.

# Explicação
## Variáveis CSS
Uma **variável CSS** (*custom property*, propriedade personalizada) guarda um valor com um **nome** para usar várias vezes.

```css small
:root {
  --cor-principal: #2e3477;
  --espaco: 12px;
}
```
|||
- O nome começa com **dois hífens**: `--cor-principal`.
- `:root` é o elemento raiz (o `html`): a variável vale na **página toda**.
- Maiúsculas importam: `--Cor` e `--cor` são diferentes.

> [!note] Como no Portugol
> É a mesma ideia da variável de programação: um nome que guarda um valor.

## Usando: var()
```css small
.botao {
  background: var(--cor-principal);
  padding: var(--espaco);
}
```

`var(--nome)` põe o valor guardado no lugar.
||| <
> [!goal] Um lugar só
> Trocou `--cor-principal` no `:root`? Todos os botões, títulos e bordas que usam a variável mudam juntos.

**Valor reserva**: se a variável não existir, vale o 2º valor.

```css small
color: var(
  --cor-alerta, #e8202a
);
```

## Variáveis herdam
A variável vale no elemento onde foi criada **e em tudo dentro dele**. Dá para **mudar** numa parte da página:

```css small
.verde {
  --cor-principal: #0a7a3d;
}
```
|||
- Dentro do `.verde`, o botão fica **verde**.
- Fora dele, continua **azul**.
- A regra do `.botao` é a mesma: só a variável mudou.

> [!tip] Temas
> É assim que se faz **modo escuro**: uma classe `.escuro` no `body` troca as variáveis de cor, e a página inteira acompanha.

## calc(): contas no CSS
```css small
.barra {
  width: calc(100% -
    2 * var(--espaco));
}
```

`calc()` faz contas, **misturando unidades**: `%` com `px`, `rem` com `vh`.
||| >
| Conta | Exemplo |
|---|---|
| soma `+` | `calc(1rem + 4px)` |
| subtração `-` | `calc(100% - 40px)` |
| multiplicação `*` | `calc(var(--espaco) * 2)` |
| divisão `/` | `calc(100% / 3)` |

> [!tip] Espaço obrigatório
> Ponha **espaço** em volta do `+` e do `-`: `calc(100%-40px)` não funciona.

## Nomes que explicam
| Ruim | Bom |
|---|---|
| `--azul` | `--cor-principal` |
| `--v1` | `--espaco` |
| `--grande` | `--texto-titulo` |
|||
> [!goal] Nome pela função
> O nome diz **para que** serve, não **como** é. Se a cor principal virar verde, `--azul` mentiria; `--cor-principal` continua certo.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Variável CSS** | propriedade personalizada que guarda um valor: `--nome` |
| `:root` | a raiz da página (o `html`): vale para tudo |
| `var()` | usa o valor da variável |
| **Valor reserva** | o 2º valor do `var()`, usado se a variável não existir |
| `calc()` | faz contas misturando unidades |
| **Tema** | conjunto de cores e medidas que dá o visual do site |

# Resumo esquematizado
## A aula em um slide
```scheme
= Variáveis e calc | trocar num lugar só
Criar | `--cor: #2e3477;` | no `:root` ;; Usar | `var(--cor)` | `var(--cor, red)` com reserva ;; Herança | muda numa parte | `.verde { --cor: … }`
`calc()` | contas com unidades | `100% - 40px` ;; Espaços | em volta de `+` e `-` | obrigatório ;; Nomes | pela função | `--cor-principal`
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> No `:root`, troque `--raio: 8px` por `20px` e `--espaco` por `20px`.
|||
{{tela}}

## O coração do exemplo (1/5)
{{codigo:estilo.css:1-12}}
||| <
As **variáveis** do CSS começam com `--` e ficam no `:root`, para valer na página toda.

Para usar uma variável: `var(--nome)`.

## O coração do exemplo (2/5)
{{codigo:estilo.css:14-20}}
||| <
O botão usa as variáveis.

Se a cor principal mudar no `:root`, todos os botões mudam juntos.

## O coração do exemplo (3/5)
{{codigo:estilo.css:22-30}}
||| <
`calc()` faz conta com unidades diferentes: 100% da largura menos duas vezes o espaço.

A barra fica com uma margem de cada lado.

## O coração do exemplo (4/5)
{{codigo:estilo.css:32-39}}
||| <
A variável pode mudar **só dentro** de um elemento: no `.verde`, a cor principal vira verde.

No `var()`, o 2º valor é a **reserva**: `--cor-alerta` não existe, então vale o vermelho.

## O coração do exemplo (5/5)
{{codigo:13-21}}
||| <
O botão *Doar alimentos* está dentro do `.verde`.

Ele fica verde, mesmo com a mesma classe `botao` do outro.

# Exercício
## Parte 1 · Complete
- a) crie a variável `--fundo` com `#f2f2f2` no `:root` ___
- b) use `--fundo` no `body` ___
- c) `var(--borda, 1px)` quando `--borda` não existe ___
- d) largura de 100% menos `60px` ___
- e) erro em `calc(50%+10px)` ___

## Parte 2 · Tema da turma
Crie no `:root` as variáveis `--cor-principal`, `--cor-texto`, `--espaco` e `--raio` e use-as em:

1. um cabeçalho, botões e links;
2. o `padding` e o `border-radius` de três cartões;
3. uma barra com `width: calc(100% - var(--espaco) * 2)`;
4. troque só as variáveis e veja o site inteiro mudar.

# Desafio
## Modo escuro com uma classe
Crie a classe `.escuro` que, no `body`, troca `--cor-fundo` e `--cor-texto`. Ponha e tire `class="escuro"` do `body` e veja a página inteira mudar.
||| <
> [!goal] O que observar
> Nenhuma regra muda, só as variáveis. Na disciplina de JavaScript, um botão vai trocar a classe.

{{proxima}}
