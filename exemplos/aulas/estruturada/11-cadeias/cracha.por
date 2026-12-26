// Aula 11 · Manipulação de
// cadeias (biblioteca Texto)
// Programa: crachá a partir
// do nome e do e-mail
programa {
  inclua biblioteca Texto --> t

  funcao inicio() {
    cadeia nome, email
    escreva("Nome completo: ")
    leia(nome)
    escreva("E-mail: ")
    leia(email)

    // TAMANHO e CAIXA ALTA
    inteiro tam = t.numero_caracteres(nome)
    escreva("\nNome: ", t.caixa_alta(nome))
    escreva(" (", tam, " caracteres)\n")

    // PROCURAR e EXTRAIR: o primeiro
    // nome vai até o espaço
    inteiro espaco =
        t.posicao_texto(" ", nome, 0)
    cadeia primeiro = nome
    se (espaco >= 0) {
      primeiro = t.extrair_subtexto(nome,
          0, espaco)
    }
    escreva("Primeiro nome: ",
        primeiro, "\n")

    // PERCORRER letra por letra: as iniciais
    cadeia iniciais = ""
    // começa palavra?
    logico comeco = verdadeiro
    para (inteiro i = 0; i < tam; i++) {
      caracter c = t.obter_caracter(nome, i)
      se (comeco e c != ' ') {
        iniciais = iniciais + c + "."
      }
      comeco = (c == ' ')
    }
    escreva("Iniciais: ",
        t.caixa_alta(iniciais), "\n")

    // VALIDAR: todo e-mail tem um @
    inteiro arroba = t.posicao_texto("@",
        email, 0)
    se (arroba > 0) {
      escreva("Usuário: ",
          t.extrair_subtexto(email, 0,
          arroba), "\n")
    } senao {
      escreva("E-mail sem @: confira.\n")
    }
  }
}
