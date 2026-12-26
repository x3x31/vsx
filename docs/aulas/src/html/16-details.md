---
aula: 16
titulo: Elementos interativos: details e summary
sub: Conteúdo que abre e fecha com um toque, sem JavaScript: perguntas frequentes, sanfonas e "mostrar mais".
exemplo: faq.html
roda: sim
tela: 460x300
espera: ^Dúvidas frequentes\s+Quando são as provas\?\s+Na última semana de cada bimestre\.\s+Posso usar calculadora\?\s+Horário da manhã\s+Horário da tarde\s*$
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Criar um bloco que **abre e fecha** com `details` e `summary`.
2. Deixar um bloco **já aberto** com `open`.
3. Fazer uma **sanfona**: abrir um fecha os outros, com `name`.
4. Saber quando usar e quando não usar esse recurso.

# Explicação
## Abre e fecha sem programar
O `<details>` (detalhes) guarda um conteúdo **escondido**. O `<summary>` (resumo) é a linha que **aparece**: tocar nela abre e fecha.

```html small
<details>
  <summary>
    Posso usar calculadora?
  </summary>
  <p>
    Só em Física e Matemática.
  </p>
</details>
```
|||
```term
▸ Posso usar calculadora?
```

Depois do toque:

```term
▾ Posso usar calculadora?
Só em Física e Matemática.
```

> [!note] Interativo de fábrica
> O navegador faz o abre-e-fecha **sozinho**, sem JavaScript. A setinha (▸ ▾) também vem pronta.

## Regras do summary
- O `summary` é o **primeiro filho** do `details`.
- Só **um** `summary` por `details`.
- O resto (parágrafos, listas, imagens, até outro `details`) é o conteúdo que **abre**.
|||
> [!goal] Sem summary
> Sem `summary`, o navegador escreve **Detalhes** sozinho. Sempre escreva o seu, dizendo o que vai abrir.

> [!tip] Teclado
> Dá para abrir com o **Tab** (chega no summary) e o **Enter**. Funciona com leitor de tela, sem nada a mais.

## Já aberto: open
O atributo booleano `open` faz o bloco **começar aberto**:

```html small
<details open>
  <summary>
    Quando são as provas?
  </summary>
  <p>
    Na última semana de cada
    bimestre.
  </p>
</details>
```
|||
Quando a pessoa abre ou fecha, o navegador **põe ou tira** o `open` da tag. Com CSS, dá para mudar o visual do aberto e do fechado.

> [!tip] Quando abrir
> Deixe aberto o que **a maioria** precisa ver: a pergunta mais comum, o primeiro passo de um tutorial.

## Sanfona: o atributo name
```html
<details name="turno">
  <summary>Manhã</summary>
  <p>Das 7h às 11h30.</p>
</details>
<details name="turno">
  <summary>Tarde</summary>
  <p>Das 13h às 17h30.</p>
</details>
```
|||
Uma **sanfona** (*accordion*) é uma lista em que **abrir um fecha os outros**. Basta dar o **mesmo `name`** aos `details` do grupo.

> [!note] Recurso novo
> O `name` no `details` chegou aos navegadores em 2024. Num navegador antigo, os blocos funcionam, só não fecham os outros sozinhos.

> [!goal] Parece o radio
> Como no `input type="radio"`: mesmo `name`, só **um** aberto por vez.

## Quando usar
| Bom para | Evite para |
|---|---|
| perguntas frequentes (FAQ) | o conteúdo **principal** da página |
| "mostrar mais" num texto longo | avisos importantes, que todos precisam ler |
| detalhes técnicos opcionais | menus de navegação |
| respostas de exercícios | |

> [!tip] O que está escondido
> Os **buscadores** leem o conteúdo fechado, mas a **pessoa** pode não abrir. Se é importante, deixe à vista.

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| `details` | bloco que abre e fecha |
| `summary` | a linha sempre visível, que abre e fecha o bloco |
| `open` | o bloco começa aberto |
| **Sanfona** (accordion) | grupo em que abrir um fecha os outros |
| `name` (no `details`) | junta os blocos numa sanfona |
| **FAQ** | perguntas frequentes (*frequently asked questions*) |
| **Elemento interativo** | reage ao toque ou ao teclado sem JavaScript |

# Resumo esquematizado
## A aula em um slide
```scheme
= `<details>` + `<summary>` | abre e fecha sem JavaScript
`summary` | a linha que aparece | primeiro filho, um só ;; `open` | já começa aberto | o navegador põe e tira ;; `name` | sanfona | abrir um fecha os outros
Teclado | Tab + Enter | acessível de fábrica ;; Bom para | FAQ, "mostrar mais" | respostas de exercício ;; Evite | conteúdo principal | aviso importante fica à vista
```

# No vsx
## Abra e rode o exemplo
{{passos}}

> [!tip] Experimente
> Abra **Horário da manhã** e depois **Horário da tarde**: o primeiro fecha sozinho.
|||
{{tela}}

## O coração do exemplo (1/3)
{{codigo:13-20}}
||| <
`details` abre e fecha com um toque. `summary` é a linha que fica sempre à vista.

`open`: este já começa aberto.

## O coração do exemplo (2/3)
{{codigo:22-27}}
||| <
Este começa fechado: toque no resumo para ver a resposta.

## O coração do exemplo (3/3)
{{codigo:29-38}}
||| <
Com o mesmo `name`, abrir um fecha o outro: é uma **sanfona**.

# Exercício
## Parte 1 · O que aparece?
```html small
<details>
  <p>Resposta: 42</p>
  <summary>Qual é a resposta?</summary>
</details>
<details open>
  <summary>Dica</summary>
  <p>É um número par.</p>
</details>
```
||| <<
- a) ao abrir a página, o que se vê do 1º bloco? ___
- b) e do 2º? ___
- c) o que está fora do lugar no 1º bloco? ___
- d) o que fazer para que abrir um bloco feche o outro? ___

## Parte 2 · FAQ do curso
Crie `faq.html` com **cinco** perguntas sobre o seu curso, cada uma num `details`:

1. a pergunta no `summary` e a resposta num `p`;
2. a primeira **já aberta**;
3. uma resposta com uma **lista** (`ul`) dentro.

# Desafio
## Gabarito escondido
Crie `quiz.html` com **três** perguntas de múltipla escolha (as alternativas numa `ol type="a"`).

Depois de cada pergunta, um `details` com o `summary` **Ver resposta**, e dentro a alternativa certa e uma frase explicando.
|||
> [!goal] O que observar
> Use `name` igual nos três para que só **uma** resposta fique aberta por vez.

{{proxima}}
