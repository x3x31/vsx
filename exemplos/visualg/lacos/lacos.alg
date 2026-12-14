algoritmo "Lacos"
// Todos os laços de repetição do VisuAlg.
var
   i, j, numero, contador, soma: inteiro
   frutas: vetor[1..3] de caractere
inicio
   escreval("1) para: de 1 a 5")
   para i de 1 ate 5 faca
      escreva(i, " ")
   fimpara
   escreval("")

   escreval("2) para com passo: de 10 a 0, de 2 em 2")
   para i de 10 ate 0 passo -2 faca
      escreva(i, " ")
   fimpara
   escreval("")

   escreval("3) para num vetor")
   frutas[1] <- "maçã"
   frutas[2] <- "banana"
   frutas[3] <- "uva"
   para i de 1 ate 3 faca
      escreval(i, " ", frutas[i])
   fimpara

   escreval("4) enquanto: testa antes de repetir")
   contador <- 3
   enquanto contador > 0 faca
      escreval(contador)
      contador <- contador - 1
   fimenquanto
   escreval("Já!")

   escreval("5) repita / ate: faz uma vez e depois testa")
   repita
      escreva("Digite um número par: ")
      leia(numero)
   ate numero mod 2 = 0
   escreval("Isso mesmo!")

   escreval("6) interrompa: sai do laço antes do fim")
   para i de 1 ate 100 faca
      se i * i > 50 entao
         escreval("O primeiro número com quadrado maior que 50 é ", i)
         interrompa
      fimse
   fimpara

   escreval("7) laço dentro de laço: a tabuada do 1 ao 3")
   para i de 1 ate 3 faca
      para j de 1 ate 5 faca
         escreva(i * j:4)
      fimpara
      escreval("")
   fimpara

   escreval("8) somando num laço")
   soma <- 0
   para i de 1 ate 100 faca
      soma <- soma + i
   fimpara
   escreval("A soma de 1 a 100 é ", soma)
fimalgoritmo
