import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  assertSafeProjectName,
  getAllowedRoots,
  isInside,
  resolveScaffoldTarget,
} from "../src/lib/paths.js";
import { PathSafetyError, ToolInputError } from "../src/lib/errors.js";
import { createProjectTree } from "../src/lib/files.js";

const temporaryDirectories: string[] = [];

async function makeRoot(): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), "mcp-scaffold-paths-"));
  temporaryDirectories.push(root);
  return root;
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe("project name validation", () => {
  it("accepts safe kebab-case names", () => {
    for (const name of ["app", "acme-saas", "my-project-2"]) {
      expect(() => assertSafeProjectName(name)).not.toThrow();
    }
  });

  it("rejects traversal, separators, uppercase, and reserved names", () => {
    for (const name of ["../escape", "a/b", "C:\\temp", "Acme", "acme_", "-acme", "acme-", "con", "NUL"]) {
      expect(() => assertSafeProjectName(name), name).toThrow(ToolInputError);
    }
  });
});

describe("scaffold target resolution", () => {
  it("resolves relative targetDir under the allowed root", async () => {
    const root = await makeRoot();
    const target = await resolveScaffoldTarget({
      projectName: "my-app",
      targetDir: "projects",
      cwd: root,
      env: {},
    });

    expect(target.root).toBe(root);
    expect(target.parentDirectory).toBe(path.join(root, "projects"));
    expect(target.projectDirectory).toBe(path.join(root, "projects", "my-app"));
    expect(isInside(root, target.projectDirectory)).toBe(true);
  });

  it("rejects relative traversal outside the root", async () => {
    const root = await makeRoot();
    await expect(
      resolveScaffoldTarget({
        projectName: "my-app",
        targetDir: "../outside",
        cwd: root,
        env: {},
      }),
    ).rejects.toBeInstanceOf(PathSafetyError);
  });

  it("rejects absolute targets outside the allowed roots", async () => {
    const root = await makeRoot();
    const outside = await makeRoot();
    await expect(
      resolveScaffoldTarget({
        projectName: "my-app",
        targetDir: outside,
        cwd: root,
        env: {},
      }),
    ).rejects.toBeInstanceOf(PathSafetyError);
  });

  it("rejects an existing project directory", async () => {
    const root = await makeRoot();
    await createProjectTree(path.join(root, "my-app"), [{ path: "README.md", content: "hello" }]);

    await expect(
      resolveScaffoldTarget({ projectName: "my-app", cwd: root, env: {} }),
    ).rejects.toThrow(/already exists/);
  });

  it("honours MCP_SCAFFOLD_ROOTS", async () => {
    const root = await makeRoot();
    const other = await makeRoot();
    const roots = await getAllowedRoots({
      cwd: root,
      env: { MCP_SCAFFOLD_ROOTS: other },
    });

    expect(roots).toEqual([other]);
    await expect(
      resolveScaffoldTarget({
        projectName: "my-app",
        cwd: root,
        env: { MCP_SCAFFOLD_ROOTS: other },
      }),
    ).resolves.toMatchObject({ root: other });
  });

  it("rejects a symlinked parent that escapes the root", async () => {
    const root = await makeRoot();
    const outside = await makeRoot();

    try {
      const { symlink } = await import("node:fs/promises");
      await symlink(outside, path.join(root, "link"), "junction");
    } catch {
      // Creating symlinks/junctions can be blocked by the host. The lexical
      // traversal tests above still cover the safety contract.
      return;
    }

    await expect(
      resolveScaffoldTarget({
        projectName: "my-app",
        targetDir: "link",
        cwd: root,
        env: {},
      }),
    ).rejects.toBeInstanceOf(PathSafetyError);
  });
});

describe("project tree writer", () => {
  it("writes nested files and never overwrites", async () => {
    const root = await makeRoot();
    const project = path.join(root, "app");

    const written = await createProjectTree(project, [
      { path: "src/index.ts", content: "export {};\n" },
      { path: "README.md", content: "# App" },
    ]);

    expect(written.map((entry) => entry.path)).toEqual(["README.md", "src/index.ts"]);

    await expect(
      createProjectTree(project, [{ path: "README.md", content: "again" }]),
    ).rejects.toThrow();
  });

  it("rejects path traversal in generated file names and cleans up", async () => {
    const root = await makeRoot();
    const project = path.join(root, "app");

    await expect(
      createProjectTree(project, [{ path: "../escape.txt", content: "nope" }]),
    ).rejects.toBeInstanceOf(PathSafetyError);
    await expect(createProjectTree(project, [])).resolves.toEqual([]);
  });
});
