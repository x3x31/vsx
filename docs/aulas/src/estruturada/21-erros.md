---
aula: 21
titulo: Tratamento de erros e validação
sub: Prever o que pode dar errado e impedir que uma resposta inválida derrube o programa.
exemplo: validacao.por
roda: sim
entradas: cem | 120 | 30 | 8
espera: Digite só números inteiros\.[\s\S]*Precisa estar entre 0 e 24\.[\s\S]*Ritmo: 15\.0 peças por hora
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Diferenciar erros de **sintaxe**, de **execução** e de **lógica**.
2. **Validar** a entrada: repetir a pergunta até a resposta ser válida.
3. **Prevenir** erros de execução, como a divisão por zero.
4. Avisar o erro pelo **retorno** de uma função, com mensagens claras.

# Explicação
## Três tipos de erro
```scheme
Sintaxe | o código está **mal escrito**; o vsx aponta **antes** de rodar: *Era esperado "("* | `se nota > 6 {` ;; Execução | o código roda, mas **para** no meio; o vsx avisa: *Divisão por zero.* | `10 / 0` · `v[5]` num vetor de 5 ;; Lógica | roda até o fim, mas o **resultado** está errado; **nenhum aviso**: só testando | `media = a + b / 2`
```

> [!note] Tratamento de erros
> **Tratar** um erro é prever que ele pode acontecer e decidir o que fazer, em vez de deixar o programa parar.

## Prevenir em vez de capturar
> [!goal] O Portugol não tem "try"
> Outras linguagens têm comandos para "capturar" erros. Em Portugol, o caminho é **prevenir**: conferir antes de fazer.

Ao lado, o `se` confere o divisor **antes** da conta: a divisão por zero nunca acontece.
|||
```portugol
se (b != 0) {
  escreva(a / b)
} senao {
  escreva("Divisão por zero!")
}
```

## Erros de execução comuns {.compact}
| Situação | Aviso do vsx | Como prevenir |
|---|---|---|
| texto onde se espera número | *Era esperado um número, mas foi digitado "abc"* | ler como `cadeia` e conferir |
| divisão por zero | *Divisão por zero.* | `se (b != 0)` antes de dividir |
| posição fora do vetor | *A posição 5 não existe em "v"* | `se (i >= 0 e i < TAM)` |
| arquivo que não existe | *O arquivo "x.txt" não existe.* | `a.arquivo_existe(nome)` |

> [!tip] Programação defensiva
> Programar **desconfiando** dos dados: a pessoa pode digitar "cem", apertar Enter sem nada ou escrever 30 horas num dia. Toda entrada pode vir errada, todo divisor pode ser zero, todo índice pode sair da faixa.

## Validação de entrada
**Validar** é conferir se a resposta faz sentido **antes** de usá-la. O padrão é um laço que **repete a pergunta** até a resposta ser válida.

A nota começa em −1, um valor inválido, para o laço rodar pelo menos uma vez.
||| >
```portugol
real nota = -1.0
enquanto (nota < 0 ou nota > 10) {
  escreva("Nota (0 a 10): ")
  leia(nota)
  se (nota < 0 ou nota > 10) {
    escreva("Nota inválida.\n")
  }
}
```

## Ler como texto e conferir
Para aceitar **qualquer** texto sem o programa parar, leia como `cadeia` e confira com a biblioteca **Tipos**: `cadeia_e_inteiro` diz se o texto é um número inteiro.

> [!tip] Mensagem que ajuda
> "Inválido" não ensina nada. Diga **o que** se espera: *Precisa estar entre 0 e 24.*
||| >
```portugol
inclua biblioteca Tipos --> tp
cadeia txt
leia(txt)
se (tp.cadeia_e_inteiro(txt, 10)) {
  inteiro n =
    tp.cadeia_para_inteiro(txt, 10)
}
```

## Avisar pelo retorno
Uma função que pode falhar deve **avisar** quem chamou, em vez de escrever na tela ou parar o programa.

O 1º jeito: a função devolve `verdadeiro` ou `falso` (deu certo ou não) e entrega o resultado **por referência**, em `res`.
||| >
```portugol
// 1. retorno lógico
// + resultado por referência
funcao logico dividir(inteiro a,
    inteiro b, real &res) {
  se (b == 0) { retorne falso }
  res = a * 1.0 / b
  retorne verdadeiro
}
```

## Valor especial e quem decide
O 2º jeito: um **valor especial** indica o erro, como o −1 da pesquisa.

```portugol
// 2. valor especial
funcao inteiro buscar(…) {
  …
  retorne -1   // não achou
}
```
||| >
Quem chama **decide** o que fazer:

```portugol
se (dividir(p, h, ritmo)) {
  escreva("Ritmo: ", ritmo)
} senao {
  escreva("Sem horas, sem ritmo.")
}
```

## Testar os casos difíceis
Erros de **lógica** só aparecem testando. Escolha entradas que **forçam** o programa:

```scheme
Limites | o menor e o maior aceitos | 0 e 24 horas ;; Fora da faixa | um pouco abaixo e acima | −1 e 25 ;; Formato errado | texto, vazio, decimal | `cem`, `""`, `7.5`
```
|||
> [!tip] Teste de mesa
> Para cada caso, anote o que **deveria** acontecer e compare com o que aconteceu.

> [!note] Próxima aula
> Depuração e testes ganham uma aula própria: como encontrar o erro quando ele aparece.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Erro de sintaxe** | código mal escrito; o vsx avisa antes de rodar |
| **Erro de execução** | o programa para no meio (divisão por zero, índice inválido) |
| **Erro de lógica** | o programa roda, mas o resultado está errado |
| **Validação** | conferir se um dado é aceitável antes de usá-lo |
| **Tratamento de erros** | prever o erro e decidir o que fazer em vez de parar |
| **Programação defensiva** | escrever o código desconfiando dos dados |
| **Valor de erro** | retorno especial que avisa a falha, como −1 ou `falso` |
| **Caso-limite** | entrada na borda do permitido, como 0 ou o máximo |

# Resumo esquematizado
## A aula em um slide
```scheme
= Tratamento de erros | **prever** e **prevenir**, em vez de deixar parar
Tipos | sintaxe · execução · lógica | só o de lógica não dá aviso ;; Validar | repetir até a resposta servir | `enquanto (nota < 0 ou nota > 10)` ;; Prevenir | conferir antes de fazer | `se (b != 0)` · `arquivo_existe`
Ler como texto | aceita tudo e confere | `tp.cadeia_e_inteiro(txt, 10)` ;; Avisar | retorno lógico ou valor de erro | `retorne falso` · `retorne -1` ;; Testar | limites, fora da faixa, formato | 0, 24, −1, `cem`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida}}

> [!tip] Experimente
> Responda 0 horas. E troque `leia(txt)` por um `inteiro`: digite "cem" e veja o programa parar.

## O coração do exemplo (1/3)
{{codigo:7-14}}
||| <<
`ler_inteiro` lê a resposta como **texto** (`cadeia`): assim, digitar `abc` não trava o programa.

## O coração do exemplo (2/3)
{{codigo:15-20}}
||| <<
`cadeia_e_inteiro` confere se o texto é um número inteiro. O 10 é a **base**: números decimais, de 0 a 9.

Só então `cadeia_para_inteiro` converte o texto em número.

## O coração do exemplo (3/3)
{{codigo:21-28}}
||| <
A faixa também é conferida: fora de `min` a `max`, avisa e pergunta de novo.

O `enquanto (verdadeiro)` repete para sempre; o `retorne n` é a **única saída**, e só acontece com um número válido.

# Exercício
## Parte 1 · Que tipo de erro?
Escreva **sintaxe**, **execução** ou **lógica**:

- a) `escreva("Olá"` ___
- b) `inteiro v[3]` e depois `v[3] = 1` ___
- c) `media = n1 + n2 / 2` ___
- d) `leia(idade)` e a pessoa digita `doze` ___
- e) `se (x = 5) { … }` ___
|||
- f) `para (inteiro i = 1; i < 10; i++)` para mostrar de 1 a 10 ___
- g) `total / qtd` com `qtd` igual a 0 ___
- h) `escreva(soma)` sem ter declarado `soma` ___
- i) aprovação com `nota > 6` quando a regra é "6 ou mais" ___

## Parte 2 · Notas validadas
Crie no vsx o arquivo `notas.por` com a função `real ler_nota(cadeia pergunta)`, que só aceita **números de 0 a 10** (inclusive decimais). Use-a para ler 3 notas e mostrar a média.
|||
```term
Nota 1: ⟦oito⟧
  Digite um número.
Nota 1: ⟦8⟧
Nota 2: ⟦11⟧
  A nota vai de 0 a 10.
Nota 2: ⟦7.5⟧
Nota 3: ⟦6⟧
Média: 7.17
```

> [!tip] Números com decimais
> `tp.cadeia_e_real(txt)` e `tp.cadeia_para_real(txt)`.

# Desafio
## Data válida, com motivo
Crie `inteiro validar_data(inteiro d, inteiro m, inteiro a)` que devolve um **código**: 0 = válida, 1 = mês inválido, 2 = dia inválido para o mês.

Considere meses de 30 e 31 dias e **fevereiro** com 29 dias em ano **bissexto** (aula 06). Mostre uma mensagem para cada código.
||| >>
```term
Data: ⟦29⟧ ⟦2⟧ ⟦2026⟧
Dia inválido: o mês 2 de 2026 tem 28 dias.
Data: ⟦29⟧ ⟦2⟧ ⟦2028⟧
29/2/2028 é válida.
Data: ⟦10⟧ ⟦13⟧ ⟦2026⟧
Mês inválido.
```

{{proxima}}
