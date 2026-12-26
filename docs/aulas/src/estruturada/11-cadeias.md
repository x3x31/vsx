---
aula: 11
titulo: Manipulação de cadeias
sub: Medir, juntar, procurar, recortar e trocar pedaços de texto com a biblioteca Texto.
exemplo: cracha.por
roda: sim
entradas: ana souza lima | ana.lima@escola.com
espera: Nome: ANA SOUZA LIMA \(14 caracteres\)[\s\S]*Primeiro nome: ana[\s\S]*Iniciais: A\.S\.L\.[\s\S]*Usuário: ana\.lima
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Diferenciar `cadeia` de `caracter` e **juntar** textos com `+`.
2. Usar a biblioteca **Texto**: tamanho, caixa alta e baixa, trocar trechos.
3. **Procurar** um trecho e **extrair** um pedaço do texto.
4. **Percorrer** um texto letra por letra, como um vetor de caracteres.

# Explicação
## Cadeia e caracter
Uma **cadeia** (em inglês, *string*) é um **texto**: uma sequência de caracteres entre **aspas duplas**.

Um **caracter** é **um símbolo só**, entre **aspas simples**.

```portugol
cadeia nome = "Ana Souza"
caracter turma = 'B'
// cadeia sem nada:
cadeia vazia = ""
```
|||
Cada caracter da cadeia tem uma **posição**, que começa em **0**, como no vetor:

<div class="memory tight"><div class="cell"><span class="label">0</span><div class="val">A</div></div><div class="cell"><span class="label">1</span><div class="val">n</div></div><div class="cell"><span class="label">2</span><div class="val">a</div></div><div class="cell"><span class="label">3</span><div class="val">␣</div></div></div>

> [!note] O espaço também conta
> O espaço é um caracter como os outros: `"Ana Souza"` tem **9** caracteres.

## Juntar e comparar
**Concatenar** é juntar textos. Em Portugol, o operador é o `+`:

```portugol
cadeia nome = "Ana", sobre = "Souza"
cadeia completo = nome + " " + sobre
escreva(completo)   // Ana Souza
cadeia cod = "Turma " + 3  // Turma 3
```
||| <
Para **comparar** textos, use `==` e `!=`:

```portugol
se (senha == "vsx123") {
  escreva("Entrou!")
}
```

> [!goal] Maiúscula é diferente
> `"Ana" == "ana"` é **falso**: para o computador, `A` e `a` são caracteres diferentes. Compare os dois em caixa baixa.

## A biblioteca Texto {.compact}
Uma **biblioteca** é um pacote de funções prontas. Inclua no começo do programa, `inclua biblioteca Texto --> t`, e use cada função pelo apelido `t`:

| Função | O que faz |
|---|---|
| `t.numero_caracteres(txt)` | quantos caracteres |
| `t.caixa_alta(txt)` | tudo MAIÚSCULO |
| `t.caixa_baixa(txt)` | tudo minúsculo |
| `t.substituir(txt, "a", "b")` | troca todo `"a"` por `"b"` |
| `t.obter_caracter(txt, i)` | o caracter da posição `i` |
| `t.posicao_texto(p, txt, 0)` | onde `p` aparece; `-1` se não aparece |
| `t.extrair_subtexto(txt, i, f)` | o pedaço de `i` até antes de `f` |

## Procurar um trecho
`t.posicao_texto(procurado, texto, inicio)` devolve a **posição** onde o trecho começa, procurando a partir de `inicio`. Se não achar, devolve **−1**.

Contando do zero: `a` = 0, `n` = 1, `a` = 2, `@` = **3**.
||| >
```portugol
cadeia email = "ana@escola.com"
inteiro a =
  t.posicao_texto("@", email, 0)
// a vale 3
```

## Extrair um pedaço
`t.extrair_subtexto(texto, inicio, fim)` recorta do `inicio` até **antes** do `fim`.

Do 0 até antes do 3 sai `ana`; do 4 (depois do `@`) até o fim sai `escola.com`.

> [!tip] Sempre confira o −1
> Antes de recortar, teste `se (a >= 0)`: o trecho pode não existir.
||| >
```portugol
// ana
t.extrair_subtexto(email, 0, a)

// escola.com
t.extrair_subtexto(email, a + 1, 14)
```

## Percorrer letra por letra
Com `t.numero_caracteres` e `t.obter_caracter`, um `para` passa por **cada caracter**, como num vetor.

Repare: `obter_caracter` devolve um **caracter**, então a comparação é com **aspas simples**: `'a'`.
||| >
```portugol
cadeia p = "banana"
inteiro qtd = 0
para (inteiro i = 0; i < 6; i++) {
  se (t.obter_caracter(p, i) == 'a') {
    qtd++
  }
}
// qtd vale 3
```

