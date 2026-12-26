// Aula 16 · Recursividade
// Programa: fatorial que mostra cada chamada
programa {

  funcao recuo(inteiro nivel) {
    para (inteiro i = 0; i < nivel; i++) {
      escreva("  ")
    }
  }

  // RECURSIVA: a função chama a si mesma
  funcao inteiro fatorial(inteiro n, inteiro nivel) {
    recuo(nivel)
    se (n <= 1) {                 // CASO BASE: para aqui
      escreva("fatorial(", n, ") = 1\n")
      retorne 1
    }
    escreva("fatorial(", n, ") = ", n, " * fatorial(", n - 1, ")\n")
    inteiro r = n * fatorial(n - 1, nivel + 1)  // PASSO
    recuo(nivel)
    escreva("volta: ", r, "\n")
    retorne r
  }

  funcao inicio() {
    inteiro n
    escreva("Número: ")
    leia(n)
    escreva("\n")
    inteiro resultado = fatorial(n, 0)
    escreva("\n", n, "! = ", resultado, "\n")
  }
}
