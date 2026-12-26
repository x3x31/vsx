// Aula 06 · Estruturas de
// seleção: escolha/caso
// Programa: pedido na cantina
programa {
  funcao inicio() {
    inteiro item
    caracter tamanho
    real preco = 0.0
    cadeia nome = ""

    escreva("=== Cardápio ===\n")
    escreva(
        "1 - Suco\n2 - Coxinha\n3 - Pastel\n4 - Bolo\n")
    escreva("Escolha o item: ")
    leia(item)

    // ESCOLHA: compara item com cada caso
    escolha (item) {
      caso 1:
        nome = "Suco"
        preco = 5.0
        pare          // sai do escolha
      caso 2:
        nome = "Coxinha"
        preco = 6.5
        pare
      caso 3:
        nome = "Pastel"
        preco = 7.0
        pare
      caso 4:
        nome = "Bolo"
        preco = 4.5
        pare
      caso contrario: // nenhum caso combinou
        escreva("Item inválido!\n")
    }

    se (preco > 0.0) {
      escreva("Tamanho (P, M ou G): ")
      leia(tamanho)
      // dois casos seguidos: o mesmo bloco
      escolha (tamanho) {
        caso 'G':
        caso 'g':
          preco = preco * 1.5
          pare
        caso 'M':
        caso 'm':
          preco = preco * 1.2
          pare
        caso contrario:
          escreva("Tamanho P\n")
      }
      escreva("Pedido: ", nome, " por R$ ",
          preco, "\n")
    }
  }
}
