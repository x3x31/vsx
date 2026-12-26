// Aula 20 · Listas, pilhas
// e filas (com vetores)
// Programa: fila de atendimento
// com histórico em pilha
programa {
  const inteiro MAX = 10

  // FILA: entra no fim, sai do
  // começo (o primeiro a chegar)
  funcao enfileirar(
      cadeia f[], inteiro &qtd,
      cadeia nome) {
    se (qtd == MAX) {
      escreva("Fila cheia!\n")
    } senao {
      f[qtd] = nome
      qtd++
    }
  }

  funcao cadeia desenfileirar(
      cadeia f[], inteiro &qtd) {
    cadeia primeiro = f[0]
    para (inteiro i = 0; i < qtd - 1;
        i++) {
      // todos andam uma posição
      f[i] = f[i + 1]
    }
    qtd--
    retorne primeiro
  }

  // PILHA: entra e sai pelo
  // topo (o último a chegar)
  funcao empilhar(
      cadeia p[], inteiro &topo,
      cadeia nome) {
    p[topo] = nome
    topo++
  }

  funcao mostrar(cadeia v[], inteiro qtd) {
    escreva("[")
    para (inteiro i = 0; i < qtd; i++) {
      se (i > 0) { escreva(", ") }
      escreva(v[i])
    }
    escreva("]\n")
  }

  funcao inicio() {
    cadeia fila[MAX],
        historico[MAX], cmd = ""
    inteiro nf = 0, topo = 0
    escreva(
        "Digite um nome para entrar na fila,\n")
    escreva(
        "- para atender ou fim para encerrar.\n")
    enquanto (cmd != "fim") {
      escreva("> ")
      leia(cmd)
      se (cmd == "-") {
        se (nf == 0) {
          escreva("Ninguém na fila.\n")
        } senao {
          cadeia nome =
              desenfileirar(fila, nf)
          empilhar(historico, topo, nome)
          escreva("Atendido: ", nome, "\n")
        }
      } senao se (cmd != "fim") {
        enfileirar(fila, nf, cmd)
      }
      escreva("Fila: ")
      mostrar(fila, nf)
    }
    escreva(
        "Histórico, do último ao primeiro:\n")
    enquanto (topo > 0) {
      topo--   // desempilha: sai o do topo
      escreva("  ", historico[topo], "\n")
    }
  }
}
