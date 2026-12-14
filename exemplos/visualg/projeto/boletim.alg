algoritmo "Boletim"
// Boletim de 3 alunos, com vetor, matriz, função e procedimento.
var
   nomes: vetor[1..3] de caractere
   notas: vetor[1..3, 1..2] de real
   aluno, bimestre: inteiro
   soma, media: real

funcao situacao(valor: real): caractere
inicio
   se valor >= 6 entao
      retorne "Aprovado"
   senao
      se valor >= 4 entao
         retorne "Recuperação"
      fimse
   fimse
   retorne "Reprovado"
fimfuncao

procedimento linha
inicio
   escreval("------------------------------")
fimprocedimento

inicio
   para aluno de 1 ate 3 faca
      escreva("Nome do aluno: ")
      leia(nomes[aluno])
      para bimestre de 1 ate 2 faca
         repita
            escreva("  Nota (0 a 10): ")
            leia(notas[aluno, bimestre])
         ate (notas[aluno, bimestre] >= 0) e (notas[aluno, bimestre] <= 10)
      fimpara
   fimpara

   linha
   para aluno de 1 ate 3 faca
      soma <- 0
      para bimestre de 1 ate 2 faca
         soma <- soma + notas[aluno, bimestre]
      fimpara
      media <- soma / 2
      escreval(nomes[aluno]:12, media:6:1, "  ", situacao(media))
   fimpara
   linha
fimalgoritmo
