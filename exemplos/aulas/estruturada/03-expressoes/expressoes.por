// Aula 03 · Expressões e
// precedência de operadores
// Programa: médias e situação do aluno
programa {
  funcao inicio() {
    real p1, p2, trab
    inteiro faltas
    escreva("Nota da prova 1: ")
    leia(p1)
    escreva("Nota da prova 2: ")
    leia(p2)
    escreva("Nota do trabalho: ")
    leia(trab)
    escreva("Faltas: ")
    leia(faltas)

    // SEM parênteses: a divisão
    // vem antes da soma
    real errada = p1 + p2 + trab / 3
    // COM parênteses: primeiro
    // soma, depois divide
    real simples = (p1 + p2 + trab) / 3
    // peso 2 nas provas: * vem antes de +
    real ponderada = (p1 * 2 + p2 * 2 +
        trab) / 5

    escreva("\nSem parênteses: ",
        errada, "\n")
    escreva("Média simples: ", simples, "\n")
    escreva("Média ponderada: ",
        ponderada, "\n")

    // e vem antes de ou;
    // parênteses deixam claro
    logico aprovado = ponderada >= 6.0 e
        faltas <= 15
    logico faixa = ponderada >= 4.0 e
        ponderada < 6.0
    logico recup = faixa e faltas <= 15
    escreva("\nAprovado? ", aprovado, "\n")
    escreva("Recuperação? ", recup, "\n")
  }
}
