---
aula: 22
titulo: Depuração e testes
sub: Encontrar e corrigir erros com método, e escrever testes que conferem o programa sozinhos.
exemplo: testes.por
roda: parcial
fora: depurador passo a passo com pontos de parada (só no Portugol Studio)
espera: \[rastro\] a=3 b=9 c=5 m=5[\s\S]*✘ maior\(3, 9, 5\): esperado 9, obtido 5[\s\S]*Falhas: 1
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. **Ler** a mensagem de erro e ir direto à linha indicada.
2. **Depurar** com rastros (`escreva`) e teste de mesa.
3. Escrever **casos de teste**: entrada e saída esperada.
4. Fazer o programa **testar a si mesmo** e mostrar as falhas.

# Explicação
## Depurar é investigar
**Depurar** (em inglês, *debug*) é encontrar a **causa** de um erro e corrigi-la. O erro em si se chama **bug**.

Depurar não é tentar mudanças ao acaso: é um **método**.

> [!note] Por que "bug"?
> *Bug* é "inseto" em inglês: em 1947, uma mariposa presa num computador causou uma falha.
|||
```scheme
Reproduzir | achar uma entrada que **sempre** causa o erro
v
Localizar | descobrir **em que linha** o valor fica errado
v
Corrigir | mudar só o necessário e **testar de novo**
```

## Primeira pista: a mensagem
Nos erros de **sintaxe** e de **execução**, o vsx diz **o que** aconteceu e **em que linha**. Leia com calma: a mensagem costuma dizer a solução.

> [!goal] Um erro de cada vez
> Corrija o **primeiro** erro e rode de novo. Um erro pode causar vários avisos depois dele.
||| >
| Mensagem do vsx | O que fazer |
|---|---|
| *Para comparar, use "=="* | trocar `=` por `==` no `se` |
| *"soma" não foi declarado* | declarar ou corrigir o nome |
| *A posição 4 não existe em "notas"* | rever o limite do laço |
| *Divisão por zero.* | conferir o divisor antes |

## A linha nem sempre é a culpada
> [!tip] A linha nem sempre é a culpada
> A linha indicada é onde o problema **apareceu**. A causa pode estar antes: um índice calculado errado lá em cima, por exemplo.

Ao lado, o vsx aponta o `escreva`, mas o erro nasceu antes: o último índice deveria ser `TAM - 1`.
||| >
```portugol
const inteiro TAM = 4
real notas[TAM]
inteiro ultimo = TAM  // a causa
// o vsx aponta esta linha:
escreva(notas[ultimo])
```

## Rastros com escreva
Erros de **lógica** não têm mensagem. Para ver **por dentro**, coloque `escreva` que mostram os valores no meio do caminho: são os **rastros**.

Com uma constante `RASTREAR`, os rastros ligam e desligam numa linha só.
||| >
```portugol
se (RASTREAR) {
  escreva("[rastro] a=", a,
          " m=", m, "\n")
}
```

## Lendo o rastro
O rastro mostra que `m` virou 5 depois de ter sido 9: o erro está na comparação com `c`.

Sem o rastro, você só veria o resultado errado, sem saber **onde** ele nasceu.
||| >>
```term
    [rastro] a=3 b=9 c=5 m=5
✘ maior(3, 9, 5): esperado 9, obtido 5
```

> [!fora] Depurador passo a passo
> O Portugol Studio tem um **depurador**: roda uma linha por vez e para nos **pontos de parada**. O vsx não tem; nele, use rastros e teste de mesa.

## Casos de teste
Um **caso de teste** é uma entrada com a **saída esperada**, decidida **antes** de rodar. Bons casos cobrem:

```scheme
Comum | o caso típico | `maior(1, 2, 3)` → 3 ;; Posições | o maior em cada lugar | 1º, 2º e 3º ;; Limites | zero, negativos, iguais | `maior(5, 5, 5)` → 5
```

## Casos para maior(a, b, c)
> [!tip] O caso que pega
> O erro do exemplo só aparece quando o maior está no **meio** e `c` é maior que `a`. Testar só `1, 2, 3` não acharia.
||| >
| Caso | Esperado | Por quê |
|---|---|---|
| `maior(9, 2, 3)` | 9 | maior no 1º |
| `maior(3, 9, 5)` | 9 | maior no 2º, `c` > `a` |
| `maior(1, 2, 3)` | 3 | maior no 3º |
| `maior(-4, -1, -9)` | −1 | negativos |

## O programa que testa a si mesmo
Em vez de conferir na mão, escreva um procedimento que **compara** o obtido com o esperado e avisa.

São **testes automáticos**: a cada mudança no código, rode os testes e veja se algo quebrou.
||| >>
```portugol
funcao conferir(
    cadeia caso, inteiro obtido,
    inteiro esperado) {
  se (obtido == esperado) {
    escreva("✔ ", caso, "\n")
  } senao {
    escreva("✘ ", caso,
      ": esperado ", esperado)
    escreva(", obtido ", obtido, "\n")
  }
}
```

## Testes que avisam
> [!note] Regressão
> Quando uma correção estraga outra parte que funcionava, é uma **regressão**. Os testes automáticos pegam na hora.

