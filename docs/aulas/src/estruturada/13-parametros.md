---
aula: 13
titulo: Parâmetros, argumentos e retorno
sub: Como os valores entram numa função, como o resultado sai e como as funções se combinam.
exemplo: carrinho.por
roda: sim
entradas: 35.5 | 3 | 10
espera: Subtotal: R\$ 106\.5[\s\S]*Com desconto: R\$ 95\.85[\s\S]*Total com frete: R\$ 110\.85
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Declarar funções com **vários parâmetros**, de tipos diferentes.
2. Passar **argumentos** na ordem e no tipo certos.
3. Usar o **retorno** de qualquer tipo: número, texto ou lógico.
4. **Combinar** funções: uma chamada dentro da outra.

# Explicação
## Parâmetro e argumento
São dois lados da mesma conversa:

- o **parâmetro** é a variável **declarada** na função, com tipo e nome;
- o **argumento** é o **valor** que vai na chamada.

Na chamada, cada argumento é **copiado** para o parâmetro da mesma posição: `preco` recebe 35.5 e `qtd` recebe 3.
|||
```portugol
// preco e qtd são PARÂMETROS
funcao real subtotal(
    real preco, inteiro qtd) {
  retorne preco * qtd
}

// 35.5 e 3 são ARGUMENTOS
real s = subtotal(35.5, 3)
```

## Argumentos: valores ou expressões
Um argumento pode ser uma **expressão**: o vsx calcula primeiro e só depois copia o resultado para o parâmetro.

Se `preco` vale 10.0 e `qtd` vale 2, a chamada ao lado vira `subtotal(20.0, 3)`.

> [!note] Nomes independentes
> O argumento não precisa ter o mesmo nome do parâmetro. Pode até ser um número direto.
||| >
```portugol
// argumentos podem ser expressões
s = subtotal(preco * 2, qtd + 1)
```

## Ordem e tipo importam
Os argumentos casam com os parâmetros **pela posição**: o 1º com o 1º, o 2º com o 2º.

Trocar a ordem **não dá erro** quando os tipos combinam, mas o resultado sai **errado**: na segunda chamada, o desconto virou 200%.

> [!tip] Nomes que explicam
> `com_desconto(valor, pct)` deixa claro o que vai em cada posição.
||| >
```portugol
funcao real com_desconto(
    real valor, real pct) {
  retorne valor - valor * pct / 100
}

// 180.0
com_desconto(200.0, 10.0)
// -10.0 !
com_desconto(10.0, 200.0)
```

## O vsx confere tipo e quantidade
Quando o **tipo** não combina ou falta argumento, o programa nem começa: o vsx mostra o erro antes.

> [!goal] O vsx confere tipo e quantidade
> `subtotal(2.5, "a")` dá erro: *"subtotal", valor 2: era esperado um valor inteiro, mas este é cadeia*. E argumentos a mais ou a menos também param o programa.
||| >
```portugol
// erro: o 2º valor devia ser inteiro
subtotal(2.5, "a")

// erro: falta um argumento
subtotal(2.5)
```

## O retorno pode ser de qualquer tipo
O tipo escrito antes do nome é o **tipo do retorno**. Pode ser `inteiro`, `real`, `cadeia`, `caracter` ou `logico`.

> [!note] Um valor só
> Uma função devolve **um** valor. Para devolver mais de um, a próxima aula mostra a passagem por **referência**.
||| >
```portugol
funcao logico frete_gratis(
    real valor) {
  retorne valor >= 100.0
}
funcao cadeia faixa(inteiro idade) {
  se (idade < 18) { retorne "menor" }
  retorne "maior"
}
```

## Função lógica no se
Uma função **lógica** encaixa direto no `se`, e a leitura fica quase em português: *"se frete grátis do total..."*.

`frete_gratis(total)` já é `verdadeiro` ou `falso`: não precisa escrever `== verdadeiro`.
|||
```portugol
se (frete_gratis(total)) {
  escreva("Frete grátis!")
}
```

## Combinando funções
A chamada **vira o valor** devolvido. Então ela pode ser o **argumento** de outra chamada.

O vsx resolve **de dentro para fora**: primeiro `subtotal` (106.5), depois `com_desconto(106.5, 10.0)` (95.85).
|||
```portugol
real v = com_desconto(
    subtotal(35.5, 3), 10.0)
```

## Uma função chama outra
Uma função também pode **chamar outra** por dentro: `total` usa `frete_gratis` para decidir se soma o frete.

> [!tip] Funções pequenas
> Cada função com **uma** tarefa: fica fácil testar e reaproveitar.
|||
```portugol
funcao real total(real valor) {
  se (frete_gratis(valor)) {
    retorne valor
  }
  retorne valor + FRETE
}
```

## Procedimento com parâmetros
Procedimentos também recebem parâmetros. O `mostrar` do exemplo padroniza todas as linhas de valor.

Cada chamada passa um **rótulo** e um **valor**, e o procedimento escreve os dois sempre do mesmo jeito.
||| >>
```portugol
funcao mostrar(
    cadeia rotulo, real valor) {
  escreva(rotulo, ": R$ ")
  escreva(m.arredondar(valor, 2), "\n")
}
mostrar("Subtotal", 106.5)
mostrar("Total", 110.85)
```

