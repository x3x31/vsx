export interface Produto {
  id: number;
  nome: string;
  preco: number;
}

export const produtos: Produto[] = [
  { id: 1, nome: "Suco de laranja", preco: 6.5 },
  { id: 2, nome: "Pão de queijo", preco: 4 },
  { id: 3, nome: "Salada de frutas", preco: 8 },
];