> [!tip] Profissionais fazem assim
> Em empresas, o código só entra no sistema depois de passar por centenas de testes automáticos.
||| >>
```term
✔ maior(9, 2, 3)
✘ maior(3, 9, 5): esperado 9, obtido 5
✔ maior(1, 2, 3)
✔ maior(-4, -1, -9)
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Bug** | um erro no programa |
| **Depurar** (debug) | encontrar a causa de um erro e corrigi-la |
| **Rastro** | `escreva` temporário que mostra valores durante a execução |
| **Depurador** | ferramenta que roda o programa linha por linha |
| **Ponto de parada** (breakpoint) | linha onde o depurador pausa o programa |
| **Caso de teste** | entrada com a saída esperada, decidida antes de rodar |
| **Teste automático** | código que confere outro código e aponta as falhas |
| **Regressão** | uma correção que estraga o que já funcionava |

# Resumo esquematizado
## A aula em um slide
```scheme
= Depuração e testes | achar a **causa** com método e **provar** que funciona
Mensagem | o que houve e em que linha | corrigir o primeiro erro ;; Rastros | `escreva` com os valores do meio | constante `RASTREAR` ;; Teste de mesa | anotar cada variável, linha a linha | no papel
Casos de teste | entrada + esperado, **antes** de rodar | comum, posições, limites ;; Automáticos | o programa confere a si mesmo | `conferir(caso, obtido, esperado)` ;; Fora do vsx | depurador e pontos de parada | Portugol Studio
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >>
{{saida:1-4}}

## O que aparece na tela
O 3º caso falhou: o rastro mostra `m=5`, mas o maior era 9.

> [!tip] Sua vez
> Corrija a linha do erro (`c > a` deve ser `c > m`), rode e veja **Falhas: 0**. Depois mude `RASTREAR` para `falso`.
||| >>
{{saida:5-9}}

## O coração do exemplo (1/4)
{{codigo:9-14}}
||| <<
Esta função tem um **erro de lógica** de propósito: roda sem aviso, mas dá a resposta errada.

`m` guarda o maior até agora. A última comparação usa `a` em vez de `m`.

## O coração do exemplo (2/4)
{{codigo:15-19}}
||| <<
O **rastro** mostra os valores por dentro da função a cada chamada.

Com `RASTREAR` falso, ele some sem apagar o código.

## O coração do exemplo (3/4)
{{codigo:26-38}}
||| <
Um **teste** compara o valor **obtido** com o **esperado**.

Se forem diferentes, mostra os dois e conta uma falha.

## O coração do exemplo (4/4)
{{codigo:41-47}}
||| <
Cada teste chama `maior` com valores escolhidos.

`maior(3, 9, 5)` revela o erro: `m` vira 5, porque 5 é maior que `a` (3), mesmo sendo menor que 9.

# Exercício
## Parte 1 · Ache o erro
```portugol small
// deveria somar de 1 até n
funcao inteiro soma_ate(inteiro n) {
  inteiro s = 0
  para (inteiro i = 1; i < n; i++) {
    s += i
  }
  retorne s
}
```
||| <
- a) `soma_ate(3)` deveria dar ___
- b) mas dá ___
- c) a linha do erro ___
- d) a correção ___
- e) um caso que **não** revela o erro ___
- f) um caso-limite para testar ___

## Parte 2 · Escreva os testes
Crie no vsx o arquivo `testar.por` com as funções:

1. `inteiro absoluto(inteiro n)`: o valor sem sinal;
2. `logico bissexto(inteiro ano)`;
3. o procedimento `conferir` do exemplo.

Escreva **pelo menos 6 casos de teste**, incluindo limites, e mostre o total de falhas.

> [!tip] Lógico vira inteiro
> Para conferir um `logico`, compare com uma expressão: `conferir("bissexto(1900)", bissexto(1900) == falso …)`, ou crie um `conferir_logico`.
||| <
```term
✔ absoluto(-5)
✔ absoluto(0)
✔ absoluto(7)
✔ bissexto(2024)
✔ bissexto(1900)
✔ bissexto(2000)
Falhas: 0
```

# Desafio
## Caça aos bugs
```portugol
real v[4] = {6.0, 8.0, 5.0, 9.0}
real soma = 0.0
inteiro acima
para (inteiro i = 0; i <= 4; i++) {
  soma += v[i]
}
real media = soma / 3
para (inteiro i = 0; i < 4; i++) {
  se (v[i] > media) { acima = acima + 1 }
}
```
||| <<
O programa deveria mostrar a **média** e **quantos** valores ficaram acima dela. Ele tem **3 erros**. Use rastros e testes para encontrá-los.

## Caça aos bugs: pistas
Esperado:

```term
Média: 7.0
Acima: 2
```

> [!tip] Dica
> Um erro é de **execução**, um é de **lógica** e um pode passar despercebido no vsx, mas não em outras linguagens.

{{proxima}}
|||
Comece com um rastro dentro do primeiro laço e confira cada volta:

```portugol
escreva("[rastro] i=", i,
        " soma=", soma, "\n")
```
