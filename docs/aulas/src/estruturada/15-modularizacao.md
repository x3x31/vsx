---
aula: 15
titulo: Modularização
sub: Dividir um problema grande em módulos pequenos, cada um com uma tarefa, e montar o programa com eles.
exemplo: turma.por
roda: sim
entradas: 1 | 2 | 3 | 7 | 0
espera: Carla: 9\.5[\s\S]*Média: 6\.8[\s\S]*Aprovados: 3\n[\s\S]*Opção inválida\.[\s\S]*Até logo!
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Dividir um problema em partes menores: **refinamento sucessivo**.
2. Dar a cada módulo **uma responsabilidade** só.
3. Separar **cálculo** de **interface** (o que aparece na tela).
4. Montar um programa com **menu** que chama os módulos.

# Explicação
## Dividir para conquistar
**Modularizar** é dividir um programa em **módulos**: funções e procedimentos, cada um resolvendo **uma parte** do problema.

O jeito de dividir se chama **refinamento sucessivo** (ou *top-down*): começa pelo problema inteiro e quebra em partes até cada uma ficar simples.
|||
```scheme
= Painel da turma | o problema inteiro
v
Mostrar o menu ;; Listar as notas
Calcular a média ;; Contar aprovados
v
Cada parte vira um **módulo** | `menu()` · `listar()` · `media()` · `aprovados()`
```

## Uma responsabilidade por módulo
Cada módulo deve fazer **uma coisa só**, e o nome deve dizer qual. Se é difícil dar nome, o módulo faz coisas demais.

| Ruim | Melhor |
|---|---|
| `processar()` | `media(notas)` |
| uma função que lê, calcula e mostra | `ler`, `calcular` e `mostrar` separados |
| 80 linhas em `inicio()` | `inicio()` só chamando módulos |
|||
> [!tip] Separe cálculo de tela
> Funções de **cálculo** recebem dados e **retornam** o resultado, sem `escreva`. Assim a mesma `media()` serve para a tela, para um arquivo ou para outro cálculo.

> [!note] Teste por partes
> Um módulo pequeno é fácil de testar sozinho: chame `media` com notas conhecidas e confira o resultado.

## inicio(): o roteiro do programa
```portugol
funcao inicio() {
  inteiro op = -1
  enquanto (op != 0) {
    op = menu()
    escolha (op) {
      caso 1: listar(nomes, notas)
              pare
      caso 2: …
    }
  }
}
```
||| <
Com os módulos prontos, `inicio()` fica parecendo um **índice**: só organiza as chamadas.

Esse é o padrão de **programa com menu**: um **laço** que mostra as opções, lê a escolha e chama o módulo certo, até a opção de sair.

## Menu como função
`menu()` mostra, lê e **retorna** a opção. O laço fica limpo: `op = menu()`.

> [!note] Opção inválida
> O `caso contrario` avisa quando a pessoa digita algo fora do menu.
|||
```portugol
funcao inteiro menu() {
  inteiro op
  escreva("\n1 Notas  2 Média",
    "  3 Aprovados  0 Sair\n")
  escreva("Opção: ")
  leia(op)
  retorne op
}
```

## Boas práticas de organização
```scheme
= Organizar | seis hábitos que deixam o programa fácil de ler
Nomes claros | verbos para procedimentos, resultados para funções | `listar()` · `media()` ;; Constantes | números fixos com nome | `const real MINIMA = 6.0` ;; Seções | comentários que agrupam os módulos | `// ---- cálculos ----`
Parâmetros | dados entram por parâmetro, não por global | `media(notas)` ;; Pequenos | uma tela de código, no máximo | quebrar o que crescer ;; Reaproveitar | um módulo, várias chamadas | `listar` em vários lugares
```

## Cuidado com globais
> [!goal] Cuidado com globais
> Se os dados ficam em variáveis globais, qualquer módulo pode alterá-los e um erro pode estar em qualquer lugar. Passe os dados por **parâmetro**. A recompensa: fica fácil ler, corrigir, testar e dividir o trabalho com colegas.
|||
```portugol
// ruim: a média lê a global
funcao real media() {
  // usa notas de fora
}

