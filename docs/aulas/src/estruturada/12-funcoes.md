---
aula: 12
titulo: Funções e procedimentos
sub: Dividir o programa em pedaços com nome, que podem ser chamados quantas vezes for preciso.
exemplo: temperatura.por
roda: sim
entradas: 25
espera: Conversor de temperatura[\s\S]*Em Fahrenheit: 77\.0 °F[\s\S]*Sensação: agradável
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **sub-rotina** e por que dividir o programa.
2. Diferenciar **procedimento** (faz algo) de **função** (devolve um valor).
3. **Declarar** e **chamar** funções em Portugol, com `retorne`.
4. Acompanhar o **fluxo** do programa: a chamada desvia e depois volta.

# Explicação
## Por que dividir o programa?
Até aqui, tudo ficou dentro de `inicio()`. Com programas maiores, isso vira um bloco enorme, com trechos **repetidos**.

Uma **sub-rotina** é um pedaço do programa com **nome próprio**. Você escreve uma vez e **chama** sempre que precisar.
|||
```scheme
= Sub-rotina | um trecho com nome, chamado quando preciso
Reaproveitar | escreve uma vez, usa várias ;; Organizar | cada parte faz **uma** tarefa ;; Corrigir | o erro fica num lugar só
```

> [!note] Você já usou várias
> `escreva`, `leia` e `t.caixa_alta` são sub-rotinas prontas. Agora você vai criar as suas.

## Procedimento: faz uma tarefa
Um **procedimento** executa uma tarefa e **não devolve** valor. Em Portugol, ele é uma `funcao` **sem tipo** (ou com o tipo `vazio`):

```portugol
funcao linha() {
  escreva("--------------\n")
}
```
|||
Para usar, **chame** pelo nome, com os parênteses:

```portugol
funcao inicio() {
  linha()
  escreva("Relatório\n")
  linha()
}
```

> [!tip] Onde declarar
> As sub-rotinas ficam **dentro** de `programa { }`, fora de `inicio()`, antes ou depois dele.

## Função: devolve um valor
Uma **função** calcula algo e **devolve** o resultado com `retorne`. O **tipo** antes do nome diz o que ela devolve:

```portugol
funcao real fahrenheit(real c) {
  retorne c * 9 / 5 + 32
}
```

> [!goal] Sempre retorne
> Uma função que termina sem `retorne` dá erro no vsx: *A função "x" terminou sem um "retorne"*.
|||
A chamada **vira o valor** devolvido. Por isso ela pode ir numa conta, numa variável ou num `escreva`:

```portugol
// f vale 77.0
real f = fahrenheit(25.0)
// mostra 32.0
escreva(fahrenheit(0.0))
se (fahrenheit(c) > 100) { … }
```

## Parâmetros: a entrada da sub-rotina
Os **parâmetros** são variáveis que a sub-rotina **recebe** entre os parênteses. Cada um tem **tipo** e **nome**:

```portugol
funcao titulo(cadeia texto) {
  linha()
  escreva("  ", texto, "\n")
  linha()
}
```

> [!note] Próxima aula
> Parâmetros, argumentos e retorno ganham uma aula só para eles, com vários parâmetros e tipos.
||| <
Na chamada, você passa os **argumentos**, os valores de verdade:

```portugol
titulo("Conversor")
titulo("Fim")
```

> [!goal] Na quantidade certa
> `titulo()` sem argumento dá erro: *"titulo" recebe 1 valor(es), mas aqui tem 0*.

## O fluxo de uma chamada
Quando o programa encontra uma chamada, ele **desvia** para a sub-rotina, executa tudo e **volta** para a linha seguinte.

```scheme
inicio | chega em `fahrenheit(25.0)` -> fahrenheit | o parâmetro `c` vale 25.0 e calcula 77.0 -> retorne | volta com **77.0** -> inicio | guarda em `f` e continua
```

> [!goal] retorne encerra na hora
> Numa função com vários `se`, o **primeiro** `retorne` alcançado decide e o resto da função não roda. Em `sensacao(10)`, o `retorne "frio"` sai antes de chegar ao `retorne "agradável"`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Sub-rotina** (módulo) | trecho do programa com nome próprio, chamado quando preciso |
| **Procedimento** | sub-rotina que faz uma tarefa e não devolve valor (tipo `vazio`) |
| **Função** | sub-rotina que devolve um valor com `retorne` |
| **Chamar** (invocar) | mandar a sub-rotina executar: `linha()` |
| **Declarar** | escrever a sub-rotina: `funcao tipo nome(parâmetros) { }` |
| **Parâmetro** | variável que a sub-rotina recebe entre os parênteses |
| **Argumento** | o valor passado na chamada: `titulo("Fim")` |
| **retorne** | devolve o valor e encerra a função na hora |

