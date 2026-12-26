// Aula 09 · Vetores: declaração,
// acesso e manipulação
// Programa: quem ficou
// acima da média da turma
programa {
  const inteiro TAM = 4

  funcao inicio() {
    cadeia nomes[TAM] = {"Ana", "Bruno",
        "Carla", "Davi"}
    // 4 posições: 0, 1, 2 e 3
    real notas[TAM]
    real soma = 0.0

    // GUARDAR: o laço passa por cada posição
    para (inteiro i = 0; i < TAM; i++) {
      escreva("Nota de ", nomes[i], ": ")
      leia(notas[i])
      soma += notas[i]
    }
    real media = soma / TAM
    escreva("\nMédia da turma: ",
        media, "\n")

    // CONSULTAR: as notas
    // continuam guardadas
    escreva("Acima da média:\n")
    para (inteiro i = 0; i < TAM; i++) {
      se (notas[i] > media) {
        escreva("  ", nomes[i], ": ",
            notas[i], "\n")
      }
    }

    // ALTERAR uma posição:
    // Bruno fez recuperação
    notas[1] = 6.0
    escreva("\nNova nota de ", nomes[1],
        ": ", notas[1], "\n")
  }
}
