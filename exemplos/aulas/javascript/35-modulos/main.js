// Aula 35 · Módulos: import e export
// Programa: o caixa da lanchonete

import real from "./moeda.js";
import {
  comDesconto,
  comTaxa,
} from "./precos.js";
import * as precos from "./precos.js";

const lanche = 20;
const promo = comDesconto(lanche, 25);
const final = comTaxa(promo);

console.log("Lanche:", real(lanche));
console.log("Promoção:", real(promo));
console.log("Com taxa:", real(final));
const pct = precos.TAXA * 100;
console.log("Taxa:", pct + "%");
