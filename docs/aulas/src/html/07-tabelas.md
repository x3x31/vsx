---
aula: 7
titulo: Tabelas
sub: table, tr, th e td para dados em linhas e colunas; caption, thead, tbody e tfoot para organizar; colspan e rowspan para juntar células.
exemplo: boletim.html
roda: sim
tela: 360x270
espera: Boletim · 1º bimestre\s+Aluno\s+Nota 1\s+Nota 2\s+Média\s+Ana\s+8,0\s+9,0\s+8,5\s+Bruno[\s\S]*Carla\s+prova única: 9,0\s+9,0\s+Média da turma\s+8,0[\s\S]*Horário de segunda\s+Hora\s+Aula\s+7h\s+HTML\s+8h\s+9h\s+Matemática
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Montar uma tabela com `table`, `tr`, `th` e `td`.
2. Dar título à tabela com `caption`.
3. Separar cabeçalho, corpo e rodapé: `thead`, `tbody` e `tfoot`.
4. Juntar células com `colspan` e `rowspan`.

# Explicação
## Para que serve a tabela
Uma **tabela** mostra **dados** em **linhas** e **colunas**: boletim, horário, tabela de preços, resultado de campeonato.

> [!goal] Tabela é para dados
> Antigamente, tabelas eram usadas para **posicionar** partes da página. Hoje isso é trabalho do **CSS**. Use tabela só quando os dados forem uma tabela de verdade.
|||
| Aluno | Nota 1 | Nota 2 | Média |
|---|---|---|---|
| Ana | 8,0 | 9,0 | 8,5 |
| Bruno | 6,0 | 7,0 | 6,5 |

Cada quadradinho é uma **célula**. A primeira linha é o **cabeçalho**: diz o que cada coluna guarda.

## As quatro tags básicas
```html small
<table>
  <tr>
    <th>Aluno</th>
    <th>Média</th>
  </tr>
  <tr>
    <td>Ana</td>
    <td>8,5</td>
  </tr>
</table>
```
|||
| Tag | Quer dizer |
|---|---|
| `table` | a tabela inteira |
| `tr` | *table row*: uma **linha** |
| `th` | *table header*: célula de **cabeçalho** (negrito e centralizada) |
| `td` | *table data*: célula de **dado** |

> [!tip] A tabela é montada por linhas
> Não existe tag de coluna: a coluna é a 1ª célula de cada linha, a 2ª célula de cada linha…

## Título e partes da tabela
```html small
<table border="1">
  <caption>
    Boletim · 1º bimestre
  </caption>
  <thead> … </thead>
  <tbody> … </tbody>
  <tfoot> … </tfoot>
</table>
```
|||
- `caption`: o **título** da tabela; vem logo depois de `<table>`.
- `thead`: as linhas do **cabeçalho**.
- `tbody`: o **corpo**, com os dados.
- `tfoot`: o **rodapé**: totais, médias.

> [!note] border="1"
> Sem CSS, a tabela não tem linhas. O `border="1"` desenha a borda; é antigo e sai quando você aprender CSS.

## Juntar colunas: colspan
`colspan` (*column span*) faz uma célula **ocupar mais de uma coluna**:

```html small
<tr>
  <td>Carla</td>
  <td colspan="2">prova única: 9,0</td>
  <td>9,0</td>
</tr>
```
||| <<
Na tela, "prova única: 9,0" fica embaixo de **Nota 1 e Nota 2**, numa célula só.

> [!goal] Conte as colunas
> Toda linha tem de **somar** o mesmo número de colunas. Aqui: 1 + 2 + 1 = 4, como o cabeçalho.

## Juntar linhas: rowspan
`rowspan` (*row span*) faz uma célula **ocupar mais de uma linha**, para baixo:

```html small
<tr> <td>7h</td>
     <td rowspan="2">HTML</td> </tr>
<tr> <td>8h</td> </tr>
<tr>
  <td>9h</td>
  <td>Matemática</td>
</tr>
```
||| <
A linha das **8h** tem só **uma** célula: o espaço da segunda já está ocupado pela célula de cima.

> [!tip] Desenhe antes
> Para tabelas com células juntas, desenhe no papel primeiro e marque quais células "somem" em cada linha.

