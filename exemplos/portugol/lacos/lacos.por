programa
{
  // Todos os laços de repetição do Portugol Studio.
  funcao inicio()
  {
    inteiro i, j, numero, contador
    cadeia frutas[3] = {"maçã", "banana", "uva"}

    escreva("1) para: de 1 a 5\n")
    para (i = 1; i <= 5; i++)
    {
      escreva(i, " ")
    }

    escreva("\n\n2) para voltando, de 2 em 2\n")
    para (i = 10; i >= 0; i = i - 2)
    {
      escreva(i, " ")
    }

    escreva("\n\n3) para num vetor\n")
    para (i = 0; i < 3; i++)
    {
      escreva(i, ": ", frutas[i], "\n")
    }

    escreva("\n4) enquanto: testa antes de repetir\n")
    contador = 3
    enquanto (contador > 0)
    {
      escreva(contador, "\n")
      contador--
    }
    escreva("Já!\n")

    escreva("\n5) faca / enquanto: faz uma vez e depois testa\n")
    faca
    {
      escreva("Digite um número par: ")
      leia(numero)
      se (numero % 2 != 0)
      {
        escreva("Esse é ímpar.\n")
      }
    }
    enquanto (numero % 2 != 0)
    escreva("Isso mesmo!\n")

    escreva("\n6) pare: sai do laço antes do fim\n")
    para (i = 1; i <= 100; i++)
    {
      se (i * i > 50)
      {
        escreva("O primeiro número com quadrado maior que 50 é ", i, "\n")
        pare
      }
    }

    escreva("\n7) laço dentro de laço: a tabuada do 1 ao 3\n")
    para (i = 1; i <= 3; i++)
    {
      para (j = 1; j <= 5; j++)
      {
        escreva(i * j, "\t")
      }
      escreva("\n")
    }

    escreva("\n8) somando num laço\n")
    inteiro soma = 0
    para (i = 1; i <= 100; i++)
    {
      soma += i
    }
    escreva("A soma de 1 a 100 é ", soma, "\n")
  }
}