# Resumo esquematizado
## A aula em um slide
```scheme
= Sub-rotina | trecho com **nome**: escreve uma vez, chama quantas quiser
Procedimento | faz uma tarefa, **não devolve** | `funcao linha() { … }` ;; Função | calcula e **devolve** com `retorne` | `funcao real fahrenheit(real c)` ;; Chamada | nome + parênteses; vira o valor | `real f = fahrenheit(25.0)`
Parâmetros | o que a sub-rotina recebe | `(cadeia texto)` ;; Fluxo | desvia, executa e **volta** | `retorne` encerra na hora ;; Cuidado | quantidade certa de argumentos | função sempre com `retorne`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida}}

> [!tip] Experimente
> Chame `titulo("Até logo")` no fim de `inicio()`. Uma linha a mais, três linhas na tela.

## O coração do exemplo (1/5)
{{codigo:5-16}}
||| <<
Um **procedimento** é uma função que faz uma tarefa e **não devolve** valor: `linha()` só escreve os traços.

`titulo` recebe um **parâmetro** (`texto`) e usa `linha()` duas vezes.

## O coração do exemplo (2/5)
{{codigo:18-22}}
||| <
Uma **função** com tipo (aqui, `real`) **devolve** um valor com `retorne`.

Quem chama recebe o resultado: os graus Celsius convertidos em Fahrenheit.

## O coração do exemplo (3/5)
{{codigo:24-31}}
||| <
Uma função pode ter vários `retorne`: o primeiro que acontece **encerra** a função.

Abaixo de 15 °C devolve `"frio"`; abaixo de 27, `"agradável"`; senão, `"calor"`.

## O coração do exemplo (4/5)
{{codigo:33-37}}
||| <
`inicio` só organiza: chama `titulo`, lê a temperatura e depois usa as funções.

## O coração do exemplo (5/5)
{{codigo:39-45}}
||| <<
`fahrenheit(celsius)` vira um valor guardado em `f`; `sensacao(celsius)` vai direto dentro do `escreva`.

O procedimento `linha()` é chamado **3 vezes**: duas por dentro de `titulo` e mais uma no fim de `inicio`.

# Exercício
## Parte 1 · O que aparece na tela?
```portugol
funcao inteiro triplo(inteiro n) {
  retorne n * 3
}
funcao aviso(cadeia msg) {
  escreva("[", msg, "]\n")
}
funcao inicio() {
  inteiro a = triplo(2)
  aviso("início")
  escreva(a + triplo(a), "\n")
  aviso("fim")
}
```
||| <
- a) valor de `a` ___
- b) 1ª linha na tela ___
- c) 2ª linha na tela ___
- d) 3ª linha na tela ___
- e) `triplo` é função ou procedimento? ___
- f) e `aviso`? ___

## Parte 2 · Calculadora de áreas
Crie no vsx o arquivo `areas.por` com:

1. um procedimento `menu()` que mostra as opções;
2. as funções `area_retangulo(base, altura)`, `area_triangulo(base, altura)` e `area_circulo(raio)`, todas `real`;
3. em `inicio()`, leia a opção e os valores e mostre a área.
|||
```term
1 - Retângulo
2 - Triângulo
3 - Círculo
Opção: ⟦3⟧
Raio: ⟦2⟧
Área: 12.57
```

> [!tip] π
> `inclua biblioteca Matematica --> m` e use `m.PI`. Para arredondar: `m.arredondar(x, 2)`.

# Desafio
## Números primos
Um número é **primo** quando só é divisível por 1 e por ele mesmo: 2, 3, 5, 7, 11…

Crie a função `logico primo(inteiro n)` e use-a para mostrar todos os primos de **1 a 50**.
|||
```term
Primos até 50:
2 3 5 7 11 13 17 19 23
29 31 37 41 43 47
```

> [!tip] Divisível
> `n % d == 0` quer dizer que `d` divide `n` (resto da divisão, o **módulo**, igual a zero).

{{proxima}}
