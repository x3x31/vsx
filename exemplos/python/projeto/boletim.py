# Boletim da turma. As contas ficam em calculos.py.
from calculos import media, situacao

turma = []

while True:
    nome = input("Nome do aluno (vazio para terminar): ").strip()
    if not nome:
        break

    notas = []
    for bimestre in range(1, 5):
        while True:
            try:
                nota = float(input(f"  Nota do {bimestre}º bimestre: ").replace(",", "."))
            except ValueError:
                print("  Digite um número.")
                continue
            if 0 <= nota <= 10:
                notas.append(nota)
                break
            print("  A nota vai de 0 a 10.")
    turma.append({"nome": nome, "media": media(notas)})

if not turma:
    print("Nenhum aluno cadastrado.")
else:
    print(f"\n{'Aluno':<15}{'Média':>6}  Situação")
    print("-" * 36)
    for aluno in sorted(turma, key=lambda a: a["media"], reverse=True):
        print(f"{aluno['nome']:<15}{aluno['media']:>6.1f}  {situacao(aluno['media'])}")
    print(f"\nMédia da turma: {media([a['media'] for a in turma]):.1f}")
