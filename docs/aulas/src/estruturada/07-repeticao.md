---
aula: 07
titulo: Estruturas de repetição: para, enquanto e faca...enquanto
sub: Repetir comandos sem copiar código: quando se sabe quantas vezes, enquanto uma condição valer, ou pelo menos uma vez.
exemplo: repeticao.por
roda: sim
entradas: 7 | abc | vsx123
espera: 7 x 10 = 70[\s\S]*3\.\.\. 2\.\.\. 1\.\.\. já![\s\S]*tentativa 2
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é um **laço de repetição** e uma **iteração**.
2. Usar `para` quando se sabe **quantas vezes** repetir.
3. Usar `enquanto` quando a repetição depende de uma **condição**.
4. Usar `faca…enquanto` quando o bloco precisa rodar **pelo menos uma vez**, e evitar o **laço infinito**.

# Explicação
## Por que repetir?
Para mostrar a tabuada do 7, você escreveria **10 linhas quase iguais**. E se fossem 1000?

Um **laço de repetição** (ou **loop**) executa o mesmo bloco **várias vezes**. Cada volta do laço se chama **iteração**.
||| >
```portugol
// sem laço: repetitivo
escreva(7 * 1, "\n")
escreva(7 * 2, "\n")
escreva(7 * 3, "\n")
// … até 10

// com laço: 3 linhas
para (inteiro i = 1; i <= 10; i++) {
  escreva(7 * i, "\n")
}
```

## para: um número certo de vezes
O `para` tem **três partes**, separadas por `;`:

1. **início**: cria e inicia o contador, `inteiro i = 1`;
2. **condição**: repete enquanto for verdade, `i <= 10`;
3. **passo**: muda o contador a cada volta, `i++`.

```portugol
para (inteiro i = 1; i <= 10; i++) {
  escreva(n, " x ", i, " = ",
          n * i, "\n")
}
```
||| <
```scheme
1 · início | `i = 1`, só uma vez -> 2 · condição | `i <= 10`? Se falsa, acaba
v
3 · bloco | mostra uma linha -> 4 · passo | `i++`, volta ao 2
```

> [!tip] Contando de outro jeito
> De 10 a 1: `i = 10; i >= 1; i--`. De 2 em 2: `i += 2`.

## enquanto: repete enquanto valer
O `enquanto` **testa a condição antes** de cada volta. Se ela já começar falsa, o bloco **não roda nenhuma vez**.

Use quando **não se sabe** quantas voltas serão: depende do que acontece dentro do laço.
|||
```portugol
inteiro conta = 3
enquanto (conta > 0) {
  escreva(conta, "... ")
  conta--
}
escreva("já!\n")
```

```term
3... 2... 1... já!
```

> [!goal] Algo dentro precisa mudar
> Sem o `conta--`, a condição nunca fica falsa.

## faca…enquanto: pelo menos uma vez
O `faca…enquanto` **roda o bloco primeiro** e **testa depois**. Por isso o bloco sempre roda **pelo menos uma vez**.

É o laço ideal para **pedir um dado até ele estar certo**: senha, opção de menu, nota entre 0 e 10.
|||
```portugol
cadeia senha
faca {
  escreva("Senha: ")
  leia(senha)
} enquanto (senha != "vsx123")
escreva("Entrou!\n")
```

> [!note] Repare no fim
> A condição fica **depois** do bloco, e repete enquanto ela for **verdadeira**: enquanto a senha for diferente.

## Laço infinito
Um **laço infinito** nunca termina: a condição **nunca fica falsa**. O programa trava, repetindo para sempre.

```portugol
inteiro i = 1
enquanto (i <= 10) {
  escreva(i, "\n")
  // falta o i++:
  // i vale 1 para sempre
}
```
|||
**Causas comuns:**

- esquecer de mudar a variável da condição;
- mudar na direção errada: `i--` quando devia ser `i++`;
- condição que é sempre verdadeira: `enquanto (i >= 0)` com `i` crescendo.

> [!tip] No vsx
> Se o programa não parar, toque no botão de **parar** da execução e corrija o laço.

## Qual laço usar?
| Situação | Laço |
|---|---|
| sei **quantas vezes**: 10 linhas, 50 alunos | `para` |
| repete **enquanto** algo valer, pode ser zero vezes | `enquanto` |
| precisa rodar **pelo menos uma vez**: menu, validação | `faca…enquanto` |
|||
> [!note] Todos fazem tudo
> Qualquer laço pode ser escrito com qualquer um dos três. A escolha certa deixa o código **mais curto e mais claro**.

