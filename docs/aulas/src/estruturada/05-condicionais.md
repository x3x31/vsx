---
aula: 05
titulo: Estruturas condicionais: se, senao e senao se
sub: Fazer o programa decidir: executar um trecho só quando uma condição for verdadeira e escolher entre caminhos diferentes.
exemplo: situacao.por
roda: sim
entradas: 7.5 | 30
espera: Situação: reprovado[\s\S]*Conceito: B[\s\S]*reprovado por faltas
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **estrutura condicional** e uma **condição**.
2. Usar `se` sozinho e `se`…`senao` para escolher entre dois caminhos.
3. Encadear faixas com `senao se`, na ordem certa.
4. Combinar condições com `e`/`ou` e colocar um `se` dentro de outro.

# Explicação
## Programas que decidem
Até agora, os programas executavam **todas as linhas, de cima para baixo**. Com uma **estrutura condicional**, o programa **desvia**: executa um trecho só se uma **condição** for verdadeira.

A **condição** é uma expressão **lógica**, como as da Aula 02: `nota >= 6.0`, `idade < 18 e autorizado`.

O trecho controlado pelo `se` fica entre chaves `{ }`: é um **bloco de código**.
|||

```portugol
se (condição) {
  // bloco: só roda se a
  // condição for verdadeira
}
// aqui o programa continua
```

> [!tip] Recue o bloco
> As linhas de dentro ficam **recuadas** (com espaços à esquerda). Isso se chama **indentação** e mostra o que pertence a cada bloco.

## se: fazer algo só quando é verdade
Se a condição for **verdadeira**, o bloco roda. Se for **falsa**, o programa **pula** o bloco e segue.

```portugol
se (nota == 10.0) {
  escreva("Parabéns: nota máxima!\n")
}
escreva("Fim\n")
```

> [!note] Os parênteses são obrigatórios
> `se (nota == 10.0)`: sem eles, o vsx avisa *Era esperado "("*.
||| <
```scheme
= Condição | `nota == 10.0`
verdadeiro | roda o bloco: mostra "Parabéns" ;; falso | pula o bloco
v
Continua | `escreva("Fim\n")` roda nos dois casos
```

## se…senao: um caminho ou o outro
Com `senao`, há um bloco para o **verdadeiro** e outro para o **falso**. **Sempre um dos dois roda**, nunca os dois.

```portugol
se (numero % 2 == 0) {
  escreva("Par\n")
} senao {
  escreva("Ímpar\n")
}
```
||| >
```portugol
se (nota >= 6.0 e faltas <= 25) {
  escreva("Aprovado\n")
} senao {
  escreva("Reprovado\n")
}
```

> [!tip] Leia em voz alta
> "**Se** a nota for maior ou igual a 6 **e** as faltas até 25, aprovado; **senão**, reprovado."

## senao se: várias faixas
Quando há **mais de dois caminhos**, encadeie com `senao se`. O programa testa **de cima para baixo** e roda **só o primeiro** bloco verdadeiro; os outros são pulados.

O `senao` do final pega **tudo o que sobrou**.

> [!goal] A ordem importa
> Se `nota >= 4.0` viesse primeiro, uma nota 9.5 cairia em **D**: ela também é maior que 4!
|||
```portugol
se (nota >= 9.0) {
  conceito = 'A'
} senao se (nota >= 7.0) {
  conceito = 'B'
} senao se (nota >= 6.0) {
  conceito = 'C'
} senao se (nota >= 4.0) {
  conceito = 'D'
} senao {
  conceito = 'E'
}
```

## Condição composta
**Condição composta**: junte as perguntas com `e`/`ou` num só `se`.

No exemplo, a pessoa precisa ter **16 anos ou mais** e, ao mesmo tempo, **menos de 18**. Com 15 ou com 18, a condição dá falso e o bloco não roda.
|||
```portugol
se (idade >= 16 e idade < 18) {
  escreva("Voto opcional\n")
}
```

## se dentro de se
**Se aninhado**: um `se` dentro do bloco de outro, quando a segunda pergunta **só faz sentido** depois da primeira.

Aqui, as faltas só são conferidas para quem **passou na nota**.

> [!tip] Escolha o mais fácil de ler
> Muitos níveis de `se` dentro de `se` confundem. Se der para escrever com `e`, prefira.
||| >
```portugol
se (nota >= 6.0) {
  se (faltas > 25) {
    escreva("Reprovado por faltas\n")
  } senao {
    escreva("Aprovado\n")
  }
} senao {
  escreva("Reprovado por nota\n")
}
```

## Erros comuns {.compact}
| Erro | Certo | O vsx avisa |
|---|---|---|
| `se (nota = 10.0)` | `se (nota == 10.0)` | *Para comparar, use "=="* |
| `se nota > 6.0 {` | `se (nota > 6.0) {` | *Era esperado "("* |
| `senao` sem `se` antes | `} senao {` logo após o bloco do `se` | *"senao" não foi declarado* |
| faixas fora de ordem | da mais alta para a mais baixa | nada: o resultado sai errado |

