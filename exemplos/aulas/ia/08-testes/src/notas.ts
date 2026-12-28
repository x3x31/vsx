// as regras das notas
export function media(notas: number[]) {
  if (notas.length === 0) {
    throw new Error("Sem notas");
  }
  let soma = 0;
  for (const nota of notas) {
    if (nota < 0 || nota > 10) {
      throw new Error("Nota inválida");
    }
    soma += nota;
  }
  return soma / notas.length;
}

// a recuperação só vale se for maior
export function notaFinal(
  media: number,
  recuperacao: number,
) {
  return Math.max(media, recuperacao);
}
