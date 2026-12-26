// Aula 04 · Entrada, saída
// e conversão de tipos
// Programa: recibo da cantina
programa {
  inclua biblioteca Tipos --> t
  inclua biblioteca Matematica --> mat

  funcao inicio() {
    cadeia cliente, cupom_txt
    inteiro qtd
    real preco

    // ENTRADA: leia guarda
    // o que foi digitado
    escreva("Nome do cliente: ")
    leia(cliente)
    escreva("Quantidade e preço: ")
    leia(qtd, preco)
    escreva("Cupom de desconto (%): ")
    leia(cupom_txt)

    // CONVERSÃO: o cupom chegou como texto
    inteiro desconto =
        t.cadeia_para_inteiro(cupom_txt, 10)
    // inteiro vira real
    real total = qtd * preco
    real final = total - total *
        desconto / 100.0

    // SAÍDA: \n pula linha,
    // \t alinha em colunas
    escreva("\n======= RECIBO =======\n")
    escreva("Cliente:\t", cliente, "\n")
    escreva("Itens:\t\t", qtd, " x R$ ",
        preco, "\n")
    escreva("Total:\t\tR$ ", total, "\n")
    escreva("Desconto:\t", desconto, "%\n")
    escreva("A pagar:\tR$ ",
        mat.arredondar(final, 2), "\n")

    // número → texto: aí
    // dá para juntar com +
    cadeia pedido = "PED-" +
        t.inteiro_para_cadeia(qtd * 100, 10)
    escreva("Pedido:\t\t", pedido, "\n")
  }
}
