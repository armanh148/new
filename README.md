# mcp-scaffold-studio

A host-agnostic [Model Context Protocol](https://modelcontextprotocol.io/) server that lets an AI agent help a user choose a stack and a layout, then generate a safe, ready-to-run project scaffold on disk.

It runs over **stdio**, works with any MCP-capable client, and is published as `mcp-scaffold-studio`.

- No server-side prompts or elicitation: the host agent asks the user in chat.
- No fabricated links: every reference is an official documentation page, registry, or repository verified when this package was built.
- No hidden installs: scaffolding never runs `npm install`, `pip install`, or shell commands.
- No overwrites: an existing project folder is always refused.
- No raw code dumps: tool output is a manifest, warnings, and copy-pasteable next steps.

## Quick start

Requires **Node.js 20 or newer**.

```bash
npx -y mcp-scaffold-studio
```

The process speaks MCP over stdio. You normally do not run it by hand: register it with your MCP client using one of the configurations below.

## Tools

The server exposes three composable tools. A typical agent flow is:

1. `get_stack_options` — list stacks, opinionated defaults, and compatible layout IDs.
2. `get_layout_inspirations` — return section-by-section layout blueprints and verified references for the chosen stack.
3. `generate_project_scaffold` — write a new project folder and return a manifest plus setup steps.

### `get_stack_options`

Input:

```json
{ "category": "frontend" }
```

`category` is optional and accepts `frontend`, `backend`, `fullstack`, or `all`.

Returns every matching stack with its language, runtime, best-for list, default layout, compatible layouts, feature definitions, commands, and environment variables. It also returns defaults such as `fastify-api` for backend and `nextjs-app-router` for fullstack.

### `get_layout_inspirations`

Input:

```json
{ "stackId": "react-vite-tailwind", "useCase": "saas" }
```

`useCase` is optional and accepts `landing`, `saas`, `dashboard`, `ecommerce`, or `docs`.

Returns layout blueprints with sections, blocks, responsive behavior, and verified references. If a use-case filter has no match for the stack, the tool returns all compatible layouts plus a warning instead of failing.

### `generate_project_scaffold`

Input:

```json
{
  "projectName": "acme-saas",
  "stackId": "nextjs-app-router",
  "layoutId": "saas-bento-grid",
  "targetDir": "projects",
  "features": ["env-example", "linting", "testing", "docker"]
}
```

- `projectName` — required kebab-case folder name (`^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$`, max 64 characters). Windows reserved device names are rejected.
- `stackId` — required ID from `get_stack_options`.
- `layoutId` — required ID from `get_layout_inspirations`; it must be compatible with the stack.
- `targetDir` — optional parent directory. Relative paths resolve under the primary allowed root, which is the server's working directory by default.
- `features` — optional subset of `env-example`, `linting`, `docker`, and `testing`. A `.env.example` file is always generated.

Output is a structured manifest with `targetDirectory`, `createdFiles`, `fileCount`, `commands`, `nextSteps`, and `warnings`, plus a concise text summary. Generated source files are written to disk, not returned in the tool response.

## Client configuration

All examples use `npx -y` so no global installation is required. The server uses stdio; do not add an HTTP URL.

### Claude Desktop

Edit `claude_desktop_config.json` (Settings → Developer → Edit Config):

```json
{
  "mcpServers": {
    "scaffold-studio": {
      "command": "npx",
      "args": ["-y", "mcp-scaffold-studio"]
    }
  }
}
```

### Claude Code

```bash
claude mcp add scaffold-studio -- npx -y mcp-scaffold-studio
```

### Cursor

Create `.cursor/mcp.json` in a project or edit the global MCP config:

```json
{
  "mcpServers": {
    "scaffold-studio": {
      "command": "npx",
      "args": ["-y", "mcp-scaffold-studio"]
    }
  }
}
```

### Windsurf

Edit `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "scaffold-studio": {
      "command": "npx",
      "args": ["-y", "mcp-scaffold-studio"]
    }
  }
}
```

### OpenCode

Edit `opencode.json` (or the global OpenCode config):

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "scaffold-studio": {
        "type": "local",
        "command": ["npx", "-y", "mcp-scaffold-studio"],
        "enabled": true
      }
    }
  }
}
```

### Gemini CLI

Edit `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "scaffold-studio": {
      "command": "npx",
      "args": ["-y", "mcp-scaffold-studio"]
    }
  }
}
```

### VS Code / GitHub Copilot

Create `.vscode/mcp.json`:

```json
{
  "servers": {
    "scaffold-studio": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "mcp-scaffold-studio"]
    }
  }
}
```

## Restricting where projects can be written

By default the only allowed root is the server process's current working directory. To allow other directories, set `MCP_SCAFFOLD_ROOTS` to a path-delimiter-separated list of existing directories.

Windows (semicolon):

```json
{
  "mcpServers": {
    "scaffold-studio": {
      "command": "npx",
      "args": ["-y", "mcp-scaffold-studio"],
      "env": {
        "MCP_SCAFFOLD_ROOTS": "C:\\Users\\you\\projects;D:\\work\\clients"
      }
    }
  }
}
```

macOS/Linux (colon):

```json
{
  "mcpServers": {
    "scaffold-studio": {
      "command": "npx",
      "args": ["-y", "mcp-scaffold-studio"],
      "env": {
        "MCP_SCAFFOLD_ROOTS": "/home/you/projects:/srv/clients"
      }
    }
  }
}
```

Rules enforced by the server:

- Relative `targetDir` values resolve under the **first** allowed root.
- Absolute and relative paths must stay inside an allowed root after resolving `..`.
- Symlinks/junctions are resolved and checked, so a link cannot be used to escape a root.
- The project directory must not already exist. Files are created with exclusive-create flags.
- If writing fails partway through, the newly created project directory is removed.
- Generated file paths are validated again before writing, so templates cannot escape the project folder.

If `MCP_SCAFFOLD_ROOTS` is set, every listed directory must already exist. Invalid configuration fails with an actionable error on stderr.

## Stacks

| Stack ID | Category | Runtime | Default layout |
| --- | --- | --- | --- |
| `react-vite-tailwind` | frontend | React + Vite + Tailwind CSS | `saas-bento-grid` |
| `nextjs-app-router` | fullstack | Next.js App Router + Tailwind CSS | `saas-bento-grid` |
| `express-api` | backend | Express 5 + TypeScript | `api-resource-modules` |
| `fastify-api` | backend | Fastify 5 + TypeScript | `api-resource-modules` |
| `django-api` | backend | Django + Django REST framework | `api-resource-modules` |

## Layouts

| Layout ID | Kind | Best for |
| --- | --- | --- |
| `saas-bento-grid` | UI | SaaS and product landing pages |
| `agency-split-hero` | UI | Studios, agencies, and bold launch pages |
| `dashboard-sidebar-kpi` | UI | Operational dashboards |
| `ecommerce-conversion` | UI | Storefronts and product-led commerce |
| `docs-three-column` | UI | Documentation sites |
| `api-resource-modules` | API | Resource-oriented REST services |
| `api-docs-first` | API | Contract-first APIs with an OpenAPI focus |

UI layouts are compatible with React/Vite and Next.js. API layouts are compatible with Express, Fastify, and Django.

## Generated features

| Feature ID | TypeScript stacks | Django stack |
| --- | --- | --- |
| `env-example` | `.env.example` + typed loader | `.env.example` + settings helper |
| `linting` | ESLint 9 + Prettier | Ruff configuration |
| `docker` | Multi-stage Dockerfile + `.dockerignore` | Python Dockerfile + `.dockerignore` |
| `testing` | Vitest + starter test | pytest + pytest-django + starter API test |

`.env.example` and `.gitignore` are always generated. The scaffold is intentionally a **starter**: placeholder copy, demo data, and placeholder visuals must be replaced before shipping. No authentication, payments, analytics, or production database is included.

## Example agent conversation

> **User:** I need a SaaS landing page.
>
> **Agent:** calls `get_stack_options`, presents the frontend/fullstack options and defaults.
>
> **User:** React + Vite, dark landing page.
>
> **Agent:** calls `get_layout_inspirations` with `stackId: "react-vite-tailwind"` and `useCase: "saas"`, presents the matching layout IDs.
>
> **User:** The bento grid one, with linting and tests.
>
> **Agent:** calls `generate_project_scaffold` with `projectName`, `stackId`, `layoutId`, and `features`, then reports the manifest and next steps.

The agent asks these questions in chat. The server never opens an elicitation dialog and never blocks on a yes/no prompt.

## Local development

```bash
npm install
npm run typecheck
npm test
npm run build
```

- `npm run dev` rebuilds on change.
- `npm start` runs the built server from `dist/index.js`.
- `npm test` runs the Vitest suite (schemas, registry integrity, path safety, scaffold generation, and an in-memory MCP integration test).
- `npm run build` bundles the ESM entry point with a `#!/usr/bin/env node` shebang.

