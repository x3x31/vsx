// Aula 01 · Variáveis, constantes
// e tipos de dados primitivos
// Programa: ficha de matrícula de um aluno
programa {
  // CONSTANTES: valores que nunca mudam
  const cadeia ESCOLA =
      "Escola Técnica vsx"
  const real MEDIA_MINIMA = 6.0

  funcao inicio() {
    // VARIÁVEIS: cada uma
    // guarda um tipo de dado
    cadeia nome       // texto
    caracter turma    // uma única letra
    inteiro idade     // número sem vírgula
    real altura       // com decimais: 1.75
    logico bolsista   // verdadeiro ou falso

    escreva("=== ", ESCOLA, " ===\n")
    escreva("Nome do aluno: ")
    leia(nome)
    escreva("Turma (uma letra): ")
    leia(turma)
    escreva("Idade: ")
    leia(idade)
    escreva("Altura em metros: ")
    leia(altura)

    // pode receber um valor direto, sem leia
    bolsista = verdadeiro

    escreva("\n--- Ficha de matrícula ---\n")
    escreva("Nome .......: ", nome, "\n")
    escreva("Turma ......: ", turma, "\n")
    escreva("Idade ......: ", idade,
        " anos\n")
    escreva("Altura .....: ", altura, " m\n")
    escreva("Bolsista ...: ", bolsista, "\n")
    escreva("Média mínima: ",
        MEDIA_MINIMA, "\n")

    // o valor de uma variável pode mudar
    idade = idade + 1
    escreva("No ano que vem terá ", idade,
        " anos.\n")
  }
}
