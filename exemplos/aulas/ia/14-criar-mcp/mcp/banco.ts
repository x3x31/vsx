// cria o agenda.db a partir do .sql
import { DatabaseSync }
  from "node:sqlite";
import { readFileSync } from "node:fs";

const banco =
  new DatabaseSync("agenda.db");
banco.exec(
  readFileSync("agenda.sql", "utf8"),
);
console.log("agenda.db criado");