### Manual stdio check

```bash
node dist/index.js
```

The process waits for MCP JSON-RPC messages on stdin. Diagnostics are written to stderr only, so stdout stays a clean protocol channel.

A quick client smoke test with the SDK:

```js
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: "npx",
  args: ["-y", "mcp-scaffold-studio"],
});

const client = new Client({ name: "smoke-test", version: "1.0.0" });
await client.connect(transport);
console.log(await client.listTools());
await client.close();
```

## Design notes

- **Agent-driven UX.** The three tools are read-only or local-write operations with clear descriptions. The host LLM owns the conversation and the user's choices.
- **Strict schemas.** Inputs and outputs use strict Zod objects. Unknown input keys are rejected. The SDK validates structured output before it is returned.
- **Official references only.** Layout references come from a central allowlist of verified official documentation pages, registries, and repositories. Tests assert that no other URL appears in tool output.
- **Safe filesystem access.** Project names are validated, target paths are confined to allowed roots, symlinks are resolved, and files are written exclusively.
- **No runtime coupling.** The generated projects are plain framework starters. The MCP server has no runtime dependency on them.
- **Framework ranges, not fake precision.** Generated `package.json` and `requirements.txt` files use caret/range versions. Run your own dependency review and commit the lockfile produced by your package manager.

## Troubleshooting

**`npx` cannot find the package.** Make sure the package is published, or run it from a local checkout with `node dist/index.js`. Check that `node --version` is 20 or newer.

**The client shows no tools.** Confirm the server is configured for stdio (command + args), not as an HTTP/SSE URL. Check the client's MCP logs and the server's stderr.

**"resolves outside the allowed scaffold roots".** Add the parent directory to `MCP_SCAFFOLD_ROOTS`, or use a relative `targetDir` under the default working directory. On Windows the delimiter is `;`; on macOS/Linux it is `:`.

**"Target directory already exists".** This is deliberate. Pick a different `projectName` or remove the old folder yourself. The server never deletes or overwrites an existing project.

**Windows path or shell issues.** The generated README uses `cp` in quick-start examples and notes the PowerShell equivalent (`Copy-Item`). Path safety checks handle Windows drive letters, reserved names, and junctions.

## Publishing

The package is configured to publish only `dist`:

```bash
npm publish
```

`prepublishOnly` runs the build and tests first. The `bin` entry is `mcp-scaffold-studio`, so `npx -y mcp-scaffold-studio` resolves to `dist/index.js` after installation.

## License

MIT. See [LICENSE](./LICENSE).
