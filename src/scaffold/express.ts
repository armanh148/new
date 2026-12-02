import type { ProjectFile } from "../lib/files.js";
import {
  TS_ESLINT_DEV_DEPENDENCIES,
  VERSIONS,
  addDevDependencies,
  dockerIgnore,
  envExample,
  file,
  gitignore,
  json,
  prettierFiles,
  projectReadme,
  renderLintConfig,
  type GeneratedPackageJson,
  type TemplateInput,
} from "./common.js";

const DOCKERFILE = `FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm install --omit=dev
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3001
ENV PORT=3001
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3001/health || exit 1
CMD ["node", "dist/index.js"]
`;

const ENV_CONFIG = `import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3001),
  CORS_ORIGIN: z.string().url().default("http://localhost:5173"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export const env = envSchema.parse(process.env);
`;

const REQUEST_ID = `import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export function requestId(request: Request, response: Response, next: NextFunction): void {
  const incoming = request.header("x-request-id");
  const id = incoming && incoming.length <= 128 ? incoming : randomUUID();
  response.setHeader("x-request-id", id);
  response.locals.requestId = id;
  next();
}
`;

const NOT_FOUND = `import type { Request, Response } from "express";

export function notFound(request: Request, response: Response): void {
  response.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Route not found.",
      path: request.path,
    },
  });
}
`;

const ERROR_HANDLER = `import type { NextFunction, Request, Response } from "express";

interface HttpError extends Error {
  status?: number;
  statusCode?: number;
}

export function errorHandler(error: unknown, _request: Request, response: Response, _next: NextFunction): void {
  const candidate = error as HttpError;
  const rawStatus = candidate.status ?? candidate.statusCode ?? 500;
  const status = rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
  const isServerError = status >= 500;

  if (isServerError) {
    console.error(error);
  }

  response.status(status).json({
    error: {
      code: isServerError ? "INTERNAL_ERROR" : "REQUEST_ERROR",
      message: isServerError ? "Internal server error." : candidate.message,
      requestId: typeof response.locals.requestId === "string" ? response.locals.requestId : null,
    },
  });
}
`;

const HEALTH_ROUTES = `import { Router } from "express";

export const healthRouter = Router();

healthRouter.get("/", (_request, response) => {
  response.json({ status: "ok" });
});

healthRouter.get("/ready", (_request, response) => {
  response.json({ status: "ready" });
});
`;

const NOTE_TYPES = `export interface Note {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}
`;

const NOTE_SCHEMAS = `import { z } from "zod";

export const createNoteSchema = z.strictObject({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().max(2000).optional(),
});

export const noteIdSchema = z.string().uuid();

export type CreateNoteInput = z.infer<typeof createNoteSchema>;
`;

const NOTE_REPOSITORY = `import { randomUUID } from "node:crypto";
import type { Note } from "./notes.types.js";

const notes = new Map<string, Note>();

export const notesRepository = {
  list(): Note[] {
    return [...notes.values()].sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  },

  get(id: string): Note | null {
    return notes.get(id) ?? null;
  },

  create(input: { title: string; body?: string }): Note {
    const note: Note = {
      id: randomUUID(),
      title: input.title,
      body: input.body ?? "",
      createdAt: new Date().toISOString(),
    };
    notes.set(note.id, note);
    return note;
  },

  remove(id: string): boolean {
    return notes.delete(id);
  },

  reset(): void {
    notes.clear();
  },
};
`;

const NOTE_SERVICE = `import { notesRepository } from "./notes.repository.js";
import type { CreateNoteInput } from "./notes.schemas.js";
import type { Note } from "./notes.types.js";

export const notesService = {
  list(): Note[] {
    return notesRepository.list();
  },

  get(id: string): Note | null {
    return notesRepository.get(id);
  },

  create(input: CreateNoteInput): Note {
    return notesRepository.create(input);
  },

  remove(id: string): boolean {
    return notesRepository.remove(id);
  },
};
`;

