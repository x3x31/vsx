// Aula 08 · Contadores, acumuladores e laços aninhados
// Programa: vendas da semana e quadro de horários
programa {
  funcao inicio() {
    inteiro dias = 3
    real venda
    real total = 0.0      // ACUMULADOR: começa em 0
    inteiro bons = 0      // CONTADOR: começa em 0
    real maior = 0.0      // o maior valor visto

    para (inteiro d = 1; d <= dias; d++) {
      escreva("Vendas do dia ", d, ": R$ ")
      leia(venda)
      total += venda        // acumula: soma tudo
      se (venda >= 100.0) {
        bons++              // conta: só os dias bons
      }
      se (venda > maior) {
        maior = venda       // guarda o maior
      }
    }
    escreva("Total: R$ ", total, "\n")
    escreva("Média: R$ ", total / dias, "\n")
    escreva("Dias com 100 ou mais: ", bons, "\n")
    escreva("Maior venda: R$ ", maior, "\n")

    // LAÇO ANINHADO: um para dentro do outro
    escreva("\nQuadro de aulas (turma x horário)\n")
    para (inteiro t = 1; t <= 2; t++) {
      para (inteiro h = 1; h <= 3; h++) {
        escreva("T", t, "-H", h, "  ")
      }
      escreva("\n")         // fim de uma linha
    }
  }
}
