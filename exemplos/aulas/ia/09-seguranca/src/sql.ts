// ✘ concatenar: o texto vira código
export function ruim(nome: string) {
  return "SELECT * FROM alunos " +
    `WHERE nome = '${nome}'`;
}

// ✔ parâmetro: o texto continua texto
export function boa(nome: string) {
  const sql = "SELECT * FROM alunos " +
    "WHERE nome = ?";
  const valores = JSON.stringify(
    [nome],
  );
  return `${sql} ${valores}`;
}
