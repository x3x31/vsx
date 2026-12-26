---
aula: 19
titulo: Arquivos
sub: Guardar dados que continuam existindo depois que o programa termina, com a biblioteca Arquivos.
exemplo: tarefas.por | tarefas.txt
roda: sim
entradas: Revisar ordenação
espera: 1\. Estudar vetores[\s\S]*\(2 no arquivo\)[\s\S]*Guardado![\s\S]*3\. Revisar ordenação
---

# Objetivos
## Ao final desta aula você vai saber {.goals}
1. Explicar a diferença entre a **memória** e um **arquivo**.
2. **Abrir**, **ler** e **fechar** um arquivo de texto, linha por linha.
3. **Escrever** num arquivo, apagando ou **acrescentando** ao que já existe.
4. Conferir se um arquivo **existe** antes de ler.

# Explicação
## Memória e arquivo
Até agora, tudo ficava em **variáveis**, na **memória**. Quando o programa termina, a memória é liberada e os dados **somem**.

Um **arquivo** fica guardado no **disco** (ou, no vsx, na pasta do projeto). Ele **continua lá** depois que o programa termina: é **armazenamento persistente**.
|||
```scheme
Memória | variáveis; rápida; **some** no fim do programa ;; Arquivo | disco; **fica guardado** para a próxima vez
```

> [!note] Arquivo de texto
> Nesta aula, os arquivos são de **texto**, com extensão `.txt`: cada linha é uma cadeia. Você pode abri-los no Editor do vsx e ver o conteúdo.

## A biblioteca Arquivos
Trabalhar com arquivo sempre segue três passos:

1. **abrir**: devolve um número que identifica o arquivo;
2. **ler** ou **escrever** com esse número;
3. **fechar**.
||| >>
```portugol
inclua biblioteca Arquivos --> a
```

| Função | O que faz |
|---|---|
| `a.abrir_arquivo(nome, modo)` | abre e devolve o número |
| `a.ler_linha(arq)` | lê a próxima linha |
| `a.fim_arquivo(arq)` | `verdadeiro` se acabaram as linhas |

## Mais funções de Arquivos
Para **gravar**, use `escrever_linha`: cada chamada grava uma linha.

Ao terminar, **feche** o arquivo com `fechar_arquivo`.

Antes de abrir para leitura, `arquivo_existe` confere se o arquivo está lá.
||| >
| Função | O que faz |
|---|---|
| `a.escrever_linha(txt, arq)` | escreve uma linha |
| `a.fechar_arquivo(arq)` | fecha |
| `a.arquivo_existe(nome)` | o arquivo existe? |

## Modos de abertura
O **modo** diz o que você vai fazer com o arquivo: ler, escrever do zero ou escrever no fim.

Ele vai como **segundo valor** de `abrir_arquivo`, logo depois do nome.
||| >>
| Modo | Para quê | Cuidado |
|---|---|---|
| `a.MODO_LEITURA` | ler as linhas | o arquivo precisa existir |
| `a.MODO_ESCRITA` | escrever do zero | **apaga** o que havia |
| `a.MODO_ACRESCENTAR` | escrever no fim | mantém o que havia |

## Cuidados ao abrir
> [!goal] Escrita apaga
> Abrir em `MODO_ESCRITA` esvazia o arquivo na hora. Para juntar mais uma linha, use `MODO_ACRESCENTAR`.

> [!goal] Ler o que não existe
> Abrir para leitura um arquivo que não existe dá erro: *O arquivo "x.txt" não existe*. Confira antes com `a.arquivo_existe`.
|||
```portugol
// confira antes de ler
se (a.arquivo_existe(NOME)) {
  arq = a.abrir_arquivo(NOME,
          a.MODO_LEITURA)
}
```

## Lendo linha por linha
O padrão de leitura é um `enquanto` que roda **até o fim do arquivo**.

Cada `ler_linha` entrega a **próxima** linha. Quando não há mais nenhuma, `fim_arquivo` fica verdadeiro e o laço para.

`NOME` é uma constante: `const cadeia NOME = "tarefas.txt"`.
||| >
```portugol
inteiro arq
arq = a.abrir_arquivo(NOME,
        a.MODO_LEITURA)
enquanto (nao a.fim_arquivo(arq)) {
  cadeia linha = a.ler_linha(arq)
  escreva(linha, "\n")
}
a.fechar_arquivo(arq)
```

## Números no arquivo
> [!tip] Números no arquivo
> Tudo no arquivo é texto. Para fazer contas, converta com a biblioteca **Tipos**: `cadeia_para_real(linha)`.

> [!note] Onde fica
> No vsx, o arquivo fica **na mesma pasta** do programa. Ele aparece em Local e pode ser aberto no Editor.
||| >
```portugol
inclua biblioteca Tipos --> t

// a linha "8.5" vira o número 8.5
real nota = t.cadeia_para_real(linha)
escreva(nota + 1)  // 9.5
```

## Escrevendo
Para escrever, abra em `MODO_ACRESCENTAR` (junta no fim) ou `MODO_ESCRITA` (começa do zero).

Cada `escrever_linha` grava o texto e **pula para a linha seguinte**.

> [!tip] Sempre feche
> Fechar o arquivo é a garantia de que tudo foi gravado. Abriu, use e feche: como uma gaveta.
||| >
```portugol
inteiro arq
arq = a.abrir_arquivo(NOME,
        a.MODO_ACRESCENTAR)
a.escrever_linha(
    "Estudar arquivos", arq)
a.escrever_linha(
    "Fazer o desafio", arq)
a.fechar_arquivo(arq)
```

