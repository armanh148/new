import { access, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  FEATURE_IDS,
  STACKS,
  getStackById,
} from "../src/registry/stacksAndLayouts.js";
import {
  generateProjectScaffold,
  generateProjectScaffoldOutputSchema,
} from "../src/tools/generateProjectScaffold.js";
import { ToolInputError } from "../src/lib/errors.js";

const temporaryDirectories: string[] = [];

async function makeRoot(): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), "mcp-scaffold-generate-"));
  temporaryDirectories.push(root);
  return root;
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

function baseOptions(root: string) {
  return { cwd: root, env: { MCP_SCAFFOLD_ROOTS: root } };
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

describe("generate_project_scaffold", () => {
  for (const stack of STACKS) {
    it(`creates a complete ${stack.id} project with every feature`, async () => {
      const root = await makeRoot();
      const projectName = `sample-${stack.id}`;

      const result = await generateProjectScaffold(
        {
          projectName,
          stackId: stack.id,
          layoutId: stack.defaultLayoutId,
          features: [...FEATURE_IDS],
        },
        baseOptions(root),
      );

      const parsed = generateProjectScaffoldOutputSchema.parse(result);
      expect(parsed.fileCount).toBe(parsed.createdFiles.length);
      expect(parsed.fileCount).toBeGreaterThan(5);
      expect(parsed.features).toEqual([...FEATURE_IDS]);
      expect(parsed.targetDirectory).toBe(path.join(root, projectName));

      expect(result.createdFiles).toContain(".env.example");
      expect(result.createdFiles).toContain(".gitignore");
      expect(result.createdFiles).toContain("README.md");
      expect(result.createdFiles).toContain("Dockerfile");
      expect(result.createdFiles.some((file) => file.toLowerCase().includes("eslint") || file === "pyproject.toml")).toBe(true);
      expect(result.createdFiles.some((file) => file.includes("test"))).toBe(true);

      if (stack.language === "Python") {
        expect(result.createdFiles).toContain("manage.py");
        expect(result.createdFiles).toContain("requirements.txt");
      } else {
        expect(result.createdFiles).toContain("package.json");
      }

      for (const file of result.createdFiles) {
        expect(await exists(path.join(result.targetDirectory, file)), file).toBe(true);
      }

      const packageFile = result.createdFiles.includes("package.json")
        ? JSON.parse(await readFile(path.join(result.targetDirectory, "package.json"), "utf8")) as {
            scripts?: Record<string, string>;
          }
        : null;

      if (packageFile) {
        expect(packageFile.scripts?.lint).toBe("eslint .");
        expect(packageFile.scripts?.test).toBe("vitest run");
        expect(packageFile.scripts?.typecheck).toBeTruthy();
      }

      expect(result.nextSteps.length).toBeGreaterThan(0);
      expect(result.warnings.length).toBeGreaterThan(0);
      expect(JSON.stringify(result)).not.toContain("export default function Blueprint");
    });
  }

  it("always writes .env.example even with no optional features", async () => {
    const root = await makeRoot();
    const result = await generateProjectScaffold(
      {
        projectName: "plain-app",
        stackId: "react-vite-tailwind",
        layoutId: "saas-bento-grid",
      },
      baseOptions(root),
    );

    expect(result.createdFiles).toContain(".env.example");
    expect(result.createdFiles).not.toContain("Dockerfile");
    expect(result.features).toEqual([]);
    const envExample = await readFile(path.join(result.targetDirectory, ".env.example"), "utf8");
    expect(envExample).toContain("VITE_APP_TITLE");
  });

  it("honours a relative targetDir and returns a portable step", async () => {
    const root = await makeRoot();
    const result = await generateProjectScaffold(
      {
        projectName: "nested-app",
        stackId: "fastify-api",
        layoutId: "api-resource-modules",
        targetDir: "projects/clients",
        features: ["env-example", "testing"],
      },
      baseOptions(root),
    );

    expect(result.targetDirectory).toBe(path.join(root, "projects", "clients", "nested-app"));
    expect(result.nextSteps[0]).toMatch(/nested-app/);
    expect(result.createdFiles).toContain("src/config/env.ts");
    expect(result.createdFiles).toContain("test/notes.test.ts");
  });

  it("rejects unknown stacks, incompatible layouts, and unsupported features", async () => {
    const root = await makeRoot();

    await expect(
      generateProjectScaffold(
        { projectName: "app", stackId: "unknown", layoutId: "saas-bento-grid" },
        baseOptions(root),
      ),
    ).rejects.toBeInstanceOf(ToolInputError);

    await expect(
      generateProjectScaffold(
        { projectName: "app", stackId: "express-api", layoutId: "saas-bento-grid" },
        baseOptions(root),
      ),
    ).rejects.toThrow(/not compatible/);

    await expect(
      generateProjectScaffold(
        {
          projectName: "app",
          stackId: "django-api",
          layoutId: "api-resource-modules",
          features: ["does-not-exist" as never],
        },
        baseOptions(root),
      ),
    ).rejects.toThrow();
  });

  it("never overwrites an existing project", async () => {
    const root = await makeRoot();
    const input = {
      projectName: "duplicate-app",
      stackId: "react-vite-tailwind",
      layoutId: "saas-bento-grid",
    };

    const first = await generateProjectScaffold(input, baseOptions(root));
    await expect(generateProjectScaffold(input, baseOptions(root))).rejects.toThrow(/already exists/);
    expect(await exists(path.join(first.targetDirectory, "package.json"))).toBe(true);
  });

  it("rejects a project name that could escape the target directory", async () => {
    const root = await makeRoot();
    await expect(
      generateProjectScaffold(
        {
          projectName: "../escape",
          stackId: "react-vite-tailwind",
          layoutId: "saas-bento-grid",
        },
        baseOptions(root),
      ),
    ).rejects.toBeInstanceOf(ToolInputError);
  });

  it("emits Next.js config that the current Next release will not rewrite", async () => {
    const root = await makeRoot();
    const result = await generateProjectScaffold(
      {
        projectName: "next-config-app",
        stackId: "nextjs-app-router",
        layoutId: "saas-bento-grid",
        features: ["linting", "docker"],
      },
      baseOptions(root),
    );

    const pkg = JSON.parse(
      await readFile(path.join(result.targetDirectory, "package.json"), "utf8"),
    ) as { type?: string; devDependencies?: Record<string, string> };
    expect(pkg.type).toBe("module");
    expect(pkg.devDependencies?.eslint).toMatch(/^\^10\./);

    const tsconfig = JSON.parse(
      await readFile(path.join(result.targetDirectory, "tsconfig.json"), "utf8"),
    ) as { compilerOptions?: { jsx?: string }; include?: string[] };
    expect(tsconfig.compilerOptions?.jsx).toBe("react-jsx");
    expect(tsconfig.include).toContain(".next/dev/types/**/*.ts");

    const dockerfile = await readFile(path.join(result.targetDirectory, "Dockerfile"), "utf8");
    expect(dockerfile).toContain("RUN npm install");
    expect(dockerfile).not.toContain("RUN npm ci");
  });

  it("documents Django dev requirements and keeps the static root present", async () => {
    const root = await makeRoot();
    const result = await generateProjectScaffold(
      {
        projectName: "django-docs-app",
        stackId: "django-api",
        layoutId: "api-resource-modules",
        features: ["env-example", "linting", "testing"],
      },
      baseOptions(root),
    );

    const readme = await readFile(path.join(result.targetDirectory, "README.md"), "utf8");
    expect(readme).toContain("pip install -r requirements-dev.txt");

    const gitignore = await readFile(path.join(result.targetDirectory, ".gitignore"), "utf8");
    expect(gitignore).toContain("!staticfiles/.gitkeep");
    expect(result.createdFiles).toContain("staticfiles/.gitkeep");
    expect(result.nextSteps.join("\n")).toContain("pip install -r requirements-dev.txt");
  });

  it("reports an actionable warning for API layouts", async () => {
    const root = await makeRoot();
    const stack = getStackById("express-api");
    expect(stack).toBeDefined();

    const result = await generateProjectScaffold(
      {
        projectName: "api-app",
        stackId: "express-api",
        layoutId: "api-docs-first",
        features: ["env-example"],
      },
      baseOptions(root),
    );

    expect(result.warnings.join(" ")).toMatch(/database|migrations/i);
  });
});