## Tabela acessível
- `th` no cabeçalho, nunca `td` em negrito: o **leitor de tela** usa o `th` para dizer "Nota 1: 8,0".
- `caption` diz do que a tabela trata antes de a pessoa ouvir os dados.
- O atributo `scope` diz se o `th` é de **coluna** (`col`) ou de **linha** (`row`):
|||
```html small
<tr>
  <th scope="col">Aluno</th>
  <th scope="col">Média</th>
</tr>
<tr>
  <th scope="row">Ana</th>
  <td>8,5</td>
</tr>
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Célula** | cada quadradinho da tabela: `th` ou `td` |
| `table` / `tr` | a tabela / uma linha |
| `th` / `td` | célula de cabeçalho / célula de dado |
| `caption` | o título da tabela |
| `thead` / `tbody` / `tfoot` | cabeçalho / corpo / rodapé da tabela |
| `colspan` | a célula ocupa mais de uma coluna |
| `rowspan` | a célula ocupa mais de uma linha |
| `scope` | diz se o `th` é de coluna (`col`) ou de linha (`row`) |

# Resumo esquematizado
## A aula em um slide
```scheme
= `<table>` | dados em linhas e colunas
Linha | `tr` | a tabela é montada por linhas ;; Células | `th` cabeçalho · `td` dado | `scope` para acessibilidade ;; Partes | `caption` · `thead` · `tbody` · `tfoot` | título, cabeçalho, corpo, rodapé
Juntar colunas | `colspan="2"` | soma igual em toda linha ;; Juntar linhas | `rowspan="2"` | a linha de baixo tem uma célula a menos ;; Regra | tabela só para dados | posição é com CSS
```

# No vsx
## Abra e rode o exemplo
{{passos}}
|||
{{tela}}

## O coração do exemplo (1/3)
{{codigo:37-44}}
||| <
`colspan="2"`: a célula ocupa **2 colunas**.

Carla fez uma prova só, que vale pelas duas.

## O coração do exemplo (2/3)
{{codigo:46-52}}
||| <
`tfoot` é o rodapé da tabela. A célula "Média da turma" ocupa as **3** primeiras colunas.

A média é (8,5 + 6,5 + 9,0) ÷ 3 = **8,0**.

## O coração do exemplo (3/3)
{{codigo:61-70}}
||| <
`rowspan="2"`: a célula ocupa **2 linhas**.

HTML é aula dupla: às 7h e às 8h.

# Exercício
## Parte 1 · Conte as células
```html small
<table border="1">
  <tr> <th>Dia</th> <th>Manhã</th> <th>Tarde</th> </tr>
  <tr> <td>Seg</td> <td colspan="2">Feriado</td> </tr>
  <tr> <td rowspan="2">Ter</td> <td>HTML</td> <td>CSS</td> </tr>
  <tr> <td>Lógica</td> <td>Inglês</td> </tr>
</table>
```

- a) quantas colunas tem a tabela? ___
- b) quantas linhas (`tr`)? ___
- c) quantas células tem a 2ª linha? ___
- d) por que a 4ª linha tem só 2 células? ___

## Parte 2 · Tabela de preços
Crie `cantina.html` com uma tabela de preços:

1. `caption` **Cardápio da cantina**;
2. `thead` com **Produto**, **Tamanho** e **Preço**;
3. `tbody` com 4 produtos;
4. `tfoot` com uma célula **Combo do dia** ocupando 2 colunas e o preço do combo.
|||
> [!tip] Confira
> Execute e veja se todas as linhas terminam **alinhadas** na mesma borda direita. Se uma passar, a soma das colunas está errada.

# Desafio
## Grade de horários
Monte a grade de horários de **dois dias** da sua turma, com:

1. uma coluna para o **horário** e uma para cada dia;
2. ao menos uma **aula dupla** com `rowspan`;
3. o **intervalo** numa linha só, ocupando a largura toda com `colspan`.
|||
> [!goal] O que observar
> Desenhe a grade no caderno antes. Em cada linha, conte: células escritas + células ocupadas de cima = número de colunas.

{{proxima}}
