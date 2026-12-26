---
aula: 01
titulo: Variáveis, constantes e tipos de dados primitivos
sub: Como o programa guarda as informações que recebe: dar nome a cada dado, escolher o tipo certo e saber o que pode e o que não pode mudar.
exemplo: programa.por
roda: sim
entradas: Ana Souza | B | 16 | 1.62
espera: Ficha de matrícula[\s\S]*17 anos
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar o que é uma **variável** e para que ela serve.
2. Declarar variáveis dos cinco **tipos primitivos** do Portugol.
3. Diferenciar **variável** de **constante** e usar `const`.
4. Dar nomes válidos e claros aos dados do programa.

# Explicação
## O que é uma variável
Todo programa trabalha com dados: o nome de um aluno, a idade, uma nota. Enquanto o programa roda, esses dados ficam na **memória** do computador.

Uma **variável** é um espaço da memória que recebe um **nome** e guarda **um valor de cada vez**.
|||
Pense numa caixa com etiqueta:

<div class="memory"><div class="cell"><span class="label">nome</span><div class="val">"Ana"</div><div class="kind">cadeia</div></div><div class="cell"><span class="label">idade</span><div class="val">16</div><div class="kind">inteiro</div></div></div>

- a **etiqueta** é o nome da variável;
- o **conteúdo** é o valor;
- o **formato** da caixa é o tipo: uma caixa de inteiro não guarda um texto.

## Declarar é criar a caixa
Antes de usar uma variável, você precisa **declarar**: dizer o **tipo** e o **nome**.

Para colocar um valor depois, use `=`, que se lê **"recebe"**: `idade = 16` quer dizer *idade recebe 16*.

O valor também pode vir do teclado, com `leia(idade)`.
||| >
```portugol
tipo nome

// sem valor
inteiro idade
// já com valor
real altura = 1.75
// várias juntas
inteiro faltas, aulas

idade = 16    // recebe 16
leia(altura)  // do teclado
```

## Os tipos primitivos
São os tipos básicos que já vêm na linguagem. No Portugol são cinco:

| Tipo | Guarda | Exemplos de valor |
|---|---|---|
| `inteiro` | número sem casas decimais | `16` · `-3` · `0` |
| `real` | número com casas decimais | `1.75` · `7.5` |
| `caracter` | um único símbolo, entre aspas simples | `'B'` · `'7'` |
| `cadeia` | um texto, entre aspas duplas | `"Ana Souza"` |
| `logico` | só dois valores possíveis | `verdadeiro` · `falso` |

> [!tip] Atenção ao ponto
> No código, o número real usa **ponto**, não vírgula: `4.50`. A vírgula separa uma variável da outra.

## Constantes: valores que não mudam
Alguns valores ficam iguais do começo ao fim do programa: o nome da escola, a média para aprovação, o valor de π.

Para eles usamos uma **constante**: declarada com `const` e **sempre com valor**.

Por costume, o nome da constante vai em **MAIÚSCULAS**.
||| >
```portugol
const real MEDIA_MINIMA = 6.0
const cadeia ESCOLA =
  "Escola Técnica vsx"
```

Se o programa tentar mudar uma constante, ele para com erro:

```term
MEDIA_MINIMA = 7.0
⟪"MEDIA_MINIMA" é uma constante⟫
⟪e não pode mudar.⟫
```

## Regras para dar nomes
O nome de uma variável ou constante se chama **identificador**.

| ✔ Pode | ✘ Não pode |
|---|---|
| começar com letra: `nota1` | começar com número: `1nota` |
| juntar palavras com `_`: `nota_final` | ter espaço: `nota final` |
| nome que explica: `idade` | usar palavra da linguagem: `inteiro` |
| letras sem acento: `funcao_atual` | símbolos: `nota-final`, `média%` |

