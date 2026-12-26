---
aula: 04
titulo: Comandos de entrada, saída e conversão de tipos
sub: Conversar com quem usa o programa: perguntar, receber, transformar o tipo do dado e mostrar o resultado bem organizado.
exemplo: recibo.por
roda: sim
entradas: Ana | 3 | 4.5 | 15
espera: A pagar:\s+R\$ 11\.48[\s\S]*PED-300
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Mostrar textos e valores com `escreva`, usando `\n` e `\t`.
2. Receber dados com `leia`, um ou vários de uma vez.
3. Converter tipos com a biblioteca **Tipos**: texto para número e número para texto.
4. **Arredondar** e **cortar** casas decimais com segurança.

# Explicação
## Saída: o comando escreva
`escreva` mostra na tela tudo o que estiver entre os parênteses, **separado por vírgulas**: textos, variáveis e expressões.

Ele **não pula linha sozinho**: quem pula é o `\n` no fim do texto.

> [!tip] limpa()
> O comando `limpa()` apaga tudo o que já está na tela.
|||
```portugol
escreva("Olá, ", nome, "!\n")
escreva("Dobro: ", n * 2, "\n")
escreva("Nome\tNota\n")
escreva("Ana\t9.5\n")
```

```term
Olá, Ana!
Dobro: 14
Nome    Nota
Ana     9.5
```

## Caracteres especiais
Alguns caracteres não dá para digitar direto dentro do texto. Para eles usamos a **barra invertida** `\`: ela avisa que a letra seguinte é especial.

Essa combinação se chama **caractere de escape**. O `n` vem de *new line* (linha nova) e o `t`, de *tab* (tabulação).

Sem o `\`, a aspa terminaria o texto antes da hora.
|||
| Escreva | Faz |
|---|---|
| `\n` | pula para a linha de baixo |
| `\t` | avança até a próxima coluna (tabulação) |
| `\"` | mostra uma aspa dentro do texto |

```portugol
escreva("Ela disse \"oi\"")
```

```term
Ela disse "oi"
```

## Entrada: o comando leia
`leia` **para o programa** e espera a pessoa digitar e confirmar. O que foi digitado vai para a variável.

Sempre **escreva a pergunta antes**: quem usa o programa precisa saber o que digitar.

Um `leia` pode receber **várias variáveis**: cada uma recebe uma resposta, na ordem.

> [!note] Em `cadeia`, entra a linha inteira
> `leia(nome)` com `cadeia` guarda o texto todo, com espaços: `Ana Souza`.
|||
```portugol
inteiro qtd
real preco
escreva("Quantidade e preço: ")
leia(qtd, preco)
```

> [!goal] O tipo da variável é conferido
> Se a variável é `inteiro` e a pessoa digita `abc`, o vsx avisa: *Era esperado um número*. Para `real`, use **ponto**: `4.5`.

## Conversão de tipos
Às vezes o dado chega num tipo e você precisa dele em outro.

- **Automática**: um `inteiro` vira `real` sozinho quando precisa. `real total = qtd * preco` funciona mesmo com `qtd` inteiro.
- **Explícita**: de **texto para número** (e o contrário), você pede a conversão com a biblioteca **Tipos**.
|||
Por que um número viria como texto? Porque dados de **arquivos**, **formulários** e **códigos** costumam chegar como texto:

```portugol
cadeia cupom_txt = "15"
// cupom_txt * 2 → erro: é texto
```

> [!goal] Cuidado: real em inteiro
> Guardar um `real` num `inteiro` perde a parte decimal sem avisar: `inteiro x = 3.7` guarda **3**. Quando quiser isso, deixe claro com `real_para_inteiro`.

## A biblioteca Tipos {.compact}
Uma **biblioteca** é um conjunto de funções prontas. Para usar, inclua no começo do programa com um **apelido**: `inclua biblioteca Tipos --> t`. Depois chame com o apelido e um ponto: `t.cadeia_para_inteiro(...)`.

| Função | Converte | Exemplo → resultado |
|---|---|---|
| `cadeia_para_inteiro(txt, 10)` | texto em inteiro | `("16", 10)` → `16` |
| `cadeia_para_real(txt)` | texto em real | `("7.5")` → `7.5` |
| `inteiro_para_cadeia(n, 10)` | inteiro em texto | `(300, 10)` → `"300"` |
| `real_para_inteiro(r)` | corta os decimais | `(7.9)` → `7` |
| `cadeia_e_inteiro(txt, 10)` | confere se é inteiro | `("12a", 10)` → `falso` |

<p class="muted small">O 10 é a <b>base</b> do número: base 10 são os números decimais, os do dia a dia.</p>

## Arredondar ou cortar?
**Arredondar** aproxima para o valor mais perto: 7.86666 fica 7.87 com duas casas, ou 8.0 sem casas.

**Cortar** (truncar) joga fora as casas decimais sem olhar para elas: 7.86666 vira 7.
||| >>
| Operação | Como | 7.86666 vira |
|---|---|---|
| arredondar com 2 casas | `mat.arredondar(x, 2)` | `7.87` |
| arredondar sem casas | `mat.arredondar(x, 0)` | `8.0` |
| cortar os decimais | `t.real_para_inteiro(x)` | `7` |

## Arredondar e cortar no código
`mat.arredondar` vem da biblioteca **Matematica**; `t.real_para_inteiro`, da biblioteca **Tipos**. As duas linhas `inclua` trazem essas bibliotecas, com os apelidos `mat` e `t`.

