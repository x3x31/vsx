# Todos os laços de repetição do Ruby. Mude os valores e toque em Executar.
frutas = ["maçã", "banana", "uva"]
notas = { "Ana" => 9.5, "Bruno" => 7.0 }

puts "1) times: repete um número de vezes"
3.times { |i| puts "volta #{i}" }

puts "\n2) for com uma faixa: de 1 a 5"
for i in 1..5
  print i, " "
end

puts "\n\n3) each: cada valor da lista"
frutas.each do |fruta|
  puts "- #{fruta}"
end

puts "\n4) each_with_index: o valor e a posição"
frutas.each_with_index { |fruta, posicao| puts "#{posicao} #{fruta}" }

puts "\n5) each num hash"
notas.each { |nome, nota| puts "#{nome} tirou #{nota}" }

puts "\n6) step, upto e downto"
10.step(0, -2) { |n| print n, " " }
puts
1.upto(3) { |n| print n, " " }
puts
3.downto(1) { |n| print n, " " }
puts

puts "\n7) while: repete enquanto for verdadeiro"
contador = 3
while contador > 0
  puts contador
  contador -= 1
end

puts "\n8) until: repete até ser verdadeiro"
until contador == 3
  contador += 1
  puts contador
end

puts "\n9) loop com break: pergunta até a resposta servir"
loop do
  print "Digite um número par: "
  numero = gets.to_i
  if numero.even?
    puts "Isso mesmo!"
    break
  end
  puts "Esse é ímpar."
end

puts "\n10) begin...end while: faz uma vez e depois testa"
begin
  dado = rand(1..6)
  puts "O dado deu #{dado}"
end while dado != 6

puts "\n11) next: pula para a próxima volta"
(1..10).each do |n|
  next if n % 3 == 0
  print n, " "
end

puts "\n\n12) laço dentro de laço: a tabuada do 1 ao 3"
(1..3).each do |a|
  (1..5).each { |b| print (a * b).to_s.rjust(4) }
  puts
end

puts "\n13) map, select e sum: laços prontos das listas"
numeros = (1..5).to_a
puts "dobro: #{numeros.map { |n| n * 2 }.join(", ")}"
puts "pares: #{numeros.select(&:even?).join(", ")}"
puts "soma: #{numeros.sum}"
