/** As disciplinas das aulas e a linguagem de cada uma nos Exemplos do vsx. */
export const DISCIPLINES = {
  estruturada: { name: "Programação Estruturada", lang: "portugol", langName: "Portugol", ext: "por", prefix: "Estruturada" },
  html: { name: "Desenvolvimento Web · HTML e HTML5", lang: "html", langName: "HTML", ext: "html", prefix: "HTML" },
  css: { name: "Desenvolvimento Web · CSS", lang: "css", langName: "CSS", ext: "css", prefix: "CSS" },
  javascript: { name: "JavaScript", lang: "javascript", langName: "JavaScript", ext: "js", prefix: "JS" },
  poo: { name: "Programação Orientada a Objetos", lang: "typescript", langName: "TypeScript", ext: "ts", prefix: "POO" },
  banco: { name: "Banco de Dados e SQL", lang: "sql", langName: "SQLite", cardName: "SQL", ext: "sql", prefix: "Banco" },
  // a mesma linguagem da POO: `entry` separa as duas na lista dos Exemplos
  ia: { name: "Engenharia de Software com IA", lang: "typescript", langName: "TypeScript · IA", ext: "ts", prefix: "IA", entry: "ia" },
};

export const two = (n) => String(n).padStart(2, "0");