> [!goal] O erro que o vsx não acha
> O último erro da tabela não dá mensagem: o programa roda, mas responde errado. Por isso, **teste com valores nas bordas das faixas**: 9.0, 8.9, 7.0, 6.9…

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Estrutura condicional** | comando que executa um trecho só se uma condição for verdadeira: `se` |
| **Condição** | expressão lógica que resulta em verdadeiro ou falso |
| **Desvio** | quando o programa deixa de seguir linha a linha e pula para outro trecho |
| **Bloco de código** | grupo de comandos entre chaves `{ }` |
| **Indentação** | recuo das linhas de um bloco, para mostrar a quem ele pertence |
| **Condição composta** | várias perguntas juntas com `e` / `ou` |
| **Se aninhado** | um `se` dentro do bloco de outro `se` |
| **Encadeamento** | sequência de `senao se` para testar várias faixas |
| **Valor de borda** | valor no limite de uma faixa (6.0, 5.9): o melhor para testar |

# Resumo esquematizado
## A aula em um slide
```scheme
= Estrutura condicional | o programa decide o que executar a partir de uma **condição** lógica
`se` | roda o bloco só se for verdade | `se (nota == 10.0) { … }` ;; `se … senao` | um caminho ou o outro, sempre um | `se (n % 2 == 0) { … } senao { … }` ;; `senao se` | várias faixas; a 1ª verdadeira vence | da maior para a menor
Composta | `e` / `ou` num só `se` | `se (idade >= 16 e idade < 18)` ;; Aninhado | `se` dentro de `se` | quando a 2ª pergunta depende da 1ª ;; Teste | use valores de borda | 9.0 · 8.9 · 6.0 · 5.9
```

# No vsx
## Abra e rode o exemplo
{{passos}}

<p class="muted small">Com nota 7.5 e 30 faltas, o aluno tem conceito B, mas reprova por faltas.</p>
|||
{{saida}}

> [!tip] Rode de novo
> Teste nota **10** com **2** faltas e nota **3.5** com **0** faltas: veja quais blocos rodam em cada caso.

## O coração do exemplo (1/3)
{{codigo:19-24}}
||| <
`se` / `senao`: um caminho ou o outro.

A condição usa `e`: aprovado só com a nota e as faltas dentro do limite.

## O coração do exemplo (2/3)
{{codigo:26-32}}
||| <
`senao se`: as **faixas** de nota.

O programa testa de cima para baixo, e a **primeira** verdadeira vence.

## O coração do exemplo (3/3)
{{codigo:33-40}}
||| <
Se nenhuma faixa servir, vale o `senao` do fim: conceito E.

Depois do bloco, o conceito aparece na tela.

# Exercício
## Parte 1 · O que aparece na tela?
```portugol
se (x > 10) {
  escreva("A")
} senao se (x > 5) {
  escreva("B")
} senao {
  escreva("C")
}
se (x % 2 == 0 ou x == 7) {
  escreva("D")
}
```
|||
Para cada valor de `x`, escreva o que o trecho mostra.

- a) `x = 12` ___
- b) `x = 10` ___
- c) `x = 7` ___
- d) `x = 6` ___
- e) `x = 5` ___
- f) `x = 3` ___

## Parte 2 · Ingresso do cinema
Crie no vsx o arquivo `cinema.por`. O ingresso custa **R$ 30.00** (use uma constante). O programa deve:

1. ler a **idade** e se a pessoa é **estudante** (`'S'` ou `'N'`);
2. dar **meia-entrada** para menores de 12, maiores de 60 **ou** estudantes;
3. dar **entrada grátis** para menores de 3 anos;
4. mostrar o tipo do ingresso e o preço.
|||
```term
Idade: ⟦15⟧
É estudante (S/N)? ⟦S⟧
Ingresso: meia-entrada
Preço: R$ 15.0
```
<p class="muted small">Um jeito possível de a tela ficar.</p>

> [!tip] Pense na ordem
> Grátis deve ser testado **antes** da meia-entrada: uma criança de 2 anos também é menor de 12.

# Desafio
## Que triângulo é esse?
Leia os três lados de um triângulo e diga:

1. se os lados **formam um triângulo**: cada lado precisa ser **menor que a soma dos outros dois**;
2. se formam, se ele é **equilátero** (3 lados iguais), **isósceles** (só 2 iguais) ou **escaleno** (todos diferentes).

```term
Lados: ⟦5⟧
⟦5⟧
⟦8⟧
Triângulo isósceles
```
|||
### Antes de entregar, confira
- [ ] Usei `==` nas comparações?
- [ ] As faixas estão da maior para a menor?
- [ ] Testei os valores de borda?
- [ ] Os blocos estão recuados e com `{ }`?

{{proxima}}
