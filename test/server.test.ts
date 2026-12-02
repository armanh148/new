import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, describe, expect, it } from "vitest";
import { createServer } from "../src/index.js";

const closers: Array<() => Promise<void>> = [];

afterEach(async () => {
  await Promise.allSettled(closers.splice(0).map((close) => close()));
});

async function connectClient(): Promise<Client> {
  const server = createServer();
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await server.connect(serverTransport);

  const client = new Client({ name: "mcp-scaffold-studio-test", version: "1.0.0" });
  await client.connect(clientTransport);

  closers.push(async () => {
    await client.close();
    await server.close();
  });

  return client;
}

describe("MCP server integration", () => {
  it("registers the three composable tools with schemas", async () => {
    const client = await connectClient();
    const { tools } = await client.listTools();

    expect(tools.map((tool) => tool.name).sort()).toEqual([
      "generate_project_scaffold",
      "get_layout_inspirations",
      "get_stack_options",
    ]);

    for (const tool of tools) {
      expect(tool.description).toBeTruthy();
      expect(tool.inputSchema).toBeTruthy();
      expect(tool.outputSchema).toBeTruthy();
    }
  });

  it("serves get_stack_options over the protocol", async () => {
    const client = await connectClient();
    const result = await client.callTool({ name: "get_stack_options", arguments: {} });

    expect(result.isError).toBeFalsy();
    expect(result.structuredContent).toMatchObject({ category: "all" });
    expect(Array.isArray((result.structuredContent as { stacks?: unknown[] }).stacks)).toBe(true);
    const content = result.content as Array<{ type: string; text?: string }>;
    expect(content[0]?.type).toBe("text");
    expect(content[0]?.text).toContain("Available stacks");
  });

  it("serves get_layout_inspirations over the protocol", async () => {
    const client = await connectClient();
    const result = await client.callTool({
      name: "get_layout_inspirations",
      arguments: { stackId: "react-vite-tailwind", useCase: "saas" },
    });

    expect(result.isError).toBeFalsy();
    const structured = result.structuredContent as {
      stackId?: string;
      layouts?: Array<{ id: string; references: Array<{ url: string }> }>;
    };
    expect(structured.stackId).toBe("react-vite-tailwind");
    expect(structured.layouts?.map((layout) => layout.id)).toContain("saas-bento-grid");
  });

  it("returns a tool error (not a crash) for an unknown stack", async () => {
    const client = await connectClient();
    const result = await client.callTool({
      name: "get_layout_inspirations",
      arguments: { stackId: "definitely-not-a-stack" },
    });

    expect(result.isError).toBe(true);
    const content = result.content as Array<{ type: string; text?: string }>;
    expect(content[0]?.text).toContain("Unknown stackId");
  });
});
