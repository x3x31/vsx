# Uma conta de banco: guarda o saldo e o histórico.
class Conta
  attr_reader :titular, :saldo

  def initialize(titular)
    @titular = titular
    @saldo = 0.0
    @historico = []
  end

  def depositar(valor)
    raise ArgumentError, "o valor deve ser maior que zero" unless valor > 0

    @saldo += valor
    @historico << ["Depósito", valor]
  end

  def sacar(valor)
    raise ArgumentError, "o valor deve ser maior que zero" unless valor > 0
    raise ArgumentError, "o saldo não é suficiente" if valor > @saldo

    @saldo -= valor
    @historico << ["Saque", -valor]
  end

  def extrato
    puts "Nenhum movimento." if @historico.empty?
    @historico.each { |tipo, valor| puts "#{tipo.ljust(10)} #{reais(valor)}" }
  end

  def reais(valor)
    format("R$ %.2f", valor).tr(".", ",")
  end
end
