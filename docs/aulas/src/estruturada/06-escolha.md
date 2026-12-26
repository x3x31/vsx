---
aula: 06
titulo: Estruturas de seleção: escolha/caso
sub: Quando a decisão depende de um único valor, escolha/caso deixa o programa mais curto e mais fácil de ler que vários senao se.
exemplo: cantina.por
roda: sim
entradas: 2 | g
espera: Pedido: Coxinha por R\$ 9\.75
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Usar a **estrutura de seleção** `escolha` com `caso`.
2. Explicar por que cada `caso` termina com `pare`.
3. Juntar vários casos num mesmo bloco e tratar o resto com `caso contrario`.
4. Decidir quando usar `escolha` e quando usar `se`.

# Explicação
## Um valor, vários caminhos
Muitas decisões dependem de **um único valor**: a opção de um menu, o dia da semana, uma letra.

Com `senao se`, fica repetitivo:

```portugol
se (op == 1) { … }
senao se (op == 2) { … }
senao se (op == 3) { … }
senao { … }
```

A **estrutura de seleção** `escolha`, ao lado, compara **uma variável** com cada **caso** e vai direto ao que combinar.
|||

```portugol
escolha (op) {
  caso 1:
    escreva("Novo jogo\n")
    pare
  caso 2:
    escreva("Continuar\n")
    pare
  caso contrario:
    escreva("Opção inválida\n")
}
```

## Como o escolha funciona
1. O valor entre parênteses é calculado **uma vez**.
2. O programa procura o `caso` com **o mesmo valor**.
3. Executa os comandos desse caso **até encontrar** `pare`.
4. O `pare` faz o programa **sair** do `escolha`.
5. Se nenhum caso combinar, roda o `caso contrario` (se houver).
|||
```scheme
= escolha (op) | compara `op` com cada caso
caso 1 | Novo jogo ;; caso 2 | Continuar ;; caso contrario | nenhum combinou
v
pare | sai do `escolha` e continua o programa
```

> [!note] Use com inteiro ou caracter
> O Portugol Studio só aceita esses dois tipos no `escolha`.

## O pare e os casos juntos
Sem o `pare`, o programa **continua no caso de baixo**, mesmo que ele não combine. Isso se chama **passagem direta** (em inglês, *fall-through*).

Quase sempre é um **erro**: esquecer o `pare` faz dois blocos rodarem.

Mas a passagem direta é útil para **juntar casos** que fazem a mesma coisa: escreva os casos seguidos, sem comandos entre eles, como ao lado.
|||

```portugol
escolha (tamanho) {
  caso 'G':
  caso 'g':
    preco = preco * 1.5
    pare
  caso 'M':
  caso 'm':
    preco = preco * 1.2
    pare
}
```

## caso contrario: o que sobrou
O `caso contrario` é como o `senao` final: roda quando **nenhum** caso combinou.

É o lugar certo para avisar que a opção é **inválida**.

> [!tip] Sempre que puder, use
> Mesmo quando você acha que todos os valores estão cobertos, quem usa o programa pode digitar outra coisa.

Vários `caso` podem ficar **na mesma linha**: o Portugol não liga para a quebra de linha entre eles.
|||
```portugol
escolha (dia) {
  caso 1:
  caso 7:
    escreva("Fim de semana\n")
    pare
  caso 2: caso 3: caso 4:
  caso 5: caso 6:
    escreva("Dia útil\n")
    pare
  caso contrario:
    escreva("Dia inválido\n")
}
```

## escolha ou se?
| Situação | Use |
|---|---|
| comparar **um valor** com várias opções exatas | `escolha` |
| menu de opções, dia da semana, letra | `escolha` |
| **faixas** de valores: nota ≥ 9, ≥ 7… | `se` / `senao se` |
| condições com `e` / `ou` entre variáveis diferentes | `se` |
| comparar textos (`cadeia`) ou reais | `se` |
|||
> [!goal] escolha não faz faixa
> `caso >= 9:` **não existe**. Cada caso é **um valor exato**. Para faixas, use `se`.

