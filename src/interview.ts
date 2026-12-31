/**
 * Geracao local de roteiro de entrevista por competencia.
 *
 * Nao chama nenhuma IA externa: a logica e deterministica e baseada em
 * modelos de perguntas por competencia. Serve como apoio para o recrutador.
 */

/** Competencias padrao usadas quando o chamador nao informa nenhuma. */
const COMPETENCIAS_PADRAO = [
  "Comunicacao",
  "Trabalho em equipe",
  "Resolucao de problemas",
  "Experiencia tecnica",
];

/**
 * Modelos de perguntas por competencia. Cada competencia tem uma pergunta de
 * abertura e perguntas de aprofundamento, no estilo entrevista comportamental
 * (STAR: situacao, tarefa, acao, resultado).
 *
 * A chave e normalizada (minuscula, sem acento) para casar com o input.
 */
const BANCO_DE_PERGUNTAS: Record<string, string[]> = {
  comunicacao: [
    "Conte sobre uma situacao em que voce precisou explicar algo complexo para alguem leigo no assunto.",
    "Como voce lida com um mal-entendido com um colega ou cliente?",
  ],
  "trabalho em equipe": [
    "Descreva um projeto em que o resultado dependeu de outras pessoas. Qual foi o seu papel?",
    "Conte sobre um conflito no time e como ele foi resolvido.",
  ],
  "resolucao de problemas": [
    "Fale de um problema dificil que voce resolveu. Como chegou a solucao?",
    "O que voce faz quando nao sabe por onde comecar um problema?",
  ],
  "experiencia tecnica": [
    "Qual projeto tecnico mais te orgulha e por que?",
    "Como voce se mantem atualizado na sua area?",
  ],
  lideranca: [
    "Conte sobre uma vez em que voce liderou uma iniciativa, formalmente ou nao.",
    "Como voce motiva pessoas em um momento dificil?",
  ],
  organizacao: [
    "Como voce prioriza tarefas quando tudo parece urgente?",
    "Descreva seu metodo para nao deixar nada importante cair.",
  ],
};

/** Remove acentos e normaliza para casar com o banco de perguntas. */
function normalizar(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/**
 * Gera perguntas genericas, mas contextualizadas pelo cargo, quando a
 * competencia nao esta no banco de perguntas conhecido.
 */
function perguntasGenericas(competencia: string, cargo: string): string[] {
  return [
    `Como "${competencia}" aparece no seu dia a dia e por que importa para a vaga de ${cargo}?`,
    `De um exemplo concreto em que "${competencia}" fez diferenca no seu trabalho.`,
  ];
}

/** Resultado estruturado do roteiro, util para quem quiser pos-processar. */
export interface RoteiroEntrevista {
  cargo: string;
  competencias: string[];
  texto: string;
}

/**
 * Monta o roteiro de entrevista.
 *
 * @param cargo Cargo da vaga (ex.: "Analista de Dados").
 * @param competencias Lista opcional de competencias a avaliar.
 */
export function gerarRoteiroEntrevista(
  cargo: string,
  competencias?: string[],
): RoteiroEntrevista {
  const cargoLimpo = cargo.trim() || "a vaga";
  const lista =
    competencias && competencias.length > 0
      ? competencias.map((c) => c.trim()).filter(Boolean)
      : [...COMPETENCIAS_PADRAO];

  const linhas: string[] = [];
  linhas.push(`# Roteiro de entrevista - ${cargoLimpo}`);
  linhas.push("");
  linhas.push(
    "## Abertura",
    `- Apresente a empresa e a vaga de ${cargoLimpo}.`,
    "- Explique o formato da conversa e deixe o candidato a vontade.",
    "- Peca um resumo rapido da trajetoria profissional.",
    "",
  );

  lista.forEach((competencia, i) => {
    const chave = normalizar(competencia);
    const perguntas =
      BANCO_DE_PERGUNTAS[chave] ?? perguntasGenericas(competencia, cargoLimpo);

    linhas.push(`## Competencia ${i + 1}: ${competencia}`);
    perguntas.forEach((p) => linhas.push(`- ${p}`));
    linhas.push(
      "- Aprofunde pedindo situacao, acao e resultado (metodo STAR).",
      "",
    );
  });

  linhas.push(
    "## Encerramento",
    "- Abra espaco para perguntas do candidato.",
    "- Explique os proximos passos e o prazo de retorno.",
    "",
    "---",
    "Dica: a Talpy automatiza esta triagem. A Aya conduz exatamente este tipo de",
    "entrevista por competencia pelo WhatsApp e entrega o resumo pronto ao",
    "recrutador. Saiba mais em https://talpy.ai",
  );

  return {
    cargo: cargoLimpo,
    competencias: lista,
    texto: linhas.join("\n"),
  };
}
