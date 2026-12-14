# Agenda guardada com YAML::Store, o banco de dados simples que já vem no Ruby.
# O SQLite precisa de um pacote que não roda no navegador; aqui o banco é o
# arquivo banco/agenda.yml, dentro desta pasta. Feche e execute de novo, e os
# contatos continuam lá.
require "yaml/store"

Dir.mkdir("banco") unless Dir.exist?("banco")
banco = YAML::Store.new("banco/agenda.yml")
banco.transaction { banco["contatos"] ||= [] }

def perguntar(texto)
  print texto
  gets.chomp.strip
end

def listar(banco, busca = "")
  # transaction(true): só leitura
  contatos = banco.transaction(true) { banco["contatos"] }
  achados = contatos.select { |c| c["nome"].downcase.include?(busca.downcase) }
  achados.sort_by { |c| c["nome"] }.each { |c| puts "- #{c["nome"]}: #{c["telefone"]}" }
  puts "#{achados.size} contato(s)"
end

loop do
  puts "\n1 Listar  2 Incluir  3 Buscar  4 Apagar  0 Sair"
  case perguntar("Opção: ")
  when "1"
    listar(banco)
  when "2"
    contato = { "nome" => perguntar("Nome: "), "telefone" => perguntar("Telefone: ") }
    # na transação, ou tudo é guardado, ou nada
    banco.transaction { banco["contatos"] << contato }
    puts "Contato guardado."
  when "3"
    listar(banco, perguntar("Parte do nome: "))
  when "4"
    nome = perguntar("Nome completo: ")
    apagou = banco.transaction { banco["contatos"].reject! { |c| c["nome"] == nome } }
    puts apagou ? "Contato apagado." : "Esse contato não existe."
  when "0"
    break
  else
    puts "Opção inválida."
  end
end
puts "Até logo!"
