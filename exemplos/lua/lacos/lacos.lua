-- Todos os laços de repetição da Lua. Mude os valores e toque em Executar.
local frutas = { "maçã", "banana", "uva" }
local notas = { Ana = 9.5, Bruno = 7 }

print("1) for: de 1 a 5")
for i = 1, 5 do
  io.write(i, " ")
end

print("\n\n2) for com passo: de 10 a 0, de 2 em 2")
for i = 10, 0, -2 do
  io.write(i, " ")
end

print("\n\n3) ipairs: a lista em ordem (começa no 1)")
for posicao, fruta in ipairs(frutas) do
  print(posicao, fruta)
end

print("\n4) pairs: cada nome e valor, sem ordem certa")
for nome, nota in pairs(notas) do
  print(nome .. " tirou " .. nota)
end

print("\n5) while: testa antes de repetir")
local contador = 3
while contador > 0 do
  print(contador)
  contador = contador - 1
end
print("Já!")

print("\n6) repeat / until: faz uma vez e depois testa")
local numero
repeat
  io.write("Digite um número par: ")
  numero = tonumber(io.read())
until numero and numero % 2 == 0
print("Isso mesmo!")

print("\n7) break: sai do laço antes do fim")
for i = 1, 100 do
  if i * i > 50 then
    print("O primeiro número com quadrado maior que 50 é " .. i)
    break
  end
end

print("\n8) goto: Lua não tem continue; este é o jeito de pular uma volta")
for n = 1, 10 do
  if n % 3 == 0 then goto proximo end
  io.write(n, " ")
  ::proximo::
end

print("\n\n9) laço dentro de laço: a tabuada do 1 ao 3")
for a = 1, 3 do
  for b = 1, 5 do
    io.write(string.format("%4d", a * b))
  end
  print()
end
