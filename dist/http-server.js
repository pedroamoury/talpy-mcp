#!/usr/bin/env node
/**
 * talpy-mcp — transporte Streamable HTTP (remoto).
 * Sobe um endpoint MCP HTTP sem estado (stateless): cada requisicao cria um
 * servidor+transporte proprios. Pensado para rodar atras de um proxy (nginx)
 * em https://talpy.ai/mcp/stream. Somente dados publicos; sem autenticacao.
 */
import { createServer } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { buildServer } from "./tools.js";
const PORT = Number(process.env.PORT ?? 8791);
const HOST = process.env.HOST ?? "127.0.0.1";
const MCP_PATH = process.env.MCP_PATH ?? "/mcp/stream";
function lerCorpo(req) {
    return new Promise((resolve, reject) => {
        const partes = [];
        req.on("data", (c) => partes.push(c));
        req.on("end", () => {
            const bruto = Buffer.concat(partes).toString("utf8").trim();
            if (!bruto)
                return resolve(undefined);
            try {
                resolve(JSON.parse(bruto));
            }
            catch (e) {
                reject(e);
            }
        });
        req.on("error", reject);
    });
}
const http = createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? HOST}`);
    // Healthcheck simples.
    if (req.method === "GET" && url.pathname === "/health") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, name: "talpy-mcp", transport: "streamable-http" }));
        return;
    }
    if (url.pathname !== MCP_PATH) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "not found" }));
        return;
    }
    // POST: requisicao JSON-RPC do cliente MCP (stateless).
    if (req.method === "POST") {
        try {
            const corpo = await lerCorpo(req);
            const server = buildServer();
            const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
            res.on("close", () => {
                transport.close();
                server.close();
            });
            await server.connect(transport);
            await transport.handleRequest(req, res, corpo);
        }
        catch (err) {
            console.error("Erro ao tratar requisicao MCP:", err);
            if (!res.headersSent) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    jsonrpc: "2.0",
                    error: { code: -32700, message: "Parse error" },
                    id: null,
                }));
            }
        }
        return;
    }
    // Stateless: GET (SSE) e DELETE nao sao suportados.
    res.writeHead(405, { "Content-Type": "application/json", Allow: "POST" });
    res.end(JSON.stringify({
        jsonrpc: "2.0",
        error: { code: -32000, message: "Method not allowed (servidor stateless, use POST)." },
        id: null,
    }));
});
http.listen(PORT, HOST, () => {
    console.error(`talpy-mcp (HTTP) em http://${HOST}:${PORT}${MCP_PATH}`);
});
