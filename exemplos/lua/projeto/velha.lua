-- Jogo da velha para duas pessoas. O tabuleiro fica em tabuleiro.lua.
local tabuleiro = require("tabuleiro")

local jogo = tabuleiro.novo()
local vez = "X"

while true do
  tabuleiro.mostrar(jogo)
  io.write("Vez do " .. vez .. ", escolha de 1 a 9: ")
  local casa = tonumber(io.read())

  if not casa or not tabuleiro.livre(jogo, casa) then
    print("Essa casa não serve. Escolha outra.")
  else
    jogo[casa] = vez
    if tabuleiro.ganhou(jogo, vez) then
      tabuleiro.mostrar(jogo)
      print("O " .. vez .. " ganhou!")
      break
    elseif tabuleiro.cheio(jogo) then
      tabuleiro.mostrar(jogo)
      print("Empate!")
      break
    end
    vez = vez == "X" and "O" or "X"
  end
end
