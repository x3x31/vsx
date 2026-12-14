programa
{
  // Jogo de adivinhar o número, com funções e sorteio.
  inclua biblioteca Util --> u

  const inteiro TENTATIVAS = 7

  funcao inicio()
  {
    cadeia resposta
    inteiro vitorias = 0, partidas = 0

    faca
    {
      partidas++
      se (jogar())
      {
        vitorias++
      }
      escreva("Vitórias: ", vitorias, " de ", partidas, "\n\n")
      escreva("Jogar de novo? (s/n) ")
      leia(resposta)
    }
    enquanto (resposta == "s" ou resposta == "S")

    escreva("Até logo!\n")
  }

  // Uma partida: devolve verdadeiro se o jogador acertou
  funcao logico jogar()
  {
    inteiro segredo = u.sorteia(1, 100)
    inteiro palpite

    escreva("Pensei num número de 1 a 100.\n")
    para (inteiro i = 1; i <= TENTATIVAS; i++)
    {
      escreva("Palpite ", i, " de ", TENTATIVAS, ": ")
      leia(palpite)
      se (palpite == segredo)
      {
        escreva("Acertou!\n")
        retorne verdadeiro
      }
      dica(palpite, segredo)
    }
    escreva("Acabaram as tentativas. Era o ", segredo, ".\n")
    retorne falso
  }

  funcao dica(inteiro palpite, inteiro segredo)
  {
    se (palpite < segredo)
    {
      escreva("É maior.\n")
    }
    senao
    {
      escreva("É menor.\n")
    }
  }
}
