// Aula 15 · Modularização
// Programa: painel da turma,
// dividido em módulos
programa {
  const inteiro TAM = 5
  const real MINIMA = 6.0

  // ---------- interface: o que
  // aparece na tela ----------
  funcao inteiro menu() {
    inteiro op
    escreva(
        "\n1 Notas  2 Média  3 Aprovados  0 Sair\n")
    escreva("Opção: ")
    leia(op)
    retorne op
  }

  funcao listar(
      cadeia nomes[], real notas[]) {
    para (inteiro i = 0; i < TAM; i++) {
      escreva(nomes[i], ": ", notas[i], "\n")
    }
  }

  // ---------- cálculos: não
  // escrevem nada ----------
  funcao real media(real notas[]) {
    real soma = 0.0
    para (inteiro i = 0; i < TAM; i++) {
      soma += notas[i]
    }
    retorne soma / TAM
  }

  funcao inteiro aprovados(real notas[]) {
    inteiro qtd = 0
    para (inteiro i = 0; i < TAM; i++) {
      se (notas[i] >= MINIMA) { qtd++ }
    }
    retorne qtd
  }

  // ---------- principal: só
  // organiza as chamadas ----------
  funcao inicio() {
    cadeia nomes[TAM] = {"Ana", "Bruno",
        "Carla", "Davi", "Elisa"}
    real notas[TAM] = {8.0, 5.5, 9.5,
        4.0, 7.0}
    inteiro op = -1
    enquanto (op != 0) {
      op = menu()
      escolha (op) {
        caso 1:
          listar(nomes, notas)
          pare
        caso 2:
          escreva("Média: ",
              media(notas), "\n")
          pare
        caso 3:
          escreva("Aprovados: ",
              aprovados(notas), "\n")
          pare
        caso 0:
          escreva("Até logo!\n")
          pare
        caso contrario:
          escreva("Opção inválida.\n")
      }
    }
  }
}
