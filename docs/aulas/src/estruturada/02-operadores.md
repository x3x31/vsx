---
aula: 02
titulo: Atribuição e operadores aritméticos, relacionais e lógicos
sub: Fazer contas, comparar valores e juntar condições: os operadores que transformam dados em respostas.
exemplo: operadores.por
roda: sim
entradas: 17 | 5
espera: 17 % 5 = 2[\s\S]*Placar final: 25 pontos
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Usar a **atribuição** `=` e ler `x = x + 1` sem estranhar.
2. Fazer contas com os operadores **aritméticos**, inclusive **divisão inteira** e **resto**.
3. Comparar valores com os operadores **relacionais**.
4. Juntar condições com `e`, `ou` e `nao`, e encurtar contas com `++`, `--`, `+=`, `-=`, `*=` e `/=`.

# Explicação
## Atribuição: o sinal = quer dizer "recebe"
Na atribuição, o computador **primeiro calcula o lado direito** e **depois guarda** o resultado na variável da esquerda.

Por isso `x = x + 1` faz sentido: pega o valor de `x`, soma 1 e guarda de volta em `x`.

> [!goal] = não é ==
> `=` **guarda** um valor. `==` **pergunta** se dois valores são iguais.
||| >
```portugol
inteiro x = 5    // x recebe 5
x = x + 1        // 5 + 1: x vale 6
x = x * 2        // 6 * 2: x vale 12

inteiro total
total = x + 3    // total recebe 15
```

<div class="memory"><div class="cell"><span class="label">x</span><div class="val">5 → 6 → 12</div><div class="kind">a caixa troca de valor</div></div></div>

## Operadores aritméticos
| Operador | Faz | Exemplo | Resultado |
|---|---|---|---|
| `+` | soma | `17 + 5` | `22` |
| `-` | subtração | `17 - 5` | `12` |
| `*` | multiplicação | `17 * 5` | `85` |
| `/` | divisão | `17 / 5` e `17 / 5.0` | `3` e `3.4` |
| `%` | **módulo**: o resto da divisão (só inteiros) | `17 % 5` | `2` |

> [!tip] O `+` também junta textos
> `"Oi, " + nome` cola os dois textos. Isso se chama **concatenação**.

## Divisão inteira e módulo
Quando os **dois números são inteiros**, a divisão `/` dá um **inteiro**: a parte depois da vírgula é descartada.

Se um deles for **real**, o resultado é real: `17 / 5.0` dá `3.4`.

O operador `%` se chama **módulo**: ele devolve o **resto**, o que sobra na divisão de inteiros. Lê-se "17 módulo 5".
|||
```term
  17 | 5
 -15   3    ← 17 / 5 = 3
  --
   2        ← 17 % 5 = 2
```

| Para que serve o módulo | Exemplo |
|---|---|
| saber se é **par** | `n % 2 == 0` |
| separar **horas e minutos** | `130 / 60` = 2 h e `130 % 60` = 10 min |
| pegar o **último dígito** | `437 % 10` = 7 |

## Operadores relacionais
Eles **comparam** dois valores e respondem sempre `verdadeiro` ou `falso` (um valor `logico`).

Leia cada operador como uma **pergunta**: `17 > 5` pergunta *"17 é maior que 5?"*.

Também comparam textos: `nome == "Ana"`.
||| >>
| Sinal | Pergunta | Exemplo | Resposta |
|---|---|---|---|
| `>` | maior? | `17 > 5` | verdadeiro |
| `<` | menor? | `17 < 5` | falso |
| `>=` | maior ou igual? | `6 >= 6` | verdadeiro |
| `<=` | menor ou igual? | `7 <= 6` | falso |
| `==` | igual? | `5 == 5` | verdadeiro |
| `!=` | diferente? | `'A' != 'B'` | verdadeiro |

## A comparação vira um valor
O resultado de uma comparação pode ir para uma **variável lógica**.

Na segunda linha, o programa pergunta *"nota é maior ou igual a 6.0?"* e guarda a resposta em `aprovado`.

Depois, `aprovado` pode ser mostrada com `escreva` ou usada para decidir algo, como você vai ver na Aula 05.
|||
```portugol
real nota = 7.5
logico aprovado = nota >= 6.0
escreva(aprovado)
// mostra: verdadeiro
```

