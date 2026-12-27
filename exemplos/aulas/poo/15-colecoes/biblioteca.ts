// Aula 15 · Coleções de objetos
// Programa: o acervo de uma biblioteca

class Livro {
  emprestado = false;
  constructor(
    public codigo: string,
    public titulo: string,
    public genero: string,
    public paginas: number,
  ) {}
}

class Biblioteca {
  // Map: acha o livro pelo código
  private acervo =
    new Map<string, Livro>();
  // Set: cada gênero entra uma vez só
  generos = new Set<string>();

  adicionar(l: Livro): void {
    this.acervo.set(l.codigo, l);
    this.generos.add(l.genero);
  }

  emprestar(cod: string): string {
    const l = this.acervo.get(cod);
    if (!l) return `${cod}: não existe`;
    const t = l.titulo;
    if (l.emprestado) {
      return `${t}: já saiu`;
    }
    l.emprestado = true;
    return `${t}: emprestado`;
  }

  // um array novo, com os livros do Map
  livros(): Livro[] {
    return [...this.acervo.values()];
  }
}

const bib = new Biblioteca();
bib.adicionar(new Livro(
  "A1", "Iracema", "Romance", 256));
bib.adicionar(new Livro(
  "B2", "O Cortiço", "Romance", 312));
bib.adicionar(new Livro(
  "C3", "Sapiens", "História", 464));
bib.adicionar(new Livro(
  "D4", "O Hobbit", "Fantasia", 336));

console.log(bib.emprestar("A1"));
console.log(bib.emprestar("A1"));
console.log(bib.emprestar("Z9"));

const todos = bib.livros();
const livres = todos.filter(
  (l) => !l.emprestado);
console.log("Livres:", livres.length);

const grande = todos.find(
  (l) => l.paginas > 300);
const nome = grande?.titulo;
console.log("Passa de 300:", nome);

const total = todos.reduce(
  (soma, l) => soma + l.paginas, 0);
console.log(`Total: ${total} páginas`);

const ordem = [...todos].sort(
  (a, b) => a.paginas - b.paginas);
console.log("Menor:", ordem[0].titulo);

const g = [...bib.generos].join(", ");
console.log("Gêneros:", g);
