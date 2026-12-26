---
aula: 09
titulo: Vetores: declaração, acesso e manipulação
sub: Guardar muitos valores do mesmo tipo sob um só nome, e percorrê-los com um laço.
exemplo: notas.por
roda: sim
entradas: 8 | 4.5 | 9.5 | 6
espera: Média da turma: 7\.0[\s\S]*Ana: 8\.0[\s\S]*Carla: 9\.5[\s\S]*Bruno: 6\.0
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **vetor** e por que ele é necessário.
2. Declarar vetores com tamanho fixo e com valores iniciais.
3. Acessar cada posição pelo **índice**, lembrando que ele começa em **0**.
4. **Percorrer** um vetor com `para` para guardar, consultar e alterar valores.

# Explicação
## Por que vetores?
Para guardar as notas de 4 alunos, você criaria 4 variáveis: `n1`, `n2`, `n3`, `n4`. E para 40 alunos?

Pior: para saber **quem ficou acima da média**, é preciso **guardar todas** as notas primeiro, calcular a média e só depois comparar.
||| >
Um **vetor** (ou **array**) é **uma variável com várias posições**, todas do **mesmo tipo**:

<div class="memory tight"><div class="cell"><span class="label">notas[0]</span><div class="val">8.0</div></div><div class="cell"><span class="label">notas[1]</span><div class="val">4.5</div></div><div class="cell"><span class="label">notas[2]</span><div class="val">9.5</div></div><div class="cell"><span class="label">notas[3]</span><div class="val">6.0</div></div></div>

Cada posição tem um número, o **índice**, e funciona como uma variável comum.

## Declarando um vetor
O **tamanho** vai entre colchetes `[ ]` e **não muda** depois.

```portugol
// 4 posições, valem 0.0
real notas[4]
// 10 posições, valem 0
inteiro gols[10]
// já nasce com valores
cadeia nomes[3] =
  {"Ana", "Bruno", "Carla"}
// tamanho 3, contado pelos valores
real precos[] = {5.0, 6.5, 7.0}
```
||| <
> [!tip] Use uma constante para o tamanho
> `const inteiro TAM = 4` e depois `real notas[TAM]`. Para mudar o tamanho, basta trocar um número.

> [!note] Vetor sem valores
> Um vetor declarado sem valores começa com **zeros** (`0`, `0.0`) ou textos vazios.

## Índice: começa em zero
A **primeira** posição é a **0**. Num vetor de tamanho 4, os índices vão de **0 a 3**.

```portugol
// guarda na 1ª posição
notas[0] = 8.0
// mostra a 3ª
escreva(notas[2])
// muda a 2ª
notas[1] += 1
// lê direto na 4ª
leia(notas[3])
```
|||
O índice pode ser uma **variável** ou uma **expressão**: `notas[i]`, `notas[i + 1]`, `notas[TAM - 1]` (a última).

> [!goal] Fora do vetor
> `notas[4]` num vetor de tamanho 4 **não existe**. O vsx para e avisa: *A posição 4 não existe em "notas" (vai de 0 a 3)*.

## Percorrendo um vetor
**Percorrer** é passar por todas as posições, uma de cada vez. O `para` é perfeito: o contador vira o índice.

Na 1ª volta, `i` vale 0 e o `leia` guarda em `notas[0]`; na última, `i` vale `TAM - 1`.

> [!tip] Repare no limite
> `i < TAM`, e não `i <= TAM`: o último índice é `TAM - 1`.
||| >
```portugol
para (inteiro i = 0; i < TAM; i++) {
  leia(notas[i])
}
```

## Consultando o vetor
Depois, outro laço **consulta** o que foi guardado: as notas continuam no vetor.

Para cada posição `i`, o programa compara a nota com a média. Se for maior, mostra o nome que está **na mesma posição** do vetor `nomes`.
||| >
```portugol
para (inteiro i = 0; i < TAM; i++) {
  se (notas[i] > media) {
    escreva(nomes[i], "\n")
  }
}
```

## Vetores paralelos
**Vetores paralelos** guardam dados que se correspondem pelo **mesmo índice**: `nomes[2]` e `notas[2]` são da mesma aluna.

> [!note] Mesmo tipo
> Um vetor guarda **um tipo só**. Por isso nome e nota ficam em dois vetores.
||| >
```portugol
cadeia nomes[3] =
  {"Ana", "Bruno", "Carla"}
real notas[3] = {8.0, 4.5, 9.5}

// mostra Carla: 9.5
escreva(nomes[2], ": ", notas[2])
```

## Tamanho de um vetor
Para saber o **tamanho** de um vetor, use a biblioteca **Util**: a função `numero_elementos` conta as posições.

