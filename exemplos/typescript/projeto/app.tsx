// Cantina com carrinho, em React. Os produtos ficam em produtos.ts.
import { useState } from "react";
import { Produto, produtos } from "./produtos";
import "./style.css";

type Carrinho = Record<number, number>; // id do produto → quantidade

const reais = (valor: number): string => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

interface ItemProps {
  produto: Produto;
  quantidade: number;
  mudar: (id: number, quanto: number) => void;
}

function Item({ produto, quantidade, mudar }: ItemProps) {
  return (
    <li>
      <span>
        {produto.nome}
        <small>{reais(produto.preco)}</small>
      </span>
      {/* condição: com quantidade zero, só o botão de incluir */}
      {quantidade === 0 ? (
        <button onClick={() => mudar(produto.id, 1)}>Incluir</button>
      ) : (
        <span className="quantidade">
          <button aria-label={`Tirar ${produto.nome}`} onClick={() => mudar(produto.id, -1)}>−</button>
          {quantidade}
          <button aria-label={`Mais ${produto.nome}`} onClick={() => mudar(produto.id, 1)}>+</button>
        </span>
      )}
    </li>
  );
}

export default function App() {
  const [carrinho, setCarrinho] = useState<Carrinho>({});

  function mudar(id: number, quanto: number) {
    setCarrinho({ ...carrinho, [id]: (carrinho[id] ?? 0) + quanto });
  }

  const total = produtos.reduce((soma, produto) => soma + produto.preco * (carrinho[produto.id] ?? 0), 0);

  return (
    <main>
      <h1>Cantina</h1>
      <ul>
        {produtos.map((produto) => (
          <Item key={produto.id} produto={produto} quantidade={carrinho[produto.id] ?? 0} mudar={mudar} />
        ))}
      </ul>
      <p className="total">Total: {reais(total)}</p>
      {total > 0 && <button onClick={() => setCarrinho({})}>Esvaziar</button>}
    </main>
  );
}
