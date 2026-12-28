// mostra só o meio do CPF
export function mascarar(cpf: string) {
  return cpf.replace(
    /^\d{3}(\.\d{3}\.\d{3})-\d{2}$/,
    "***$1-**",
  );
}
