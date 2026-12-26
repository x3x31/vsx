// Aula 07 · Repetição: para,
// enquanto e faca...enquanto
// Programa: tabuada, contagem
// regressiva e senha
programa {
  funcao inicio() {
    // PARA: quando se sabe
    // quantas vezes repetir
    inteiro n
    escreva("Tabuada de qual número? ")
    leia(n)
    para (inteiro i = 1; i <= 10; i++) {
      escreva(n, " x ", i, " = ",
          n * i, "\n")
    }

    // ENQUANTO: testa antes de cada volta
    inteiro conta = 3
    enquanto (conta > 0) {
      escreva(conta, "... ")
      conta--
    }
    escreva("já!\n")

    // FACA...ENQUANTO: roda
    // pelo menos uma vez
    cadeia senha
    inteiro tentativas = 0
    faca {
      escreva("Senha: ")
      leia(senha)
      tentativas++
    } enquanto (senha != "vsx123")
    escreva("Entrou na tentativa ",
        tentativas, "\n")
  }
}
