---
aula: 08
titulo: Contadores, acumuladores e laços aninhados
sub: Os padrões mais usados dentro de um laço: contar, somar, achar o maior, e repetir uma repetição inteira.
exemplo: vendas.por
roda: sim
entradas: 80 | 150 | 120
espera: Total: R\$ 350\.0[\s\S]*Dias com 100 ou mais: 2[\s\S]*Maior venda: R\$ 150\.0[\s\S]*T2-H3
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Usar um **contador** para contar quantas vezes algo acontece.
2. Usar um **acumulador** para somar valores e calcular médias.
3. Encontrar o **maior** e o **menor** valor de uma sequência.
4. Montar **laços aninhados** e contar quantas vezes o bloco de dentro roda.

# Explicação
## Contador: quantas vezes?
Um **contador** é uma variável que **soma 1** cada vez que algo acontece.

1. **Antes** do laço, começa em `0`;
2. **dentro**, faz `contador++` quando o fato acontece;
3. **depois** do laço, tem a resposta.

> [!goal] Inicie fora do laço
> Se o `= 0` ficar **dentro** do laço, o contador volta a zero a cada volta.
||| >
```portugol
inteiro aprovados = 0
para (inteiro i = 1; i <= 5; i++) {
  leia(nota)
  se (nota >= 6.0) {
    aprovados++
  }
}
escreva(aprovados, " aprovados\n")
```

## Acumulador: quanto ao todo?
Um **acumulador** é uma variável que **soma um valor** a cada volta: o total de vendas, a soma das notas.

Ele também começa em `0` antes do laço e cresce com `+=`.

Com o total e a quantidade, a **média** sai **depois** do laço: `total / quantidade`.
||| >
```portugol
real total = 0.0
para (inteiro d = 1; d <= 3; d++) {
  leia(venda)
  total += venda
}
escreva("Média: ", total / 3, "\n")
```

## O acumulador volta a volta
Suponha que as vendas digitadas foram **80**, **150** e **120**.

A cada volta, `total` recebe **ele mesmo mais a venda**: o valor antigo não se perde, só cresce.

No fim, a média é `350.0 / 3`, cerca de **116.67**.
|||
| Volta | venda | total |
|---|---|---|
| antes | | 0.0 |
| 1 | 80 | 80.0 |
| 2 | 150 | 230.0 |
| 3 | 120 | 350.0 |

## O maior e o menor
Para achar o **maior**, guarde o maior visto até agora e compare cada novo valor com ele.

Comece com um valor que **qualquer dado vai superar**, ou com o **primeiro valor lido**.
||| >
```portugol
real maior = 0.0
para (inteiro d = 1; d <= 3; d++) {
  leia(venda)
  se (venda > maior) {
    maior = venda
  }
}
```

> [!tip] Para o menor
> Troque `>` por `<` e comece com um valor bem alto, como `999999.0`, ou com o primeiro valor lido.

## Laços aninhados
Um **laço aninhado** é um laço **dentro de outro**. Para **cada volta** do laço de fora, o de dentro roda **inteiro**.

O total de repetições é a **multiplicação**: 2 voltas fora × 3 dentro = **6** vezes.

> [!note] Linhas e colunas
> O laço de fora costuma fazer as **linhas**; o de dentro, as **colunas**.
||| >
```portugol
para (inteiro t = 1; t <= 2; t++) {
  para (inteiro h = 1; h <= 3; h++) {
    escreva("T", t, "-H", h, "  ")
  }
  escreva("\n")
}
```

```term
T1-H1  T1-H2  T1-H3
T2-H1  T2-H2  T2-H3
```

## Desenhando com laços aninhados
O laço de dentro pode depender do contador de fora. Aqui, a linha `l` tem `l` asteriscos:

```portugol
para (inteiro l = 1; l <= 4; l++) {
  para (inteiro c = 1; c <= l; c++) {
    escreva("*")
  }
  escreva("\n")
}
```
||| <
```term
*
**
***
****
```

