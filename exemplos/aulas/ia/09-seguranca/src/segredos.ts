// nomes que costumam guardar segredos
const suspeito =
  /(\w*(?:CHAVE|SENHA|TOKEN)\w*)=\S/i;

export function procurar(
  texto: string,
) {
  const achados: string[] = [];
  const linhas = texto.split("\n");
  linhas.forEach((linha, i) => {
    const m = linha.match(suspeito);
    if (m) {
      const n = i + 1;
      achados.push(
        `Linha ${n}: ${m[1]} tem valor`,
      );
    }
  });
  return achados;
}
