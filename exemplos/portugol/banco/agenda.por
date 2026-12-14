programa
{
  // Agenda guardada em arquivo. O Portugol não tem um banco de dados SQL: aqui
  // o banco é o arquivo banco/contatos.txt, com um contato por linha. Feche e
  // execute de novo, e os contatos continuam lá.
  inclua biblioteca Arquivos --> a
  inclua biblioteca Texto --> t

  const cadeia BANCO = "banco/contatos.txt"

  funcao inicio()
  {
    inteiro opcao
    cadeia nome, telefone

    a.criar_pasta("banco")
    faca
    {
      escreva("\n1 Listar  2 Incluir  3 Buscar  4 Apagar  0 Sair\nOpção: ")
      leia(opcao)
      escolha (opcao)
      {
        caso 1:
          listar("")
          pare
        caso 2:
          escreva("Nome: ")
          leia(nome)
          escreva("Telefone: ")
          leia(telefone)
          incluir(nome, telefone)
          pare
        caso 3:
          escreva("Parte do nome: ")
          leia(nome)
          listar(nome)
          pare
        caso 4:
          escreva("Nome completo: ")
          leia(nome)
          apagar(nome)
          pare
        caso 0:
          escreva("Até logo!\n")
          pare
        caso contrario:
          escreva("Opção inválida.\n")
      }
    }
    enquanto (opcao != 0)
  }

  funcao incluir(cadeia nome, cadeia telefone)
  {
    // acrescentar: escreve no fim, sem apagar o que já existe
    inteiro arquivo = a.abrir_arquivo(BANCO, a.MODO_ACRESCENTAR)
    a.escrever_linha(nome + ";" + telefone, arquivo)
    a.fechar_arquivo(arquivo)
    escreva("Contato guardado.\n")
  }

  funcao listar(cadeia busca)
  {
    inteiro achados = 0
    se (a.arquivo_existe(BANCO))
    {
      inteiro arquivo = a.abrir_arquivo(BANCO, a.MODO_LEITURA)
      enquanto (nao a.fim_arquivo(arquivo))
      {
        cadeia linha = a.ler_linha(arquivo)
        se (busca == "" ou t.posicao_texto(busca, linha, 0) >= 0)
        {
          escreva("- ", t.substituir(linha, ";", ": "), "\n")
          achados++
        }
      }
      a.fechar_arquivo(arquivo)
    }
    escreva(achados, " contato(s)\n")
  }

  // Apagar: guarda as outras linhas e escreve o arquivo de novo
  funcao apagar(cadeia nome)
  {
    se (nao a.arquivo_existe(BANCO))
    {
      escreva("A agenda está vazia.\n")
      retorne
    }
    cadeia restantes[200]
    inteiro total = 0, apagados = 0
    inteiro arquivo = a.abrir_arquivo(BANCO, a.MODO_LEITURA)
    enquanto (nao a.fim_arquivo(arquivo) e total < 200)
    {
      cadeia linha = a.ler_linha(arquivo)
      se (t.posicao_texto(nome + ";", linha, 0) == 0)
      {
        apagados++
      }
      senao
      {
        restantes[total] = linha
        total++
      }
    }
    a.fechar_arquivo(arquivo)

    arquivo = a.abrir_arquivo(BANCO, a.MODO_ESCRITA)
    para (inteiro i = 0; i < total; i++)
    {
      a.escrever_linha(restantes[i], arquivo)
    }
    a.fechar_arquivo(arquivo)
    escreva(apagados, " contato(s) apagado(s)\n")
  }
}
