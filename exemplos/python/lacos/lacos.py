# Todos os laços de repetição do Python. Mude os valores e toque em Executar.

print("1) for com range: de 1 a 5 (o último número não entra)")
for i in range(1, 6):
    print(i, end=" ")
print()

print("\n2) range com passo: de 10 até 0, de 2 em 2")
for i in range(10, -1, -2):
    print(i, end=" ")
print()

print("\n3) for numa lista")
frutas = ["maçã", "banana", "uva"]
for fruta in frutas:
    print("-", fruta)

print("\n4) enumerate: a posição e o valor")
for posicao, fruta in enumerate(frutas, start=1):
    print(posicao, fruta)

print("\n5) for num texto e num dicionário")
for letra in "vsx":
    print(letra, end=".")
print()
notas = {"Ana": 9.5, "Bruno": 7.0}
for nome, nota in notas.items():
    print(nome, "tirou", nota)

print("\n6) while: repete enquanto a condição for verdadeira")
contador = 3
while contador > 0:
    print(contador)
    contador -= 1
print("Já!")

print("\n7) while True com break: pergunta até a resposta servir")
while True:
    texto = input("Digite um número par: ")
    if texto.isdigit() and int(texto) % 2 == 0:
        print("Isso mesmo!")
        break
    print("Ainda não.")

print("\n8) continue: pula para a próxima volta")
for n in range(1, 11):
    if n % 3 == 0:
        continue
    print(n, end=" ")
print()

print("\n9) for com else: o else só acontece se não houve break")
for n in [2, 4, 6]:
    if n % 2 != 0:
        print("Achei um ímpar")
        break
else:
    print("Todos são pares")

print("\n10) laço dentro de laço: a tabuada do 1 ao 3")
for a in range(1, 4):
    for b in range(1, 6):
        print(f"{a * b:3}", end="")
    print()

print("\n11) laço que cria uma lista")
quadrados = [n ** 2 for n in range(1, 6)]
print(quadrados)
