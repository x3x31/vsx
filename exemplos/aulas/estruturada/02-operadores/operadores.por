// Aula 02 · Atribuição e operadores
// aritméticos, relacionais e lógicos
// Programa: o que os operadores
// fazem com dois números
programa {
  funcao inicio() {
    inteiro a, b
    escreva("Primeiro número inteiro: ")
    leia(a)
    escreva("Segundo número inteiro: ")
    leia(b)

    // ARITMÉTICOS: fazem contas
    escreva("\n--- Aritméticos ---\n")
    escreva(a, " + ", b, " = ", a + b, "\n")
    escreva(a, " - ", b, " = ", a - b, "\n")
    escreva(a, " * ", b, " = ", a * b, "\n")
    escreva(a, " / ", b, " = ", a / b,
        " (inteira)\n")
    escreva(a, " % ", b, " = ", a % b,
        " (resto)\n")

    // RELACIONAIS: comparam e
    // respondem verdadeiro ou falso
    escreva("\n--- Relacionais ---\n")
    escreva(a, " > ", b, "  é ", a > b, "\n")
    escreva(a, " == ", b, " é ",
        a == b, "\n")
    escreva(a, " != ", b, " é ",
        a != b, "\n")

    // LÓGICOS: juntam respostas lógicas
    logico positivos = a > 0 e b > 0
    logico algum_par = a % 2 == 0 ou
        b % 2 == 0
    escreva("\n--- Lógicos ---\n")
    escreva("Os dois são positivos? ",
        positivos, "\n")
    escreva("Algum deles é par? ",
        algum_par, "\n")
    escreva("Nenhum é par? ",
        nao algum_par, "\n")

    // ATRIBUIÇÃO ESPECIAL:
    // usa o próprio valor
    inteiro pontos = 10
    pontos += 5   // pontos = pontos + 5
    pontos -= 3   // pontos = pontos - 3
    pontos *= 2   // pontos = pontos * 2
    pontos++      // pontos = pontos + 1
    escreva("\nPlacar final: ", pontos,
        " pontos\n")
  }
}
