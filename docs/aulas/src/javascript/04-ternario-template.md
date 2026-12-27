---
aula: 04
titulo: Operador ternário e template strings
sub: Escolher entre dois valores numa linha só e montar textos com variáveis no meio, sem somar pedaços.
exemplo: ingresso.js
roda: sim
espera: Faixa: menor[\s\S]*Você paga: R\$ 40[\s\S]*Valor: R\$ 40\.00[\s\S]*Portão B
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Montar textos com **template strings**: crases e `${ }`.
2. Escrever textos de **várias linhas** sem `\n`.
3. Escolher entre dois valores com o **operador ternário** `? :`.
4. Mostrar dinheiro com duas casas usando **`toFixed`**.

# Explicação
## O jeito antigo: somar pedaços de texto
Até agora, para juntar texto e variável, usamos o `+` (concatenação) ou vírgulas no `console.log`.

Com muitas variáveis, fica fácil **esquecer um espaço** ou uma aspa, e o código fica difícil de ler.
|||
```javascript
const nome = "Ana";
const idade = 15;

console.log("Oi, " + nome +
  "! Você tem " + idade +
  " anos.");
// faltou o espaço:
console.log("Oi," + nome + "!");
```

```term
Oi, Ana! Você tem 15 anos.
Oi,Ana!
```

## Template string: texto com lacunas
**Template string** ("texto modelo") é uma string escrita entre **crases** `` ` `` em vez de aspas.

Dentro dela, `${ }` abre uma **lacuna**: o que estiver ali dentro é calculado e o resultado entra no texto. Isso se chama **interpolação**.

> [!tip] Onde fica a crase no teclado
> Na tecla do acento grave, ao lado do `P` ou do `1`: toque e depois **espaço**. No celular, fica nos símbolos.
||| >
```javascript
const nome = "Ana";
const idade = 15;

const frase =
  `Oi, ${nome}! Tem ${idade} anos.`;
console.log(frase);
```

```term
Oi, Ana! Tem 15 anos.
```

<p class="muted small">O texto fica como vai aparecer: os espaços estão onde você vê.</p>

## Expressões dentro da lacuna
Dentro de `${ }` cabe qualquer **expressão**: uma conta, uma comparação, uma chamada de função.

||| >
```javascript
const preco = 80;
const qtd = 3;

console.log(
  `Total: R$ ${preco * qtd}`);
console.log(
  `Caro? ${preco * qtd > 200}`);
```

```term
Total: R$ 240
Caro? true
```

## toFixed: dinheiro com duas casas
`toFixed(2)` é um **método** dos números: uma função que vem junto com o valor e se chama com um **ponto**.

Ele devolve o número como texto com **2 casas decimais**, ótimo para dinheiro.
||| >
```javascript
const preco = 80;
const txt = preco.toFixed(2);
console.log(`Preço: R$ ${txt}`);
```

```term
Preço: R$ 80.00
```

## Várias linhas
Com aspas, a string precisa caber **numa linha**: para quebrar, é preciso escrever `\n` (uma **sequência de escape** que vale "nova linha").

Com crases, basta **quebrar a linha** no código: a quebra entra no texto.
||| >
```javascript
// com aspas: \n para quebrar
const a = "Linha 1\nLinha 2";

// com crases: a quebra é de verdade
const b = `Linha 1
Linha 2`;

console.log(a === b);   // true
```

## Operador ternário: escolher entre dois valores
O **operador ternário** escolhe entre **dois valores** de acordo com uma condição. Ele tem **três** partes, por isso o nome:

**condição** `?` valor **se for true** `:` valor **se for false**

||| >
```javascript
const idade = 15;
const faixa = idade >= 18
  ? "adulto"
  : "menor";
console.log(faixa);
// mostra: menor
```

## O ternário dá um valor
O resultado é um **valor**: pode ir para uma variável ou para dentro de `${ }`.

> [!goal] Use para escolher valores
> O ternário serve para **um valor ou outro**. Para fazer **coisas diferentes**, com várias linhas, use o `if` da Aula 06.
||| >
```javascript
const estudante = true;
const valor = estudante ? 40 : 80;
console.log(`Paga R$ ${valor}`);
// mostra: Paga R$ 40
```

## Lendo um ternário em voz alta
A condição vira uma **pergunta**. Leia o `?` como "**então**" e o `:` como "**senão**".

Embaixo de cada ternário, o comentário mostra como ler em voz alta.
||| >
```javascript
nota >= 6 ? "passou" : "não"
// a nota é pelo menos 6? então
// "passou", senão "não"
qtd === 1 ? "item" : "itens"
// é só 1? então "item",
// senão "itens"
saldo < 0 ? "negativo" : "ok"
// é menor que 0? então
// "negativo", senão "ok"
```

## Plural certo sem if
Com o ternário, o plural sai certo sem `if`.

Com `qtd` valendo 1, a palavra é "item"; com qualquer outro número, "itens".
||| >
```javascript
const qtd = 3;
const txt =
  qtd === 1 ? "item" : "itens";
