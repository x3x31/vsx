// Aula 20 · Strings e datas
// Programa: o crachá da semana
// de tecnologia

const entrada = "  rafaela souza  ";

// limpar e padronizar
const nome = entrada.trim();
const grande = nome.toUpperCase();
console.log("Nome:", grande);
console.log("Letras:", nome.length);

// partes do texto
const partes = nome.split(" ");
const primeiro = partes[0];
const ini = primeiro[0].toUpperCase();
const resto = primeiro.slice(1);
console.log("Crachá:", ini + resto);

// procurar e trocar
console.log(nome.includes("souza"));
const email = nome.replaceAll(" ", ".");
console.log(`E-mail: ${email}@vsx.br`);

// datas: ano, mês (0 a 11), dia
const evento = new Date(2026, 9, 15);
const dia = evento.getDate();
const mes = evento.getMonth() + 1;
const ano = evento.getFullYear();
const d = String(dia).padStart(2, "0");
const m = String(mes).padStart(2, "0");
console.log(`Evento: ${d}/${m}/${ano}`);
