// Aula 21 · Tratamento de erros e validação
// Programa: perguntas que não
// aceitam resposta errada
programa {
  inclua biblioteca Tipos --> tp

  // lê até vir um inteiro DENTRO da faixa
  funcao inteiro ler_inteiro(
      cadeia pergunta, inteiro min,
      inteiro max) {
    enquanto (verdadeiro) {
      cadeia txt
      escreva(pergunta)
      leia(txt)
      se (nao tp.cadeia_e_inteiro(txt, 10)) {
        escreva(
            "  Digite só números inteiros.\n")
      } senao {
        inteiro n =
            tp.cadeia_para_inteiro(txt, 10)
        se (n >= min e n <= max) {
          // válido: sai da função
          retorne n
        }
        escreva("  Precisa estar entre ",
            min, " e ", max, ".\n")
      }
    }
    retorne 0
  }

  // não divide por zero:
  // avisa pelo retorno lógico
  funcao logico dividir(
      inteiro a, inteiro b,
      real &resultado) {
    se (b == 0) {
      retorne falso
    }
    resultado = a * 1.0 / b
    retorne verdadeiro
  }

  funcao inicio() {
    inteiro pecas =
        ler_inteiro("Peças produzidas: ",
        0, 10000)
    inteiro horas =
        ler_inteiro(
        "Horas trabalhadas: ", 0, 24)
    real ritmo = 0.0
    se (dividir(pecas, horas, ritmo)) {
      escreva("Ritmo: ", ritmo,
          " peças por hora\n")
    } senao {
      escreva(
          "Sem horas trabalhadas, não há ritmo.\n")
    }
  }
}
