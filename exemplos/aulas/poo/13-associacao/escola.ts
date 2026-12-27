// Aula 13 · Associação entre objetos
// Programa: a escola e as disciplinas

class Aluno {
  constructor(public nome: string) {}
}

class Professor {
  // um professor dá várias disciplinas
  disciplinas: Disciplina[] = [];
  constructor(public nome: string) {}

  carga(): number {
    let h = 0;
    for (const d of this.disciplinas) {
      h += d.horas;
    }
    return h;
  }
}

class Disciplina {
  professor?: Professor;  // 0 ou 1
  alunos: Aluno[] = [];   // 0 ou mais

  constructor(
    public nome: string,
    public horas: number,
  ) {}

  // liga as duas pontas
  atribuir(p: Professor): void {
    this.professor = p;
    p.disciplinas.push(this);
  }
  matricular(a: Aluno): void {
    this.alunos.push(a);
  }

  ficha(): string {
    const p = this.professor?.nome
      ?? "a definir";
    const n = this.alunos.length;
    return `${this.nome}: ${p} · ${n}`;
  }
}

const rita = new Professor("Rita");
const mat =
  new Disciplina("Matemática", 80);
const fis =
  new Disciplina("Física", 60);
const qui =
  new Disciplina("Química", 60);
const ana = new Aluno("Ana");
const bia = new Aluno("Bia");

mat.atribuir(rita);
fis.atribuir(rita);
mat.matricular(ana);
mat.matricular(bia);
fis.matricular(ana);   // a mesma Ana

for (const d of [mat, fis, qui]) {
  console.log(d.ficha());
}
const n = rita.disciplinas.length;
const h = rita.carga();
console.log(`Rita: ${h}h, ${n} turmas`);

ana.nome = "Ana Souza";
console.log(fis.alunos[0].nome);
