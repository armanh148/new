import type { ProjectFile } from "../lib/files.js";
import type { TemplateInput } from "./common.js";
import { buildDjangoProject } from "./django.js";
import { buildExpressProject } from "./express.js";
import { buildFastifyProject } from "./fastify.js";
import { buildNextProject } from "./nextjs.js";
import { buildReactViteProject } from "./frontendReact.js";

export function buildProjectFiles(input: TemplateInput): ProjectFile[] {
  switch (input.stack.id) {
    case "react-vite-tailwind":
      return buildReactViteProject(input);
    case "nextjs-app-router":
      return buildNextProject(input);
    case "express-api":
      return buildExpressProject(input);
    case "fastify-api":
      return buildFastifyProject(input);
    case "django-api":
      return buildDjangoProject(input);
    default:
      throw new Error(`No scaffold builder is registered for stack: ${input.stack.id}`);
  }
}
