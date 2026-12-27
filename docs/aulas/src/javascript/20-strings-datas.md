---
aula: 20
titulo: Manipulação de strings e datas
sub: Limpar, cortar, procurar e trocar partes de um texto, e montar datas no formato brasileiro.
exemplo: cracha.js
roda: sim
espera: Nome: RAFAELA SOUZA\nLetras: 13\nCrachá: Rafaela\ntrue\nE-mail: rafaela\.souza@vsx\.br\nEvento: 15/10/2026
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Limpar e padronizar textos com `trim`, `toUpperCase` e `toLowerCase`.
2. Pegar partes de um texto com índice, `slice` e `split`.
3. Procurar e trocar com `includes`, `indexOf` e `replaceAll`.
4. Criar uma **data** e mostrar no formato dd/mm/aaaa.

# Explicação
## Texto também tem posições
Uma **string** (texto) funciona parecido com um array de letras: cada **caractere** (letra, número, espaço ou símbolo) tem uma posição, começando em **0**.

`length` dá o tamanho, e `texto[0]` pega o primeiro caractere.

Mas a string **não muda**: os métodos devolvem um texto **novo**, e o original fica igual.
||| >
```javascript
const t = "vsx";

console.log(t.length);   // 3
console.log(t[0]);       // v
console.log(t[t.length - 1]);  // x

const g = t.toUpperCase();
console.log(g);   // VSX
console.log(t);   // vsx: não mudou
```

## Limpar e padronizar
**`trim()`** tira os espaços do começo e do fim. Muito útil com o que o usuário digita.

**`toUpperCase()`** passa tudo para maiúsculas; **`toLowerCase()`**, para minúsculas.

Para comparar sem ligar para maiúsculas, padronize os dois lados antes.
||| >>
```javascript
const digitado = "  Natal ";
const limpo = digitado.trim();
console.log(`[${limpo}]`);   // [Natal]

const a = "SIM";
const ok = a.toLowerCase() === "sim";
console.log(ok);   // true
```

## Pegar um pedaço: slice
**`slice(início, fim)`** devolve o pedaço do texto do **início** até **antes** do fim.

Sem o fim, vai até o final. Com número negativo, conta a partir do fim: `slice(-3)` são os 3 últimos.
||| >
```javascript
const p = "programar";

console.log(p.slice(0, 3));   // pro
console.log(p.slice(3));   // gramar
console.log(p.slice(-3));   // mar

// primeira letra maiúscula
const n = "bia";
const cap = n[0].toUpperCase()
  + n.slice(1);   // Bia
```

## Quebrar e juntar: split e join
**`split(separador)`** quebra o texto num **array**, cortando onde aparece o separador.

O **`join`** da Aula 13 faz o caminho de volta: junta o array num texto.

Com `split("")`, cada caractere vira um elemento.
||| >
```javascript
const frase = "ana,bia,caio";
const nomes = frase.split(",");
console.log(nomes.length);   // 3
console.log(nomes[1]);       // bia

const letras = "ovo".split("");
console.log(letras.join("-"));
// o-v-o
```

## Procurar no texto
**`includes(trecho)`** responde se o trecho aparece. **`startsWith`** e **`endsWith`** olham só o começo ou o fim.

**`indexOf(trecho)`** dá a posição onde o trecho começa, ou **-1** se não achar.

Todos diferenciam maiúsculas de minúsculas.
||| >>
```javascript
const s = "aula de JS";

console.log(s.includes("JS"));  // true
console.log(s.includes("js"));  // false
console.log(s.startsWith("aula"));
// true
console.log(s.indexOf("de"));   // 5
console.log(s.indexOf("css"));  // -1
```

## Trocar e repetir
**`replace(velho, novo)`** troca a **primeira** ocorrência; **`replaceAll`** troca **todas**.

**`padStart(tamanho, "0")`** completa o texto pela esquerda até o tamanho pedido: bom para datas e códigos. **`repeat(n)`** repete o texto.
||| >>
```javascript
const t = "a-b-c";
console.log(t.replace("-", "+"));
// a+b-c
console.log(t.replaceAll("-", "+"));
// a+b+c

console.log("7".padStart(2, "0"));  // 07
console.log("=".repeat(5));  // =====
```

## Criar uma data
**`new Date()`** cria um objeto com a data e a hora **de agora**.

**`new Date(ano, mês, dia)`** cria uma data escolhida. **Atenção:** o mês vai de **0** (janeiro) a **11** (dezembro).

A data é um objeto, com métodos para ler cada parte.
||| >
```javascript
const agora = new Date();

// 25 de dezembro: mês 11
const d = new Date(2026, 11, 25);

console.log(d.getFullYear()); // 2026
console.log(d.getMonth());    // 11
console.log(d.getDate());     // 25
```

## Ler as partes da data
| Método | Devolve |
|---|---|
| `getFullYear()` | o ano, com 4 dígitos |
| `getMonth()` | o mês, de **0 a 11**: some 1 para mostrar |
| `getDate()` | o dia do mês, de 1 a 31 |
| `getDay()` | o dia da semana, de **0** (domingo) a 6 |
| `getHours()` / `getMinutes()` | a hora e os minutos |

