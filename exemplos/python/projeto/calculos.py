# As contas do boletim, separadas para poder usar em outros programas.


def media(notas):
    return sum(notas) / len(notas)


def situacao(valor):
    if valor >= 6:
        return "Aprovado"
    if valor >= 4:
        return "Recuperação"
    return "Reprovado"
