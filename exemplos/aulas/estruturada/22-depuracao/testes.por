// Aula 22 · Depuração e testes
// Programa: funções testadas
// automaticamente (uma tem um erro!)
programa {
  // mostra o passo a passo
  const logico RASTREAR = verdadeiro
  inteiro falhas = 0

  funcao inteiro maior(
      inteiro a, inteiro b, inteiro c) {
    inteiro m = a
    se (b > m) { m = b }
    // ERRO de lógica: compara com a
    se (c > a) { m = c }
    se (RASTREAR) {
      escreva("    [rastro] a=", a, " b=",
          b, " c=", c, " m=", m, "\n")
    }
    retorne m
  }

  funcao logico eh_par(inteiro n) {
    retorne n % 2 == 0
  }

  // um TESTE: compara o
  // obtido com o esperado
  funcao conferir(
      cadeia caso, inteiro obtido,
      inteiro esperado) {
    se (obtido == esperado) {
      escreva("✔ ", caso, "\n")
    } senao {
      escreva("✘ ", caso, ": esperado ",
          esperado, ", obtido ",
          obtido, "\n")
      falhas++
    }
  }

  funcao inicio() {
    conferir("maior(1, 2, 3)", maior(1,
        2, 3), 3)
    conferir("maior(9, 2, 3)", maior(9,
        2, 3), 9)
    conferir("maior(3, 9, 5)", maior(3,
        9, 5), 9)
    se (eh_par(10) e nao eh_par(7) e
        eh_par(0)) {
      escreva("✔ eh_par com 10, 7 e 0\n")
    } senao {
      escreva("✘ eh_par\n")
      falhas++
    }
    escreva("\nFalhas: ", falhas, "\n")
  }
}
