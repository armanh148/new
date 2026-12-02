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
import { renderUiBlueprint } from "./uiBlueprint.js";

const FORMAT_FILE = `export function formatCount(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}
`;

const FORMAT_TEST = `import { describe, expect, it } from "vitest";
import { formatCount } from "./format";

describe("formatCount", () => {
  it("formats integers with grouping", () => {
    expect(formatCount(1200)).toBe("1,200");
  });
});
`;

const ENV_FILE = `const readString = (key: "NEXT_PUBLIC_APP_NAME" | "NEXT_PUBLIC_API_BASE_URL", fallback: string): string => {
  const value = process.env[key];
  return typeof value === "string" && value.length > 0 ? value : fallback;
};

export const env = {
  appName: readString("NEXT_PUBLIC_APP_NAME", "Scaffold Studio App"),
  apiBaseUrl: readString("NEXT_PUBLIC_API_BASE_URL", ""),
} as const;
`;

const GLOBALS_CSS = `@import "tailwindcss";

:root {
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color-scheme: light dark;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  min-height: 100vh;
}

button,
input,
textarea,
select {
  font: inherit;
}
`;

const DOCKERFILE = `FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
# The scaffold does not ship a lockfile. Generate one locally, commit it, and
# switch this to "npm ci" for fully reproducible builds.
RUN npm install

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "server.js"]
`;

export function buildNextProject(input: TemplateInput): ProjectFile[] {
  const { projectName, layout, features } = input;
  const pkg: GeneratedPackageJson = {
    name: projectName,
    private: true,
    version: "0.1.0",
    type: "module",
    scripts: {
      dev: "next dev",
      build: "next build",
      start: "next start",
      typecheck: "tsc --noEmit",
    },
    dependencies: {
      next: VERSIONS.next,
      react: VERSIONS.react,
      "react-dom": VERSIONS.reactDom,
    },
    devDependencies: {
      "@tailwindcss/postcss": VERSIONS.tailwindPostcss,
      "@types/node": VERSIONS.typesNode,
      "@types/react": VERSIONS.typesReact,
      "@types/react-dom": VERSIONS.typesReactDom,
      tailwindcss: VERSIONS.tailwind,
      typescript: VERSIONS.typescript,
    },
  };

  const files: ProjectFile[] = [
    file("package.json", json(pkg)),
    file(
      "next.config.ts",
      `import type { NextConfig } from "next";

const nextConfig: NextConfig = ${features.has("docker") ? '{ output: "standalone" }' : "{}"};

export default nextConfig;
`,
    ),
    file("postcss.config.mjs", `const config = { plugins: { "@tailwindcss/postcss": {} } };\n\nexport default config;\n`),
    file("tsconfig.json", tsconfig()),
    file(
      "next-env.d.ts",
      `/// <reference types="next" />
/// <reference types="next/image-types/global" />

// This file is generated and managed by Next.js. Do not edit it.
`,
    ),
    file(
      "src/app/layout.tsx",
      `import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: ${JSON.stringify(projectName)},
  description: "Replace with a concise description of this project.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
`,
    ),
    file(
      "src/app/page.tsx",
      features.has("env-example")
        ? `import Blueprint from "@/components/Blueprint";
import { env } from "@/config/env";

export default function Home() {
  return (
    <div data-app-name={env.appName}>
      <Blueprint />
    </div>
  );
}
`
        : `import Blueprint from "@/components/Blueprint";

export default function Home() {
  return <Blueprint />;
}
`,
    ),
    file("src/app/globals.css", GLOBALS_CSS),
    file("src/components/Blueprint.tsx", renderUiBlueprint(layout)),
    file(
      "src/app/api/health/route.ts",
      `import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ status: "ok" });
}
`,
    ),
    file(
      "src/app/icon.svg",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#020617"/><path d="M18 44V20h10l8 13 8-13h10v24H44V34l-8 12-8-12v10z" fill="#22d3ee"/></svg>\n`,
    ),
    file("public/robots.txt", "User-agent: *\nAllow: /\n"),
    envExample(input),
    gitignore(input),
    projectReadme(input),
  ];

  if (features.has("env-example")) {
    files.push(file("src/config/env.ts", ENV_FILE));
  }

  if (features.has("linting")) {
    pkg.scripts.lint = "eslint .";
    pkg.scripts.format = "prettier --write .";
    addDevDependencies(pkg, TS_ESLINT_DEV_DEPENDENCIES);
    files.push(renderLintConfig(input, "next"), ...prettierFiles());
    files[0] = file("package.json", json(pkg));
  }

  if (features.has("testing")) {
    pkg.scripts.test = "vitest run";
    pkg.scripts["test:watch"] = "vitest";
    addDevDependencies(pkg, { vitest: VERSIONS.vitest });
    files.push(
      file("src/lib/format.ts", FORMAT_FILE),
      file("src/lib/format.test.ts", FORMAT_TEST),
      file(
        "vitest.config.ts",
        `import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
  },
});
`,
      ),
    );
    files[0] = file("package.json", json(pkg));
  }

  if (features.has("docker")) {
    files.push(file("Dockerfile", DOCKERFILE), dockerIgnore(input));
  }

  return files;
}

function tsconfig(): string {
  return json({
    compilerOptions: {
      target: "ES2017",
      lib: ["dom", "dom.iterable", "esnext"],
      allowJs: true,
      skipLibCheck: true,
      strict: true,
      noEmit: true,
      esModuleInterop: true,
      module: "esnext",
      moduleResolution: "bundler",
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: "react-jsx",
      incremental: true,
      plugins: [{ name: "next" }],
      paths: {
        "@/*": ["./src/*"],
      },
    },
    include: [
      "next-env.d.ts",
      "**/*.ts",
      "**/*.tsx",
      ".next/types/**/*.ts",
      ".next/dev/types/**/*.ts",
    ],
    exclude: ["node_modules"],
  });
}
