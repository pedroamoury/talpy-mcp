#!/usr/bin/env node
/**
 * talpy-mcp — transporte stdio.
 * Expoe ferramentas para consultar informacoes PUBLICAS da Talpy (https://talpy.ai)
 * a partir de assistentes como o Claude Code / Claude Desktop.
 */
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { buildServer } from "./tools.js";
async function main() {
    const server = buildServer();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("talpy-mcp rodando via stdio.");
}
main().catch((err) => {
    console.error("Falha ao iniciar talpy-mcp:", err);
    process.exit(1);
});
