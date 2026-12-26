// Aula 19 · Arquivos
// Programa: lista de
// tarefas que fica guardada
programa {
  inclua biblioteca Arquivos --> a
  const cadeia NOME = "tarefas.txt"

  // LER: abre, lê linha por
  // linha até o fim, fecha
  funcao inteiro listar() {
    inteiro qtd = 0
    se (nao a.arquivo_existe(NOME)) {
      retorne 0
    }
    inteiro arq
    arq = a.abrir_arquivo(NOME,
        a.MODO_LEITURA)
    enquanto (nao a.fim_arquivo(arq)) {
      cadeia linha = a.ler_linha(arq)
      qtd++
      escreva(qtd, ". ", linha, "\n")
    }
    a.fechar_arquivo(arq)
    retorne qtd
  }

  // ACRESCENTAR: escreve no fim,
  // sem apagar o que já tem
  funcao adicionar(cadeia tarefa) {
    inteiro arq
    arq = a.abrir_arquivo(NOME,
        a.MODO_ACRESCENTAR)
    a.escrever_linha(tarefa, arq)
    a.fechar_arquivo(arq)
  }

  funcao inicio() {
    escreva("Suas tarefas:\n")
    inteiro qtd = listar()
    escreva("(", qtd, " no arquivo)\n\n")

    cadeia nova
    escreva("Nova tarefa (vazio sai): ")
    leia(nova)
    se (nova != "") {
      adicionar(nova)
      escreva(
          "\nGuardado! Agora o arquivo tem:\n")
      listar()
    }
  }
}
