// Aula 38 · Fetch API e requisições HTTP
// Programa: o endereço de um CEP real
// (precisa de internet)

const API = "https://viacep.com.br/ws/";

async function buscarEndereco(cep) {
  const url = API + cep + "/json/";

  // 1. a requisição: pede ao servidor
  const resp = await fetch(url);
  console.log("Status:", resp.status);

  // 2. o corpo da resposta, de JSON
  const dados = await resp.json();
  console.log("Rua:", dados.logradouro);
  console.log("Bairro:", dados.bairro);
  const cidade = dados.localidade;
  console.log("Cidade:", cidade);
  console.log("Estado:", dados.uf);
}

buscarEndereco("01001000");
console.log("Buscando o CEP...");
