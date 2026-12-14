-- Todas as formas de decidir em Lua. Mude os valores e toque em Executar.

io.write("Digite uma nota de 0 a 10: ")
local nota = tonumber((io.read():gsub(",", "."))) or 0
local faltas = 4
local dia = "sexta"

-- 1) if: só faz algo se a condição for verdadeira
if nota == 10 then
  print("Nota máxima!")
end

-- 2) if / else: um caminho ou o outro
if nota >= 6 then
  print("Aprovado")
else
  print("Não aprovado")
end

-- 3) elseif: vários caminhos, e só o primeiro verdadeiro acontece
if nota < 0 or nota > 10 then
  print("Essa nota não existe")
elseif nota >= 9 then
  print("Conceito A")
elseif nota >= 7 then
  print("Conceito B")
else
  print("Conceito C")
end

-- 4) if dentro de if
if nota >= 6 then
  if faltas <= 10 then
    print("Passou por nota e por frequência")
  else
    print("A nota é boa, mas há faltas demais")
  end
end

-- 5) and, or e not juntam condições (~= é "diferente")
local entregou = true
if not entregou or faltas > 10 then
  print("Fale com o professor")
end
if dia ~= "domingo" and dia ~= "sábado" then
  print("É dia de aula")
end

-- 6) and/or numa linha só: faz o papel do ternário
local situacao = nota >= 6 and "aprovado" or "em recuperação"
print("Situação: " .. situacao)

-- 7) or com um valor que não existe (nil): usa o segundo
local apelido = nil
print("Olá, " .. (apelido or "aluno"))

-- 8) Lua não tem switch: uma tabela faz a escolha
local mensagens = {
  segunda = "Começo da semana",
  sexta = "Último dia de aula",
}
print(mensagens[dia] or "Meio da semana")
