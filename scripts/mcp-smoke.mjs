import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({ command: "node", args: ["dist/index.js"] });
const client = new Client({ name: "smoke", version: "0.0.1" });
await client.connect(transport);

const tools = await client.listTools();
console.log("Tools:", tools.tools.map(t => t.name).join(", "));

const r = await client.callTool({ name: "generate_interview_script", arguments: { cargo: "Designer" } });
console.log("\ngenerate_interview_script (primeiras linhas):");
console.log(r.content[0].text.split("\n").slice(0,5).join("\n"));

const p = await client.callTool({ name: "talpy_pricing_summary", arguments: {} });
console.log("\ntalpy_pricing_summary:");
console.log(p.content[0].text.split("\n").slice(0,4).join("\n"));

await client.close();
