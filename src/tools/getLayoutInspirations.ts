import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  STACKS,
  getStackById,
  inspirationsFor,
  referencesForLayout,
  type LayoutDefinition,
  type StackDefinition,
  type UseCase,
} from "../registry/stacksAndLayouts.js";
import { ToolInputError, describeError } from "../lib/errors.js";
import {
  layoutBlueprintSchema,
  useCaseSchema,
} from "./sharedSchemas.js";

export const getLayoutInspirationsInputSchema = z.strictObject({
  stackId: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .describe("Stack ID returned by get_stack_options, for example \"react-vite-tailwind\"."),
  useCase: useCaseSchema
    .optional()
    .describe('Optional use case filter: "landing", "saas", "dashboard", "ecommerce", or "docs".'),
});

export const getLayoutInspirationsOutputSchema = z.strictObject({
  stackId: z.string(),
  stackName: z.string(),
  requestedUseCase: useCaseSchema.nullable(),
  availableUseCases: z.array(useCaseSchema),
  layouts: z.array(layoutBlueprintSchema),
  warnings: z.array(z.string()),
  nextStep: z.string(),
});

export type GetLayoutInspirationsOutput = z.infer<typeof getLayoutInspirationsOutputSchema>;

function mapLayout(layout: LayoutDefinition, stack: StackDefinition): GetLayoutInspirationsOutput["layouts"][number] {
  return {
    id: layout.id,
    name: layout.name,
    kind: layout.kind,
    summary: layout.summary,
    useCases: [...layout.useCases],
    sections: layout.sections.map((section) => ({
      id: section.id,
      title: section.title,
      role: section.role,
      blocks: section.blocks.map((block) => ({ ...block })),
      notes: section.notes,
    })),
    responsive: { ...layout.responsive },
    references: referencesForLayout(layout, stack).map((reference) => ({ ...reference })),
  };
}

/**
 * Return structured wireframes and verified references for a chosen stack.
 * Returning all compatible layouts when a use-case filter misses is deliberate:
 * the host agent can present alternatives without a failed tool call.
 */
export function getLayoutInspirations(
  input: z.input<typeof getLayoutInspirationsInputSchema>,
): GetLayoutInspirationsOutput {
  const parsed = getLayoutInspirationsInputSchema.parse(input);
  const stack = getStackById(parsed.stackId);

  if (!stack) {
    throw new ToolInputError(`Unknown stackId "${parsed.stackId}".`, {
      hint: `Call get_stack_options first. Valid stack IDs: ${STACKS.map((item) => item.id).join(", ")}.`,
    });
  }

  const useCase: UseCase | undefined = parsed.useCase;
  const { layouts, availableUseCases, warning } = inspirationsFor(stack.id, useCase);
  const warnings = warning ? [warning] : [];

  return {
    stackId: stack.id,
    stackName: stack.name,
    requestedUseCase: useCase ?? null,
    availableUseCases,
    layouts: layouts.map((layout) => mapLayout(layout, stack)),
    warnings,
    nextStep:
      "Ask the user which layout ID they prefer (offer the stack's default first), then call generate_project_scaffold with projectName, stackId, layoutId, and optional features.",
  };
}

export function renderLayoutInspirationsText(result: GetLayoutInspirationsOutput): string {
  const lines: string[] = [
    `Layout inspirations for ${result.stackName} (\`${result.stackId}\`)` +
      (result.requestedUseCase ? `, use case: ${result.requestedUseCase}` : "") +
      ":",
    "",
  ];

  if (result.warnings.length > 0) {
    lines.push(...result.warnings.map((warning) => `Warning: ${warning}`), "");
  }

  for (const layout of result.layouts) {
    lines.push(
      `- ${layout.name} (\`${layout.id}\`, ${layout.kind}) — ${layout.summary}`,
      `  Sections: ${layout.sections.map((section) => section.title).join(" → ")}`,
      `  Responsive: ${layout.responsive.mobile}`,
      `  References: ${layout.references.map((reference) => `${reference.name} <${reference.url}>`).join("; ")}`,
    );
  }

  lines.push(
    "",
    `Available use cases for this stack: ${result.availableUseCases.join(", ")}.`,
    result.nextStep,
  );

  return lines.join("\n");
}

export function registerGetLayoutInspirationsTool(server: McpServer): void {
  server.registerTool(
    "get_layout_inspirations",
    {
      title: "Get layout inspirations",
      description:
        "Return structured layout blueprints (section hierarchy, UI blocks, responsive behavior) and verified official references for a chosen stack. No fabricated links and no server-side prompts.",
      inputSchema: getLayoutInspirationsInputSchema,
      outputSchema: getLayoutInspirationsOutputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (args) => {
      try {
        const result = getLayoutInspirations(args);
        return {
          content: [{ type: "text", text: renderLayoutInspirationsText(result) }],
          structuredContent: result,
        };
      } catch (error) {
        throw new Error(describeError(error));
      }
    },
  );
}
