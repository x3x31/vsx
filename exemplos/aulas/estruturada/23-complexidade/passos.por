// Aula 23 · Noções de
// complexidade de algoritmos
// Programa: contar os passos
// de quatro algoritmos
programa {

  // O(1): um passo só, qualquer que seja n
  funcao inteiro constante(inteiro n) {
    retorne 1
  }

  // O(log n): divide por 2 até chegar
  // a 1 (como a pesquisa binária)
  funcao inteiro logaritmica(inteiro n) {
    inteiro passos = 0
    enquanto (n > 1) {
      n = n / 2
      passos++
    }
    retorne passos
  }

  // O(n): passa uma vez por cada
  // elemento (pesquisa sequencial)
  funcao inteiro linear(inteiro n) {
    inteiro passos = 0
    para (inteiro i = 0; i < n; i++) {
      passos++
    }
    retorne passos
  }

  // O(n²): um laço dentro do
  // outro (bolha, seleção)
  funcao inteiro quadratica(inteiro n) {
    inteiro passos = 0
    para (inteiro i = 0; i < n; i++) {
      para (inteiro j = 0; j < n; j++) {
        passos++
      }
    }
    retorne passos
  }

  funcao inicio() {
    inteiro n
    escreva("Tamanho da entrada (n): ")
    leia(n)
    escreva("O(1):     ", constante(n),
        " passo\n")
    escreva("O(log n): ", logaritmica(n),
        " passos\n")
    escreva("O(n):     ", linear(n),
        " passos\n")
    escreva("O(n²):    ", quadratica(n),
        " passos\n")
  }
}