> [!tip] Regra prática
> Se você está escrevendo `se (x == 1) … senao se (x == 2) … senao se (x == 3)`, troque por `escolha`.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Estrutura de seleção** | comando que escolhe um entre vários caminhos a partir de um valor: `escolha` |
| **Caso** | cada valor possível dentro do `escolha`, seguido de `:` |
| **pare** | comando que sai do `escolha` (e, mais adiante, dos laços) |
| **Passagem direta** | sem `pare`, o programa segue para o caso de baixo (*fall-through*) |
| **Casos agrupados** | vários casos seguidos que executam o mesmo bloco |
| **caso contrario** | o caso padrão: roda quando nenhum outro combinou |
| **Menu** | lista de opções numeradas para quem usa o programa escolher |
| **Opção inválida** | valor que não corresponde a nenhum caso |

# Resumo esquematizado
## A aula em um slide
```scheme
= escolha (variável) | compara **um valor** com cada caso e vai direto ao que combinar
`caso 1:` | valor exato, seguido de dois-pontos ;; `pare` | sai do escolha; sem ele, passa para o caso de baixo ;; `caso contrario:` | quando nenhum caso combinou
Casos juntos | `caso 'G':` `caso 'g':` | o mesmo bloco para os dois ;; Tipos | `inteiro` e `caracter` | funciona no vsx e no Portugol Studio ;; Faixas? | use `se` | `caso >= 9` não existe
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida}}

> [!tip] Rode de novo
> Escolha **9** no cardápio e veja o `caso contrario`. Depois escolha **3** com tamanho **p**.

## O coração do exemplo (1/3)
{{codigo:17-26}}
||| <
`escolha` compara o item com cada `caso`.

`pare` sai do escolha: sem ele, o programa continuaria no caso de baixo.

## O coração do exemplo (2/3)
{{codigo:27-37}}
||| <<
`caso contrario`: quando nenhum caso combina. Funciona como um `senao`.

## O coração do exemplo (3/3)
{{codigo:42-54}}
||| <
Dois casos seguidos dividem o mesmo bloco: `'G'` e `'g'` aumentam o preço em 50%.

Assim, a letra maiúscula e a minúscula dão o mesmo resultado.

# Exercício
## Parte 1 · Falta o pare
```portugol
escolha (n) {
  caso 1:
    escreva("um ")
  caso 2:
    escreva("dois ")
    pare
  caso 3:
    escreva("três ")
    pare
  caso contrario:
    escreva("outro ")
}
```
|||
O programador esqueceu um `pare`. Para cada valor de `n`, escreva o que aparece.

- a) `n = 1` ___
- b) `n = 2` ___
- c) `n = 3` ___
- d) `n = 4` ___
- e) `n = 0` ___

> [!tip] Pense como o computador
> Entre no caso que combina e siga **linha por linha** até achar um `pare` ou o fim do `escolha`.

## Parte 2 · Calculadora de menu
Crie no vsx o arquivo `calculadora.por`. O programa deve:

1. ler **dois números reais**;
2. mostrar um **menu**: `+` soma, `-` subtração, `*` multiplicação, `/` divisão;
3. ler a operação como **caracter** e usar `escolha` para calcular;
4. na divisão, avisar se o segundo número for **zero** (use um `se` dentro do caso);
5. avisar **operação inválida** no `caso contrario`.
|||
```term
Primeiro número: ⟦8⟧
Segundo número: ⟦2⟧
Operação (+ - * /): ⟦/⟧
Resultado: 4.0
```
<p class="muted small">Um jeito possível de a tela ficar.</p>

> [!tip] caracter usa aspas simples
> `caso '+':` e não `caso "+":`.

# Desafio
## Quantos dias tem o mês?
Leia o **número do mês** (1 a 12) e mostre quantos dias ele tem. Use **casos agrupados**: os meses com 31 dias num bloco, os com 30 noutro.

Para **fevereiro**, leia também o ano e diga 29 dias se for **bissexto**: divisível por 4 e não por 100, **ou** divisível por 400.
|||
```term
Mês: ⟦2⟧
Ano: ⟦2024⟧
29 dias
```

### Antes de entregar, confira
- [ ] Cada caso termina com `pare`?
- [ ] Há um `caso contrario` para o inválido?
- [ ] Testei 2/2024, 2/1900 e 2/2000?

{{proxima}}