console.log(`${qtd} ${txt}`);
// mostra: 3 itens
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Template string** | string entre crases `` ` `` que aceita lacunas `${ }` e várias linhas |
| **Crase** | o acento grave `` ` ``, usado para abrir e fechar a template string |
| **Interpolação** | colocar o valor de uma expressão dentro do texto com `${ }` |
| **Concatenação** | juntar textos com `+` |
| **Sequência de escape** | barra invertida com uma letra que vale um caractere especial: `\n` é nova linha |
| **Operador ternário** | `condição ? se true : se false`: escolhe entre dois valores |
| **Método** | função que vem junto com um valor e se chama com ponto: `valor.toFixed(2)` |
| **toFixed** | método dos números que devolve um texto com as casas decimais pedidas |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Ternário e template strings | escolher valores e montar textos
Template string | texto entre **crases** | `` `Oi, ${nome}` `` ;; Interpolação | `${ }` calcula e coloca no texto | `${preco * qtd}` ;; Várias linhas | a quebra no código entra no texto | sem `\n`
Ternário | condição `?` se sim `:` se não | `idade >= 18 ? "adulto" : "menor"` ;; Ternário no texto | resolve plural e escolhas curtas | `${qtd === 1 ? "item" : "itens"}`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | os enganos mais comuns
Crase, não aspas | com aspas, `${ }` sai escrito | `"${nome}"` ;; toFixed | dinheiro com 2 casas | `valor.toFixed(2)` ;; Ternário é valor | para várias ações, use `if` | Aula 06
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{saida}}

## O coração do exemplo (1/5)
{{codigo:4-12}}
||| <<
Os dados do show ficam em constantes.

A template string usa **crases**; `${artista}` é a lacuna que recebe o nome da banda.

## O coração do exemplo (2/5)
{{codigo:14-21}}
||| <<
O ternário escolhe a faixa: com 15 anos, `idade >= 18` é `false`, então vale `"menor"`.

Para estudante, o valor é a metade do preço: 40.

## O coração do exemplo (3/5)
{{codigo:23-28}}
||| <<
Dentro do `${ }` cabe uma conta (`valor + 5`) e até um ternário inteiro: com `estudante` verdadeiro, sai `"sim"`.

## O coração do exemplo (4/5)
{{codigo:30-39}}
||| <<
O portão é escolhido antes, com outro ternário.

As crases deixam o ingresso em **várias linhas**. `toFixed(2)` mostra o valor com duas casas: `40.00`.

## O coração do exemplo (5/5)
{{codigo:41-43}}
||| <<

> [!tip] Mude e rode de novo
> Troque `idade` para **20** e `estudante` para `false`: a faixa, o valor e o portão mudam sozinhos.

> [!goal] Compare a última linha
> O jeito antigo, com `+`, precisa abrir e fechar aspas várias vezes. A template string faz o mesmo e se lê de uma vez.

# Exercício
## Parte 1 · Leia o ternário
Com `nota = 5.5`, `faltas = 3` e `qtd = 1`, escreva o valor de cada expressão.

- a) `nota >= 6 ? "aprovado" : "recuperação"` ___
- b) `faltas > 5 ? "reprovado" : "ok"` ___
- c) `` `${qtd} ${qtd === 1 ? "livro" : "livros"}` `` ___
- d) `` `Média: ${(nota + 7.5) / 2}` `` ___
- e) `` `${nota.toFixed(2)}` `` ___
- f) `"Nota: ${nota}"` ___
||| <
> [!note] Atenção na letra f
> Olhe bem: são **aspas** ou **crases**?

## Parte 2 · Comprovante da lanchonete
Crie no vsx o arquivo `lanche.js`. O programa deve:

1. guardar o **cliente**, o **preço** (18.5) e a **quantidade** (2);
2. guardar se o cliente **tem cupom** (`true` ou `false`);
3. calcular o total com um **ternário**: com cupom, 10% de desconto;
4. mostrar o comprovante numa **única** template string de várias linhas, com o total em `toFixed(2)`;
5. escrever "lanche" ou "lanches" conforme a quantidade.
|||
```term
==== LANCHONETE ====
Cliente: Rafa
2 lanches
Cupom: sim
Total: R$ 33.30
====================
```
<p class="muted small">Um jeito possível de a tela ficar.</p>

# Desafio
## Ternário dentro de ternário
O ternário pode ter outro ternário dentro dele. Sem rodar, descubra o que aparece para `temp` valendo **10**, **25** e **35**.

```javascript
const temp = 25;
const clima = temp < 15 ? "frio"
  : temp < 30 ? "agradável"
  : "quente";
console.log(
  `${temp} graus: ${clima}`);
```

Depois reescreva o desafio para ter **quatro** faixas: abaixo de 15, até 24, até 29 e 30 ou mais.
|||
### Antes de entregar, confira
- [ ] Usei crases, e não aspas, nas template strings?
- [ ] O ternário escolhe **valores**, não faz ações?
- [ ] O dinheiro aparece com duas casas?

{{proxima}}
