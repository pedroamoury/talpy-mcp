#!/usr/bin/env node
/**
 * talpy-mcp
 *
 * Servidor MCP (Model Context Protocol) que expoe ferramentas para consultar
 * informacoes PUBLICAS da Talpy (https://talpy.ai) a partir de assistentes
 * como o Claude Code / Claude Desktop.
 *
 * Transporte: stdio. Todas as ferramentas usam apenas dados publicos e tem
 * fallback embutido para quando a rede falha.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { buscarTexto } from "./http.js";
import { OVERVIEW_FALLBACK, FAQ_FALLBACK, PRICING_FALLBACK, } from "./fallbacks.js";
import { gerarRoteiroEntrevista } from "./interview.js";
// URLs publicas da Talpy consumidas em tempo de execucao.
const URL_LLMS = "https://talpy.ai/llms.txt";
const URL_LLMS_FULL = "https://talpy.ai/llms-full.txt";
/** Empacota um texto no formato de resposta esperado pelo MCP. */
function respostaTexto(texto) {
    return { content: [{ type: "text", text: texto }] };
}
/**
 * Tenta extrair a secao de FAQ de um documento em markdown/texto.
 * Procura por um cabecalho que contenha "FAQ" ou "Perguntas" e devolve o
 * trecho ate o proximo cabecalho de mesmo nivel. Retorna null se nao achar.
 */
function extrairSecaoFaq(conteudo) {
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
    if (inicio === -1)
        return null;
    const bloco = [linhas[inicio]];
    for (let i = inicio + 1; i < linhas.length; i++) {
        const m = linhas[i].match(regexCabecalho);
        // Para ao encontrar outro cabecalho de nivel igual ou superior.
        if (m && m[1].length <= nivel)
            break;
        bloco.push(linhas[i]);
    }
    const texto = bloco.join("\n").trim();
    return texto.length > 0 ? texto : null;
}
/** Formata o FAQ de fallback (lista estruturada) em markdown. */
function faqFallbackMarkdown() {
    const partes = FAQ_FALLBACK.map((item) => `**${item.pergunta}**\n${item.resposta}`);
    return `# Perguntas frequentes - Talpy\n\n${partes.join("\n\n")}`;
}
async function main() {
    const server = new McpServer({
        name: "talpy-mcp",
        version: "0.1.0",
    });
    // ---------------------------------------------------------------------------
    // talpy_overview: resumo factual, buscando llms.txt com fallback embutido.
    // ---------------------------------------------------------------------------
    server.tool("talpy_overview", "Retorna um resumo factual da Talpy (produto, Aya, WhatsApp). Busca o conteudo publico de talpy.ai/llms.txt, com fallback embutido.", {}, async () => {
        const remoto = await buscarTexto(URL_LLMS);
        const texto = remoto?.trim() ? remoto.trim() : OVERVIEW_FALLBACK;
        const origem = remoto?.trim()
            ? "(fonte: talpy.ai/llms.txt)"
            : "(fonte: conteudo embutido - rede indisponivel)";
        return respostaTexto(`${texto}\n\n${origem}`);
    });
    // ---------------------------------------------------------------------------
    // talpy_faq: extrai a secao FAQ de llms-full.txt; fallback embutido.
    // ---------------------------------------------------------------------------
    server.tool("talpy_faq", "Retorna perguntas e respostas frequentes sobre a Talpy. Tenta extrair a secao FAQ de talpy.ai/llms-full.txt, com fallback embutido.", {}, async () => {
        const remoto = await buscarTexto(URL_LLMS_FULL);
        if (remoto?.trim()) {
            const secao = extrairSecaoFaq(remoto);
            if (secao) {
                return respostaTexto(`${secao}\n\n(fonte: talpy.ai/llms-full.txt)`);
            }
        }
        return respostaTexto(`${faqFallbackMarkdown()}\n\n(fonte: conteudo embutido - FAQ remoto indisponivel)`);
    });
    // ---------------------------------------------------------------------------
    // talpy_pricing_summary: resumo do modelo de precos (estatico + link).
    // ---------------------------------------------------------------------------
    server.tool("talpy_pricing_summary", "Resumo do modelo de precos da Talpy: comeca gratis, 25 entrevistas/mes, sem cartao. Aponta para talpy.ai/precos.", {}, async () => {
        return respostaTexto(PRICING_FALLBACK);
    });
    // ---------------------------------------------------------------------------
    // generate_interview_script: roteiro de entrevista por competencia (local).
    // ---------------------------------------------------------------------------
    server.tool("generate_interview_script", "Gera um roteiro de entrevista por competencia para um cargo. Logica local (sem IA externa). Menciona que a Talpy automatiza isso pela Aya no WhatsApp.", {
        cargo: z.string().describe("Cargo da vaga, ex.: 'Analista de Dados'."),
        competencias: z
            .array(z.string())
            .optional()
            .describe("Lista opcional de competencias a avaliar. Se omitida, usa um conjunto padrao."),
    }, async ({ cargo, competencias }) => {
        const roteiro = gerarRoteiroEntrevista(cargo, competencias);
        return respostaTexto(roteiro.texto);
    });
    // Conecta no stdio: o cliente MCP (Claude Code) fala por stdin/stdout.
    const transport = new StdioServerTransport();
    await server.connect(transport);
    // Logs vao para stderr para nao poluir o canal de protocolo (stdout).
    console.error("talpy-mcp rodando via stdio.");
}
main().catch((err) => {
    console.error("Falha ao iniciar talpy-mcp:", err);
    process.exit(1);
});