> [!tip] Arredonde só na hora de mostrar
> Faça as contas com o valor completo e arredonde no `escreva`: assim os erros de arredondamento não se acumulam.
||| >
```portugol
inclua biblioteca Matematica --> mat
inclua biblioteca Tipos --> t

real media = 7.86666
// mostra 7.87
escreva(mat.arredondar(media, 2))
// mostra 7
escreva(t.real_para_inteiro(media))
```

## Juntando texto e número
Há dois jeitos de montar uma frase com valores:

| Jeito | Exemplo |
|---|---|
| vírgulas no `escreva` | `escreva("Total: ", 6)` |
| `+` entre texto e valor | `"Total: " + 6` |

Os dois mostram `Total: 6`.
|||
O `+` cria um **novo texto**, que pode ser guardado numa variável `cadeia`:

```portugol
cadeia pedido = "PED-" + 300
escreva(pedido)      // PED-300
```

> [!goal] Atenção à ordem
> `"Soma: " + 2 + 3` dá `Soma: 23`: o texto vem primeiro e o resto é colado. Use parênteses: `"Soma: " + (2 + 3)` dá `Soma: 5`.

# Vocabulário
## Palavras da aula (1/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Entrada** | dado que vem de fora para o programa, como o que se digita (`leia`) |
| **Saída** | o que o programa mostra (`escreva`) |
| **Caractere de escape** | combinação com `\` que vira um efeito: `\n` pula linha, `\t` tabula |
| **Biblioteca** | conjunto de funções prontas, incluído com `inclua biblioteca` |
| **Função** | comando com nome que recebe valores e devolve um resultado: `t.real_para_inteiro(7.9)` |

## Palavras da aula (2/2) {.compact}
| Termo | O que quer dizer |
|---|---|
| **Conversão implícita** | feita sozinha pela linguagem: inteiro vira real numa conta |
| **Conversão explícita** | pedida pelo programador, com uma função de conversão |
| **Truncar** | cortar as casas decimais sem arredondar: 7.9 vira 7 |
| **Arredondar** | aproximar para o valor mais próximo: 7.86 com 1 casa vira 7.9 |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Entrada → processamento → saída | o caminho de todo programa
Entrada | `leia(a, b)` espera a pessoa digitar; o tipo é conferido | pergunte antes com `escreva` -> Processamento | contas e **conversões** de tipo | `total = qtd * preco` -> Saída | `escreva` com vírgulas | `\n` pula linha · `\t` alinha
```

## A aula em um slide (2/2)
```scheme
= Conversões | mudar o tipo de um valor
Automática | inteiro vira real sozinho | `real total = qtd * preco` ;; Biblioteca Tipos | texto ↔ número | `inclua biblioteca Tipos --> t`
Texto para número | `t.cadeia_para_inteiro(txt, 10)` ;; Arredondar × cortar | `mat.arredondar(x, 2)` · `t.real_para_inteiro(x)` | 7.87 · 7
```

# No vsx
## Abra e rode o exemplo
{{passos}}

<p class="muted small">Em "Quantidade e preço", digite um, confirme e digite o outro.</p>
|||
{{saida}}

## O coração do exemplo (1/2)
{{codigo:22-28}}
||| <<
O cupom chegou como **texto** (`cadeia`). `cadeia_para_inteiro` o **converte** em número, na base 10.

Na conta, o inteiro vira real sozinho.

## O coração do exemplo (2/2)
{{codigo:30-39}}
||| <<
Na saída, `\n` pula linha e `\t` (**tabulação**) alinha em colunas.

`arredondar(final, 2)` deixa só 2 casas decimais.

# Exercício
## Parte 1 · Qual é o resultado?
Escreva o que aparece na tela ou o valor de cada expressão.

- a) `escreva("A", "\n", "B")` (quantas linhas?) ___
- b) `t.cadeia_para_inteiro("42", 10) + 8` ___
- c) `"42" + 8` ___
- d) `t.real_para_inteiro(9.99)` ___
- e) `mat.arredondar(9.99, 1)` ___
- f) `t.cadeia_e_inteiro("3.5", 10)` ___
- g) `"Total: " + 2 * 5` ___
- h) `"Total: " + 2 + 5` ___

## Parte 2 · Boletim rápido
Crie no vsx o arquivo `boletim.por`. O programa deve:

1. ler o **nome** do aluno e as **três notas** com um único `leia`;
2. ler o **ano de nascimento como texto** (`cadeia`) e converter para inteiro para calcular a **idade** em 2026;
3. mostrar um boletim alinhado com `\t`, com a **média arredondada** para 1 casa.
|||
```term
Nome: ⟦Bia⟧
Três notas: ⟦8.5⟧
⟦7⟧
⟦9.25⟧
Ano de nascimento: ⟦2010⟧

Aluno:  Bia
Idade:  16 anos
Média:  8.3
```
<p class="muted small">Um jeito possível de a tela ficar.</p>

# Desafio
## Troco em reais e centavos
Leia um valor, como `7.85`, e mostre quantos **reais** e quantos **centavos** ele tem: converta tudo para **centavos** (`inteiro`) e use `/` e `%` por 100.

```term
Valor: ⟦7.85⟧
7 reais e 85 centavos
```

> [!tip] Cuidado com o real
> `7.85 * 100` pode dar `784.9999…`. Arredonde antes de cortar: `mat.arredondar(valor * 100, 0)`, depois `t.real_para_inteiro`.
|||

### Antes de entregar, confira
- [ ] Toda pergunta aparece antes do `leia`?
- [ ] Incluí as bibliotecas que usei?
- [ ] Testei com `0.05` e `12.5`?

{{proxima}}
