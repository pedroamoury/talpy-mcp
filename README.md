# talpy-mcp

Servidor **MCP (Model Context Protocol)** que permite a assistentes como o
**Claude Code** e o **Claude Desktop** consultarem informacoes **publicas** da
[Talpy](https://talpy.ai) — a plataforma que automatiza entrevistas de triagem
pela Aya, a entrevistadora de IA no WhatsApp.

## Ferramentas expostas

| Ferramenta | O que faz | Fonte |
| --- | --- | --- |
| `talpy_overview` | Resumo factual da Talpy. | `talpy.ai/llms.txt` + fallback embutido |
| `talpy_faq` | Perguntas e respostas frequentes. | secao FAQ de `talpy.ai/llms-full.txt` + fallback |
| `talpy_pricing_summary` | Resumo de precos (gratis, 25 entrevistas/mes, sem cartao). | estatico + link `talpy.ai/precos` |
| `generate_interview_script` | Gera roteiro de entrevista por competencia. Logica 100% local. | — |

Todas as ferramentas usam **somente dados publicos** e tratam falhas de rede
(timeout de 5s) caindo para um texto embutido.

## Como buildar

```bash
npm install
npm run build
```

O build gera `dist/index.js` (o executavel do servidor, transporte stdio).

### Smoke test

```bash
node scripts/smoke.mjs
```

Testa a funcao `generate_interview_script` sem subir o servidor completo.

## Registrar no Claude Code / Claude Desktop

### Opcao A — servidor remoto (nada a instalar, funciona na hora)

O servidor tambem roda hospedado em `https://talpy.ai/mcp/stream` (transporte
Streamable HTTP, somente dados publicos). No Claude Code:

```bash
claude mcp add --transport http talpy https://talpy.ai/mcp/stream
```

### Opcao B — local via npx a partir do GitHub

```bash
claude mcp add talpy -- npx -y github:pedroamoury/talpy-mcp
```

### Opcao C — local a partir do build

Adicione ao seu arquivo de configuracao de MCP servers (por exemplo,
`claude_desktop_config.json` no Claude Desktop, ou via `claude mcp add` no
Claude Code) o seguinte bloco, ajustando o caminho absoluto para o build:

```json
{
  "mcpServers": {
    "talpy": {
      "command": "node",
      "args": ["/caminho/absoluto/para/talpy/mcp/dist/index.js"]
    }
  }
}
```

No Claude Code tambem e possivel registrar via CLI:

```bash
claude mcp add talpy -- node /caminho/absoluto/para/talpy/mcp/dist/index.js
```

Depois de registrado, reinicie o cliente e as quatro ferramentas `talpy_*`
ficarao disponiveis.

## Licenca

MIT.
