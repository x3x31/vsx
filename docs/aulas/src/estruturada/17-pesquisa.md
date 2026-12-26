---
aula: 17
titulo: Pesquisa sequencial e binária
sub: Dois jeitos de encontrar um valor num vetor, e por que um deles é muito mais rápido.
exemplo: busca.por
roda: sim
entradas: 71
espera: Sequencial: posição 12 em 13 passos[\s\S]*olha v\[7\] = 40[\s\S]*Binária: posição 12 em 4 passos
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Fazer uma **pesquisa sequencial** num vetor qualquer.
2. Fazer uma **pesquisa binária** num vetor **ordenado**.
3. Devolver a **posição** encontrada, ou **−1** quando o valor não está lá.
4. Comparar as duas pelo **número de passos**.

# Explicação
## O problema da busca
**Pesquisar** (ou **buscar**) é descobrir **se** um valor está no vetor e **em que posição**.

O resultado mais útil é a **posição** (o índice). Quando o valor não existe, a convenção é devolver **−1**, que nunca é um índice válido.
|||
```scheme
= Pesquisa | o valor está no vetor? em que posição?
Achou | devolve o **índice** | `12` ;; Não achou | devolve **−1** | índice impossível
```

> [!note] Está em toda parte
> Procurar um contato no celular, um aluno na chamada, um produto pelo código: são pesquisas.

## Pesquisa sequencial
A **pesquisa sequencial** (ou **linear**) olha as posições **uma por uma**, do começo ao fim, até achar.

A função devolve a **posição** onde achou, ou **−1** se o valor não está no vetor.

> [!tip] O retorne dentro do laço
> Ao achar, o `retorne i` encerra a função na hora: não perde tempo olhando o resto.
||| >
```portugol
funcao inteiro sequencial(
    inteiro v[], inteiro n,
    inteiro alvo) {
  para (inteiro i = 0; i < n; i++) {
    se (v[i] == alvo) {
      // achou: para aqui
      retorne i
    }
  }
  // olhou tudo e não achou
  retorne -1
}
```

## Sequencial: vantagem e desvantagem
**Vantagem:** funciona em **qualquer** vetor, ordenado ou não.

**Desvantagem:** no pior caso, olha **todos** os elementos. Com 1 milhão de elementos, até 1 milhão de comparações.

Ao lado, procurando **46**: foram 9 comparações até achar.
|||
```term
v: 3 8 12 15 21 27 33 40 46
olha v[0] = 3
olha v[1] = 8
…
olha v[7] = 40
olha v[8] = 46 → achou!
```

## Pesquisa binária: a ideia
Pense em procurar uma palavra no **dicionário**: você abre no meio, vê se a palavra vem antes ou depois e **descarta metade**.

A **pesquisa binária** faz isso num vetor **ordenado**: olha o elemento do **meio** e descarta a metade onde o valor não pode estar.
|||
Um vetor ordenado com 16 números:

```term
3 8 12 15 21 27 33 40
46 52 58 63 71 77 84 90
```

> [!goal] Só com vetor ordenado
> Num vetor desordenado, descartar metade pode jogar fora justamente o valor procurado.

## Binária passo a passo
Procurando **71** no vetor de 16 números:

1. o meio é `v[7]` = 40; 71 é **maior**, então vai à direita;
2. `v[11]` = 63: maior, direita de novo;
3. `v[13]` = 77: **menor**, esquerda;
4. `v[12]` = 71: **achou!**

O trecho caiu de 16 para 8, 4, 2 e 1 elemento.
||| >
```term
olha v[7]  = 40 → maior: direita
olha v[11] = 63 → maior: direita
olha v[13] = 77 → menor: esquerda
olha v[12] = 71 → achou!
```

## Pesquisa binária: o código
Duas variáveis marcam o **trecho** onde o valor ainda pode estar: `ini` e `fim`. A cada volta, o trecho cai pela **metade**.

`(ini + fim) / 2` é uma **divisão inteira**: o meio é sempre um índice.
||| >
```portugol
inteiro ini = 0, fim = n - 1
enquanto (ini <= fim) {
  inteiro meio = (ini + fim) / 2
  se (v[meio] == alvo) {
    retorne meio
  } senao se (v[meio] < alvo) {
    ini = meio + 1  // direita
  } senao {
    fim = meio - 1  // esquerda
  }
}
retorne -1
```

## Quando o trecho fica vazio
Quando `ini` passa de `fim`, o trecho ficou **vazio**: o valor não está no vetor, e a função devolve −1.

> [!tip] Faça o teste de mesa
> Anote `ini`, `fim` e `meio` a cada volta. É o jeito mais seguro de entender (e de achar erros).
|||
Teste de mesa procurando **71**:

| ini | fim | meio | v[meio] |
|---|---|---|---|
| 0 | 15 | 7 | 40 |
| 8 | 15 | 11 | 63 |
| 12 | 15 | 13 | 77 |
| 12 | 12 | 12 | 71 ✔ |