## Vários dados por linha
Para guardar vários dados por linha, junte com um **separador**, como o `;`.

Na linha `Ana;8.5`, o `;` mostra onde termina o nome e começa a nota. Na leitura, dá para separar de novo com `t.posicao_texto` e `t.extrair_subtexto`, da aula 11.
||| >
```portugol
a.escrever_linha(
    nome + ";" + nota, arq)
// grava: Ana;8.5
```

# Vocabulário
## Palavras da aula {.compact}
| Termo | O que quer dizer |
|---|---|
| **Arquivo** | dados guardados com um nome, que continuam existindo depois do programa |
| **Persistente** | que não some quando o programa termina |
| **Memória** | onde ficam as variáveis enquanto o programa roda |
| **Arquivo de texto** (`.txt`) | arquivo feito de linhas de texto |
| **Abrir / fechar** | começar e terminar o uso de um arquivo |
| **Modo de abertura** | leitura, escrita (apaga) ou acrescentar (no fim) |
| **Fim do arquivo** | quando não há mais linhas para ler |
| **Separador** | caractere que divide os dados de uma linha, como `;` |

# Resumo esquematizado
## A aula em um slide (1/2)
```scheme
= Arquivos | dados que **ficam guardados** depois do programa
Abrir | nome + modo; devolve um número | `a.abrir_arquivo(NOME, a.MODO_LEITURA)`
Ler | linha por linha, até o fim | `enquanto (nao a.fim_arquivo(arq))`
Escrever | uma linha por chamada | `a.escrever_linha(txt, arq)`
```

## A aula em um slide (2/2)
```scheme
= Cuidados | para não perder dados
Modos | leitura · escrita (apaga) · acrescentar | `MODO_ACRESCENTAR` junta no fim
Fechar | sempre, no final | `a.fechar_arquivo(arq)`
Cuidado | ler arquivo que não existe | `a.arquivo_existe(NOME)`
```

# No vsx
## Abra e rode o exemplo
{{passos}}
||| >
{{saida:1-4}}

O programa leu as tarefas que já estavam em `tarefas.txt`.

## O que aparece na tela
Na pergunta *Nova tarefa (vazio sai)*, digite **Revisar ordenação**.

Depois de digitar a tarefa nova, o programa abriu o arquivo em `MODO_ACRESCENTAR`, gravou a linha e leu tudo de novo.

> [!tip] Experimente
> Rode de novo: a tarefa nova **continua lá**. Abra `tarefas.txt` no Editor e veja.
||| >
{{saida:8-11}}

## O coração do exemplo (1/3)
{{codigo:8-14}}
||| <
Um **arquivo** guarda dados **depois que o programa fecha**.

Antes de ler, `arquivo_existe` confere se ele já existe: na primeira vez, ainda não há tarefas.

## O coração do exemplo (2/3)
{{codigo:15-24}}
||| <
`abrir_arquivo` devolve um número que identifica o arquivo aberto (`arq`).

O `enquanto` lê linha por linha até `fim_arquivo`. No fim, sempre `fechar_arquivo`.

## O coração do exemplo (3/3)
{{codigo:27-35}}
||| <
`listar` lê e numera as linhas; `adicionar` abre em modo **acrescentar**, para não apagar as tarefas antigas.

`escrever_linha` grava a tarefa numa linha nova, no fim do arquivo.

# Exercício
## Parte 1 · Verdadeiro ou falso?
Escreva **V** ou **F**:

- a) Variáveis continuam com o valor depois que o programa termina. ___
- b) `MODO_ESCRITA` apaga o conteúdo anterior do arquivo. ___
- c) `MODO_ACRESCENTAR` escreve no começo do arquivo. ___
- d) Abrir para leitura um arquivo inexistente dá erro. ___
- e) Cada `escrever_linha` grava uma linha. ___
- f) Tudo que se lê de um arquivo de texto é cadeia. ___

## Parte 2 · Diário de notas
Crie no vsx o arquivo `diario.por`. O programa:

1. pergunta nomes e notas até o nome ser `fim`, e grava cada um no arquivo `notas.txt` no formato `nome;nota`;
2. depois **lê** o arquivo e mostra quantos alunos foram gravados.
|||
```term
Nome: ⟦Ana⟧
Nota: ⟦8.5⟧
Nome: ⟦Bruno⟧
Nota: ⟦6⟧
Nome: ⟦fim⟧
notas.txt tem 2 alunos:
Ana;8.5
Bruno;6.0
```

> [!tip] Escrita ou acrescentar?
> Para o arquivo começar vazio a cada execução, use `MODO_ESCRITA`.

# Desafio
## Média a partir do arquivo
Leia o `notas.txt` da Parte 2 e mostre a **média** da turma e o **aluno com a maior nota**.

Para separar nome e nota de cada linha, use `t.posicao_texto(";", linha, 0)` e `t.extrair_subtexto` da aula 11. Para converter a nota, `cadeia_para_real` da biblioteca Tipos.
|||
```term
Alunos: 2
Média: 7.25
Maior nota: Ana (8.5)
```

> [!tip] Juntar as duas partes
> Pode ser um programa só: grava com a Parte 2 e, em seguida, lê e calcula.

{{proxima}}