## Operadores lógicos: e, ou, nao
Juntam duas respostas `logico` numa só.

- `e`: verdadeiro só se **as duas** forem verdadeiras.
- `ou`: verdadeiro se **pelo menos uma** for verdadeira.
- `nao`: **inverte** a resposta.
|||
| A | B | A `e` B | A `ou` B | `nao` A |
|---|---|---|---|---|
| V | V | V | V | F |
| V | F | F | V | F |
| F | V | F | V | V |
| F | F | F | F | V |

<p class="muted">Esta é a <b>tabela-verdade</b>: todas as combinações possíveis. V = verdadeiro, F = falso.</p>

## Operadores lógicos no código
`entra` só é verdadeiro se a pessoa tiver 16 anos ou mais **e** tiver carteirinha.

`fim_de_semana` é verdadeiro no domingo (dia 1) **ou** no sábado (dia 7).

`dia_util` é o **contrário** de `fim_de_semana`.
|||
```portugol
logico entra =
  idade >= 16 e carteirinha

logico fim_de_semana =
  dia == 1 ou dia == 7

logico dia_util =
  nao fim_de_semana
```

<p class="muted">A conta pode continuar na linha de baixo: o Portugol lê as duas como uma só.</p>

## Atribuição especial: contas mais curtas
Quando a conta usa **a própria variável**, dá para escrever mais curto.

Somar 1 se chama **incremento** (`++`); tirar 1, **decremento** (`--`).

Leia `p += 5` como *"p recebe p mais 5"*: o sinal da conta vem antes do `=`.
|||
| Curto | É o mesmo que | Se `p` valia 10 |
|---|---|---|
| `p++` | `p = p + 1` | `11` |
| `p--` | `p = p - 1` | `9` |
| `p += 5` | `p = p + 5` | `15` |
| `p -= 3` | `p = p - 3` | `7` |
| `p *= 2` | `p = p * 2` | `20` |
| `p /= 2` | `p = p / 2` | `5` |

## Contadores e placares
A atribuição especial é muito usada em **contadores** e **placares**: valores que vão mudando aos poucos.

O placar `gols` começa em 0 e ganha 1 a cada gol com `++`.

O `saldo` perde dinheiro com `-=` e ganha com `+=`. Cada linha usa o valor que a anterior deixou.
||| >
```portugol
inteiro gols = 0
gols++           // marcou: 1
gols++           // marcou de novo: 2

real saldo = 100.0
saldo -= 25.5    // gastou: 74.5
saldo += 10.0    // recebeu: 84.5
```

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Operador** | símbolo que faz uma operação: `+`, `>`, `e`… |
| **Operando** | cada valor que o operador usa: em `a + b`, `a` e `b` |
| **Atribuição** | guardar um valor numa variável com `=` (lê-se "recebe") |
| **Divisão inteira** | divisão entre inteiros que descarta a parte decimal: `17 / 5` = 3 |
| **Módulo** | o operador `%`: o resto da divisão inteira, `17 % 5` = 2 |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Operador relacional** | compara dois valores e responde verdadeiro ou falso: `>`, `==`… |
| **Operador lógico** | junta respostas lógicas: `e`, `ou`, `nao` |
| **Tabela-verdade** | tabela com todas as combinações de verdadeiro e falso de uma operação lógica |
| **Incremento / decremento** | somar 1 (`++`) / tirar 1 (`--`) de uma variável |
| **Concatenação** | juntar textos com `+`: `"Oi, " + nome` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Operadores | transformam valores em novos valores
Atribuição | `=` calcula a direita e guarda na esquerda | `x = x + 1` ;; Atribuição especial | encurta a conta com a própria variável | `p++` `p += 5` `p *= 2`
Aritméticos | dão um **número** | `+ - * /` e `%` (módulo) ;; Relacionais | dão `verdadeiro` ou `falso` | `> < >= <= == !=` ;; Lógicos | juntam respostas lógicas | `e` `ou` `nao`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns com operadores
inteiro / inteiro | descarta a parte decimal | `17 / 5` = 3 ;; real na conta | resultado real | `17 / 5.0` = 3.4 ;; = ou == | `=` guarda · `==` compara | `nota == 10`
Ordem | `*` `/` `%` vêm antes de `+` `-` | `2 + 3 * 4` = 14 ;; e · ou | `e` exige as duas · `ou` basta uma | `V e F` = F · `V ou F` = V
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida:1-9}}

