---
aula: 03
titulo: Expressões e precedência de operadores
sub: Em que ordem o computador resolve uma conta, e como os parênteses decidem o resultado.
exemplo: expressoes.por
roda: sim
entradas: 7 | 8 | 9 | 4
espera: Sem parênteses: 18\.0[\s\S]*Média ponderada: 7\.8[\s\S]*Aprovado\? verdadeiro
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Reconhecer uma **expressão** e o tipo do valor que ela produz.
2. Aplicar a **ordem de precedência** dos operadores do Portugol.
3. Usar **parênteses** para mudar a ordem e deixar a conta clara.
4. Passar **fórmulas da matemática** para o código sem cair em armadilhas.

# Explicação
## O que é uma expressão
Uma **expressão** é uma combinação de valores, variáveis e operadores que o computador **resolve até virar um único valor**.

| Expressão | Tipo do resultado |
|---|---|
| `(p1 + p2) / 2` | número: **aritmética** |
| `media >= 6.0` | logico: **relacional** |
| `media >= 6.0 e faltas <= 15` | logico: **lógica** |
||| <
O valor de uma expressão pode ser **guardado**, **mostrado** ou **usado em outra expressão**:

```portugol
real media = (p1 + p2) / 2
escreva(media * 10)
logico ok = media >= 6.0
```

> [!tip] Operando e operador
> Em `p1 + p2`, `p1` e `p2` são os **operandos**; `+` é o **operador**.

## A ordem de precedência {.compact}
Numa expressão com vários operadores, o computador segue uma **ordem fixa**, chamada **precedência**, de cima para baixo:

| Ordem | Operadores |
|---|---|
| 1º | `( )` parênteses |
| 2º | `nao` e o sinal de negativo `-x` |
| 3º | `*` `/` `%` |
| 4º | `+` `-` |
| 5º | `>` `<` `>=` `<=` |
| 6º | `==` `!=` |
| 7º | `e` |
| 8º | `ou` |
|||
> [!goal] Empate: da esquerda para a direita
> Essa regra se chama **associatividade**: operadores do **mesmo nível** são resolvidos na ordem em que aparecem: `20 - 6 - 4` é `(20 - 6) - 4` = **10**, não 18.

> [!note] É a mesma regra da matemática
> Multiplicação e divisão antes de soma e subtração. O que a matemática não tem são os relacionais e os lógicos, que ficam sempre **por último**.

## Resolvendo passo a passo
Resolva sempre **uma operação por vez**, reescrevendo a expressão:

```term
2 + 3 * 4 - 10 / 5
2 + ⟦12⟧ - 10 / 5   * primeiro
2 + 12 - ⟦2⟧   depois /
⟦14⟧ - 2   + e -: da esquerda
⟦12⟧
```
|||
Com parênteses, a ordem muda:

```term
(2 + 3) * 4
⟦5⟧ * 4    os parênteses primeiro
⟦20⟧
```

> [!tip] Faça como no caderno
> Sublinhe a operação da vez, resolva e reescreva. É assim que se confere uma expressão sem errar.

## Parênteses mudam o resultado
A média de três notas **sem parênteses** fica errada: a divisão vem antes da soma, então só `trab` é dividido por 3.

Com notas 7, 8 e 9: a errada faz `7 + 8 + 3` = **18.0**; a certa faz `24 / 3` = **8.0**.
|||
```portugol
real errada =
  p1 + p2 + trab / 3

real certa =
  (p1 + p2 + trab) / 3
```

> [!tip] Na dúvida, use parênteses
> Parênteses a mais não atrapalham e deixam a conta mais fácil de ler.

## Média ponderada
Na **média ponderada**, cada nota tem um peso. Aqui, as provas têm peso 2 e o trabalho, peso 1. Os pesos somam 2 + 2 + 1 = **5**.

O `*` já vem antes do `+`, então não precisa de parênteses nos pesos; mas a soma toda precisa, para dividir só no fim.
|||
```portugol
real p =
  (p1 * 2 + p2 * 2 + trab) / 5
```

Com notas 7, 8 e 9: `(14 + 16 + 9) / 5` = `39 / 5` = **7.8**.

## Expressões lógicas: e antes de ou
O `e` é resolvido **antes** do `ou`, como a multiplicação antes da soma:

```term
verdadeiro ou falso e falso
verdadeiro ou ⟦falso⟧  e primeiro
⟦verdadeiro⟧
```

> [!note] Uma expressão pode continuar na linha de baixo
> O Portugol junta as linhas até a expressão terminar.
|||
Quando a regra mistura `e` e `ou`, escreva os parênteses para mostrar o que você quer:

```portugol
// entra quem tem 16 ou mais
// ou quem tem menos de 12 anos
// e está acompanhado
logico entra = idade >= 16 ou
  (idade < 12 e acompanhado)
```

