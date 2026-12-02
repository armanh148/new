import type { ProjectFile } from "../lib/files.js";
import {
  TS_ESLINT_DEV_DEPENDENCIES,
  VERSIONS,
  addDependencies,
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
EXPOSE 3002
ENV PORT=3002
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3002/health || exit 1
CMD ["node", "dist/index.js"]
`;

const ENV_CONFIG = `import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3002),
  CORS_ORIGIN: z.string().url().default("http://localhost:5173"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
});

export const env = envSchema.parse(process.env);
`;

const HEALTH_ROUTES = `import type { FastifyPluginAsync } from "fastify";

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get("/health", async () => ({ status: "ok" }));

  app.get("/health/ready", async () => ({ status: "ready" }));
};
`;

const NOTES_ROUTES = `import { randomUUID } from "node:crypto";
import type { FastifyPluginAsync } from "fastify";

interface Note {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}

interface CreateNoteBody {
  title: string;
  body?: string;
}

const notes = new Map<string, Note>();
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const createNoteBodySchema = {
  type: "object",
  additionalProperties: false,
  required: ["title"],
  properties: {
    title: { type: "string", minLength: 1, maxLength: 120 },
    body: { type: "string", maxLength: 2000 },
  },
} as const;

export function resetNotes(): void {
  notes.clear();
}

export const notesRoutes: FastifyPluginAsync = async (app) => {
  app.get("/", async () => ({ data: [...notes.values()] }));

  app.get<{ Params: { id: string } }>("/:id", async (request, reply) => {
    if (!uuidPattern.test(request.params.id)) {
      return reply.code(400).send({
        error: { code: "INVALID_ID", message: "Note id must be a UUID." },
      });
    }

    const note = notes.get(request.params.id);
    if (!note) {
      return reply.code(404).send({
        error: { code: "NOTE_NOT_FOUND", message: "Note not found." },
      });
    }

    return { data: note };
  });

  app.post<{ Body: CreateNoteBody }>(
    "/",
    { schema: { body: createNoteBodySchema } },
    async (request, reply) => {
      const note: Note = {
        id: randomUUID(),
        title: request.body.title.trim(),
        body: request.body.body?.trim() ?? "",
        createdAt: new Date().toISOString(),
      };
      notes.set(note.id, note);
      return reply.code(201).send({ data: note });
    },
  );

  app.delete<{ Params: { id: string } }>("/:id", async (request, reply) => {
    if (!uuidPattern.test(request.params.id)) {
      return reply.code(400).send({
        error: { code: "INVALID_ID", message: "Note id must be a UUID." },
      });
    }

    if (!notes.delete(request.params.id)) {
      return reply.code(404).send({
        error: { code: "NOTE_NOT_FOUND", message: "Note not found." },
      });
    }

    return reply.code(204).send();
  });
};
`;

const APP_TEMPLATE = (useEnv: boolean): string => `import cors from "@fastify/cors";
import Fastify, { type FastifyError } from "fastify";
${useEnv ? 'import { env } from "./config/env.js";\n' : ""}import { notesRoutes } from "./modules/notes/notes.routes.js";
import { healthRoutes } from "./routes/health.js";

export async function buildApp() {
  const logLevel = ${useEnv ? "env.LOG_LEVEL" : 'process.env.LOG_LEVEL ?? "info"'};
  const corsOrigin = ${useEnv ? "env.CORS_ORIGIN" : 'process.env.CORS_ORIGIN ?? "http://localhost:5173"'};

  const app = Fastify({
    logger: { level: logLevel },
  });

  await app.register(cors, { origin: corsOrigin });

  app.setErrorHandler((error: FastifyError, request, reply) => {
    request.log.error(error);
    const rawStatus = error.statusCode ?? 500;
    const status = rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
    const isServerError = status >= 500;

    return reply.status(status).send({
      error: {
        code: isServerError ? "INTERNAL_ERROR" : "REQUEST_ERROR",
        message: isServerError ? "Internal server error." : error.message,
        requestId: request.id,
      },
    });
  });

  app.setNotFoundHandler((request, reply) => {
    return reply.status(404).send({
      error: {
        code: "NOT_FOUND",
        message: "Route not found.",
        path: request.url,
        requestId: request.id,
      },
    });
  });

  await app.register(healthRoutes);
  await app.register(notesRoutes, { prefix: "/api/notes" });

  return app;
}
`;

const INDEX_TEMPLATE = (useEnv: boolean): string => `import "dotenv/config";
${useEnv ? 'import { env } from "./config/env.js";\n' : ""}import { buildApp } from "./app.js";

const app = await buildApp();
const port = ${useEnv ? "env.PORT" : 'Number(process.env.PORT ?? 3002)'};

try {
  await app.listen({ port, host: "0.0.0.0" });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

async function shutdown(signal: NodeJS.Signals): Promise<void> {
  app.log.info(\`\${signal} received; shutting down\`);
  await app.close();
  process.exit(0);
}

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
process.on("SIGINT", () => {
  void shutdown("SIGINT");
});
`;

const NOTES_TEST = `import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
import { resetNotes } from "../src/modules/notes/notes.routes.js";

const app = await buildApp();

beforeEach(() => {
  resetNotes();
});

afterAll(async () => {
  await app.close();
});

describe("notes API", () => {
  it("creates and lists a note", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/api/notes",
      payload: { title: "First note" },
    });
    expect(created.statusCode).toBe(201);
    expect(created.json().data.title).toBe("First note");

    const listed = await app.inject({ method: "GET", url: "/api/notes" });
    expect(listed.statusCode).toBe(200);
    expect(listed.json().data).toHaveLength(1);
  });

  it("rejects invalid input", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/notes",
      payload: { title: "" },
    });
    expect(response.statusCode).toBe(400);
  });

  it("returns 404 for a missing note", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/notes/00000000-0000-4000-8000-000000000000",
    });
    expect(response.statusCode).toBe(404);
  });
});
`;

export function buildFastifyProject(input: TemplateInput): ProjectFile[] {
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
      "@fastify/cors": VERSIONS.fastifyCors,
      dotenv: VERSIONS.dotenv,
      fastify: VERSIONS.fastify,
    },
    devDependencies: {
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
    file("src/routes/health.ts", HEALTH_ROUTES),
    file("src/modules/notes/notes.routes.ts", NOTES_ROUTES),
    envExample(input),
    gitignore(input),
    projectReadme(input),
  ];

  if (useEnv) {
    addDependencies(pkg, { zod: VERSIONS.zod });
    files.push(file("src/config/env.ts", ENV_CONFIG));
    files[0] = file("package.json", json(pkg));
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
    addDevDependencies(pkg, { vitest: VERSIONS.vitest });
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
