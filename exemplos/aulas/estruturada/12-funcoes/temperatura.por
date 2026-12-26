// Aula 12 · Funções e procedimentos
// Programa: conversor de temperatura
programa {

  // PROCEDIMENTO: faz uma
  // tarefa e não devolve valor
  funcao linha() {
    escreva(
        "------------------------------\n")
  }

  funcao titulo(cadeia texto) {
    linha()
    escreva("  ", texto, "\n")
    linha()
  }

  // FUNÇÃO: calcula e devolve
  // um valor com retorne
  funcao real fahrenheit(real c) {
    retorne c * 9 / 5 + 32
  }

  funcao cadeia sensacao(real c) {
    se (c < 15) {
      retorne "frio"
    } senao se (c < 27) {
      retorne "agradável"
    }
    retorne "calor"
  }

  funcao inicio() {
    titulo("Conversor de temperatura")
    real celsius
    escreva("Temperatura em °C: ")
    leia(celsius)

    // vira o valor
    real f = fahrenheit(celsius)
    escreva("Em Fahrenheit: ", f, " °F\n")
    escreva("Sensação: ",
        sensacao(celsius), "\n")
    linha()
  }
}
