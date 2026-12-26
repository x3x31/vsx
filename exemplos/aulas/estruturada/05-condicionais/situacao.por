// Aula 05 · Estruturas condicionais:
// se, senao e senao se
// Programa: situação e conceito do aluno
programa {
  funcao inicio() {
    real nota
    inteiro faltas
    escreva("Nota final (0 a 10): ")
    leia(nota)
    escreva("Faltas no ano: ")
    leia(faltas)

    // SE simples: só age quando
    // a condição é verdadeira
    se (nota == 10.0) {
      escreva("Parabéns: nota máxima!\n")
    }

    // SE / SENAO: um caminho ou o outro
    se (nota >= 6.0 e faltas <= 25) {
      escreva("Situação: aprovado\n")
    } senao {
      escreva("Situação: reprovado\n")
    }

    // SENAO SE: faixas; a
    // primeira verdadeira vence
    caracter conceito
    se (nota >= 9.0) {
      conceito = 'A'
    } senao se (nota >= 7.0) {
      conceito = 'B'
    } senao se (nota >= 6.0) {
      conceito = 'C'
    } senao se (nota >= 4.0) {
      conceito = 'D'
    } senao {
      conceito = 'E'
    }
    escreva("Conceito: ", conceito, "\n")

    // SE dentro de SE: faltas
    // só para quem tem nota
    se (nota >= 6.0) {
      se (faltas > 25) {
        escreva(
            "Atenção: reprovado por faltas\n")
      }
    }
  }
}
