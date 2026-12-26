// Aula 13 · Parâmetros, argumentos e retorno
// Programa: total de uma
// compra com cupom e frete
programa {
  inclua biblioteca Matematica --> m
  const real FRETE = 15.0

  // dois parâmetros: a
  // ORDEM e o TIPO importam
  funcao real subtotal(
      real preco, inteiro qtd) {
    retorne preco * qtd
  }

  funcao real com_desconto(
      real valor, real pct) {
    retorne valor - valor * pct / 100
  }

  // o retorno pode ser de qualquer tipo
  funcao logico frete_gratis(real valor) {
    retorne valor >= 100.0
  }

  // uma função pode chamar outra
  funcao real total(real valor) {
    se (frete_gratis(valor)) {
      retorne valor
    }
    retorne valor + FRETE
  }

  funcao mostrar(cadeia rotulo, real valor) {
    escreva(rotulo, ": R$ ",
        m.arredondar(valor, 2), "\n")
  }

  funcao inicio() {
    real preco, cupom
    inteiro qtd
    escreva("Preço do produto: ")
    leia(preco)
    escreva("Quantidade: ")
    leia(qtd)
    escreva("Cupom de desconto (%): ")
    leia(cupom)

    real valor =
        com_desconto(subtotal(preco,
        qtd), cupom)
    escreva("\n")
    mostrar("Subtotal", subtotal(preco, qtd))
    mostrar("Com desconto", valor)
    mostrar("Total com frete", total(valor))
  }
}
