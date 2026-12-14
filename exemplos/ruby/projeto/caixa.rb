# Caixa eletrônico: a classe Conta fica em conta.rb.
require_relative "conta"

print "Nome do titular: "
conta = Conta.new(gets.chomp)

loop do
  puts "\n1 Depositar  2 Sacar  3 Extrato  0 Sair"
  print "Opção: "
  opcao = gets.chomp

  begin
    case opcao
    when "1"
      print "Valor: "
      conta.depositar(gets.tr(",", ".").to_f)
    when "2"
      print "Valor: "
      conta.sacar(gets.tr(",", ".").to_f)
    when "3"
      conta.extrato
    when "0"
      break
    else
      puts "Opção inválida."
      next
    end
    puts "Saldo: #{conta.reais(conta.saldo)}"
  rescue ArgumentError => erro
    puts "Não deu: #{erro.message}"
  end
end

puts "Até logo, #{conta.titular}!"
