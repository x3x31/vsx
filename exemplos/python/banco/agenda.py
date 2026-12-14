# Agenda de contatos num banco de dados SQLite.
# O banco é o arquivo banco/agenda.db, dentro desta pasta: feche e execute de
# novo, e os contatos continuam lá.
import os
import sqlite3

os.makedirs("banco", exist_ok=True)
conexao = sqlite3.connect("banco/agenda.db")
conexao.execute("""
    CREATE TABLE IF NOT EXISTS contato (
        id INTEGER PRIMARY KEY,
        nome TEXT NOT NULL,
        telefone TEXT NOT NULL
    )
""")


def listar(busca=""):
    # o ? evita que o texto digitado vire um comando SQL
    contatos = conexao.execute(
        "SELECT id, nome, telefone FROM contato WHERE nome LIKE ? ORDER BY nome",
        (f"%{busca}%",),
    ).fetchall()
    if not contatos:
        print("Nenhum contato.")
    for id, nome, telefone in contatos:
        print(f"{id:>3}  {nome:<15} {telefone}")


while True:
    print("\n1 Listar  2 Incluir  3 Buscar  4 Mudar telefone  5 Apagar  0 Sair")
    opcao = input("Opção: ").strip()

    match opcao:
        case "1":
            listar()
        case "2":
            nome = input("Nome: ").strip()
            telefone = input("Telefone: ").strip()
            if nome and telefone:
                conexao.execute("INSERT INTO contato (nome, telefone) VALUES (?, ?)", (nome, telefone))
                conexao.commit()  # sem o commit, a mudança não fica guardada
                print("Contato guardado.")
            else:
                print("Preencha o nome e o telefone.")
        case "3":
            listar(input("Parte do nome: ").strip())
        case "4":
            id = input("Número do contato: ")
            telefone = input("Telefone novo: ").strip()
            mudou = conexao.execute("UPDATE contato SET telefone = ? WHERE id = ?", (telefone, id)).rowcount
            conexao.commit()
            print("Telefone mudado." if mudou else "Esse contato não existe.")
        case "5":
            id = input("Número do contato: ")
            apagou = conexao.execute("DELETE FROM contato WHERE id = ?", (id,)).rowcount
            conexao.commit()
            print("Contato apagado." if apagou else "Esse contato não existe.")
        case "0":
            break
        case _:
            print("Opção inválida.")

conexao.close()
print("Até logo!")