## O que aparece na tela (1/2)
{{saida:11-19}}
||| <
Os **relacionais** respondem `verdadeiro` ou `falso`: 17 é maior que 5, mas não é igual a 5.

Nos **lógicos**, os dois números são positivos, então `e` dá verdadeiro. Nenhum é par, então `ou` dá falso, e `nao` inverte para verdadeiro.

## O que aparece na tela (2/2)
{{saida:21}}

O placar começou em 10 e mudou com `+=`, `-=`, `*=` e `++`: 10 + 5 = 15, − 3 = 12, × 2 = 24, + 1 = **25**.
|||
> [!tip] Rode de novo com outros números
> Tente **20** e **4**: o resto vira 0 e os dois são pares. Depois tente **-3** e **2**: veja o que muda nos lógicos.

> [!goal] E se o segundo número for 0?
> Divisão por zero não existe na matemática, e o programa para com erro. Nas próximas aulas, você vai aprender a evitar isso com `se`.

## O coração do exemplo (1/4)
{{codigo:13-21}}
||| <<
Os **aritméticos** fazem contas.

Entre dois inteiros, `/` dá a divisão **inteira**, sem vírgula. `%` é o **módulo**: o resto da divisão.

## O coração do exemplo (2/4)
{{codigo:23-30}}
||| <<
Os **relacionais** comparam dois valores e respondem `verdadeiro` ou `falso`.

`==` é igual; `!=`, diferente.

## O coração do exemplo (3/4)
{{codigo:32-42}}
||| <
Os **lógicos** juntam respostas: `e` (as duas verdadeiras), `ou` (pelo menos uma) e `nao` (inverte).

## O coração do exemplo (4/4)
{{codigo:44-50}}
||| <
A **atribuição especial** usa o próprio valor: `pontos += 5` é o mesmo que `pontos = pontos + 5`.

`++` soma 1.

# Exercício
## Parte 1 · Calcule sem o computador
Considere `inteiro a = 10`, `inteiro b = 3` e `logico ok = verdadeiro`. Escreva o resultado.

- a) `a + b * 2` ___
- b) `a / b` ___
- c) `a % b` ___
- d) `a / 4.0` ___
- e) `a > b e b > 5` ___
- f) `a > b ou b > 5` ___
- g) `nao ok` ___
- h) `a % 2 == 0` ___
|||
> [!tip] Confira no vsx
> Depois de responder no caderno, escreva um programa com `escreva(a + b * 2)` e as outras expressões para conferir cada resposta.

> [!note] Atenção na letra a
> Multiplicação vem **antes** da soma, como na matemática. Na Aula 03 você vai ver a ordem completa dos operadores.

## Parte 2 · Tempo de tela
Crie no vsx o arquivo `tempo.por`. O programa deve:

1. ler quantos **minutos** um aluno passou no celular no dia (um `inteiro`);
2. mostrar esse tempo em **horas e minutos**, usando `/` e `%`;
3. guardar numa variável `logico` se o tempo **passou de 3 horas** (180 minutos) e mostrar;
4. somar **30 minutos de bônus** à variável com `+=` e mostrar o novo total.
|||
```term
Minutos no celular hoje: ⟦200⟧
Isso é 3 h e 20 min
Passou de 3 horas? verdadeiro
Com o bônus: 230 minutos
```
<p class="muted small">Um jeito possível de a tela ficar.</p>

> [!tip] Dica
> As horas são `minutos / 60`; o que sobra, `minutos % 60`.

# Desafio
## Quanto vale no final?
Sem rodar, descubra o valor de `x` depois de cada linha. Monte uma tabela no caderno, linha por linha, e só depois confira no vsx.

```portugol
inteiro x = 4
x += 6
x *= 3
x--
x /= 4
x = x % 4 + x
x -= 2 * x
escreva(x)
```
|||
### Antes de entregar, confira
- [ ] Usei `/` e `%` com inteiros quando queria parte inteira e resto?
- [ ] Coloquei pelo menos um real na conta quando queria casas decimais?
- [ ] Usei `==` para comparar e `=` para guardar?

{{proxima}}
