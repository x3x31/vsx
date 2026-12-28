// a média de uma lista de notas
export function media(notas: number[]) {
  let soma = 0;
  for (const nota of notas) {
    if (nota < 0 || nota > 10) {
      throw new Error("Nota inválida");
    }
    soma += nota;
  }
  return soma / notas.length;
}
