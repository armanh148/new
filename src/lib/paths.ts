import { lstat, mkdir, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { PathSafetyError, ToolInputError } from "./errors.js";

export const DEFAULT_ALLOWED_ROOT_ENV = "MCP_SCAFFOLD_ROOTS";

const PROJECT_NAME_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const WINDOWS_RESERVED_NAMES = new Set([
  "CON",
  "PRN",
  "AUX",
  "NUL",
  "COM1",
  "COM2",
  "COM3",
  "COM4",
  "COM5",
  "COM6",
  "COM7",
  "COM8",
  "COM9",
  "LPT1",
  "LPT2",
  "LPT3",
  "LPT4",
  "LPT5",
  "LPT6",
  "LPT7",
  "LPT8",
  "LPT9",
]);

export interface RootOptions {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
}

export interface ResolveTargetOptions extends RootOptions {
  projectName: string;
  targetDir?: string;
}

export interface ScaffoldTarget {
  /** Real path of the primary allowed root. */
  root: string;
  /** Real path of the parent directory that contains the project folder. */
  parentDirectory: string;
  /** Absolute project directory (created later by createProjectTree). */
  projectDirectory: string;
  allowedRoots: string[];
}

/** Validate a kebab-case folder name and reject Windows reserved device names. */
export function assertSafeProjectName(projectName: string): void {
  if (typeof projectName !== "string" || projectName.length === 0) {
    throw new ToolInputError("projectName is required.", {
      hint: "Ask the user for a kebab-case folder name, for example \"acme-landing\".",
    });
  }

  if (projectName.length > 64) {
    throw new ToolInputError("projectName must be 64 characters or fewer.", {
      hint: "Ask the user for a shorter kebab-case name.",
    });
  }

  if (!PROJECT_NAME_PATTERN.test(projectName)) {
    throw new ToolInputError(
      `"${projectName}" is not a safe kebab-case folder name.`,
      { hint: "Use lowercase letters and digits separated by single hyphens, for example \"my-saas-app\"." },
    );
  }

  if (WINDOWS_RESERVED_NAMES.has(projectName.toUpperCase())) {
    throw new ToolInputError(`"${projectName}" is a reserved name on Windows.`, {
      hint: "Ask the user for a different folder name.",
    });
  }
}

export function isInside(parent: string, child: string): boolean {
  const relative = path.relative(parent, child);
  return (
    relative === "" ||
    (relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative))
  );
}

function isInsideAny(roots: string[], candidate: string): boolean {
  return roots.some((root) => isInside(root, candidate));
}

export function assertInsideRoots(roots: string[], candidate: string, label: string): void {
  if (!isInsideAny(roots, candidate)) {
    throw new PathSafetyError(
      `${label} resolves outside the allowed scaffold roots.`,
      {
        hint:
          "Use a path inside the current working directory, or configure MCP_SCAFFOLD_ROOTS with a path-delimiter-separated list of explicitly allowed directories.",
      },
    );
  }
}

/**
 * Resolve allowed roots from MCP_SCAFFOLD_ROOTS, or use the current working
 * directory. Every root must already exist and be a directory.
 */
export async function getAllowedRoots(options: RootOptions = {}): Promise<string[]> {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const env = options.env ?? process.env;
  const configured = (env[DEFAULT_ALLOWED_ROOT_ENV] ?? "")
    .split(path.delimiter)
    .map((entry) => entry.trim())
    .filter(Boolean);

  const requestedRoots = configured.length > 0 ? configured : [cwd];
  const roots: string[] = [];

  for (const requested of requestedRoots) {
    const absolute = path.isAbsolute(requested) ? path.resolve(requested) : path.resolve(cwd, requested);
    let stats;
    try {
      stats = await stat(absolute);
    } catch {
      throw new ToolInputError(`Allowed scaffold root does not exist: ${absolute}`, {
        hint: `Create the directory first or update ${DEFAULT_ALLOWED_ROOT_ENV}.`,
      });
    }

    if (!stats.isDirectory()) {
      throw new ToolInputError(`Allowed scaffold root is not a directory: ${absolute}`, {
        hint: `Update ${DEFAULT_ALLOWED_ROOT_ENV} to point at directories only.`,
      });
    }

    const real = await realpath(absolute);
    if (!roots.includes(real)) roots.push(real);
  }

  return roots;
}