> [!note] Maiúsculas e minúsculas contam
> `Idade` e `idade` são duas variáveis diferentes. Escolha um jeito e use sempre igual.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Dado** | qualquer informação que o programa usa: um nome, uma idade, uma nota |
| **Memória** | onde o computador guarda os dados enquanto o programa roda |
| **Variável** | espaço da memória com nome, que guarda um valor que pode mudar |
| **Constante** | espaço da memória com nome, cujo valor nunca muda (`const`) |
| **Tipo de dado** | o formato do valor: número inteiro, real, caracter, texto ou lógico |
| **Tipo primitivo** | tipo básico que já vem na linguagem: `inteiro`, `real`, `caracter`, `cadeia`, `logico` |
| **Declaração** | a linha que cria a variável, dizendo tipo e nome: `inteiro idade` |
| **Atribuição** | dar um valor a uma variável com `=`: `idade = 16` |
| **Identificador** | o nome de uma variável, constante ou função |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Dado | informação que o programa guarda na memória enquanto roda
Variável | o valor **pode mudar** durante o programa | `inteiro idade = 16` ;; Constante | o valor **nunca muda**: usa `const` e já nasce com valor | `const real PI = 3.14`
types inteiro | sem vírgula | `16` ;; real | com casas decimais | `1.75` ;; caracter | um símbolo | `'B'` ;; cadeia | texto | `"Ana"` ;; logico | sim ou não | `falso`
```

## A aula em um slide (2/2)
```scheme
= Usar uma variável | sempre nesta ordem
1 · Declarar | `real altura` -> 2 · Dar valor | `altura = 1.75` ou `leia(altura)` -> 3 · Usar | `escreva(altura)`
# Cuidados
Nomes | começam com letra, sem espaço nem acento | `nota_final` ;; Número real | usa ponto, não vírgula | `4.50` ;; Aspas | duplas no texto, simples no caracter | `"Ana"` `'B'`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida:1-5}}

## O que aparece na tela
{{saida:7-14}}
|||
O programa guardou cada resposta numa variável e, depois, mostrou todas juntas na **ficha**.

**Bolsista** não foi perguntado: o valor veio direto no código, com `bolsista = verdadeiro`.

A última linha mostra uma variável **mudando**: `idade = idade + 1` trocou 16 por 17.

## O coração do exemplo (1/4)
{{codigo:5-8}}
||| <
As **constantes** (`const`) guardam valores que nunca mudam: o nome da escola e a média mínima.

Por costume, o nome da constante fica em MAIÚSCULAS.

## O coração do exemplo (2/4)
{{codigo:11-17}}
||| <<
As **variáveis** podem mudar. Cada uma tem um **tipo**: `cadeia` (texto), `caracter` (uma letra), `inteiro`, `real` (com decimais) e `logico` (verdadeiro ou falso).

## O coração do exemplo (3/4)
{{codigo:29-30}}

{{codigo:42-45}}
||| <<
A variável pode receber um valor direto, sem `leia`.

E o valor pode **mudar**: `idade = idade + 1` soma 1 à idade guardada.

## O coração do exemplo (4/4)
{{codigo:13-17}}
||| <<
> [!tip] Experimente errar
> Rode de novo e digite `abc` na idade. O vsx avisa: *Era esperado um número*. Uma variável `inteiro` só aceita números.

# Exercício
## Parte 1 · Qual é o tipo?
Escreva ao lado de cada dado o tipo primitivo mais adequado.

- a) Quantidade de faltas no bimestre ___
- b) Nota de uma prova, como 7,5 ___
- c) O aluno foi aprovado? ___
- d) Turno: M, T ou N ___
- e) Nome da cidade ___
- f) CPF, como 123.456.789-00 ___
- g) Temperatura do dia, como 31,4 ___
- h) CEP, como 59000-000 ___

## Parte 2 · Ficha da cantina
Crie no vsx o arquivo `cantina.por`. O programa deve:

1. ter a constante `CANTINA` com o nome da cantina;
2. ler o **nome** do produto, a **categoria** (B bebida, S salgado, D doce), a **quantidade** e o **preço**;
3. guardar numa variável lógica se o produto **está à venda** (valor direto no código);
4. mostrar a ficha, com o nome da cantina no topo.
||| <
> [!tip] Dica
> Comece copiando a estrutura do `programa.por` e troque os dados do aluno pelos do produto.

```term
=== Cantina do Técnico ===
Produto: ⟦Coxinha⟧
Categoria (B, S ou D): ⟦S⟧
Quantidade em estoque: ⟦30⟧
Preço: ⟦6.5⟧
--- Ficha do produto ---
Produto ....: Coxinha
```

# Desafio
## Caça aos erros
```portugol
programa {
  const inteiro ANO = 2026

  funcao inicio() {
    inteiro 2idade
    real preco = 4,50
    cadeia cidade = Natal
    caracter turno = "M"
    ANO = 2027
    escreva("Pronto!")
  }
}
```
||| >
O programa tem **5 erros**. Copie para o vsx, toque em [[▶ Executar]] e corrija **um por vez**: o vsx mostra a linha de cada um. Anote a linha, o erro e a correção.

### Antes de entregar, confira
- [ ] Cada dado está no tipo certo?
- [ ] Os números reais usam ponto?
- [ ] Texto com aspas duplas, caracter com simples?
- [ ] Os nomes começam com letra e explicam o dado?
- [ ] O que não muda está numa constante?

{{proxima}}
