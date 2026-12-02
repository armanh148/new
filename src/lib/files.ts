import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { PathSafetyError } from "./errors.js";
import { isInside } from "./paths.js";

export interface ProjectFile {
  /** POSIX-style path relative to the generated project root. */
  path: string;
  content: string;
}

export interface WrittenFile {
  path: string;
  bytes: number;
}

function validateRelativeFilePath(filePath: string): void {
  if (
    filePath.length === 0 ||
    filePath.includes("\0") ||
    filePath.includes("\\") ||
    path.posix.isAbsolute(filePath) ||
    filePath === "." ||
    filePath === ".." ||
    filePath.startsWith("../") ||
    filePath.includes("/../") ||
    filePath.endsWith("/..")
  ) {
    throw new PathSafetyError(`Refusing to write unsafe project file path: ${filePath}`);
  }
}

/**
 * Create a brand-new project directory and write all files with exclusive
 * create flags. On any failure, remove only the directory created by this call.
 */
export async function createProjectTree(
  projectDirectory: string,
  files: ProjectFile[],
): Promise<WrittenFile[]> {
  const seen = new Set<string>();
  const ordered = [...files].sort((a, b) => a.path.localeCompare(b.path));

  for (const file of ordered) {
    validateRelativeFilePath(file.path);
    const key = file.path.toLowerCase();
    if (seen.has(key)) {
      throw new PathSafetyError(`Duplicate generated file path: ${file.path}`);
    }
    seen.add(key);
  }

  await mkdir(projectDirectory, { recursive: false });

  try {
    const written: WrittenFile[] = [];

    for (const file of ordered) {
      const absolutePath = path.resolve(projectDirectory, ...file.path.split("/"));
      if (absolutePath === projectDirectory || !isInside(projectDirectory, absolutePath)) {
        throw new PathSafetyError(`Generated file escapes the project directory: ${file.path}`);
      }

      await mkdir(path.dirname(absolutePath), { recursive: true });
      const content = file.content.endsWith("\n") ? file.content : `${file.content}\n`;
      await writeFile(absolutePath, content, { encoding: "utf8", flag: "wx" });
      written.push({ path: file.path, bytes: (await stat(absolutePath)).size });
    }

    return written;
  } catch (error) {
    await rm(projectDirectory, { recursive: true, force: true });
    throw error;
  }
}

/** Convert an absolute path to a stable POSIX relative path for manifests. */
export function toManifestPath(root: string, absolutePath: string): string {
  const relative = path.relative(root, absolutePath);
  if (relative === "" || relative === ".." || relative.startsWith(`..${path.sep}`)) {
    throw new PathSafetyError("Manifest path escapes the project directory.");
  }
  return relative.split(path.sep).join("/");
}
