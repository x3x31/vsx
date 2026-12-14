-- Agenda guardada em arquivo. A Lua não vem com um banco SQL: aqui o banco é o
-- arquivo banco/contatos.csv, com um contato por linha. Feche e execute de
-- novo, e os contatos continuam lá.
local BANCO = "banco/contatos.csv"

local function carregar()
  local contatos = {}
  local arquivo = io.open(BANCO, "r")
  if not arquivo then return contatos end -- ainda não existe
  for linha in arquivo:lines() do
    local nome, telefone = linha:match("^(.-);(.*)$")
    if nome then table.insert(contatos, { nome = nome, telefone = telefone }) end
  end
  arquivo:close()
  return contatos
end

local function salvar(contatos)
  local arquivo = assert(io.open(BANCO, "w"))
  for _, contato in ipairs(contatos) do
    arquivo:write(contato.nome, ";", contato.telefone, "\n")
  end
  arquivo:close()
end

local function perguntar(texto)
  io.write(texto)
  return (io.read():gsub(";", ",")) -- o ; separa as colunas do arquivo
end

local function listar(contatos, busca)
  local total = 0
  for i, contato in ipairs(contatos) do
    if contato.nome:lower():find(busca:lower(), 1, true) then
      print(i .. ". " .. contato.nome .. ": " .. contato.telefone)
      total = total + 1
    end
  end
  print(total .. " contato(s)")
end

local contatos = carregar()
while true do
  print("\n1 Listar  2 Incluir  3 Buscar  4 Apagar  0 Sair")
  local opcao = perguntar("Opção: ")

  if opcao == "1" then
    listar(contatos, "")
  elseif opcao == "2" then
    local nome = perguntar("Nome: ")
    local telefone = perguntar("Telefone: ")
    table.insert(contatos, { nome = nome, telefone = telefone })
    table.sort(contatos, function(a, b) return a.nome < b.nome end)
    salvar(contatos)
    print("Contato guardado.")
  elseif opcao == "3" then
    listar(contatos, perguntar("Parte do nome: "))
  elseif opcao == "4" then
    local numero = tonumber(perguntar("Número do contato: "))
    if numero and contatos[numero] then
      table.remove(contatos, numero)
      salvar(contatos)
      print("Contato apagado.")
    else
      print("Esse contato não existe.")
    end
  elseif opcao == "0" then
    break
  else
    print("Opção inválida.")
  end
end
print("Até logo!")