> [!tip] pare também sai do laço
> O comando `pare`, da Aula 06, também **interrompe** um laço na hora.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Laço de repetição** (loop) | estrutura que executa o mesmo bloco várias vezes |
| **Iteração** | cada volta do laço |
| **Contador** | variável que conta as voltas: o `i` do `para` |
| **Condição de parada** | a condição que, quando fica falsa, encerra o laço |
| **Pré-teste** | testa antes de cada volta: `para` e `enquanto` |
| **Pós-teste** | testa depois da volta: `faca…enquanto` |
| **Laço infinito** | laço cuja condição nunca fica falsa |
| **Validação** | conferir se um dado digitado é aceitável, pedindo de novo se não for |

# Resumo esquematizado
## A aula em um slide
```scheme
= Laço de repetição | executa o mesmo bloco várias vezes; cada volta é uma **iteração**
`para` | sei quantas vezes | `para (inteiro i = 1; i <= 10; i++)` ;; `enquanto` | testa **antes**; pode rodar 0 vezes | `enquanto (conta > 0)` ;; `faca … enquanto` | testa **depois**; roda pelo menos 1 vez | menu, senha, validação
Laço infinito | a condição nunca fica falsa | lembre de mudar a variável ;; `pare` | sai do laço na hora | também vale no `escolha`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida:1-11}}

## O que aparece na tela
O começo é a **tabuada**: o `para` repetiu a mesma linha 10 vezes, só mudando o `i`.

Depois vem a **contagem regressiva**, feita com `enquanto`, de 3 até 1, toda na mesma linha.

Na senha, digite primeiro algo errado e depois **vsx123**: o `faca enquanto` pergunta de novo até acertar.
|||
{{saida:12-15}}

## O coração do exemplo (1/3)
{{codigo:12-15}}
||| <
`para`: a contagem fica no cabeçalho. Começa em 1, vai enquanto `i <= 10` e soma 1 a cada volta (`i++`).

> [!tip] Experimente
> Troque `i++` por `i += 2` e veja só as linhas ímpares da tabuada.

## O coração do exemplo (2/3)
{{codigo:17-23}}
||| <
`enquanto` testa **antes** de cada volta.

A contagem desce de 3 até 1 e então sai do laço.

## O coração do exemplo (3/3)
{{codigo:25-35}}
||| <
`faca...enquanto` testa **depois**: roda pelo menos uma vez.

A senha é pedida até vir a certa.

# Exercício
## Parte 1 · Quantas vezes roda?
Diga **o que aparece** em cada trecho.

- a) `para (inteiro i = 1; i <= 5; i++) { escreva(i) }` ___
- b) `para (inteiro i = 10; i > 0; i -= 3) { escreva(i, " ") }` ___
- c) `inteiro x = 5` e `enquanto (x < 5) { escreva(x) x++ }` ___
- d) `inteiro x = 5` e `faca { escreva(x) x++ } enquanto (x < 5)` ___
- e) `para (inteiro i = 0; i < 3; i++) { escreva("oi ") }` ___

## Parte 2 · Média da turma com validação
Crie no vsx o arquivo `turma.por`. O programa deve:

1. perguntar **quantos alunos** a turma tem;
2. usar um `para` para ler a **nota de cada aluno**;
3. usar `faca…enquanto` para **pedir de novo** se a nota não estiver entre 0 e 10;
4. no fim, mostrar a **média** da turma.
|||
```term
Quantos alunos? ⟦2⟧
Nota do aluno 1: ⟦12⟧
Nota inválida! Digite de 0 a 10.
Nota do aluno 1: ⟦8⟧
Nota do aluno 2: ⟦6⟧
Média da turma: 7.0
```

> [!tip] Some as notas
> Crie `real soma = 0.0` antes do laço e faça `soma += nota` a cada volta.

# Desafio
## Adivinhe o número
O programa sorteia um número de **1 a 100** e o jogador tenta adivinhar. A cada palpite, diga **"É maior"** ou **"É menor"**; ao acertar, mostre em **quantas tentativas**.

Para sortear: `inclua biblioteca Util --> u` e `inteiro segredo = u.sorteia(1, 100)`.
|||
```term
Palpite: ⟦50⟧
É menor
Palpite: ⟦25⟧
É maior
Palpite: ⟦37⟧
Acertou em 3 tentativas!
```

{{proxima}}
