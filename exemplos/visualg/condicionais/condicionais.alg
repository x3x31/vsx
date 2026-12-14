algoritmo "Condicionais"
// Todas as formas de decidir no VisuAlg.
var
   nota: real
   faltas, dia: inteiro
   entregou: logico
inicio
   escreva("Digite uma nota de 0 a 10: ")
   leia(nota)

   // 1) se: só faz algo se a condição for verdadeira
   se nota = 10 entao
      escreval("Nota máxima!")
   fimse

   // 2) se / senao: um caminho ou o outro
   se nota >= 6 entao
      escreval("Aprovado")
   senao
      escreval("Não aprovado")
   fimse

   // 3) se dentro do senao: vários caminhos
   se (nota < 0) ou (nota > 10) entao
      escreval("Essa nota não existe")
   senao
      se nota >= 9 entao
         escreval("Conceito A")
      senao
         se nota >= 7 entao
            escreval("Conceito B")
         senao
            escreval("Conceito C")
         fimse
      fimse
   fimse

   // 4) e, ou, nao juntam condições
   escreva("Quantas faltas? ")
   leia(faltas)
   entregou <- verdadeiro
   se (nota >= 6) e (faltas <= 10) entao
      escreval("Passou por nota e por frequência")
   fimse
   se nao entregou ou (faltas > 10) entao
      escreval("Fale com o professor")
   fimse

   // 5) escolha: compara um valor com vários casos
   escreva("Dia da semana, de 1 (domingo) a 7 (sábado): ")
   leia(dia)
   escolha dia
   caso 1, 7
      escreval("Fim de semana")
   caso 2
      escreval("Segunda: começo da semana")
   caso 3 ate 5
      escreval("Meio da semana")
   caso 6
      escreval("Sexta-feira")
   outrocaso
      escreval("Esse dia não existe")
   fimescolha
fimalgoritmo