## Trocar em vez de contar
`t.substituir` troca **todas** as vezes que um trecho aparece. A cadeia original **não muda**: guarde o resultado numa variável.

> [!tip] Texto para número
> A biblioteca **Tipos** converte: `cadeia_para_inteiro("42", 10)`.
|||
```portugol
cadeia p = "banana"
cadeia nova =
  t.substituir(p, "a", "4")
// nova: "b4n4n4"
// p continua "banana"
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Cadeia** (string) | texto: sequência de caracteres entre aspas duplas |
| **Caracter** | um símbolo só, entre aspas simples: `'a'`, `'7'`, `' '` |
| **Concatenar** | juntar textos com `+` |
| **Biblioteca** | pacote de funções prontas; `inclua biblioteca Texto --> t` |
| **Caixa alta / baixa** | letras maiúsculas / minúsculas |
| **Subtexto** (substring) | um pedaço da cadeia, recortado por posições |
| **Posição** | o número de cada caracter, a partir de 0; −1 quer dizer "não achei" |
| **Cadeia vazia** | `""`: uma cadeia com zero caracteres |

# Resumo esquematizado
## A aula em um slide
```scheme
= Cadeia | **texto**: caracteres numerados a partir de **0**
Juntar e comparar | `+` concatena; `==` compara | `"Ana" + " " + "Souza"` ;; Medir e mudar | tamanho, caixa, troca | `t.numero_caracteres` · `t.caixa_alta` · `t.substituir` ;; Procurar | posição do trecho; **−1** se não achar | `t.posicao_texto("@", email, 0)`
Recortar | do início até antes do fim | `t.extrair_subtexto(txt, 0, a)` ;; Percorrer | um caracter por volta | `t.obter_caracter(txt, i)` ;; Cuidado | maiúscula ≠ minúscula | `"Ana" == "ana"` é falso
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

> [!tip] Experimente
> Digite um e-mail sem `@` e um nome sem sobrenome. O programa trata os dois casos.

## O coração do exemplo (1/3)
{{codigo:20-23}}
||| <<
`posicao_texto` **procura** um texto dentro de outro, a partir da posição indicada (aqui, 0).

Devolve a posição onde ele começa, ou **-1** se não achar. Aqui procura o primeiro espaço do nome.

## O coração do exemplo (2/3)
{{codigo:24-30}}
||| <<
`extrair_subtexto(nome, 0, espaco)` **extrai** o pedaço do nome que vai da posição 0 até antes do espaço: o primeiro nome.

Se não houver espaço, o nome inteiro já é o primeiro.

## O coração do exemplo (3/3)
{{codigo:32-44}}
||| <<
`obter_caracter(nome, i)` pega a letra da posição `i`.

`comeco` lembra se a letra anterior era um espaço. Se era, esta letra começa uma palavra e entra nas iniciais.

No fim, `caixa_alta` passa tudo para MAIÚSCULAS.

# Exercício
## Parte 1 · Qual o resultado? {.compact}
Com `cadeia s = "Portugol vsx"` e a biblioteca Texto como `t`:

- a) `t.numero_caracteres(s)` ___
- b) `t.obter_caracter(s, 4)` ___
- c) `t.posicao_texto("vsx", s, 0)` ___
- d) `t.posicao_texto("z", s, 0)` ___
- e) `t.extrair_subtexto(s, 0, 4)` ___
- f) `t.caixa_alta(t.extrair_subtexto(s, 9, 12))` ___
- g) `t.substituir(s, "o", "0")` ___
- h) `"vsx" == "VSX"` ___

## Parte 2 · Analisador de frase
Crie no vsx o arquivo `frase.por`. O programa lê uma frase e mostra:

1. quantos caracteres ela tem;
2. quantas **vogais** (a, e, i, o, u, maiúsculas ou minúsculas);
3. quantas **palavras** (conte os espaços + 1);
4. a frase com os espaços trocados por `_`.
|||
```term
Frase: ⟦Eu gosto de programar⟧
Caracteres: 21
Vogais: 8
Palavras: 4
Eu_gosto_de_programar
```

> [!tip] Vogais em maiúscula
> Passe a frase para caixa baixa antes de contar: assim só precisa comparar com `'a'`, `'e'`, `'i'`, `'o'`, `'u'`.

# Desafio
## Palíndromo
Um **palíndromo** é uma palavra que se lê igual de trás para a frente: *arara*, *osso*, *Ana*.

Leia uma palavra e diga se ela é ou não um palíndromo. Ignore maiúsculas e minúsculas.
|||
```term
Palavra: ⟦Arara⟧
Arara é um palíndromo!
```

> [!tip] Duas pontas
> Compare a posição `i` com a posição `tam - 1 - i`, como na inversão do vetor da aula 09.

{{proxima}}