> [!tip] getDate ou getDay?
> `getDate` é o dia do **mês**; `getDay` é o dia da **semana**. Os nomes confundem.

## Formato brasileiro e diferença
Para mostrar dd/mm/aaaa, pegue as partes, some 1 no mês e complete com `padStart`.

`toLocaleDateString("pt-BR")` faz isso pronto.

Subtrair duas datas dá a diferença em **milissegundos** (milésimos de segundo). Um dia tem 1000 × 60 × 60 × 24 deles.
||| >>
```javascript
const d = new Date(2026, 2, 5);
const dd = String(d.getDate())
  .padStart(2, "0");
const mm = String(d.getMonth() + 1)
  .padStart(2, "0");
console.log(`${dd}/${mm}`);   // 05/03

const fim = new Date(2026, 2, 15);
const dias = (fim - d) / 86400000;
console.log(dias);   // 10
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **String** | valor de texto |
| **Caractere** | cada letra, número, espaço ou símbolo do texto |
| **trim** | tira os espaços do começo e do fim |
| **slice** | pega um pedaço do texto, do início até antes do fim |
| **split** | quebra o texto num array, cortando no separador |
| **replace / replaceAll** | troca a primeira / todas as ocorrências |
| **padStart** | completa pela esquerda até um tamanho |
| **Date** | objeto com data e hora; mês de 0 a 11 |
| **Milissegundo** | milésimo de segundo: a unidade das contas com datas |

# Resumo esquematizado
## A aula em um slide (1/3)
```scheme
= Strings | o texto não muda: os métodos devolvem um novo
Limpar | `trim` · `toUpperCase` · `toLowerCase` | padronize antes de comparar ;; Cortar | `slice` · `split` | `texto[0]` é o 1º caractere ;; Procurar e trocar | `includes` · `indexOf` · `replaceAll` | -1 = não achou
```

## A aula em um slide (2/3)
```scheme
= Datas | o objeto Date
Criar | `new Date(ano, mês, dia)` | mês de 0 a 11 ;; Ler | `getDate` · `getMonth` · `getFullYear` | some 1 no mês ;; Mostrar | `padStart(2, "0")` | dd/mm/aaaa
Pronto | `toLocaleDateString` | com `"pt-BR"` ;; Diferença | `fim - inicio` | em milissegundos ;; Em dias | divida por 86400000 | 1000 × 60 × 60 × 24
```

## A aula em um slide (3/3)
```scheme
= Cuidados | os enganos mais comuns
Texto não muda | `t.toUpperCase()` sozinho não altera `t` | guarde o resultado ;; Mês começa em 0 | outubro é 9 | some 1 para mostrar ;; getDate x getDay | dia do mês x dia da semana | nomes parecidos
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida}}

## O coração do exemplo (1/4)
O `trim` tira os espaços que vieram na entrada. Depois, o nome aparece em maiúsculas e o `length` conta 13 caracteres, com o espaço do meio.
||| >>
{{codigo:5-11}}

## O coração do exemplo (2/4)
O `split` separa nome e sobrenome. Do primeiro nome, a letra 0 vira maiúscula e o `slice(1)` traz o resto.
||| >>
{{codigo:13-18}}

## O coração do exemplo (3/4)
O `includes` acha o sobrenome. O `replaceAll` troca o espaço por ponto para montar o e-mail.
||| >>
{{codigo:20-23}}

## O coração do exemplo (4/4)
Outubro é o mês **9**. Para mostrar, soma 1 no mês e completa dia e mês com zero à esquerda.
||| >>
{{codigo:25-32}}

# Exercício
## Parte 1 · O que aparece?
Com `t = "  Feira de Ciências "`, escreva o resultado de cada linha.

- a) `t.trim().length` ___
- b) `t.trim().slice(0, 5)` ___
- c) `t.trim().split(" ").length` ___
- d) `t.includes("feira")` ___
- e) `new Date(2026, 0, 31).getMonth()` ___
- f) `"5".padStart(3, "0")` ___

> [!tip] Dica
> Primeiro, escreva o texto depois do `trim`: os espaços das pontas somem e o do meio fica.

## Parte 2 · Senha forte?
Crie no vsx o arquivo `senha.js` que **pergunta** uma senha com `prompt` e confere:

1. tem 8 caracteres ou mais;
2. não tem espaço;
3. não contém a palavra "senha", em maiúsculas ou minúsculas.

Mostre cada resultado e, no fim, se a senha é forte.
||| >
```term
Senha? Robo2026!
8 ou mais: true
Sem espaço: true
Sem "senha": true
Senha forte!
```

# Desafio
## Quantos dias faltam?
Crie `faltam.js` que pergunta o **dia** e o **mês** de um evento (do ano de 2026) e mostra a data no formato dd/mm/aaaa e quantos dias faltam a partir de 1º de março de 2026.

Use `padStart` no dia e no mês e a diferença em milissegundos.

### Antes de entregar, confira
- [ ] Tirei 1 do mês digitado para criar a data?
- [ ] Dividi a diferença por 86400000?
||| >
```term
Dia? 7
Mês? 4
Evento: 07/04/2026
Faltam 37 dias
```

{{proxima}}
