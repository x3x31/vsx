// Aula 18 · Ordenação
// Programa: método da bolha,
// passada por passada
programa {
  const inteiro TAM = 6

  funcao mostrar(inteiro v[]) {
    para (inteiro i = 0; i < TAM; i++) {
      escreva(v[i], " ")
    }
    escreva("\n")
  }

  funcao trocar(
      inteiro v[], inteiro a, inteiro b) {
    inteiro aux = v[a]
    v[a] = v[b]
    v[b] = aux
  }

  // BOLHA: compara vizinhos;
  // o maior "sobe" para o fim
  funcao inteiro bolha(inteiro v[]) {
    inteiro trocas = 0
    para (inteiro passada = 1;
        passada < TAM; passada++) {
      para (inteiro i = 0;
          i < TAM - passada; i++) {
        // vizinhos fora de ordem
        se (v[i] > v[i + 1]) {
          trocar(v, i, i + 1)
          trocas++
        }
      }
      escreva("Passada ", passada, ": ")
      mostrar(v)
    }
    retorne trocas
  }

  funcao inicio() {
    inteiro v[TAM]
    escreva("Digite ", TAM, " números: ")
    para (inteiro i = 0; i < TAM; i++) {
      leia(v[i])
    }
    escreva("Antes:     ")
    mostrar(v)
    inteiro t = bolha(v)
    escreva("Ordenado com ", t, " trocas.\n")
  }
}