/**
 * Walk to the nearest existing ancestor and verify that its real path is still
 * inside an allowed root. This catches symlink escapes even when the final
 * target does not exist yet.
 */
async function assertExistingAncestorSafe(candidate: string, roots: string[]): Promise<void> {
  let cursor = candidate;

  while (true) {
    try {
      const stats = await lstat(cursor);
      const real = await realpath(cursor);
      assertInsideRoots(roots, real, "Target path");

      if (!stats.isDirectory() && !stats.isSymbolicLink()) {
        throw new ToolInputError(`Target parent is not a directory: ${cursor}`, {
          hint: "Choose a targetDir that points to a directory, not a file.",
        });
      }

      if (!(await stat(real)).isDirectory()) {
        throw new ToolInputError(`Target parent is not a directory: ${cursor}`, {
          hint: "Choose a targetDir that points to a directory, not a file.",
        });
      }
      return;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "ENOENT") throw error;
      const parent = path.dirname(cursor);
      if (parent === cursor) {
        throw new PathSafetyError("Could not find an existing directory for the target path.", {
          hint: "Choose a targetDir inside an existing allowed root.",
        });
      }
      cursor = parent;
    }
  }
}

/** Resolve and validate the target project directory without creating it. */
export async function resolveScaffoldTarget(options: ResolveTargetOptions): Promise<ScaffoldTarget> {
  assertSafeProjectName(options.projectName);
  const allowedRoots = await getAllowedRoots(options);
  const root = allowedRoots[0];
  if (!root) {
    throw new ToolInputError("No scaffold root is available.", {
      hint: `Set ${DEFAULT_ALLOWED_ROOT_ENV} to an existing directory.`,
    });
  }

  const rawTargetDir = options.targetDir?.trim();
  if (rawTargetDir && rawTargetDir.includes("\0")) {
    throw new PathSafetyError("targetDir contains an invalid null byte.");
  }

  const parentDirectory = rawTargetDir
    ? path.isAbsolute(rawTargetDir)
      ? path.resolve(rawTargetDir)
      : path.resolve(root, rawTargetDir)
    : root;

  const projectDirectory = path.join(parentDirectory, options.projectName);

  // Lexical containment first: rejects obvious .. traversal and other drives.
  assertInsideRoots(allowedRoots, parentDirectory, "targetDir");
  assertInsideRoots(allowedRoots, projectDirectory, "Project directory");

  // Symlink-aware containment for everything that already exists.
  await assertExistingAncestorSafe(parentDirectory, allowedRoots);

  try {
    await lstat(projectDirectory);
    throw new ToolInputError(`Target directory already exists: ${projectDirectory}`, {
      hint: "Choose a different projectName or targetDir. This tool never overwrites existing folders.",
    });
  } catch (error) {
    if (error instanceof ToolInputError) throw error;
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  return { root, parentDirectory, projectDirectory, allowedRoots };
}

/**
 * Create the validated parent directory and re-check symlinks after mkdir.
 * The project directory itself is created exclusively by createProjectTree.
 */
export async function createScaffoldParentDirectory(target: ScaffoldTarget): Promise<void> {
  try {
    await mkdir(target.parentDirectory, { recursive: true });
  } catch (error) {
    throw new ToolInputError(`Could not create targetDir: ${target.parentDirectory}`, {
      hint: `Check permissions or choose another targetDir. ${(error as Error).message}`,
    });
  }

  const realParent = await realpath(target.parentDirectory);
  assertInsideRoots(target.allowedRoots, realParent, "targetDir");
  if (!(await stat(realParent)).isDirectory()) {
    throw new ToolInputError(`targetDir is not a directory: ${realParent}`);
  }
}
