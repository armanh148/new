import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { registerGenerateProjectScaffoldTool } from "./tools/generateProjectScaffold.js";
import { registerGetLayoutInspirationsTool } from "./tools/getLayoutInspirations.js";
import { registerGetStackOptionsTool } from "./tools/getStackOptions.js";

export const SERVER_NAME = "mcp-scaffold-studio";
export const SERVER_VERSION = "0.1.0";

/**
 * Build an MCP server without connecting it. Kept separate from main() so tests
 * can exercise tool registration and handlers without touching stdio.
 */
export function createServer(): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  registerGetStackOptionsTool(server);
  registerGetLayoutInspirationsTool(server);
  registerGenerateProjectScaffoldTool(server);

  return server;
}

export async function main(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

function isDirectRun(): boolean {
  const entryPoint = process.argv[1];
  if (typeof entryPoint !== "string") return false;

  try {
    return realpathSync(entryPoint) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

// stdio is the protocol channel: diagnostics must only ever go to stderr.
// Guard the entry point so importing this module from tests does not start a
// server or read from the host's stdin.
if (isDirectRun()) {
  main().catch((error: unknown) => {
    console.error(`${SERVER_NAME} failed to start:`, error);
    process.exitCode = 1;
  });
}