## Função ou procedimento?
```scheme
= Função ou procedimento? | a diferença está no retorno
Função | devolve um valor: a chamada vai numa conta, variável ou `se` | `real v = total(x)` ;; Procedimento | só faz a tarefa: a chamada fica sozinha na linha | `mostrar(r, x)`
```

> [!goal] Cuidado
> `real v = mostrar(…)` não faz sentido: procedimento não devolve nada.

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Parâmetro** | variável declarada na função, entre os parênteses, com tipo e nome |
| **Argumento** | valor passado na chamada; casa com o parâmetro pela posição |
| **Assinatura** | nome, parâmetros e tipo de retorno: `real subtotal(real preco, inteiro qtd)` |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Retorno** | o valor devolvido com `retorne`; o tipo vem antes do nome da função |
| **Tipo de retorno** | `inteiro`, `real`, `cadeia`, `caracter`, `logico` ou nenhum (procedimento) |
| **Chamada aninhada** | uma chamada como argumento de outra: `f(g(x))` |
| **Passagem por valor** | o argumento é copiado para o parâmetro |
| **Função lógica** | devolve `verdadeiro` ou `falso`; ótima dentro do `se` |

# Resumo esquematizado
## A aula em um slide
```scheme
= Parâmetros e retorno | o que **entra** e o que **sai** de uma função
Parâmetro | declarado na função | `(real preco, inteiro qtd)` ;; Argumento | valor da chamada, **pela posição** | `subtotal(35.5, 3)` ;; Retorno | um valor, de qualquer tipo | `funcao logico frete_gratis(…)`
Combinar | chamada dentro de chamada | `com_desconto(subtotal(p, q), 10.0)` ;; Procedimento | recebe parâmetros, não devolve | `mostrar("Total", x)` ;; Cuidado | ordem trocada não dá erro | resultado errado
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida}}

> [!tip] Experimente
> Troque a ordem em `com_desconto(cupom, …)` e veja o resultado absurdo. Depois teste uma compra abaixo de R$ 100.

## O coração do exemplo (1/4)
{{codigo:8-13}}
||| <
**Parâmetros** são as variáveis da definição da função: `preco` e `qtd`.

A **ordem** e o **tipo** importam: primeiro um `real`, depois um `inteiro`.

## O coração do exemplo (2/4)
{{codigo:15-23}}
||| <<
`com_desconto` recebe o valor e a porcentagem e devolve o valor menos o desconto.

O **retorno** pode ser de qualquer tipo: `frete_gratis` devolve um `logico`, verdadeiro a partir de R$ 100.

## O coração do exemplo (3/4)
{{codigo:25-31}}
||| <
`total` chama `frete_gratis` por dentro: funções pequenas, combinadas.

Com frete grátis, devolve o valor; senão, soma o `FRETE`.

## O coração do exemplo (4/4)
{{codigo:48-54}}
||| <<
**Argumentos** são os valores passados na chamada.

A primeira linha chama `subtotal` **dentro** de `com_desconto`. A chamada de dentro roda primeiro: o número que ela devolve vira o argumento `valor`.

# Exercício
## Parte 1 · Qual o resultado?
```portugol small
funcao inteiro maior(
    inteiro a, inteiro b) {
  se (a > b) { retorne a }
  retorne b
}
funcao inteiro diferenca(
    inteiro a, inteiro b) {
  retorne a - b
}
funcao logico par(inteiro n) {
  retorne n % 2 == 0
}
```
|||
- a) `maior(4, 9)` ___
- b) `diferenca(4, 9)` ___
- c) `diferenca(9, 4)` ___
- d) `maior(diferenca(10, 3), 5)` ___
- e) `par(maior(7, 8))` ___
- f) `maior(2)` ___

## Parte 2 · Conta de luz
Crie no vsx o arquivo `luz.por` com as funções:

1. `real consumo(inteiro anterior, inteiro atual)`: kWh gastos;
2. `real tarifa(real kwh)`: R$ 0.80 por kWh até 100; acima disso, R$ 1.10 em **todo** o consumo;
3. `logico alto(real kwh)`: consumo acima de 200;
4. um procedimento `mostrar(rotulo, valor)`.
|||
```term
Leitura anterior: ⟦4520⟧
Leitura atual: ⟦4750⟧
Consumo: 230.0 kWh
Valor: R$ 253.0
Atenção: consumo alto!
```

# Desafio
## Data por extenso
Crie a função `cadeia mes_extenso(inteiro m)` (1 → "janeiro"…) e a função `cadeia data_extenso(inteiro d, inteiro m, inteiro a)`, que **usa** a primeira.

A função `logico data_valida(inteiro d, inteiro m)` confere o dia (de 1 a 31) e o mês (de 1 a 12).
|||
```term
Dia, mês e ano: ⟦26⟧ ⟦12⟧ ⟦2026⟧
26 de dezembro de 2026
```

> [!tip] escolha
> `mes_extenso` fica curta com um `escolha` e um `retorne` em cada caso.

{{proxima}}