const NOTE_ROUTES = `import { Router } from "express";
import { createNoteSchema, noteIdSchema } from "./notes.schemas.js";
import { notesService } from "./notes.service.js";

export const notesRouter = Router();

notesRouter.get("/", (_request, response) => {
  response.json({ data: notesService.list() });
});

notesRouter.get("/:id", (request, response) => {
  const id = noteIdSchema.safeParse(request.params.id);
  if (!id.success) {
    response.status(400).json({
      error: { code: "INVALID_ID", message: "Note id must be a UUID." },
    });
    return;
  }

  const note = notesService.get(id.data);
  if (!note) {
    response.status(404).json({
      error: { code: "NOTE_NOT_FOUND", message: "Note not found." },
    });
    return;
  }

  response.json({ data: note });
});

notesRouter.post("/", (request, response) => {
  const parsed = createNoteSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(422).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request body is invalid.",
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
    });
    return;
  }

  response.status(201).json({ data: notesService.create(parsed.data) });
});

notesRouter.delete("/:id", (request, response) => {
  const id = noteIdSchema.safeParse(request.params.id);
  if (!id.success) {
    response.status(400).json({
      error: { code: "INVALID_ID", message: "Note id must be a UUID." },
    });
    return;
  }

  if (!notesService.remove(id.data)) {
    response.status(404).json({
      error: { code: "NOTE_NOT_FOUND", message: "Note not found." },
    });
    return;
  }

  response.status(204).send();
});
`;

const APP_TEMPLATE = (useEnv: boolean): string => `import cors from "cors";
import express from "express";
${useEnv ? 'import { env } from "./config/env.js";\n' : ""}import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { requestId } from "./middleware/requestId.js";
import { notesRouter } from "./modules/notes/notes.routes.js";
import { healthRouter } from "./routes/health.js";

export function createApp() {
  const app = express();
  const corsOrigin = ${useEnv ? "env.CORS_ORIGIN" : 'process.env.CORS_ORIGIN ?? "http://localhost:5173"'};

  app.disable("x-powered-by");
  app.use(requestId);
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: "1mb" }));

  app.use("/health", healthRouter);
  app.use("/api/notes", notesRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
`;

const INDEX_TEMPLATE = (useEnv: boolean): string => `import "dotenv/config";
${useEnv ? 'import { env } from "./config/env.js";\n' : ""}import { createApp } from "./app.js";

const app = createApp();
const port = ${useEnv ? "env.PORT" : 'Number(process.env.PORT ?? 3001)'};

const server = app.listen(port, () => {
  console.log(\`API listening on http://localhost:\${port}\`);
});

function shutdown(signal: NodeJS.Signals): void {
  console.log(\`\${signal} received; shutting down\`);
  server.close((error) => {
    if (error) {
      console.error(error);
      process.exitCode = 1;
    }
    process.exit();
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
`;

const NOTES_TEST = `import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { notesRepository } from "../src/modules/notes/notes.repository.js";

const app = createApp();

beforeEach(() => {
  notesRepository.reset();
});

describe("notes API", () => {
  it("creates and lists a note", async () => {
    const created = await request(app).post("/api/notes").send({ title: "First note" });
    expect(created.status).toBe(201);
    expect(created.body.data.title).toBe("First note");

    const listed = await request(app).get("/api/notes");
    expect(listed.status).toBe(200);
    expect(listed.body.data).toHaveLength(1);
  });

  it("rejects invalid input", async () => {
    const response = await request(app).post("/api/notes").send({ title: "" });
    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 404 for a missing note", async () => {
    const response = await request(app).get("/api/notes/00000000-0000-4000-8000-000000000000");
    expect(response.status).toBe(404);
  });
});
`;

