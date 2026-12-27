// Aula 29 · Validação de formulários
// Programa: o cadastro do clube

const form =
  document.querySelector("#form");
const pega = (id) =>
  document.getElementById(id);

// cada regra devolve o erro, ou ""
function erroNome(v) {
  if (v.length < 3) {
    return "Mínimo de 3 letras";
  }
  return "";
}
function erroEmail(v) {
  const ok = v.includes("@")
    && v.includes(".");
  return ok ? "" : "E-mail inválido";
}
function erroIdade(v) {
  const n = Number(v);
  if (v === "" || isNaN(n)) {
    return "Digite um número";
  }
  if (n < 12 || n > 18) {
    return "Só de 12 a 18 anos";
  }
  return "";
}

// mostra o erro e pinta a borda
function marcar(id, regra) {
  const campo = pega(id);
  const v = campo.value.trim();
  const erro = regra(v);
  pega(`e-${id}`).textContent = erro;
  const tem = erro !== "";
  campo.classList.toggle("erro", tem);
  campo.classList.toggle("certo", !tem);
  return !tem;   // true = campo certo
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const a = marcar("nome", erroNome);
  const b = marcar("email", erroEmail);
  const c = marcar("idade", erroIdade);
  pega("ok").textContent = a && b && c
    ? "Cadastro feito!"
    : "Confira os campos";
});