// bom: os dados entram
funcao real media(
    real notas[]) {
  // usa o parâmetro
}
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Módulo** | parte do programa com uma tarefa: uma função ou um procedimento |
| **Modularização** | dividir o programa em módulos |
| **Refinamento sucessivo** (top-down) | quebrar o problema em partes cada vez menores |
| **Responsabilidade única** | cada módulo faz uma coisa só |
| **Interface** | a parte que conversa com quem usa: menus, perguntas, telas |
| **Programa principal** | o `inicio()`, que organiza as chamadas |
| **Menu** | lista de opções num laço, até a opção de sair |
| **Reúso** | usar o mesmo módulo em vários lugares |

# Resumo esquematizado
## A aula em um slide
```scheme
= Modularização | problema grande → **módulos** pequenos
Dividir | do todo para as partes | refinamento sucessivo ;; Um papel | cada módulo, uma tarefa | o nome diz qual ;; Separar | cálculo retorna; interface escreve | `media()` × `listar()`
Principal | `inicio()` só organiza | `op = menu()` + `escolha` ;; Dados | por parâmetro, não global | `aprovados(notas)` ;; Ganhos | ler, testar, corrigir, dividir | e reaproveitar
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:2-8}}

## O que aparece na tela
{{saida:10-12}}

Depois teste as opções 3, uma inválida e 0.
||| <
A cada volta do laço, o menu aparece de novo: a opção 1 chamou `listar` e a 2 chamou `media`.

> [!tip] Experimente
> Mude a constante `MINIMA` para 7.0: só a opção 3 muda, e você mexeu numa linha só.

## O coração do exemplo (1/4)
{{codigo:28-34}}
||| <
Os **cálculos** ficam num módulo próprio. `notas[]` recebe o vetor inteiro como parâmetro.

`media` devolve um número e não escreve nada na tela: serve para qualquer tela que precise da média.

## O coração do exemplo (2/4)
{{codigo:36-42}}
||| <<
`aprovados` conta quem chegou à `MINIMA`.

Também só calcula: quem decide o que mostrar é a parte da **interface**.

## O coração do exemplo (3/4)
{{codigo:51-57}}
||| <
O `inicio` só **organiza**: repete o `menu()` até a opção 0.

O `escolha` chama o módulo certo para cada opção.

## O coração do exemplo (4/4)
{{codigo:58-67}}
||| <
Os resultados dos cálculos vão direto para dentro do `escreva`.

O cálculo não escreve e a tela não calcula: cada parte tem uma tarefa só.

# Exercício
## Parte 1 · Planeje os módulos {.compact}
Um programa de **biblioteca escolar** deve: mostrar um menu; cadastrar o título de um livro; listar os livros; contar quantos estão emprestados; e dizer se um aluno pode pegar mais um livro (máximo de 3).

Complete o tipo de cada módulo (função ou procedimento) e o que ele retorna:

- a) `menu()` ___
- b) `cadastrar(titulos[], &qtd)` ___
- c) `listar(titulos[], qtd)` ___
- d) `contar_emprestados(emprestado[], qtd)` ___
- e) `pode_pegar(livros_com_aluno)` ___
- f) Qual deles **não** deve ter `escreva`? ___

## Parte 2 · Mais opções no painel
Abra o `turma.por` e acrescente ao menu:

1. **4 Maior nota**: a função `inteiro posicao_maior(real notas[])` devolve o **índice** da maior nota; mostre o nome e a nota;
2. **5 Recuperação**: o procedimento `listar_abaixo(nomes[], notas[])` mostra quem ficou abaixo de `MINIMA`.

Mantenha a regra: cálculo **retorna**, interface **escreve**.
|||
```term
Opção: ⟦4⟧
Maior nota: Carla (9.5)
Opção: ⟦5⟧
Recuperação:
  Bruno (5.5)
  Davi (4.0)
```

# Desafio
## Caixa da cantina
Escreva do zero um programa com menu: **1** adicionar item (preço e quantidade), **2** ver total, **3** aplicar cupom de 10% (só uma vez), **0** fechar a conta.

Use pelo menos: `menu()`, `adicionar(&total)`, `real com_cupom(real total)` e `mostrar_total(total)`.
|||
```term
Opção: ⟦1⟧
Preço e quantidade: ⟦4.5⟧ ⟦2⟧
Opção: ⟦3⟧
Cupom aplicado.
Opção: ⟦2⟧
Total: R$ 8.1
```

> [!tip] Cupom uma vez só
> Uma variável `logico usou_cupom` em `inicio()` resolve.

{{proxima}}
