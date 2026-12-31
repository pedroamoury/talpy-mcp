/**
 * Utilitários de rede.
 *
 * Centraliza o `fetch` com timeout para que as ferramentas do MCP possam
 * buscar conteúdo público da Talpy sem travar caso o site esteja lento ou fora.
 */
/** Tempo máximo (ms) que esperamos por uma resposta antes de desistir. */
const TIMEOUT_PADRAO_MS = 5000;
/**
 * Faz um GET de texto com timeout.
 *
 * Em qualquer falha (timeout, DNS, status != 2xx) a função devolve `null`,
 * deixando a cargo de quem chama decidir pelo fallback embutido.
 */
export async function buscarTexto(url, timeoutMs = TIMEOUT_PADRAO_MS) {
    // AbortController garante que o fetch seja cancelado no timeout.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const resp = await fetch(url, {
            signal: controller.signal,
            headers: {
                // Identificação genérica, sem dados pessoais do usuário.
                "User-Agent": "talpy-mcp/0.1 (+https://talpy.ai)",
                Accept: "text/plain, text/markdown, */*",
            },
        });
        if (!resp.ok) {
            return null;
        }
        return await resp.text();
    }
    catch {
        // Timeout, rede indisponível, etc. -> fallback.
        return null;
    }
    finally {
        clearTimeout(timer);
    }
}
