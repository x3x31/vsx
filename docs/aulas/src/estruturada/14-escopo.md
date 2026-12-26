---
aula: 14
titulo: Escopo e passagem por valor e por referência
sub: Onde cada variável existe, e quando uma função pode mudar a variável de quem a chamou.
exemplo: ordem.por
roda: sim
entradas: 9 | 2 | 5
espera: Depois de tentar_zerar: 9[\s\S]*Em ordem: 2 5 9[\s\S]*Trocas feitas: 2
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é **escopo** e diferenciar variável **local** de **global**.
2. Entender a passagem **por valor**: o parâmetro recebe uma **cópia**.
3. Usar a passagem **por referência** com `&` para mudar a variável original.
4. Escolher entre retorno, referência e variável global.

# Explicação
## Escopo: onde a variável existe
**Escopo** é a região do programa onde uma variável **existe** e pode ser usada.

Uma variável declarada **dentro de um bloco** `{ }` só existe ali: é uma variável **local**. Quando o bloco termina, ela some.

> [!goal] Fora do escopo
> O vsx avisa: *"parcial" não foi declarado*. Para `inicio()`, essa variável nunca existiu.
|||
```portugol
funcao calcular() {
  inteiro parcial = 10  // local
}
funcao inicio() {
  calcular()
  escreva(parcial)   // erro!
}
```

## Blocos também têm escopo
A regra vale para `se`, `para` e `enquanto`: o `i` criado no `para` só existe **dentro do laço**.

Depois da chave que fecha o laço, o `i` some, e o vsx avisa: *"i" não foi declarado*.

> [!note] Precisa do valor depois?
> Declare a variável **antes** do bloco: assim ela continua existindo quando o bloco acaba.
||| >
```portugol
para (inteiro i = 0; i < 3; i++) {
  escreva(i)
}
escreva(i)   // erro!
```

## Local e global
Uma variável declarada **fora de todas as funções**, direto em `programa { }`, é **global**: todas as funções enxergam.

No exemplo, `trocas` conta quantas vezes `trocar` foi chamada, e qualquer função pode ler esse total.
|||
```portugol
programa {
  inteiro trocas = 0  // global
  funcao trocar(…) {
    trocas++  // usa a global
  }
}
```

## Local × global
A tabela resume as diferenças entre os dois tipos de variável.

> [!tip] Prefira locais
> Com muitas globais, qualquer função pode mudar tudo e fica difícil achar erros. Use global só para o que é **do programa inteiro**, como um contador.
||| >
| | Local | Global |
|---|---|---|
| Onde nasce | dentro de um bloco | direto no `programa` |
| Quem enxerga | só o bloco | todas as funções |
| Quanto dura | até o bloco acabar | o programa todo |

## Passagem por valor: uma cópia
Até agora, todo parâmetro recebeu uma **cópia** do argumento. Isso é a **passagem por valor**: mudar o parâmetro **não muda** a variável de quem chamou.

> [!note] É uma proteção
> A função não estraga, sem querer, as variáveis de quem a chamou.
|||
```portugol
funcao tentar_zerar(inteiro x) {
  x = 0  // muda só a cópia
}
inteiro n = 9
tentar_zerar(n)
escreva(n)  // 9
```

## A cópia, passo a passo
Acompanhe `n` e `x` durante a chamada de `tentar_zerar(n)`:

```scheme
n | vale **9** em `inicio` -> chamada | `x` recebe uma **cópia**: 9 -> x = 0 | muda só a cópia
v
fim da função | `x` some; `n` continua **9**
```

## Passagem por referência: o original
Com `&` antes do nome, o parâmetro **não é cópia**: ele é **outro nome** para a própria variável da chamada. É a **passagem por referência**.

> [!goal] Só variáveis
> `trocar(p, 3)` dá erro: *o valor 2 deve ser uma variável inteiro*. Um número não tem onde guardar.
||| >
```portugol
funcao trocar(
    inteiro &a, inteiro &b) {
  inteiro aux = a
  a = b
  b = aux
}
inteiro p = 1, q = 2
trocar(p, q)
// agora p = 2 e q = 1
```

## Devolver mais de um valor
Use referência quando a função precisa **mudar** a variável, ou **devolver mais de um valor**.

`dividir` calcula o quociente e o resto de uma vez: os dois resultados vão para `quoc` e `resto`, as variáveis de quem chamou.
||| >
```portugol
funcao dividir(inteiro a, inteiro b,
    inteiro &q, inteiro &r) {
  q = a / b
  r = a % b
}
// quoc = 3 e resto = 2
dividir(17, 5, quoc, resto)
```

## Vetores já vão por referência
**Vetores** passados para funções já funcionam como **referência**, sem `&`: a função mexe no vetor original.

Depois de `zerar(notas, 4)`, as quatro posições de `notas` valem 0 também em quem chamou.
||| >
```portugol
funcao zerar(
    inteiro v[], inteiro n) {
  para (inteiro i = 0; i < n; i++) {
    v[i] = 0
  }
}
```

