programa
{
  // Todas as formas de decidir no Portugol Studio.
  funcao inicio()
  {
    real nota
    inteiro faltas, dia

    escreva("Digite uma nota de 0 a 10: ")
    leia(nota)

    // 1) se: só faz algo se a condição for verdadeira
    se (nota == 10)
    {
      escreva("Nota máxima!\n")
    }

    // 2) se / senao: um caminho ou o outro
    se (nota >= 6)
    {
      escreva("Aprovado\n")
    }
    senao
    {
      escreva("Não aprovado\n")
    }

    // 3) senao se: vários caminhos, e só o primeiro verdadeiro acontece
    se (nota < 0 ou nota > 10)
    {
      escreva("Essa nota não existe\n")
    }
    senao se (nota >= 9)
    {
      escreva("Conceito A\n")
    }
    senao se (nota >= 7)
    {
      escreva("Conceito B\n")
    }
    senao
    {
      escreva("Conceito C\n")
    }

    // 4) se dentro de se
    escreva("Quantas faltas? ")
    leia(faltas)
    se (nota >= 6)
    {
      se (faltas <= 10)
      {
        escreva("Passou por nota e por frequência\n")
      }
      senao
      {
        escreva("A nota é boa, mas há faltas demais\n")
      }
    }

    // 5) e, ou, nao juntam condições
    logico entregou = verdadeiro
    se (nota >= 5 e nota < 6 e entregou)
    {
      escreva("O trabalho extra pode completar a nota\n")
    }
    se (nao entregou ou faltas > 10)
    {
      escreva("Fale com o professor\n")
    }

    // 6) escolha: compara um valor com vários casos
    escreva("Dia da semana, de 1 (domingo) a 7 (sábado): ")
    leia(dia)
    escolha (dia)
    {
      caso 1:
        escreva("Domingo\n")
        pare // sem o pare, o programa continua no próximo caso
      caso 2:
        escreva("Segunda: começo da semana\n")
        pare
      caso 3:
      caso 4:
      caso 5:
        escreva("Meio da semana\n")
        pare
      caso 6:
        escreva("Sexta-feira\n")
        pare
      caso 7:
        escreva("Sábado\n")
        pare
      caso contrario:
        escreva("Esse dia não existe\n")
    }
  }
}
