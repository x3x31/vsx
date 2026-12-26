// Aula 17 · Pesquisa sequencial e binária
// Programa: procurar um
// número de duas formas
programa {
  const inteiro TAM = 16

  // SEQUENCIAL: olha um por
  // um, do começo ao fim
  funcao inteiro sequencial(
      inteiro v[], inteiro alvo,
      inteiro &passos) {
    passos = 0
    para (inteiro i = 0; i < TAM; i++) {
      passos++
      se (v[i] == alvo) {
        // achou: devolve a posição
        retorne i
      }
    }
    retorne -1             // não achou
  }

  // BINÁRIA: só em vetor ORDENADO;
  // descarta metade a cada passo
  funcao inteiro binaria(
      inteiro v[], inteiro alvo,
      inteiro &passos) {
    inteiro ini = 0, fim = TAM - 1
    passos = 0
    enquanto (ini <= fim) {
      inteiro meio = (ini + fim) / 2
      passos++
      escreva("  olha v[", meio, "] = ",
          v[meio], "\n")
      se (v[meio] == alvo) {
        retorne meio
      } senao se (v[meio] < alvo) {
        // está na metade da direita
        ini = meio + 1
      } senao {
        // está na metade da esquerda
        fim = meio - 1
      }
    }
    retorne -1
  }

  funcao inicio() {
    inteiro v[TAM] = {3, 8, 12, 15, 21,
        27, 33, 40, 46, 52, 58, 63, 71,
        77, 84, 90}
    inteiro alvo, p1 = 0, p2 = 0
    escreva("Procurar: ")
    leia(alvo)

    inteiro pos = sequencial(v, alvo, p1)
    escreva("Sequencial: posição ", pos,
        " em ", p1, " passos\n")
    escreva("Binária:\n")
    pos = binaria(v, alvo, p2)
    escreva("Binária: posição ", pos,
        " em ", p2, " passos\n")
  }
}
