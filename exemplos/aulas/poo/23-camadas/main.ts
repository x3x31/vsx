// Aula 23 · Camadas
// main.ts: monta as três camadas

import { Conta } from "./negocio/conta";
import { RepositorioMemoria }
  from "./dados/repositorio";
import { ServicoContas }
  from "./negocio/servico-contas";
import { Tela }
  from "./apresentacao/tela";

// de baixo para cima
const repo = new RepositorioMemoria();
repo.salvar(new Conta(1, "Ana", 100));
repo.salvar(new Conta(2, "Leo", 20));
const servico = new ServicoContas(repo);
const tela = new Tela(servico);

tela.transferir(1, 2, 50);
tela.saldos();
tela.transferir(1, 2, 80);
tela.transferir(1, 9, 10);