> [!tip] Use nomes que ajudam
> `l` para linha e `c` para coluna deixam claro quem é quem. Cada laço precisa da **sua própria** variável de controle.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Contador** | variável que soma 1 a cada vez que algo acontece |
| **Acumulador** | variável que soma valores a cada volta: totais e somas |
| **Inicialização** | o valor inicial da variável, dado **antes** do laço |
| **Média** | soma dividida pela quantidade, calculada depois do laço |
| **Maior / menor** | variável que guarda o extremo visto até agora |
| **Laço aninhado** | laço dentro de outro laço |
| **Laço externo / interno** | o de fora (costuma fazer as linhas) / o de dentro (as colunas) |
| **Teste de mesa** | acompanhar no papel o valor das variáveis a cada volta |

# Resumo esquematizado
## A aula em um slide
```scheme
= Dentro de um laço | quatro padrões que resolvem a maioria dos problemas
Contador | `cont = 0` antes · `cont++` quando acontece | quantos aprovados? ;; Acumulador | `total = 0.0` antes · `total += valor` | soma, média ;; Maior / menor | compara e guarda | `se (v > maior) maior = v`
Laço aninhado | o de dentro roda inteiro a cada volta do de fora | total = voltas de fora × voltas de dentro ;; Teste de mesa | tabela com as variáveis a cada volta | o jeito de conferir um laço
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
{{codigo:9-14}}
||| <
O **acumulador** (`total`) e o **contador** (`bons`) começam em 0.

`maior` guarda o maior valor visto até agora.

## O coração do exemplo (2/4)
{{codigo:16-24}}
||| <<
A cada dia, o acumulador **soma** a venda.

O contador **conta** só os dias de 100 ou mais.

## O coração do exemplo (3/4)
{{codigo:25-28}}
||| <
`maior` troca quando aparece uma venda maior que a guardada.

No fim, ele tem a maior venda dos três dias.

## O coração do exemplo (4/4)
{{codigo:38-44}}
||| <
**Laço aninhado**: um `para` dentro do outro.

Para cada turma, o de dentro passa pelos 3 horários: 2 × 3 = 6 combinações. Cada turma fica numa linha do quadro.

# Exercício
## Parte 1 · Teste de mesa
```portugol
inteiro a = 0, s = 0, m = 0
para (inteiro i = 1; i <= 4; i++) {
  s += i
  se (i % 2 == 0) {
    a++
  }
  se (i * 3 > m) {
    m = i * 3
  }
}
```
||| <
Faça a tabela no caderno e diga o valor final de `a`, `s` e `m`.

- a) valor final de `a` ___
- b) valor final de `s` ___
- c) valor final de `m` ___

> [!tip] Monte o teste de mesa
> Uma coluna para `i`, `a`, `s` e `m`, e uma linha para cada volta do laço.

## Parte 1 · Quantos x?
```portugol
para (inteiro i = 1; i <= 3; i++) {
  para (inteiro j = 1; j <= 4; j++) {
    escreva("x")
  }
}
```
||| <
Agora conte quantas vezes `x` foi mostrado.

- d) quantos `x` ___

> [!tip] Lembre da multiplicação
> Para cada volta do laço de fora, o de dentro roda **inteiro**.

## Parte 2 · Estatísticas da turma
Crie no vsx o arquivo `estatistica.por`. Leia as notas de **5 alunos** e mostre:

1. a **média** da turma;
2. **quantos** tiraram 6 ou mais;
3. a **maior** e a **menor** nota;
4. a **porcentagem** de aprovados.
|||
```term
Nota 1: ⟦7⟧
Nota 2: ⟦4.5⟧
Nota 3: ⟦9⟧
Nota 4: ⟦6⟧
Nota 5: ⟦3⟧
Média: 5.9
Aprovados: 3 (60.0%)
Maior: 9.0 · Menor: 3.0
```

# Desafio
## Tabuada completa
Use **dois laços aninhados** para mostrar a tabuada do **1 ao 9**, um número por linha, alinhada com `\t`:

```term small
1	2	3	4	5	6	7	8	9
2	4	6	8	10	12	14	16	18
3	6	9	12	15	18	21	24	27
…
```

Depois, mude para mostrar só a **metade de baixo**: a linha `l` vai só até a coluna `l`.
||| <
### Antes de entregar, confira
- [ ] Contadores e acumuladores começam **antes** do laço?
- [ ] A média é calculada **depois** do laço?
- [ ] Cada laço tem a sua variável de controle?

{{proxima}}
