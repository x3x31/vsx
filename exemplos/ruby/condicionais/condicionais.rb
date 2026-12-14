# Todas as formas de decidir em Ruby. Mude os valores e toque em Executar.

print "Digite uma nota de 0 a 10: "
nota = gets.tr(",", ".").to_f
faltas = 4
dia = "sexta"

# 1) if: só faz algo se a condição for verdadeira
if nota == 10
  puts "Nota máxima!"
end

# 2) if / else: um caminho ou o outro
if nota >= 6
  puts "Aprovado"
else
  puts "Não aprovado"
end

# 3) elsif: vários caminhos, e só o primeiro verdadeiro acontece
if nota < 0 || nota > 10
  puts "Essa nota não existe"
elsif nota >= 9
  puts "Conceito A"
elsif nota >= 7
  puts "Conceito B"
else
  puts "Conceito C"
end

# 4) if dentro de if
if nota >= 6
  if faltas <= 10
    puts "Passou por nota e por frequência"
  else
    puts "A nota é boa, mas há faltas demais"
  end
end

# 5) unless: o contrário do if
unless faltas > 10
  puts "A frequência está boa"
end

# 6) && (e), || (ou) e ! (não) juntam condições
entregou = true
if !entregou || faltas > 10
  puts "Fale com o professor"
end
if nota >= 5 && nota < 6 && entregou
  puts "O trabalho extra pode completar a nota"
end

# 7) if no fim da linha
puts "Pode melhorar" if nota < 8

# 8) ternário: um if numa linha só
situacao = nota >= 6 ? "aprovado" : "em recuperação"
puts "Situação: #{situacao}"

# 9) case / when: escolhe pelo valor
case dia
when "segunda"
  puts "Começo da semana"
when "terça", "quarta", "quinta"
  puts "Meio da semana"
when "sexta"
  puts "Último dia de aula"
else
  puts "Não é dia de aula"
end

# 10) case com faixas de valores
frequencia = case faltas
             when 0 then "perfeita"
             when 1..5 then "boa"
             else "baixa"
             end
puts "Frequência: #{frequencia}"

# 11) case / in: compara o formato dos dados
aluno = { nome: "Ana", notas: [9, 8] }
case aluno
in { nome: String => nome, notas: [primeira, *] }
  puts "#{nome} começou com #{primeira}"
end
