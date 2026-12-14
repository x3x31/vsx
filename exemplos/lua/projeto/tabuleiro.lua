-- O tabuleiro: uma tabela com 9 casas. Uma casa vazia guarda o próprio número.
local tabuleiro = {}

local LINHAS = {
  { 1, 2, 3 }, { 4, 5, 6 }, { 7, 8, 9 }, -- deitadas
  { 1, 4, 7 }, { 2, 5, 8 }, { 3, 6, 9 }, -- em pé
  { 1, 5, 9 }, { 3, 5, 7 },              -- diagonais
}

function tabuleiro.novo()
  local casas = {}
  for i = 1, 9 do casas[i] = i end
  return casas
end

function tabuleiro.mostrar(casas)
  print()
  for i = 1, 9, 3 do
    print(string.format(" %s | %s | %s", casas[i], casas[i + 1], casas[i + 2]))
    if i < 7 then print("---+---+---") end
  end
end

function tabuleiro.livre(casas, n)
  return type(casas[n]) == "number"
end

function tabuleiro.ganhou(casas, jogador)
  for _, linha in ipairs(LINHAS) do
    if casas[linha[1]] == jogador and casas[linha[2]] == jogador and casas[linha[3]] == jogador then
      return true
    end
  end
  return false
end

function tabuleiro.cheio(casas)
  for i = 1, 9 do
    if tabuleiro.livre(casas, i) then return false end
  end
  return true
end

return tabuleiro
