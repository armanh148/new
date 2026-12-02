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

const VITE_CONFIG = `import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
`;

const TSCONFIG = json({
  compilerOptions: {
    target: "ES2022",
    useDefineForClassFields: true,
    lib: ["ES2022", "DOM", "DOM.Iterable"],
    module: "ESNext",
    skipLibCheck: true,
    moduleResolution: "bundler",
    allowImportingTsExtensions: true,
    resolveJsonModule: true,
    isolatedModules: true,
    noEmit: true,
    jsx: "react-jsx",
    strict: true,
    noUnusedLocals: true,
    noUnusedParameters: true,
    noFallthroughCasesInSwitch: true,
    types: ["vite/client"],
  },
  include: ["src"],
});

const INDEX_CSS = `@import "tailwindcss";

:root {
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color-scheme: light dark;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}

button,
input,
textarea,
select {
  font: inherit;
}
`;

const NGINX_CONF = `server {
  listen 80;
  server_name _;
  root /usr/share/nginx/html;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location = /healthz {
    access_log off;
    add_header Content-Type text/plain;
    return 200 "ok\\n";
  }
}
`;

const DOCKERFILE = `FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
# The scaffold does not ship a lockfile. Generate one locally, commit it, and
# switch this to "npm ci" for fully reproducible builds.
RUN npm install
COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/healthz || exit 1
`;

const APP_WITH_ENV = `import Blueprint from "./components/Blueprint";
import { env } from "./config/env";

export default function App() {
  return (
    <div data-app-title={env.appTitle}>
      <Blueprint />
    </div>
  );
}
`;

const APP_SIMPLE = `import Blueprint from "./components/Blueprint";

export default function App() {
  return <Blueprint />;
}
`;

const ENV_FILE = `const readString = (key: "VITE_APP_TITLE" | "VITE_API_BASE_URL", fallback: string): string => {
  const value = import.meta.env[key];
  return typeof value === "string" && value.length > 0 ? value : fallback;
};

export const env = {
  appTitle: readString("VITE_APP_TITLE", "Scaffold Studio App"),
  apiBaseUrl: readString("VITE_API_BASE_URL", ""),
} as const;
`;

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

const VITEST_CONFIG = `import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
  },
});
`;

export function buildReactViteProject(input: TemplateInput): ProjectFile[] {
  const { projectName, layout, features } = input;
  const pkg: GeneratedPackageJson = {
    name: projectName,
    private: true,
    version: "0.1.0",
    type: "module",
    scripts: {
      dev: "vite",
      build: "tsc --noEmit && vite build",
      preview: "vite preview",
      typecheck: "tsc --noEmit",
    },
    dependencies: {
      react: VERSIONS.react,
      "react-dom": VERSIONS.reactDom,
    },
    devDependencies: {
      "@tailwindcss/vite": VERSIONS.tailwindVite,
      "@types/react": VERSIONS.typesReact,
      "@types/react-dom": VERSIONS.typesReactDom,
      "@vitejs/plugin-react": VERSIONS.pluginReact,
      tailwindcss: VERSIONS.tailwind,
      typescript: VERSIONS.typescript,
      vite: VERSIONS.vite,
    },
  };

  const files: ProjectFile[] = [
    file("package.json", json(pkg)),
    file("index.html", indexHtml(projectName)),
    file("vite.config.ts", VITE_CONFIG),
    file("tsconfig.json", TSCONFIG),
    file("src/vite-env.d.ts", '/// <reference types="vite/client" />\n'),
    file(
      "src/main.tsx",
      `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element #root was not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
`,
    ),
    file("src/App.tsx", features.has("env-example") ? APP_WITH_ENV : APP_SIMPLE),
    file("src/index.css", INDEX_CSS),
    file("src/components/Blueprint.tsx", renderUiBlueprint(layout)),
    file(
      "public/favicon.svg",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#020617"/><path d="M18 44V20h10l8 13 8-13h10v24H44V34l-8 12-8-12v10z" fill="#22d3ee"/></svg>\n`,
    ),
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
    files.push(renderLintConfig(input, "react"), ...prettierFiles());
    files[0] = file("package.json", json(pkg));
  }

  if (features.has("testing")) {
    pkg.scripts.test = "vitest run";
    pkg.scripts["test:watch"] = "vitest";
    addDevDependencies(pkg, { vitest: VERSIONS.vitest });
    files.push(
      file("src/lib/format.ts", FORMAT_FILE),
      file("src/lib/format.test.ts", FORMAT_TEST),
      file("vitest.config.ts", VITEST_CONFIG),
    );
    files[0] = file("package.json", json(pkg));
  }

  if (features.has("docker")) {
    files.push(file("Dockerfile", DOCKERFILE), file("nginx.conf", NGINX_CONF), dockerIgnore(input));
  }

  return files;
}

function indexHtml(projectName: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Replace with a concise description of ${projectName}." />
    <title>${projectName}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
}
