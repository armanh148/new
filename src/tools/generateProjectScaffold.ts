import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import path from "node:path";
import { z } from "zod";
import { createProjectTree } from "../lib/files.js";
import { ToolInputError, describeError } from "../lib/errors.js";
import {
  createScaffoldParentDirectory,
  resolveScaffoldTarget,
} from "../lib/paths.js";
import {
  FEATURE_IDS,
  getLayoutById,
  getStackById,
  layoutsForStack,
  type FeatureId,
  type LayoutDefinition,
  type StackDefinition,
} from "../registry/stacksAndLayouts.js";
import { buildProjectFiles } from "../scaffold/build.js";
import { commandSchema, featureIdSchema } from "./sharedSchemas.js";

export const generateProjectScaffoldInputSchema = z.strictObject({
  projectName: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .describe('Safe kebab-case folder name, for example "acme-saas".'),
  stackId: z.string().trim().min(1).max(80).describe("Stack ID from get_stack_options."),
  layoutId: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .describe("Layout ID from get_layout_inspirations."),
  targetDir: z
    .string()
    .trim()
    .min(1)
    .max(260)
    .optional()
    .describe(
      "Optional parent directory for the new project folder. Relative paths resolve under the primary allowed root (the current working directory by default).",
    ),
  features: z
    .array(featureIdSchema)
    .max(FEATURE_IDS.length)
    .optional()
    .describe('Optional feature IDs: "env-example", "linting", "docker", "testing".'),
});

export const generateProjectScaffoldOutputSchema = z.strictObject({
  projectName: z.string(),
  stackId: z.string(),
  stackName: z.string(),
  layoutId: z.string(),
  layoutName: z.string(),
  targetDirectory: z.string(),
  createdFiles: z.array(z.string()),
  fileCount: z.number().int().nonnegative(),
  features: z.array(featureIdSchema),
  commands: z.array(commandSchema),
  nextSteps: z.array(z.string()),
  warnings: z.array(z.string()),
});

export type GenerateProjectScaffoldOutput = z.infer<typeof generateProjectScaffoldOutputSchema>;

export interface GenerateProjectScaffoldOptions {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
}

function validateRequest(
  stackId: string,
  layoutId: string,
  featureIds: FeatureId[],
): { stack: StackDefinition; layout: LayoutDefinition; features: FeatureId[] } {
  const stack = getStackById(stackId);
  if (!stack) {
    throw new ToolInputError(`Unknown stackId "${stackId}".`, {
      hint: "Call get_stack_options first and use one of its stack IDs.",
    });
  }

  const layout = getLayoutById(layoutId);
  if (!layout) {
    throw new ToolInputError(`Unknown layoutId "${layoutId}".`, {
      hint: `Use get_layout_inspirations with stackId "${stack.id}" and choose one of: ${stack.layoutIds.join(", ")}.`,
    });
  }

  if (!layout.stackIds.includes(stack.id)) {
    throw new ToolInputError(
      `Layout "${layout.id}" is not compatible with stack "${stack.id}".`,
      {
        hint: `Compatible layouts for ${stack.name}: ${layoutsForStack(stack.id)
          .map((item) => item.id)
          .join(", ")}.`,
      },
    );
  }

  const unsupported = featureIds.filter((featureId) => !stack.featureIds.includes(featureId));
  if (unsupported.length > 0) {
    throw new ToolInputError(
      `Unsupported feature(s) for ${stack.name}: ${unsupported.join(", ")}.`,
      { hint: `Use only: ${stack.featureIds.join(", ")}.` },
    );
  }

  return {
    stack,
    layout,
    features: FEATURE_IDS.filter((featureId) => featureIds.includes(featureId)),
  };
}

function shellQuote(value: string): string {
  return `"${value.replaceAll('"', '\\"')}"`;
}

function displayPath(cwd: string, targetDirectory: string): string {
  const relative = path.relative(cwd, targetDirectory);
  if (relative === "") return ".";
  if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    return targetDirectory;
  }
  return relative;
}

function dockerRunStep(stack: StackDefinition, projectName: string): string {
  switch (stack.id) {
    case "react-vite-tailwind":
      return `Run the container: docker run --rm -p 8080:80 ${projectName}`;
    case "nextjs-app-router":
      return `Run the container: docker run --rm -p 3000:3000 ${projectName}`;
    case "express-api":
      return `Run the container: docker run --rm -p 3001:3001 ${projectName}`;
    case "fastify-api":
      return `Run the container: docker run --rm -p 3002:3002 ${projectName}`;
    case "django-api":
      return `Run the container (set DJANGO_SECRET_KEY first): docker run --rm -p 8000:8000 -e DJANGO_SECRET_KEY=replace-me ${projectName}`;
    default:
      return `Run the container: docker run --rm ${projectName}`;
  }
}

