<?php
// Agenda de contatos num banco de dados SQLite, com PDO.
// O banco é o arquivo banco/agenda.db, dentro desta pasta: feche e execute de
// novo, e os contatos continuam lá.

if (!is_dir("banco")) {
    mkdir("banco");
}
$banco = new PDO("sqlite:banco/agenda.db");
$banco->exec("CREATE TABLE IF NOT EXISTS contato (
    id INTEGER PRIMARY KEY,
    nome TEXT NOT NULL,
    telefone TEXT NOT NULL
)");

function perguntar(string $texto): string
{
    echo $texto;
    return trim(fgets(STDIN));
}

function listar(PDO $banco, string $busca = ""): void
{
    // o ? evita que o texto digitado vire um comando SQL
    $consulta = $banco->prepare("SELECT id, nome, telefone FROM contato WHERE nome LIKE ? ORDER BY nome");
    $consulta->execute(["%$busca%"]);
    $total = 0;
    foreach ($consulta as $contato) {
        echo "{$contato['id']}. {$contato['nome']}: {$contato['telefone']}\n";
        $total++;
    }
    echo "$total contato(s)\n";
}

do {
    echo "\n1 Listar  2 Incluir  3 Buscar  4 Apagar  0 Sair\n";
    $opcao = perguntar("Opção: ");

    switch ($opcao) {
        case "1":
            listar($banco);
            break;
        case "2":
            $nome = perguntar("Nome: ");
            $telefone = perguntar("Telefone: ");
            $banco->prepare("INSERT INTO contato (nome, telefone) VALUES (?, ?)")->execute([$nome, $telefone]);
            echo "Contato guardado.\n";
            break;
        case "3":
            listar($banco, perguntar("Parte do nome: "));
            break;
        case "4":
            $comando = $banco->prepare("DELETE FROM contato WHERE id = ?");
            $comando->execute([perguntar("Número do contato: ")]);
            echo $comando->rowCount() ? "Contato apagado.\n" : "Esse contato não existe.\n";
            break;
        case "0":
            echo "Até logo!\n";
            break;
        default:
            echo "Opção inválida.\n";
    }
} while ($opcao !== "0");
