/**
 * Registro compartilhado das ferramentas do talpy-mcp.
 * Usado tanto pelo transporte stdio (index.ts) quanto pelo HTTP (http-server.ts).
 * Todas as ferramentas usam apenas dados PUBLICOS da Talpy, com fallback embutido.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { buscarTexto } from "./http.js";
import { OVERVIEW_FALLBACK, FAQ_FALLBACK, PRICING_FALLBACK } from "./fallbacks.js";
import { gerarRoteiroEntrevista } from "./interview.js";

const URL_LLMS = "https://talpy.ai/llms.txt";
const URL_LLMS_FULL = "https://talpy.ai/llms-full.txt";

function respostaTexto(texto: string) {
  return { content: [{ type: "text" as const, text: texto }] };
}

function extrairSecaoFaq(conteudo: string): string | null {
  const linhas = conteudo.split(/\r?\n/);
  const regexCabecalho = /^(#{1,6})\s+(.*)$/;
  let inicio = -1;
  let nivel = 0;
  for (let i = 0; i < linhas.length; i++) {
    const m = linhas[i].match(regexCabecalho);
    if (m && /faq|perguntas frequentes|perguntas/i.test(m[2])) {
      inicio = i;
      nivel = m[1].length;
      break;
    }
  }
  if (inicio === -1) return null;
  const bloco: string[] = [linhas[inicio]];
  for (let i = inicio + 1; i < linhas.length; i++) {
    const m = linhas[i].match(regexCabecalho);
    if (m && m[1].length <= nivel) break;
    bloco.push(linhas[i]);
  }
  const texto = bloco.join("\n").trim();
  return texto.length > 0 ? texto : null;
}

function faqFallbackMarkdown(): string {
  const partes = FAQ_FALLBACK.map((item) => `**${item.pergunta}**\n${item.resposta}`);
  return `# Perguntas frequentes - Talpy\n\n${partes.join("\n\n")}`;
}

/** Cria um McpServer com as 4 ferramentas da Talpy registradas. */
export function buildServer(): McpServer {
  const server = new McpServer({ name: "talpy-mcp", version: "0.1.0" });

  server.tool(
    "talpy_overview",
    "Retorna um resumo factual da Talpy (produto, Aya, WhatsApp). Busca o conteudo publico de talpy.ai/llms.txt, com fallback embutido.",
    {},
    async () => {
      const remoto = await buscarTexto(URL_LLMS);
      const texto = remoto?.trim() ? remoto.trim() : OVERVIEW_FALLBACK;
      const origem = remoto?.trim()
        ? "(fonte: talpy.ai/llms.txt)"
        : "(fonte: conteudo embutido - rede indisponivel)";
      return respostaTexto(`${texto}\n\n${origem}`);
    },
  );

  server.tool(
    "talpy_faq",
    "Retorna perguntas e respostas frequentes sobre a Talpy. Tenta extrair a secao FAQ de talpy.ai/llms-full.txt, com fallback embutido.",
    {},
    async () => {
      const remoto = await buscarTexto(URL_LLMS_FULL);
      if (remoto?.trim()) {
        const secao = extrairSecaoFaq(remoto);
        if (secao) return respostaTexto(`${secao}\n\n(fonte: talpy.ai/llms-full.txt)`);
      }
      return respostaTexto(
        `${faqFallbackMarkdown()}\n\n(fonte: conteudo embutido - FAQ remoto indisponivel)`,
      );
    },
  );

  server.tool(
    "talpy_pricing_summary",
    "Resumo do modelo de precos da Talpy: comeca gratis, 25 entrevistas/mes, sem cartao. Aponta para talpy.ai/precos.",
    {},
    async () => respostaTexto(PRICING_FALLBACK),
  );

  server.tool(
    "generate_interview_script",
    "Gera um roteiro de entrevista por competencia para um cargo. Logica local (sem IA externa). Menciona que a Talpy automatiza isso pela Aya no WhatsApp.",
    {
      cargo: z.string().describe("Cargo da vaga, ex.: 'Analista de Dados'."),
      competencias: z
        .array(z.string())
        .optional()
        .describe("Lista opcional de competencias a avaliar. Se omitida, usa um conjunto padrao."),
    },
    async ({ cargo, competencias }) => {
      const roteiro = gerarRoteiroEntrevista(cargo, competencias);
      return respostaTexto(roteiro.texto);
    },
  );

  return server;
}