## Quantos passos?
| Elementos | Sequencial (pior caso) | Binária (pior caso) |
|---|---|---|
| 16 | 16 | 5 |
| 1 000 | 1 000 | 10 |
| 1 000 000 | 1 000 000 | 20 |
|||
Cada passo da binária **divide por 2**. De 1 milhão, em 20 divisões sobra 1 elemento.

> [!note] O preço da binária
> O vetor precisa estar **ordenado**, e ordenar também custa. Vale a pena quando se **pesquisa muitas vezes** no mesmo vetor. A próxima aula é sobre ordenação.

> [!tip] Logaritmo
> O número de passos da binária é o **logaritmo na base 2** do tamanho: quantas vezes dá para dividir por 2.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Pesquisa** (busca) | descobrir se um valor está no vetor e em que posição |
| **Pesquisa sequencial** (linear) | olha um por um, do começo ao fim |
| **Pesquisa binária** | olha o meio e descarta metade; exige vetor ordenado |
| **Alvo** (chave) | o valor procurado |
| **Vetor ordenado** | elementos em ordem crescente (ou decrescente) |
| **Pior caso** | a situação que exige mais passos, como o valor não estar no vetor |
| **−1** | valor devolvido quando não acha: não é um índice válido |
| **Logaritmo na base 2** | quantas vezes um número pode ser dividido por 2 até chegar a 1 |

# Resumo esquematizado
## A aula em um slide
```scheme
= Pesquisa | achar a **posição** de um valor, ou **−1**
Sequencial | um por um; qualquer vetor | `se (v[i] == alvo) retorne i` ;; Binária | olha o meio, descarta metade; **ordenado** | `meio = (ini + fim) / 2` ;; Passos | 1 milhão: até 1 milhão × 20 | sequencial × binária
Achou | retorna o índice na hora | `retorne meio` ;; Não achou | trecho vazio ou fim do vetor | `retorne -1` ;; Cuidado | binária em vetor desordenado | resultado errado
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:1-2}}

A sequencial olhou as posições de 0 a 12, uma por uma: 13 passos até achar o 71.

## O que aparece na tela
A binária olhou só **4** posições: cada uma descartou metade do que sobrava.

> [!tip] Experimente
> Procure 3 (o primeiro), 90 (o último) e 50 (que não existe). Em qual caso a sequencial ganha?
||| >
{{saida:3-8}}

## O coração do exemplo (1/3)
{{codigo:25-34}}
||| <
A **pesquisa binária** só funciona em vetor **ordenado**.

`ini` e `fim` marcam o pedaço onde o número ainda pode estar; `meio` é a posição do centro. `&passos` devolve a contagem para quem chamou.

## O coração do exemplo (2/3)
{{codigo:35-46}}
||| <
Se o do meio é o procurado, achou. Se é **menor**, o alvo só pode estar à **direita**: `ini` pula para depois do meio. Se é maior, `fim` vem para antes.

Se `ini` passar de `fim`, o número não existe: devolve **-1**.

## O coração do exemplo (3/3)
{{codigo:56-62}}
||| <
O mesmo número é procurado das duas formas.

Com 16 números, a sequencial pode levar até 16 passos; a binária, no máximo 5, porque descarta metade a cada passo.

# Exercício
## Parte 1 · Teste de mesa da binária
Vetor ordenado com 10 elementos, procurando **37**:

```term
índice: 0  1  2  3  4  5  6  7  8  9
valor:  4  9 13 18 25 31 37 42 50 61
```

Preencha cada volta: `ini`, `fim`, `meio`, `v[meio]` e a decisão.
||| <
- a) 1ª volta: `meio` e `v[meio]` ___
- b) a decisão da 1ª volta ___
- c) 2ª volta: `meio` e `v[meio]` ___
- d) 3ª volta: `meio` e `v[meio]` ___
- e) quantos passos ao todo? ___
- f) e a sequencial, quantos? ___

## Parte 2 · Chamada da turma
Crie no vsx o arquivo `chamada.por` com um vetor de 8 nomes **em ordem alfabética** e:

1. a função `inteiro buscar(cadeia nomes[], cadeia alvo)`, sequencial;
2. em `inicio()`, um laço que lê nomes até digitar `fim` e responde se o aluno está na turma e em que número da chamada.
|||
```term
Nome: ⟦Carla⟧
Carla é o número 3 da chamada.
Nome: ⟦Zeca⟧
Zeca não está na turma.
Nome: ⟦fim⟧
```

> [!tip] Número da chamada
> A posição começa em 0, a chamada em 1: mostre `pos + 1`.

# Desafio
## Binária com nomes
Refaça a busca da Parte 2 como **pesquisa binária**. Para comparar textos em ordem alfabética, use a função abaixo, que devolve um número negativo, zero ou positivo:

```portugol
funcao inteiro comparar(
    cadeia a, cadeia b)
```

Mostre também quantos passos cada busca levou.
|||
> [!tip] Como comparar
> Percorra os dois textos com `t.obter_caracter` e compare os caracteres: `'a' < 'b'` é verdadeiro. O primeiro caracter diferente decide.

```term
Nome: ⟦Helena⟧
Helena é o número 8 (4 passos).
```

{{proxima}}