## Da matemática para o Portugol
| Na matemática | No Portugol |
|---|---|
| média de a e b | `(a + b) / 2` |
| b² − 4ac | `b * b - 4 * a * c` |
| IMC: peso ÷ altura² | `peso / (altura * altura)` |
| °C para °F | `c * 9.0 / 5 + 32` |
| 15% de desconto | `preco - preco * 15 / 100.0` |
||| <
> [!goal] A armadilha dos inteiros
> Com `inteiro c = 25`: `9 / 5 * c + 32` dá **57**, porque `9 / 5` dá 1 (divisão inteira). Já `c * 9 / 5 + 32` dá **77**, e `9.0 / 5 * c + 32` dá **77.0**.

> [!tip] Regra prática
> Quando a fórmula tem divisão, coloque um número **real** (com ponto) na conta, ou use variáveis `real`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Expressão** | combinação de valores, variáveis e operadores que resulta em um único valor |
| **Avaliar** | resolver uma expressão até chegar ao valor final |
| **Precedência** | a ordem em que os operadores são resolvidos: `*` antes de `+` |
| **Associatividade** | a regra para operadores do mesmo nível: da esquerda para a direita |
| **Operador unário** | operador que usa um só operando: `nao ok`, `-x` |
| **Operador binário** | operador que usa dois operandos: `a + b`, `a > b` |
| **Expressão aritmética** | dá um número: `(a + b) / 2` |
| **Expressão relacional / lógica** | dá verdadeiro ou falso: `nota >= 6.0 e faltas <= 15` |

# Resumo esquematizado
## A aula em um slide
```scheme
= Expressão | valores + variáveis + operadores que viram **um único valor**
1º `( )` -> 2º `nao` e `-x` -> 3º `* / %` -> 4º `+ -` -> 5º `> < >= <=` -> 6º `== !=` -> 7º `e` -> 8º `ou`
Mesmo nível | da esquerda para a direita | `20 - 6 - 4` = 10 ;; Parênteses | mudam a ordem e deixam claro | `(p1 + p2 + trab) / 3` ;; Inteiros | divisão inteira corta a parte decimal | `9 / 5` = 1
Passo a passo | uma operação por vez, reescrevendo a expressão ;; Lógicas | `e` antes de `ou`: use parênteses ao misturar | `a ou (b e c)`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida}}

## O coração do exemplo (1/2)
{{codigo:17-25}}
||| <
Sem parênteses, a **divisão vem antes** da soma: só o trabalho é dividido por 3.

Com parênteses, primeiro soma, depois divide. Na média ponderada, `*` vem antes de `+`.

## O coração do exemplo (2/2)
{{codigo:33-39}}
||| <
Nas expressões lógicas, `e` vem antes de `ou`. Os parênteses deixam claro o que vem primeiro.

> [!tip] Experimente
> Troque `(p1 + p2 + trab) / 3` por `p1 + p2 + trab / 3` e rode de novo com as mesmas notas: o resultado muda.

# Exercício
## Parte 1 · Resolva passo a passo
Com `inteiro a = 8` e `inteiro b = 3`, resolva no caderno, uma operação por vez, e escreva o resultado.

- a) `a + b * 2 - 1` ___
- b) `(a + b) * 2 - 1` ___
- c) `a / b * b` ___
- d) `a % b + a / b` ___
- e) `a - b - 2` ___
- f) `a > b e b > 4 ou a == 8` ___
- g) `nao (a > b)` ___
- h) `a > b ou b > 4 e a == 1` ___

## Parte 2 · Conversor e IMC
Crie no vsx o arquivo `conversor.por`. O programa deve:

1. ler uma temperatura em **Celsius** e mostrar em **Fahrenheit** (`C × 9 ÷ 5 + 32`) e em **Kelvin** (`C + 273.15`);
2. ler o **peso** (kg) e a **altura** (m) e mostrar o **IMC** (`peso ÷ altura²`);
3. guardar numa variável `logico` se o IMC está na faixa **normal**: de 18.5 até menos de 25.

Ao lado, um jeito possível de a tela ficar.
|||
```term
Temperatura em Celsius: ⟦25⟧
Fahrenheit: 77.0
Kelvin: 298.15
Peso (kg): ⟦70⟧
Altura (m): ⟦1.75⟧
IMC: 22.857142857142858
Faixa normal? verdadeiro
```

> [!tip] Dica
> Use variáveis `real` e confira cada fórmula com uma conta que você sabe de cabeça: 0 °C são 32 °F.

# Desafio
## Onde vão os parênteses?
Copie cada expressão e coloque parênteses para que ela dê o resultado pedido. Confira no vsx com `escreva`.

| Expressão | Tem que dar |
|---|---|
| `10 - 4 - 2` | 8 |
| `2 + 3 * 4 + 1` | 25 |
| `20 / 2 + 3 * 2` | 26 |
| `1 + 2 * 3 - 4` | 5 |
|||
### Antes de entregar, confira
- [ ] Resolvi uma operação por vez, reescrevendo a expressão?
- [ ] Usei parênteses quando a fórmula tinha soma antes da divisão?
- [ ] Ao misturar `e` e `ou`, deixei a ordem clara com parênteses?

{{proxima}}
