---
aula: 16
titulo: Recursividade
sub: Funções que chamam a si mesmas para resolver um problema a partir de uma versão menor dele.
exemplo: fatorial.por
roda: sim
entradas: 4
espera: fatorial\(4\) = 4 \* fatorial\(3\)[\s\S]*      fatorial\(1\) = 1[\s\S]*volta: 24[\s\S]*4! = 24
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma função **recursiva**.
2. Identificar o **caso base** e o **passo recursivo**.
3. Acompanhar a **pilha de chamadas**: a ida e a volta.
4. Comparar recursão com **laço** e evitar a recursão infinita.

# Explicação
## Uma função que chama a si mesma
Uma função é **recursiva** quando, dentro dela, há uma **chamada a ela mesma**.

A ideia: resolver um problema usando a **resposta de uma versão menor** do mesmo problema.
|||
O **fatorial** de um número (escrito `n!`) é o produto de 1 até `n`:

```term
4! = 4 × 3 × 2 × 1 = 24
```

Repare que `4! = 4 × 3!`. E `3! = 3 × 2!`. O fatorial de `n` usa o fatorial de `n − 1`: é uma definição **recursiva**.

> [!note] Exemplo do dia a dia
> Para descer uma escada de 10 degraus: desça **um** degrau e depois desça uma escada de 9. Até não haver mais degraus.

## Caso base e passo recursivo
Toda função recursiva precisa de duas partes:

- o **caso base**: um caso tão simples que a resposta é direta, **sem** chamar de novo;
- o **passo recursivo**: a chamada com um problema **menor**, que se aproxima do caso base.
||| >
```portugol
funcao inteiro fatorial(inteiro n) {
  se (n <= 1) {
    // caso base
    retorne 1
  }
  // passo recursivo
  retorne n * fatorial(n - 1)
}
```

## Sem caso base, não para
Aqui falta o `se` do caso base: `sem_fim(3)` chama `sem_fim(2)`, que chama `sem_fim(1)`, `sem_fim(0)`, `sem_fim(-1)`… sem nunca parar.

> [!goal] Sem caso base, não para
> Se a função nunca chega ao caso base, chama a si mesma para sempre. O vsx interrompe e avisa: *A função chama a si mesma sem parar*.
||| >
```portugol
funcao inteiro sem_fim(inteiro n) {
  // falta o caso base!
  retorne n * sem_fim(n - 1)
}
```

## A pilha de chamadas
Cada chamada **espera** a próxima terminar. As chamadas se empilham na **ida** e se resolvem de trás para a frente na **volta**.

O recuo mostra o **nível**: quanto mais para a direita, mais fundo na pilha.
||| >
```term
fatorial(4) = 4 * fatorial(3)
  fatorial(3) = 3 * fatorial(2)
    fatorial(2) = 2 * fatorial(1)
      fatorial(1) = 1  ← caso base
    volta: 2
  volta: 6
volta: 24
```

## Ida, caso base e volta
```scheme
= Recursão | três momentos
Ida | cada chamada abre outra, com `n` menor ;; Caso base | `fatorial(1)` responde **1** direto ;; Volta | cada uma multiplica e devolve
```

> [!note] Pilha
> **Pilha** é uma estrutura em que o último a entrar é o primeiro a sair, como uma pilha de pratos. A aula 20 volta a ela.

## Recursão ou laço?
Muitos problemas podem ser resolvidos **com laço** (forma **iterativa**) ou **com recursão**.

A função ao lado calcula o mesmo fatorial **sem recursão**: o `para` multiplica `r` por 2, 3, 4… até `n`.
||| >
```portugol
funcao inteiro fat_laco(inteiro n) {
  inteiro r = 1
  para (inteiro i = 2; i <= n; i++) {
    r = r * i
  }
  retorne r
}
```

## Laço × recursão
> [!tip] Quando usar
> Quando o problema **se define** por uma versão menor dele: fatorial, potência, pastas dentro de pastas, Torre de Hanói.
||| >
| | Laço | Recursão |
|---|---|---|
| Ideia | repetir passos | reduzir o problema |
| Memória | pouca | uma chamada por nível |
| Brilha em | contagens, somas | árvores, divisões ao meio, labirintos |

## Outros exemplos recursivos
Em todos, as perguntas de sempre:

1. Qual é o **caso base**?
2. A chamada recursiva **diminui** o problema?
3. Ela **chega** ao caso base em algum momento?

Na `soma`, o caso base é `n == 0`; cada chamada usa `n - 1`.
|||
```portugol
// soma de 1 até n
funcao inteiro soma(inteiro n) {
  se (n == 0) { retorne 0 }
  retorne n + soma(n - 1)
}
```

> [!goal] Cuidado com negativos
> `soma(-1)` vai para −2, −3… e nunca chega a 0. Um caso base `n <= 0` protege a função.

## Um procedimento recursivo
Um **procedimento** também pode ser recursivo: `contar` escreve o número e chama a si mesmo com `n - 1`.

O caso base é `n == 0`: aí ele escreve *Já!* e não chama mais.

