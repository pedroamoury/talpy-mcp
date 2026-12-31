/**
 * Smoke test simples: valida generate_interview_script usando o build (dist/).
 * Rode depois de `npm run build`.
 */
import { gerarRoteiroEntrevista } from "../dist/interview.js";

const roteiro = gerarRoteiroEntrevista("Analista de Dados", [
  "Comunicacao",
  "SQL",
  "Resolucao de problemas",
]);

console.log("Cargo:", roteiro.cargo);
console.log("Competencias:", roteiro.competencias.join(", "));
console.log("\n--- Roteiro ---\n");
console.log(roteiro.texto);