Ela ajuda quando o vetor nasce com valores e o tamanho não foi escrito, como em `real precos[] = {5.0, 6.5, 7.0}`.
||| >
```portugol
inclua biblioteca Util --> u

// mostra 3
escreva(u.numero_elementos(notas))
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Vetor** (array) | variável com várias posições do mesmo tipo, sob um só nome |
| **Posição** (elemento) | cada valor guardado no vetor |
| **Índice** | o número da posição, que começa em 0 |
| **Tamanho** | quantas posições o vetor tem; fixo depois de declarado |
| **Percorrer** | passar por todas as posições, normalmente com `para` |
| **Inicialização** | dar valores ao vetor na declaração: `{8.0, 4.5}` |
| **Vetores paralelos** | vetores cujos dados se correspondem pelo mesmo índice |
| **Estrutura de dados** | jeito organizado de guardar vários dados; o vetor é a mais simples |

# Resumo esquematizado
## A aula em um slide
```scheme
= Vetor | **uma variável, várias posições**, todas do mesmo tipo
Declarar | tamanho entre `[ ]`, fixo | `real notas[TAM]` · `{8.0, 4.5}` ;; Acessar | pelo índice, de **0 a TAM − 1** | `notas[0]` · `notas[i]` ;; Percorrer | `para` com o contador como índice | `para (inteiro i = 0; i < TAM; i++)`
Paralelos | mesmo índice, dados ligados | `nomes[i]` e `notas[i]` ;; Tamanho | biblioteca Util | `u.numero_elementos(v)` ;; Cuidado | índice fora da faixa para o programa | `notas[4]` num vetor de 4
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida:1-6}}

## O que aparece na tela
{{saida:7-11}}
|||
Depois de guardar as quatro notas, o programa ainda **lembra** de todas: por isso consegue listar quem ficou acima da média.

A última linha mostra uma posição **alterada**: `notas[1] = 6.0` trocou a nota do Bruno.

> [!tip] Experimente errar
> Troque `i < TAM` por `i <= TAM` e rode: o vsx mostra o erro de posição que não existe.

## O coração do exemplo (1/4)
{{codigo:9-13}}
||| <
Um **vetor** guarda vários valores do mesmo tipo com um só nome. `TAM` diz quantas **posições** ele tem.

A primeira posição é a **0**: com 4 posições, os **índices** vão de 0 a 3.

`nomes` já nasce preenchido com `{…}`; `notas` começa vazio.

## O coração do exemplo (2/4)
{{codigo:15-21}}
||| <<
O índice `i` anda de 0 até `TAM - 1`. `notas[i]` é a posição da vez.

O `leia` guarda a nota nessa posição e o `soma +=` acumula. Depois do laço, a média é a soma dividida por `TAM`.

## O coração do exemplo (3/4)
{{codigo:25-33}}
||| <
As notas **continuam guardadas** no vetor.

Um segundo laço consulta cada posição e mostra só quem passou da média. Sem o vetor, seria preciso digitar as notas de novo.

## O coração do exemplo (4/4)
{{codigo:35-39}}
||| <
Para **alterar** uma posição, basta usar o índice: `notas[1]` é a segunda posição, a do Bruno.

As outras posições não mudam.

# Exercício
## Parte 1 · Acompanhe o vetor
```portugol
inteiro v[5] = {3, 8, 1, 6, 4}
v[0] = v[4] + 1
v[2] = v[2] * 10
para (inteiro i = 1; i < 5; i += 2) {
  v[i] = 0
}
```
||| <
Depois do trecho, qual o valor de:

- a) `v[0]` ___
- b) `v[1]` ___
- c) `v[2]` ___
- d) `v[3]` ___
- e) `v[4]` ___
- f) Qual índice daria erro: `v[5]` ou `v[0]`? ___

## Parte 2 · Temperaturas da semana
Crie no vsx o arquivo `temperaturas.por`. O programa deve:

1. ler a temperatura de **7 dias** num vetor `real`;
2. mostrar a **média** da semana;
3. mostrar **quantos dias** ficaram acima da média e **quais** (pelo número do dia);
4. mostrar as temperaturas **de trás para a frente**.
||| >
```term
Dia 1: ⟦30⟧
…
Dia 7: ⟦29⟧
Média: 30.5
Acima da média: dias 3, 4, 6 (3 dias)
Do último ao primeiro: 29.0 32.0 …
```

> [!tip] De trás para a frente
> `para (inteiro i = 6; i >= 0; i--)`.

# Desafio
## Inverter o vetor
Leia **5 números** num vetor e **inverta o próprio vetor**: o primeiro troca com o último, o segundo com o penúltimo… Depois mostre o vetor.

Não vale só mostrar ao contrário: as posições precisam **trocar de lugar**.
|||
> [!tip] Troca de dois valores
> Use uma variável auxiliar: `aux = v[i]`, `v[i] = v[j]`, `v[j] = aux`. Quantas trocas são necessárias para 5 números?

```term
Antes:  1 2 3 4 5
Depois: 5 4 3 2 1
```

{{proxima}}
