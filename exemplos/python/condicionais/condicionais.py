# Todas as formas de decidir em Python. Mude os valores e toque em Executar.

nota = float(input("Digite uma nota de 0 a 10: ").replace(",", "."))

# 1) if: só faz algo se a condição for verdadeira
if nota == 10:
    print("Nota máxima!")

# 2) if / else: um caminho ou o outro
if nota >= 6:
    print("Aprovado")
else:
    print("Não aprovado")

# 3) if / elif / else: vários caminhos, e só o primeiro verdadeiro acontece
if nota < 0 or nota > 10:
    print("Essa nota não existe")
elif nota >= 9:
    print("Conceito A")
elif nota >= 7:
    print("Conceito B")
elif nota >= 6:
    print("Conceito C")
else:
    print("Conceito D")

# 4) if dentro de if
faltas = int(input("Quantas faltas? "))
if nota >= 6:
    if faltas <= 10:
        print("Passou por nota e por frequência")
    else:
        print("A nota é boa, mas há faltas demais")

# 5) and, or e not juntam condições
tem_trabalho = True
if nota >= 5 and nota < 6 and tem_trabalho:
    print("O trabalho extra pode completar a nota")
if not tem_trabalho or faltas > 10:
    print("Fale com o professor")

# 6) comparação em sequência
if 0 <= faltas <= 3:
    print("Quase não faltou")

# 7) operador ternário: um if numa linha só
situacao = "aprovado" if nota >= 6 else "em recuperação"
print("Situação:", situacao)

# 8) in: o valor está na lista?
dia = input("Que dia é hoje? ").strip().lower()
if dia in ["sábado", "sabado", "domingo"]:
    print("Fim de semana!")

# 9) match / case: escolhe pelo valor
match dia:
    case "segunda":
        print("Começo da semana")
    case "terça" | "terca" | "quarta" | "quinta":
        print("Meio da semana")
    case "sexta":
        print("Último dia de aula")
    case _:
        print("Não é dia de aula")