export function buildExpressProject(input: TemplateInput): ProjectFile[] {
  const { projectName, features } = input;
  const useEnv = features.has("env-example");

  const pkg: GeneratedPackageJson = {
    name: projectName,
    private: true,
    version: "0.1.0",
    type: "module",
    scripts: {
      dev: "tsx watch src/index.ts",
      build: "tsc -p tsconfig.build.json",
      start: "node dist/index.js",
      typecheck: "tsc --noEmit",
    },
    dependencies: {
      cors: VERSIONS.cors,
      dotenv: VERSIONS.dotenv,
      express: VERSIONS.express,
      zod: VERSIONS.zod,
    },
    devDependencies: {
      "@types/cors": VERSIONS.typesCors,
      "@types/express": VERSIONS.typesExpress,
      "@types/node": VERSIONS.typesNode,
      tsx: VERSIONS.tsx,
      typescript: VERSIONS.typescript,
    },
  };

  const files: ProjectFile[] = [
    file("package.json", json(pkg)),
    file("tsconfig.json", editorTsconfig()),
    file("tsconfig.build.json", buildTsconfig()),
    file("src/index.ts", INDEX_TEMPLATE(useEnv)),
    file("src/app.ts", APP_TEMPLATE(useEnv)),
    file("src/middleware/requestId.ts", REQUEST_ID),
    file("src/middleware/notFound.ts", NOT_FOUND),
    file("src/middleware/errorHandler.ts", ERROR_HANDLER),
    file("src/routes/health.ts", HEALTH_ROUTES),
    file("src/modules/notes/notes.types.ts", NOTE_TYPES),
    file("src/modules/notes/notes.schemas.ts", NOTE_SCHEMAS),
    file("src/modules/notes/notes.repository.ts", NOTE_REPOSITORY),
    file("src/modules/notes/notes.service.ts", NOTE_SERVICE),
    file("src/modules/notes/notes.routes.ts", NOTE_ROUTES),
    envExample(input),
    gitignore(input),
    projectReadme(input),
  ];

  if (useEnv) {
    files.push(file("src/config/env.ts", ENV_CONFIG));
  }

  if (features.has("linting")) {
    pkg.scripts.lint = "eslint .";
    pkg.scripts.format = "prettier --write .";
    addDevDependencies(pkg, TS_ESLINT_DEV_DEPENDENCIES);
    files.push(renderLintConfig(input, "node"), ...prettierFiles());
    files[0] = file("package.json", json(pkg));
  }

  if (features.has("testing")) {
    pkg.scripts.test = "vitest run";
    pkg.scripts["test:watch"] = "vitest";
    addDevDependencies(pkg, {
      "@types/supertest": VERSIONS.typesSupertest,
      supertest: VERSIONS.supertest,
      vitest: VERSIONS.vitest,
    });
    files.push(file("test/notes.test.ts", NOTES_TEST));
    files[0] = file("package.json", json(pkg));
  }

  if (features.has("docker")) {
    files.push(file("Dockerfile", DOCKERFILE), dockerIgnore(input));
  }

  return files;
}

function editorTsconfig(): string {
  return json({
    compilerOptions: {
      target: "ES2022",
      lib: ["ES2022"],
      module: "NodeNext",
      moduleResolution: "NodeNext",
      strict: true,
      esModuleInterop: true,
      forceConsistentCasingInFileNames: true,
      skipLibCheck: true,
      resolveJsonModule: true,
      noEmit: true,
      noUnusedLocals: true,
      noUnusedParameters: true,
      noFallthroughCasesInSwitch: true,
      types: ["node"],
    },
    include: ["src/**/*.ts", "test/**/*.ts"],
    exclude: ["node_modules", "dist"],
  });
}

function buildTsconfig(): string {
  return json({
    extends: "./tsconfig.json",
    compilerOptions: {
      noEmit: false,
      outDir: "dist",
      rootDir: "src",
      sourceMap: true,
      declaration: false,
    },
    include: ["src/**/*.ts"],
    exclude: ["node_modules", "dist", "test"],
  });
}
