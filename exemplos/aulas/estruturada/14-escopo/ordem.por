// Aula 14 · Escopo e passagem
// por valor e por referência
// Programa: colocar três números em ordem
programa {
  // GLOBAL: vale no programa todo
  inteiro trocas = 0

  // POR VALOR: x é uma cópia,
  // o original não muda
  funcao tentar_zerar(inteiro x) {
    x = 0
  }

  // POR REFERÊNCIA (&): a e b
  // SÃO as variáveis da chamada
  funcao trocar(inteiro &a, inteiro &b) {
    // LOCAL: aux só existe aqui
    inteiro aux = a
    a = b
    b = aux
    trocas++
  }

  funcao inicio() {
    inteiro n1, n2, n3
    escreva("Três números: ")
    leia(n1, n2, n3)

    tentar_zerar(n1)
    escreva("Depois de tentar_zerar: ",
        n1, "\n")

    se (n1 > n2) { trocar(n1, n2) }
    se (n2 > n3) { trocar(n2, n3) }
    se (n1 > n2) { trocar(n1, n2) }
    escreva("Em ordem: ", n1, " ", n2, " ",
        n3, "\n")
    escreva("Trocas feitas: ", trocas, "\n")
  }
}