`contar(3)` mostra: `3… 2… 1… Já!`
|||
```portugol
// contagem regressiva
// (procedimento)
funcao contar(inteiro n) {
  se (n == 0) {
    escreva("Já!\n")
  } senao {
    escreva(n, "… ")
    contar(n - 1)
  }
}
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Recursividade** (recursão) | quando uma função chama a si mesma |
| **Caso base** | caso simples, resolvido sem nova chamada; é onde a recursão para |
| **Passo recursivo** | a chamada com um problema menor |
| **Pilha de chamadas** | as chamadas em espera, uma sobre a outra |
| **Iterativo** | resolvido com laço (`para`, `enquanto`) |
| **Recursão infinita** | a função nunca chega ao caso base |
| **Fatorial** (`n!`) | produto de 1 até n: `4! = 24` |
| **Pilha** | estrutura em que o último a entrar é o primeiro a sair |

# Resumo esquematizado
## A aula em um slide
```scheme
= Recursividade | a função **chama a si mesma** com um problema menor
Caso base | resposta direta; para a recursão | `se (n <= 1) { retorne 1 }` ;; Passo | chamada **menor**, rumo ao caso base | `n * fatorial(n - 1)` ;; Pilha | empilha na ida, resolve na volta | `4 * 3 * 2 * 1`
Laço ou recursão? | os dois resolvem muitos problemas | recursão: problemas que se repetem dentro de si ;; Perguntas | base? diminui? chega? | sempre as três ;; Cuidado | sem base: não para | *A função chama a si mesma sem parar*
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:1-6}}

## O que aparece na tela
Na **ida**, cada linha abre uma chamada mais funda, até `fatorial(1)`.

Na **volta**, as chamadas terminam de baixo para cima, e cada uma devolve o resultado para a de cima.

> [!tip] Experimente
> Rode com 1, depois com 6. Quantos níveis de recuo aparecem?
||| >
{{saida:7-11}}

## O coração do exemplo (1/3)
{{codigo:11-19}}
||| <<
Uma função **recursiva** chama a si mesma.

O **caso base** é a parada: com `n` até 1, devolve 1 sem chamar de novo.

## O coração do exemplo (2/3)
{{codigo:20-27}}
||| <<
O **passo** chama `fatorial(n - 1)`: um problema menor, que acaba chegando ao caso base.

A linha do **passo** só termina depois que a chamada de dentro volta: por isso o `volta:` aparece de baixo para cima.

## O coração do exemplo (3/3)
{{codigo:5-9}}
||| <<
O parâmetro `nivel` serve só para o **recuo**: cada nível escreve alguns espaços a mais antes da linha.

Quanto mais funda a chamada, mais à direita ela aparece.

# Exercício
## Parte 1 · Acompanhe a recursão
```portugol small
funcao inteiro soma(inteiro n) {
  se (n == 0) { retorne 0 }
  retorne n + soma(n - 1)
}
funcao misterio(inteiro n) {
  se (n > 0) {
    escreva(n, " ")
    misterio(n - 2)
  }
}
```
|||
- a) `soma(3)` ___
- b) quantas chamadas `soma(3)` faz ao todo? ___
- c) o caso base de `soma` ___
- d) o que `misterio(7)` mostra? ___
- e) e `misterio(6)`? ___
- f) o que acontece com `soma(-1)`? ___

## Parte 2 · Potência e dígitos
Crie no vsx o arquivo `recursivas.por` com duas funções **recursivas** (sem laço):

1. `inteiro potencia(inteiro base, inteiro exp)`: `base` elevado a `exp`, sabendo que `b⁰ = 1` e `bᵉ = b × bᵉ⁻¹`;
2. `inteiro soma_digitos(inteiro n)`: soma dos algarismos de `n`, usando `n % 10` (o último algarismo) e `n / 10` (o resto do número).
|||
```term
Base e expoente: ⟦2⟧ ⟦10⟧
2 elevado a 10 = 1024
Número: ⟦4071⟧
Soma dos dígitos: 12
```

> [!tip] Caso base dos dígitos
> Um número menor que 10 tem um algarismo só: a soma é ele mesmo.

# Desafio
## Torre de Hanói
Três hastes (A, B, C) e discos de tamanhos diferentes na haste A. Leve todos para a C movendo **um disco por vez**, sem nunca pôr um disco maior sobre um menor.

Crie o procedimento `hanoi(inteiro n, caracter origem, caracter destino, caracter auxiliar)`.
|||
```term
Discos: ⟦3⟧
Mova o disco 1 de A para C
Mova o disco 2 de A para B
Mova o disco 1 de C para B
…
Total: 7 movimentos
```

## Torre de Hanói: a ideia
> [!tip] A ideia recursiva
> Para mover `n` discos de A para C: mova `n − 1` de A para B, mova o disco `n` de A para C, e mova os `n − 1` de B para C.

O caso base é **1 disco**: é só movê-lo direto.

{{proxima}}
|||
```term
hanoi(3, A → C)
  hanoi(2, A → B)
  disco 3 de A para C
  hanoi(2, B → C)
```

<p class="muted">Cada <code>hanoi(2)</code> se resolve do mesmo jeito, com <code>hanoi(1)</code>.</p>