function buildWarnings(
  stack: StackDefinition,
  layout: LayoutDefinition,
  features: FeatureId[],
  hasFeature: (feature: FeatureId) => boolean,
): string[] {
  const warnings = [
    "Dependencies were not installed and no commands were run. Run the install command before starting the project.",
    "A .env.example file was created. Never commit real secrets.",
    "Review placeholder copy, demo data, legal pages, and generated dependencies before publishing.",
  ];

  if (!hasFeature("env-example")) {
    warnings.push(
      "The typed environment loader was not selected. .env.example is still included as a baseline.",
    );
  }
  if (!hasFeature("testing")) {
    warnings.push("No automated test baseline was selected.");
  }
  if (hasFeature("docker")) {
    warnings.push(
      "Docker images use floating dependency resolution via npm or pip. Generate and commit lockfiles, then review base-image versions before production.",
    );
  }

  if (layout.kind === "ui") {
    warnings.push("Replace CSS placeholder visuals with licensed product or brand assets.");
  } else {
    warnings.push(
      "The API stores starter data in memory or SQLite. Add a real database, migrations, auth, and rate limiting before production.",
    );
  }

  switch (layout.id) {
    case "saas-bento-grid":
      warnings.push("Replace placeholder pricing and proof points; do not invent customer metrics or logos.");
      break;
    case "agency-split-hero":
      warnings.push("Only publish case studies, testimonials, and client logos that you have permission to use.");
      break;
    case "dashboard-sidebar-kpi":
      warnings.push("Replace demo KPI values and table rows with real API data before shipping.");
      break;
    case "ecommerce-conversion":
      warnings.push("Do not add fake reviews, scarcity claims, or unverified trust badges.");
      break;
    case "docs-three-column":
      warnings.push("Wire docs search, feedback, and edit links to real endpoints before launch.");
      break;
    default:
      break;
  }

  if (stack.id === "django-api" && hasFeature("docker")) {
    warnings.push(
      "The Django container runs with DJANGO_DEBUG=false and refuses the default secret. Set DJANGO_SECRET_KEY before starting it.",
    );
  }

  if (features.length === 0) {
    warnings.push("Only the baseline scaffold was generated. Ask the user if they want optional features.");
  }

  return warnings;
}

function buildNextSteps(
  stack: StackDefinition,
  projectName: string,
  targetDirectory: string,
  cwd: string,
  features: FeatureId[],
): string[] {
  const display = displayPath(cwd, targetDirectory);
  const steps = [
    `Open the project directory: cd ${shellQuote(display)}`,
    "Copy .env.example to .env and replace placeholder values.",
  ];

  if (stack.id === "django-api") {
    steps.push(
      "Activate the virtual environment (.venv\\Scripts\\activate on Windows, or source .venv/bin/activate on macOS/Linux) before installing packages.",
    );
  }

  for (const command of stack.commands) {
    steps.push(`${command.label}: ${command.command}`);
  }

  if (stack.id === "django-api" && (features.includes("testing") || features.includes("linting"))) {
    steps.push("Install development dependencies: pip install -r requirements-dev.txt");
  }

  if (features.includes("testing")) {
    steps.push(
      stack.id === "django-api"
        ? "Run the test suite: pytest"
        : 'Run the test suite: npm test',
    );
  }

  if (features.includes("docker")) {
    steps.push(`Build the container: docker build -t ${projectName} .`);
    steps.push(dockerRunStep(stack, projectName));
  }

  return steps;
}

export function renderScaffoldText(result: GenerateProjectScaffoldOutput): string {
  return [
    `Created ${result.fileCount} files for "${result.projectName}" at ${result.targetDirectory}.`,
    `Stack: ${result.stackName} (${result.stackId}); layout: ${result.layoutName} (${result.layoutId}).`,
    `Features: ${result.features.length > 0 ? result.features.join(", ") : "baseline only"}.`,
    "",
    "Next steps:",
    ...result.nextSteps.map((step, index) => `${index + 1}. ${step}`),
    "",
    "Warnings:",
    ...result.warnings.map((warning) => `- ${warning}`),
  ].join("\n");
}

/**
 * Generate a project on disk and return a concise manifest. Existing folders
 * are never overwritten and targets are restricted to allowed roots.
 */
export async function generateProjectScaffold(
  input: z.input<typeof generateProjectScaffoldInputSchema>,
  options: GenerateProjectScaffoldOptions = {},
): Promise<GenerateProjectScaffoldOutput> {
  const parsed = generateProjectScaffoldInputSchema.parse(input);
  const requestedFeatures = [...new Set(parsed.features ?? [])];
  const { stack, layout, features } = validateRequest(
    parsed.stackId,
    parsed.layoutId,
    requestedFeatures,
  );

  const files = buildProjectFiles({
    projectName: parsed.projectName,
    stack,
    layout,
    features: new Set(features),
  });

  const cwd = path.resolve(options.cwd ?? process.cwd());
  const target = await resolveScaffoldTarget({
    projectName: parsed.projectName,
    targetDir: parsed.targetDir,
    cwd,
    env: options.env,
  });

  await createScaffoldParentDirectory(target);
  const written = await createProjectTree(target.projectDirectory, files);
  const createdFiles = written.map((entry) => entry.path);

  return {
    projectName: parsed.projectName,
    stackId: stack.id,
    stackName: stack.name,
    layoutId: layout.id,
    layoutName: layout.name,
    targetDirectory: target.projectDirectory,
    createdFiles,
    fileCount: createdFiles.length,
    features,
    commands: stack.commands.map((command) => ({ ...command })),
    nextSteps: buildNextSteps(stack, parsed.projectName, target.projectDirectory, cwd, features),
    warnings: buildWarnings(stack, layout, features, (feature) => features.includes(feature)),
  };
}

export function registerGenerateProjectScaffoldTool(server: McpServer): void {
  server.registerTool(
    "generate_project_scaffold",
    {
      title: "Generate project scaffold",
      description:
        "Create a new project directory with stack- and layout-specific starter files, .env.example, and optional linting/docker/testing features. Writes only inside allowed roots, never overwrites, and returns a manifest plus setup steps instead of raw source code.",
      inputSchema: generateProjectScaffoldInputSchema,
      outputSchema: generateProjectScaffoldOutputSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async (args) => {
      try {
        const result = await generateProjectScaffold(args);
        return {
          content: [{ type: "text", text: renderScaffoldText(result) }],
          structuredContent: result,
        };
      } catch (error) {
        throw new Error(describeError(error));
      }
    },
  );
}
