// Aula 10 · Matrizes: vetores
// com linhas e colunas
// Programa: mapa de lugares de uma sala
programa {
  const inteiro FILAS = 3
  const inteiro CADEIRAS = 5

  funcao inicio() {
    // 3 linhas, 5 colunas
    caracter sala[FILAS][CADEIRAS]

    // PREENCHER: um laço para a
    // linha, outro para a coluna
    para (inteiro f = 0; f < FILAS; f++) {
      para (inteiro c = 0;
          c < CADEIRAS; c++) {
        sala[f][c] = '.'
      }
    }
    // fila 1, cadeira 3 já vendida
    sala[0][2] = 'X'
    // fila 3, cadeira 5 já vendida
    sala[2][4] = 'X'

    inteiro fila, cadeira
    escreva("Fila (1 a 3): ")
    leia(fila)
    escreva("Cadeira (1 a 5): ")
    leia(cadeira)
    // quem usa conta de 1;
    // o índice começa em 0
    sala[fila - 1][cadeira - 1] = 'X'

    // MOSTRAR e CONTAR os lugares livres
    inteiro livres = 0
    escreva("\n    1 2 3 4 5\n")
    para (inteiro f = 0; f < FILAS; f++) {
      escreva("F", f + 1, "  ")
      para (inteiro c = 0;
          c < CADEIRAS; c++) {
        escreva(sala[f][c], " ")
        se (sala[f][c] == '.') {
          livres++
        }
      }
      escreva("\n")
    }
    escreva("Lugares livres: ", livres, "\n")
  }
}
