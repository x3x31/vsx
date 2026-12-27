// Aula 22 · Pacotes e módulos
// main.ts: o começo; só junta as peças

import Carrinho
  from "./servicos/carrinho";
import { Produto, Cliente }
  from "./modelos";
import * as moeda from "./util/moeda";

const ana = new Cliente("Ana");
const c = new Carrinho(ana);
c.adicionar(new Produto("Caneca", 35));
c.adicionar(new Produto("Agenda", 50));

const sub = moeda.reais(c.subtotal());
const fre = moeda.reais(c.frete());
console.log("Cliente:", c.dono.nome);
console.log("Subtotal:", sub);
console.log("Frete:", fre);

c.adicionar(new Produto("Caneta", 20));
const t = moeda.reais(
  c.subtotal() + c.frete());
console.log("Com a caneta:", t);