## A escolha certa
```scheme
= Como a função entrega o resultado? | três caminhos
Retorno | **um** valor; a forma mais clara | `retorne a + b` ;; Referência `&` | muda a variável ou devolve **vários** | `trocar(p, q)` ;; Global | dado do programa inteiro; use pouco | `trocas++`
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Escopo** | região do programa onde a variável existe e pode ser usada |
| **Variável local** | declarada dentro de um bloco; some quando o bloco termina |
| **Variável global** | declarada direto em `programa`; todas as funções enxergam |
| **Bloco** | trecho entre `{ }`: função, `se`, `para`, `enquanto`… |
| **Passagem por valor** | o parâmetro recebe uma cópia; o original não muda |
| **Passagem por referência** | com `&`: o parâmetro é outro nome para a variável original |
| **Efeito colateral** | quando uma função muda algo fora dela (global ou referência) |
| **Variável auxiliar** | variável temporária, como o `aux` da troca |

# Resumo esquematizado
## A aula em um slide
```scheme
= Escopo e passagem | **onde** a variável existe e **quem** pode mudá-la
Local | dentro de um bloco; some no fim | `inteiro aux = a` ;; Global | direto no `programa`; todos enxergam | `inteiro trocas = 0` ;; Por valor | o parâmetro é uma **cópia** | `funcao f(inteiro x)`
Por referência | `&`: é a **própria** variável | `funcao trocar(inteiro &a, inteiro &b)` ;; Vetores | já vão como referência | `funcao zerar(inteiro v[], …)` ;; Cuidado | `&` só aceita variáveis | `trocar(p, 3)` dá erro
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida}}

> [!tip] Experimente
> Coloque `&` em `tentar_zerar(inteiro &x)` e rode de novo: agora o número **zera** e muda a ordem.

## O coração do exemplo (1/3)
{{codigo:8-12}}

{{codigo:29-31}}
||| <
**Por valor**: `x` recebe uma **cópia** do argumento.

Zerar `x` não muda a variável de quem chamou: depois de `tentar_zerar(n1)`, `n1` continua igual.

## O coração do exemplo (2/3)
{{codigo:14-22}}
||| <<
**Por referência** (`&`): `a` e `b` **são** as próprias variáveis da chamada; trocar aqui troca lá.

`aux` é **local**: só existe dentro de `trocar`. `trocas` é **global**: vale no programa todo.

## O coração do exemplo (3/3)
{{codigo:33-35}}
||| <<
Três comparações com troca bastam para pôr 3 números em ordem.

A 1ª e a 2ª levam o maior para o fim; a 3ª acerta os dois primeiros. A global `trocas` conta quantas trocas aconteceram.

# Exercício
## Parte 1 · O programa
```portugol
programa {
  inteiro g = 1
  funcao a(inteiro x) {
    x = x + 10
    g = g + 1
  }
  funcao b(inteiro &x) {
    x = x + 10
  }
```
|||
```portugol
  funcao inicio() {
    inteiro n = 5
    a(n)
    escreva(n, " ", g, "\n")
    b(n)
    escreva(n, "\n")
  }
}
```

<p class="muted">O programa continua da coluna da esquerda para a da direita.</p>

## Parte 1 · O que aparece na tela?
- a) 1ª linha na tela ___
- b) 2ª linha na tela ___
- c) `g` é local ou global? ___
- d) em `a`, `x` é cópia ou referência? ___
- e) e em `b`? ___
- f) `b(5)` funciona? ___
|||
> [!tip] Pense como o computador
> Anote no caderno os valores de `n` e `g` depois de cada linha de `inicio()`. Lembre: sem `&`, a função recebe uma cópia; com `&`, recebe a própria variável.

## Parte 2 · Mínimo e máximo
Crie no vsx o arquivo `minmax.por` com o procedimento:

`minmax(real v[], inteiro n, real &menor, real &maior)`

que encontra o menor e o maior valor de um vetor e devolve os dois **por referência**. Em `inicio()`, leia 5 temperaturas e mostre o resultado.
|||
```term
Temperatura 1: ⟦28⟧
…
Temperatura 5: ⟦31.5⟧
Menor: 22.0
Maior: 33.0
Variação: 11.0
```

> [!tip] Começo
> `menor` e `maior` começam com `v[0]`; depois o laço compara do índice 1 em diante.

# Desafio
## Caixa eletrônico
Crie `notas(inteiro valor, inteiro &n50, inteiro &n20, inteiro &n10)`, que calcula quantas notas de 50, 20 e 10 formam um saque, sempre usando as **maiores** primeiro.

Use uma global `saques` para contar quantos saques foram feitos. Recuse valores que não são múltiplos de 10.

> [!tip] Divisão inteira e módulo
> `valor / 50` dá quantas notas de 50; `valor % 50` (o **módulo**, resto da divisão) é o que sobra.
|||
```term
Valor do saque: ⟦180⟧
50: 3 · 20: 1 · 10: 1
Valor do saque: ⟦75⟧
Valor inválido.
Valor do saque: ⟦0⟧
Saques feitos: 1
```

{{proxima}}
