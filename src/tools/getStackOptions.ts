import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { describeError } from "../lib/errors.js";
import {
  OPINIONATED_DEFAULTS,
  STACKS,
  featureDefinitionsForStack,
  stacksInCategory,
  type StackDefinition,
} from "../registry/stacksAndLayouts.js";
import {
  commandSchema,
  envVarSchema,
  featureDefinitionSchema,
  featureIdSchema,
  stackCategoryInputSchema,
  stackCategorySchema,
} from "./sharedSchemas.js";

export const getStackOptionsInputSchema = z.strictObject({
  category: stackCategoryInputSchema
    .optional()
    .describe(
      'Optional stack category filter: "frontend", "backend", "fullstack", or "all". Omit to return every stack.',
    ),
});

const stackOptionSchema = z.strictObject({
  id: z.string(),
  name: z.string(),
  category: stackCategorySchema,
  description: z.string(),
  language: z.enum(["TypeScript", "Python"]),
  runtime: z.string(),
  bestFor: z.array(z.string()),
  defaultLayoutId: z.string(),
  layoutIds: z.array(z.string()),
  features: z.array(featureDefinitionSchema),
  commands: z.array(commandSchema),
  envVars: z.array(envVarSchema),
});

export const getStackOptionsOutputSchema = z.strictObject({
  category: stackCategoryInputSchema,
  stacks: z.array(stackOptionSchema),
  defaults: z.strictObject({
    frontend: z.string(),
    backend: z.string(),
    fullstack: z.string(),
    features: z.array(featureIdSchema),
    layoutByUseCase: z.strictObject({
      landing: z.string(),
      saas: z.string(),
      dashboard: z.string(),
      ecommerce: z.string(),
      docs: z.string(),
    }),
  }),
  recommendedFlow: z.array(z.string()),
  notes: z.array(z.string()),
});

export type GetStackOptionsOutput = z.infer<typeof getStackOptionsOutputSchema>;

function mapStack(stack: StackDefinition): GetStackOptionsOutput["stacks"][number] {
  return {
    id: stack.id,
    name: stack.name,
    category: stack.category,
    description: stack.description,
    language: stack.language,
    runtime: stack.runtime,
    bestFor: [...stack.bestFor],
    defaultLayoutId: stack.defaultLayoutId,
    layoutIds: [...stack.layoutIds],
    features: featureDefinitionsForStack(stack.id),
    commands: stack.commands.map((command) => ({ ...command })),
    envVars: stack.envVars.map((envVar) => ({ ...envVar })),
  };
}

/**
 * Return available stacks, opinionated defaults, and the layout blueprint IDs
 * the host agent can present to the user.
 */
export function getStackOptions(
  input: z.input<typeof getStackOptionsInputSchema> = {},
): GetStackOptionsOutput {
  const parsed = getStackOptionsInputSchema.parse(input);
  const category = parsed.category ?? "all";
  const stacks = stacksInCategory(category).map(mapStack);

  return {
    category,
    stacks,
    defaults: {
      frontend: OPINIONATED_DEFAULTS.frontend,
      backend: OPINIONATED_DEFAULTS.backend,
      fullstack: OPINIONATED_DEFAULTS.fullstack,
      features: [...OPINIONATED_DEFAULTS.features],
      layoutByUseCase: { ...OPINIONATED_DEFAULTS.layoutByUseCase },
    },
    recommendedFlow: [
      "Call get_stack_options and present the matching stacks plus the opinionated defaults to the user in chat.",
      "After the user chooses a stack, call get_layout_inspirations with that stackId and the user's use case.",
      "After the user chooses a layout, call generate_project_scaffold with projectName, stackId, layoutId, and any features.",
    ],
    notes: [
      "Do not ask for confirmation through a server-side popup. Ask naturally in chat, then call the next tool.",
      "The defaults are opinionated starting points: fastify-api for backend, react-vite-tailwind for frontend, and nextjs-app-router for fullstack.",
      "Scaffolding is local-only: no dependencies are installed and no network requests are made.",
    ],
  };
}

/** Human-readable text block; structured content remains the source of truth. */
export function renderStackOptionsText(result: GetStackOptionsOutput): string {
  const lines: string[] = [`Available stacks (${result.category}):`, ""];

  for (const stack of result.stacks) {
    lines.push(
      `- ${stack.name} (\`${stack.id}\`, ${stack.category}) — ${stack.description}`,
      `  Default layout: \`${stack.defaultLayoutId}\`; layouts: ${stack.layoutIds
        .map((id) => `\`${id}\``)
        .join(", ")}`,
    );
  }

  lines.push(
    "",
    `Opinionated defaults: frontend=\`${result.defaults.frontend}\`, backend=\`${result.defaults.backend}\`, fullstack=\`${result.defaults.fullstack}\`.`,
    `Default features: ${result.defaults.features.join(", ")}.`,
    "",
    "Next step: ask the user which stack they want (or accept a default), then call get_layout_inspirations.",
  );

  return lines.join("\n");
}

// Fail fast if a default points at a removed stack.
for (const id of [
  OPINIONATED_DEFAULTS.frontend,
  OPINIONATED_DEFAULTS.backend,
  OPINIONATED_DEFAULTS.fullstack,
]) {
  if (!STACKS.some((stack) => stack.id === id)) {
    throw new Error(`Opinionated default stack does not exist: ${id}`);
  }
}

export function registerGetStackOptionsTool(server: McpServer): void {
  server.registerTool(
    "get_stack_options",
    {
      title: "Get stack options",
      description:
        "List scaffoldable frontend, backend, and fullstack stacks with opinionated defaults and compatible layout blueprint IDs. Present these options to the user in chat; this tool does not prompt the user.",
      inputSchema: getStackOptionsInputSchema,
      outputSchema: getStackOptionsOutputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (args) => {
      try {
        const result = getStackOptions(args);
        return {
          content: [{ type: "text", text: renderStackOptionsText(result) }],
          structuredContent: result,
        };
      } catch (error) {
        throw new Error(describeError(error));
      }
    },
  );
}
