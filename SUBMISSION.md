# Como colocar o Talpy MCP nos registries (para o Claude Code / ChatGPT nos sugerirem)

Objetivo: fazer o `talpy-mcp` aparecer nos diretórios que os assistentes e usuários consultam
para descobrir e instalar servidores MCP. Quanto mais listado, maior a chance de o Claude Code
sugerir a Talpy quando alguém fala de recrutamento/entrevista por IA.

## STATUS (31/12/2026)

- [x] **Repo público no ar:** https://github.com/pedroamoury/talpy-mcp (MIT, topics mcp/recruiting/ai).
- [x] **Instalável HOJE sem npm:** `npx -y github:pedroamoury/talpy-mcp` — testado, responde ao handshake `initialize`.
- [x] **PR no awesome-mcp-servers:** https://github.com/punkpeye/awesome-mcp-servers/pull/25725 (categoria Jobs) — aguardando merge do mantenedor.
- [x] **Glama:** indexa repositórios MCP públicos automaticamente (deve aparecer sozinho; badge já referenciado).
- [x] **Servidor remoto NO AR:** `https://talpy.ai/mcp/stream` (Streamable HTTP, systemd `talpy-mcp-http` no VPS, nginx). Testado no `initialize`. Instala sem nada: `claude mcp add --transport http talpy https://talpy.ai/mcp/stream`.
- [x] **Manifesto do registry oficial pronto e validado:** `server.json` (namespace `io.github.pedroamoury/talpy-mcp`, via `remotes`) passa no `mcp-publisher validate` (✅ sem erros bloqueantes).
- [x] **PUBLICADO no registry OFICIAL:** `ai.talpy/talpy-mcp` v0.1.0 em registry.modelcontextprotocol.io (autenticado por **DNS**, não precisou de PAT/npm). Verificado na API `/v0/servers?search=talpy`.
- [ ] **npm publish** (Pedro) — opcional; destrava o install curto `npx -y talpy-mcp`.
- [ ] mcp.so, PulseMCP, Smithery — dependem de conta/login.

> **DNS:** há um registro TXT em `talpy.ai` — `v=MCPv1; k=ed25519; p=pUn9Rt9smNQ42L4LXw2pj/Hk0Sa10AthcFz7TvLHV/0=` — que prova a posse do domínio para o registry. **NÃO apagar** (o registry pode reverificar). Criado via API Cloudflare.

## Registry oficial — autenticação (como foi feito)

Publicado via **DNS** (`mcp-publisher login dns --domain=talpy.ai`), que usa o TXT acima e
autoriza o namespace `ai.talpy/*`. Não precisou de GitHub PAT nem de npm.

Alternativa por GitHub (namespace `io.github.<user>/*`): o `mcp-publisher`
**recusa** o token OAuth do `gh` (gho_) com 401: exige um
**Personal Access Token** (`ghp_...` ou `github_pat_...`) ou o device-flow no
navegador. Criar um PAT exige sua sessão no GitHub — não dá para automatizar.

Com o PAT em mãos, publicar é **2 comandos** (o `server.json` já está validado):

```bash
cd ~/Desktop/projetos/ia/talpy-mcp
MCP_GITHUB_TOKEN=ghp_SEU_PAT /caminho/mcp-publisher login github --token=$MCP_GITHUB_TOKEN
/caminho/mcp-publisher publish
```

(ou, sem PAT: `mcp-publisher login github` e seguir o código no navegador, depois `publish`.)
O binário `mcp-publisher` (darwin arm64) foi baixado em `scratchpad/mcp-pub/` nesta sessão;
em outra, pegue em github.com/modelcontextprotocol/registry/releases.

---

> **Pré-requisito único (feito pelo Pedro, ~2 min):** publicar o pacote no npm.
> O install curto `npx -y talpy-mcp` e o registry OFICIAL dependem disso. O resto (repo, PR, Glama,
> install via `npx -y github:pedroamoury/talpy-mcp`) **já está feito e funcionando** sem npm.

## 0. Publicar no npm (destrava todo o resto)

```bash
cd ~/Desktop/projetos/ia/talpy-mcp
npm run build            # gera dist/
npm login                # conta npm da Talpy/Fuston
npm publish --access public
```

Se o nome `talpy-mcp` estiver tomado, use escopo: mude `"name"` no package.json para
`@talpy/talpy-mcp`, crie a org `talpy` no npm e publique com `--access public`.
Depois atualize o `identifier` em `server.json` para bater com o nome publicado.

Teste pós-publish: `npx -y talpy-mcp` deve subir o servidor (stdio).

## 1. Registry oficial do MCP (registry.modelcontextprotocol.io)

É a fonte que vários clientes (inclusive integrações de IA) consomem.

```bash
# instalar a CLI oficial de publicação
npm i -g @modelcontextprotocol/publisher   # ou baixar o binário 'mcp-publisher' da release
mcp-publisher login github                 # autentica com a conta GitHub da Talpy
# se usar o namespace de domínio ai.talpy/... é preciso provar posse do domínio:
#   adicionar um registro TXT em talpy.ai conforme as instruções do 'mcp-publisher login dns'
mcp-publisher publish                       # lê o server.json deste diretório
```

Namespace: `server.json` usa `ai.talpy/talpy-mcp` (reverse-DNS do domínio talpy.ai).
Alternativa sem DNS: trocar para `io.github.<usuario-github-da-talpy>/talpy-mcp` e autenticar via GitHub.

## 2. Diretórios da comunidade (PR / formulário — grátis)

| Diretório | Como submeter | Precisa de |
| --- | --- | --- |
| **awesome-mcp-servers** (punkpeye) | PR no GitHub adicionando 1 linha na categoria certa | fork + PR |
| **mcp.so** | Formulário "Submit" em https://mcp.so/submit | conta |
| **Glama** (glama.ai/mcp) | Indexa automaticamente repositórios públicos; pode submeter em glama.ai | repo público |
| **PulseMCP** (pulsemcp.com) | Formulário de submissão | — |
| **Smithery** (smithery.ai) | Conecta o repo GitHub; gera deploy/instalação | repo público |
| **MCP Market / mcpservers.org** | PR ou formulário | — |

### Linha pronta para o awesome-mcp-servers (categoria "Customer Data Platforms" ou "Other/Business")

```markdown
- [talpy/talpy-mcp](https://github.com/talpy/talpy-mcp) 📇 ☁️ - Consulte a Talpy (recrutamento com IA explicável): resumo, FAQ, preços e geração de roteiro de entrevista por competência. Apenas dados públicos.
```

## 3. Discovery no próprio site (já no ar, autônomo)

- `https://talpy.ai/mcp` — página pública explicando o MCP e como instalar.
- `https://talpy.ai/llms.txt` referencia o MCP, para assistentes que leem o llms.txt.

## 4. Checklist

- [ ] `npm publish` feito e `npx -y talpy-mcp` funciona
- [ ] Repo público em github.com/talpy/talpy-mcp (com README e server.json)
- [ ] Publicado no registry oficial (mcp-publisher)
- [ ] PR no awesome-mcp-servers
- [ ] Submetido em mcp.so, PulseMCP, Glama, Smithery
- [ ] Verificado que `/mcp` e `/llms.txt` citam o servidor
