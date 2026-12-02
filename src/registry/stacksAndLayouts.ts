/**
 * Central, deterministic registry for stacks and layout blueprints.
 *
 * Every external URL in this file is a verified official documentation page,
 * registry, or repository. Tests assert that no other URL can leak into tool
 * output. Keep it that way: no blog posts, no invented starter links.
 */

export const STACK_CATEGORIES = ["frontend", "backend", "fullstack"] as const;
export type StackCategory = (typeof STACK_CATEGORIES)[number];

export const USE_CASES = ["landing", "saas", "dashboard", "ecommerce", "docs"] as const;
export type UseCase = (typeof USE_CASES)[number];

export const FEATURE_IDS = ["env-example", "linting", "docker", "testing"] as const;
export type FeatureId = (typeof FEATURE_IDS)[number];

export type LayoutKind = "ui" | "api";
export type ReferenceKind = "official-docs" | "official-repo" | "registry" | "standard";

export interface EnvVarDefinition {
  name: string;
  example: string;
  description: string;
  required: boolean;
}

export interface CommandDefinition {
  label: string;
  command: string;
}

export interface FeatureDefinition {
  id: FeatureId;
  name: string;
  description: string;
}

export interface StackDefinition {
  id: string;
  name: string;
  category: StackCategory;
  description: string;
  language: "TypeScript" | "Python";
  runtime: string;
  bestFor: string[];
  defaultLayoutId: string;
  layoutIds: string[];
  featureIds: FeatureId[];
  commands: CommandDefinition[];
  envVars: EnvVarDefinition[];
}

export interface LayoutBlock {
  id: string;
  role: string;
  notes: string;
}

export interface LayoutSection {
  id: string;
  title: string;
  role: string;
  blocks: LayoutBlock[];
  notes: string;
}

export interface ResponsiveBehavior {
  mobile: string;
  tablet: string;
  desktop: string;
}

export interface LayoutReference {
  name: string;
  url: string;
  kind: ReferenceKind;
}

export interface LayoutDefinition {
  id: string;
  name: string;
  kind: LayoutKind;
  summary: string;
  useCases: UseCase[];
  stackIds: string[];
  sections: LayoutSection[];
  responsive: ResponsiveBehavior;
  references: LayoutReference[];
}

/**
 * Verified external references. All resolved with HTTP 200 when this project
 * was built. Do not add entries unless they are official and verified.
 */
export const VERIFIED_REFERENCES = {
  reactDocs: {
    name: "React documentation",
    url: "https://react.dev/learn",
    kind: "official-docs",
  },
  viteGuide: {
    name: "Vite guide",
    url: "https://vite.dev/guide/",
    kind: "official-docs",
  },
  viteCreate: {
    name: "create-vite official starter templates",
    url: "https://github.com/vitejs/vite/tree/main/packages/create-vite",
    kind: "official-repo",
  },
  tailwindDocs: {
    name: "Tailwind CSS documentation",
    url: "https://tailwindcss.com/docs",
    kind: "official-docs",
  },
  tailwindRepo: {
    name: "Tailwind CSS repository",
    url: "https://github.com/tailwindlabs/tailwindcss",
    kind: "official-repo",
  },
  shadcnComponents: {
    name: "shadcn/ui component registry",
    url: "https://ui.shadcn.com/docs/components",
    kind: "registry",
  },
  shadcnRepo: {
    name: "shadcn/ui repository",
    url: "https://github.com/shadcn-ui/ui",
    kind: "official-repo",
  },
  nextDocs: {
    name: "Next.js documentation",
    url: "https://nextjs.org/docs",
    kind: "official-docs",
  },
  nextExamples: {
    name: "Next.js official examples",
    url: "https://github.com/vercel/next.js/tree/canary/examples",
    kind: "official-repo",
  },
  nextRepo: {
    name: "Next.js repository",
    url: "https://github.com/vercel/next.js",
    kind: "official-repo",
  },
  nextCommerce: {
    name: "Next.js Commerce reference implementation",
    url: "https://github.com/vercel/commerce",
    kind: "official-repo",
  },
  expressDocs: {
    name: "Express documentation",
    url: "https://expressjs.com/",
    kind: "official-docs",
  },
  expressRepo: {
    name: "Express repository",
    url: "https://github.com/expressjs/express",
    kind: "official-repo",
  },
  fastifyDocs: {
    name: "Fastify documentation",
    url: "https://fastify.dev/docs/latest/",
    kind: "official-docs",
  },
  fastifyRepo: {
    name: "Fastify repository",
    url: "https://github.com/fastify/fastify",
    kind: "official-repo",
  },
  djangoDocs: {
    name: "Django documentation",
    url: "https://docs.djangoproject.com/en/stable/",
    kind: "official-docs",
  },
  djangoRepo: {
    name: "Django repository",
    url: "https://github.com/django/django",
    kind: "official-repo",
  },
  drfDocs: {
    name: "Django REST framework documentation",
    url: "https://www.django-rest-framework.org/",
    kind: "official-docs",
  },
  docusaurusDocs: {
    name: "Docusaurus documentation",
    url: "https://docusaurus.io/docs",
    kind: "official-docs",
  },
  openApiSpec: {
    name: "OpenAPI Specification",
    url: "https://swagger.io/specification/",
    kind: "standard",
  },
  ariaPractices: {
    name: "WAI-ARIA Authoring Practices Guide",
    url: "https://www.w3.org/WAI/ARIA/apg/",
    kind: "standard",
  },
  responsiveBasics: {
    name: "Responsive web design basics (web.dev)",
    url: "https://web.dev/articles/responsive-web-design-basics",
    kind: "official-docs",
  },
  vitestGuide: {
    name: "Vitest guide",
    url: "https://vitest.dev/guide/",
    kind: "official-docs",
  },
  eslintDocs: {
    name: "ESLint documentation",
    url: "https://eslint.org/docs/latest/",
    kind: "official-docs",
  },
  dockerDocs: {
    name: "Docker documentation",
    url: "https://docs.docker.com/",
    kind: "official-docs",
  },
  pytestDocs: {
    name: "pytest documentation",
    url: "https://docs.pytest.org/",
    kind: "official-docs",
  },
  pytestRepo: {
    name: "pytest repository",
    url: "https://github.com/pytest-dev/pytest",
    kind: "official-repo",
  },
} as const satisfies Record<string, LayoutReference>;

export type ReferenceKey = keyof typeof VERIFIED_REFERENCES;

export const VERIFIED_REFERENCE_URLS: ReadonlySet<string> = new Set(
  Object.values(VERIFIED_REFERENCES).map((reference) => reference.url),
);

const refs = (...keys: ReferenceKey[]): LayoutReference[] =>
  keys.map((key) => ({ ...VERIFIED_REFERENCES[key] }));

export const FEATURE_DEFINITIONS: Record<FeatureId, FeatureDefinition> = {
  "env-example": {
    id: "env-example",
    name: "Environment example + typed loader",
    description:
      "Adds a documented .env.example and a small typed environment loader (Node) or settings helper (Django).",
  },
  linting: {
    id: "linting",
    name: "Linting + formatting",
    description:
      "Adds ESLint/Prettier for TypeScript stacks or Ruff configuration for Python stacks.",
  },
  docker: {
    id: "docker",
    name: "Docker",
    description: "Adds a production-oriented Dockerfile and .dockerignore.",
  },
  testing: {
    id: "testing",
    name: "Testing baseline",
    description:
      "Adds Vitest and a starter test (TypeScript stacks) or pytest configuration and a starter test (Django).",
  },
};

/** Sensible defaults the host agent can present without asking again. */
export const OPINIONATED_DEFAULTS = {
  frontend: "react-vite-tailwind",
  backend: "fastify-api",
  fullstack: "nextjs-app-router",
  features: ["env-example", "linting"] as FeatureId[],
  layoutByUseCase: {
    landing: "agency-split-hero",
    saas: "saas-bento-grid",
    dashboard: "dashboard-sidebar-kpi",
    ecommerce: "ecommerce-conversion",
    docs: "docs-three-column",
  } satisfies Record<UseCase, string>,
} as const;

const UI_LAYOUT_IDS = [
  "agency-split-hero",
  "saas-bento-grid",
  "dashboard-sidebar-kpi",
  "ecommerce-conversion",
  "docs-three-column",
] as const;

const API_LAYOUT_IDS = ["api-resource-modules", "api-docs-first"] as const;

const TYPESCRIPT_FEATURES: FeatureId[] = [...FEATURE_IDS];
const PYTHON_FEATURES: FeatureId[] = [...FEATURE_IDS];

export const STACKS: readonly StackDefinition[] = [
  {
    id: "react-vite-tailwind",
    name: "React + Vite + Tailwind CSS",
    category: "frontend",
    description:
      "A fast client-side React app with Vite, TypeScript, and Tailwind CSS. Best for marketing sites and single-page product UIs.",
    language: "TypeScript",
    runtime: "Vite dev server; static production build",
    bestFor: ["Marketing sites", "SaaS frontends", "Interactive dashboards", "Design prototypes"],
    defaultLayoutId: "saas-bento-grid",
    layoutIds: [...UI_LAYOUT_IDS],
    featureIds: TYPESCRIPT_FEATURES,
    commands: [
      { label: "Install dependencies", command: "npm install" },
      { label: "Start dev server", command: "npm run dev" },
      { label: "Production build", command: "npm run build" },
      { label: "Preview production build", command: "npm run preview" },
    ],
    envVars: [
      {
        name: "VITE_APP_TITLE",
        example: "Scaffold Studio App",
        description: "Browser title used by the starter app.",
        required: false,
      },
      {
        name: "VITE_API_BASE_URL",
        example: "http://localhost:3001",
        description: "Base URL for API calls from the browser.",
        required: false,
      },
    ],
  },
  {
    id: "nextjs-app-router",
    name: "Next.js App Router",
    category: "fullstack",
    description:
      "A fullstack React application using the Next.js App Router, TypeScript, and Tailwind CSS. Best when you need routes, server components, and API handlers in one app.",
    language: "TypeScript",
    runtime: "Node.js server + Next.js App Router",
    bestFor: ["Fullstack SaaS", "SEO-heavy marketing sites", "Authenticated dashboards", "Server-rendered commerce"],
    defaultLayoutId: "saas-bento-grid",
    layoutIds: [...UI_LAYOUT_IDS],
    featureIds: TYPESCRIPT_FEATURES,
    commands: [
      { label: "Install dependencies", command: "npm install" },
      { label: "Start dev server", command: "npm run dev" },
      { label: "Production build", command: "npm run build" },
      { label: "Start production server", command: "npm run start" },
    ],
    envVars: [
      {
        name: "NEXT_PUBLIC_APP_NAME",
        example: "Scaffold Studio App",
        description: "Public application name shown in the UI.",
        required: false,
      },
      {
        name: "NEXT_PUBLIC_API_BASE_URL",
        example: "http://localhost:3000/api",
        description: "Public base URL for API requests.",
        required: false,
      },
      {
        name: "APP_SESSION_SECRET",
        example: "replace-with-a-long-random-value",
        description: "Server-only secret placeholder for session handling.",
        required: false,
      },
    ],
  },
  {
    id: "express-api",
    name: "Express API",
    category: "backend",
    description:
      "A focused TypeScript REST API using Express 5 with validation, structured errors, and a resource-module layout.",
    language: "TypeScript",
    runtime: "Node.js 20+",
    bestFor: ["REST APIs", "Small services", "Webhooks", "Backend for SPA frontends"],
    defaultLayoutId: "api-resource-modules",
    layoutIds: [...API_LAYOUT_IDS],
    featureIds: TYPESCRIPT_FEATURES,
    commands: [
      { label: "Install dependencies", command: "npm install" },
      { label: "Start dev server", command: "npm run dev" },
      { label: "Build", command: "npm run build" },
      { label: "Start production server", command: "npm run start" },
    ],
    envVars: [
      { name: "PORT", example: "3001", description: "HTTP port.", required: false },
      {
        name: "CORS_ORIGIN",
        example: "http://localhost:5173",
        description: "Allowed browser origin.",
        required: false,
      },
      { name: "LOG_LEVEL", example: "info", description: "Log verbosity.", required: false },
    ],
  },
  {
    id: "fastify-api",
    name: "Fastify API",
    category: "backend",
    description:
      "A fast TypeScript REST API using Fastify 5 with schema validation, structured errors, and a resource-module layout.",
    language: "TypeScript",
    runtime: "Node.js 20+",
    bestFor: ["High-throughput APIs", "Typed JSON services", "Microservices", "Backend for web apps"],
    defaultLayoutId: "api-resource-modules",
    layoutIds: [...API_LAYOUT_IDS],
    featureIds: TYPESCRIPT_FEATURES,
    commands: [
      { label: "Install dependencies", command: "npm install" },
      { label: "Start dev server", command: "npm run dev" },
      { label: "Build", command: "npm run build" },
      { label: "Start production server", command: "npm run start" },
    ],
    envVars: [
      { name: "PORT", example: "3002", description: "HTTP port.", required: false },
      {
        name: "CORS_ORIGIN",
        example: "http://localhost:5173",
        description: "Allowed browser origin.",
        required: false,
      },
      { name: "LOG_LEVEL", example: "info", description: "Log verbosity.", required: false },
    ],
  },
  {
    id: "django-api",
    name: "Django + Django REST framework API",
    category: "backend",
    description:
      "A Python REST API using Django and Django REST framework with settings split by environment, a resource app, and pytest.",
    language: "Python",
    runtime: "Python 3.11+",
    bestFor: ["Data-heavy APIs", "Admin-backed services", "Python teams", "Relational data modelling"],
    defaultLayoutId: "api-resource-modules",
    layoutIds: [...API_LAYOUT_IDS],
    featureIds: PYTHON_FEATURES,
    commands: [
      { label: "Create virtual environment", command: "python -m venv .venv" },
      { label: "Install dependencies", command: "pip install -r requirements.txt" },
      { label: "Run migrations", command: "python manage.py migrate" },
      { label: "Start dev server", command: "python manage.py runserver" },
    ],
    envVars: [
      {
        name: "DJANGO_SECRET_KEY",
        example: "replace-with-a-long-random-value",
        description: "Django signing secret.",
        required: true,
      },
      { name: "DJANGO_DEBUG", example: "true", description: "Enable debug mode locally.", required: false },
      {
        name: "DJANGO_ALLOWED_HOSTS",
        example: "localhost,127.0.0.1",
        description: "Comma-separated allowed hosts.",
        required: false,
      },
    ],
  },
];

export const LAYOUTS: readonly LayoutDefinition[] = [
  {
    id: "saas-bento-grid",
    name: "SaaS Bento Grid",
    kind: "ui",
    summary:
      "A conversion-focused SaaS landing page built around an asymmetric bento grid that explains product value in scannable blocks.",
    useCases: ["saas", "landing"],
    stackIds: ["react-vite-tailwind", "nextjs-app-router"],
    sections: [
      {
        id: "navbar",
        title: "Navigation bar",
        role: "Orient visitors and keep the primary call to action visible.",
        blocks: [
          { id: "brand", role: "Logo + wordmark", notes: "Link to the top of the page." },
          { id: "nav-links", role: "Product, Pricing, Docs, FAQ", notes: "Hide behind a mobile menu below 768px." },
          { id: "auth-actions", role: "Log in + primary CTA", notes: "Keep the CTA high contrast." },
        ],
        notes: "Sticky with a subtle bottom border; no layout shift on scroll.",
      },
      {
        id: "hero",
        title: "Hero",
        role: "State the outcome, audience, and next action above the fold.",
        blocks: [
          { id: "eyebrow", role: "Short proof or category label", notes: "Optional." },
          { id: "headline", role: "Outcome-led headline", notes: "One idea, under 12 words." },
          { id: "subcopy", role: "Supporting explanation", notes: "Mention who it is for." },
          { id: "cta-pair", role: "Primary + secondary CTA", notes: "Primary starts signup; secondary opens a demo." },
          { id: "product-visual", role: "Screenshot or abstract UI", notes: "Use real product UI, not stock art." },
        ],
        notes: "Use a 7/5 split on desktop and stack the visual below the copy on mobile.",
      },
      {
        id: "bento-grid",
        title: "Bento value grid",
        role: "Explain the product's main capabilities through varied tile sizes.",
        blocks: [
          { id: "tile-primary", role: "Hero capability (2x2)", notes: "Largest tile, richest visual." },
          { id: "tile-automation", role: "Automation (2x1)", notes: "Animated or step-based visual." },
          { id: "tile-insights", role: "Insights (1x2)", notes: "Chart or metric." },
          { id: "tile-integrations", role: "Integrations (1x1)", notes: "Logo cluster." },
          { id: "tile-security", role: "Security (1x1)", notes: "Trust-focused copy." },
          { id: "tile-collaboration", role: "Collaboration (2x1)", notes: "Avatars or activity feed." },
        ],
        notes: "Desktop 12-column grid with mixed spans; collapse to a single column below 900px.",
      },
      {
        id: "proof",
        title: "Social proof strip",
        role: "Reduce skepticism with credible, non-fabricated proof.",
        blocks: [
          { id: "logos", role: "Customer or integration logos", notes: "Only use logos you have permission to display." },
          { id: "metrics", role: "Three measurable outcomes", notes: "Leave placeholders if real numbers are unavailable." },
        ],
        notes: "Never ship invented customer names or testimonials.",
      },
      {
        id: "pricing",
        title: "Pricing",
        role: "Help visitors choose a plan without leaving the page.",
        blocks: [
          { id: "billing-toggle", role: "Monthly / annual toggle", notes: "Show the discount clearly." },
          { id: "tier-grid", role: "Three plans", notes: "Middle plan should read as recommended." },
          { id: "feature-comparison", role: "Plan comparison", notes: "Link to the full comparison." },
        ],
        notes: "Stack cards on mobile and keep the CTA visible in each card.",
      },
      {
        id: "faq",
        title: "FAQ",
        role: "Answer objections and reduce support load.",
        blocks: [
          { id: "faq-list", role: "Accessible accordion", notes: "Use native details/summary or an ARIA accordion." },
          { id: "support-cta", role: "Contact support", notes: "Link to a real support channel." },
        ],
        notes: "Keep answers short and avoid legal claims that need review.",
      },
      {
        id: "final-cta",
        title: "Final call to action",
        role: "Give ready visitors one clear next step.",
        blocks: [
          { id: "cta-headline", role: "Short reminder of value", notes: "Repeat the primary action verb." },
          { id: "cta-button", role: "Primary CTA", notes: "Same destination as the hero CTA." },
        ],
        notes: "High contrast band with generous vertical space.",
      },
      {
        id: "footer",
        title: "Footer",
        role: "Provide navigation, legal links, and contact details.",
        blocks: [
          { id: "footer-nav", role: "Grouped links", notes: "Product, company, resources, legal." },
          { id: "legal", role: "Privacy, terms, copyright", notes: "Use real policy pages before launch." },
        ],
        notes: "Use a simple four-column layout on desktop and an accordion on mobile.",
      },
    ],
    responsive: {
      mobile: "Single column; hamburger navigation; stacked CTAs; bento tiles in order of importance.",
      tablet: "Two-column bento grid; hero visual below copy; pricing cards in a horizontal scroll or two columns.",
      desktop: "Max-width 1200px container; 7/5 hero split; 12-column bento grid with mixed spans.",
    },
    references: refs("reactDocs", "viteGuide", "tailwindDocs", "shadcnComponents", "responsiveBasics", "ariaPractices"),
  },
  {
    id: "agency-split-hero",
    name: "Agency Split-Hero",
    kind: "ui",
    summary:
      "A bold split-screen landing page that pairs a direct value proposition with a visual portfolio or product panel, followed by proof and services.",
    useCases: ["landing", "saas"],
    stackIds: ["react-vite-tailwind", "nextjs-app-router"],
    sections: [
      {
        id: "navbar",
        title: "Minimal navigation",
        role: "Keep attention on the hero while offering essential routes.",
        blocks: [
          { id: "brand", role: "Wordmark", notes: "Left aligned on desktop." },
          { id: "nav-links", role: "Work, Services, About, Contact", notes: "Collapse into a full-screen menu on mobile." },
          { id: "contact-cta", role: "Start a project", notes: "Use a real contact route." },
        ],
        notes: "Transparent over the hero, solid after scroll.",
      },
      {
        id: "split-hero",
        title: "Split hero",
        role: "Combine a strong statement with a visual that earns trust.",
        blocks: [
          { id: "hero-copy", role: "Headline, subcopy, CTA", notes: "Keep the headline concrete and specific." },
          { id: "hero-visual", role: "Portfolio montage or product panel", notes: "Use real work; label placeholders clearly." },
          { id: "proof-line", role: "Awards, clients, or years", notes: "Only include verifiable claims." },
        ],
        notes: "50/50 desktop split; copy first on mobile, visual second.",
      },
      {
        id: "logo-row",
        title: "Client logo row",
        role: "Establish credibility immediately after the hero.",
        blocks: [{ id: "logos", role: "Monochrome logo strip", notes: "Use approved brand assets." }],
        notes: "Wrap or horizontally scroll on small screens.",
      },
      {
        id: "services",
        title: "Services",
        role: "Explain what the team does and how engagements work.",
        blocks: [
          { id: "service-list", role: "3-5 service cards", notes: "Each card states outcome, deliverables, and typical timeline." },
          { id: "process", role: "Engagement steps", notes: "Discovery, design, build, launch." },
        ],
        notes: "Use a staggered two-column layout to avoid a generic card grid.",
      },
      {
        id: "case-studies",
        title: "Selected work",
        role: "Show evidence through concise case studies.",
        blocks: [
          { id: "case-card", role: "Image + challenge + result", notes: "Repeat two or three times." },
          { id: "case-metric", role: "One measurable outcome", notes: "Use real data or omit." },
        ],
        notes: "Full-width alternating rows on desktop; stacked cards on mobile.",
      },
      {
        id: "testimonial",
        title: "Testimonial",
        role: "Add a human voice to the proof.",
        blocks: [
          { id: "quote", role: "Short client quote", notes: "Never fabricate a quote." },
          { id: "attribution", role: "Name, role, company", notes: "Get permission before publishing." },
        ],
        notes: "Large type, restrained decoration.",
      },
      {
        id: "contact-cta",
        title: "Contact CTA",
        role: "Convert interest into a conversation.",
        blocks: [
          { id: "availability", role: "Current availability", notes: "Keep it current." },
          { id: "contact-form", role: "Name, email, project summary", notes: "Include validation and a privacy note." },
        ],
        notes: "Form stacks cleanly on mobile.",
      },
      {
        id: "footer",
        title: "Footer",
        role: "Close with navigation and contact information.",
        blocks: [
          { id: "contact", role: "Email and location", notes: "Use real contact details." },
          { id: "social", role: "Verified social links", notes: "Omit links you cannot verify." },
        ],
        notes: "Two columns on desktop, stacked on mobile.",
      },
    ],
    responsive: {
      mobile: "Hero stacks copy above visual; nav becomes a full-screen menu; case studies are single-column cards.",
      tablet: "Hero remains stacked; services become a two-column grid; logo row wraps.",
      desktop: "50/50 hero split; alternating full-width case study rows; max-width 1280px.",
    },
    references: refs("reactDocs", "viteGuide", "tailwindDocs", "responsiveBasics", "ariaPractices"),
  },
  {
    id: "dashboard-sidebar-kpi",
    name: "Dashboard Sidebar + KPI",
    kind: "ui",
    summary:
      "An application shell with a persistent sidebar, top bar, KPI cards, charts, and a dense data table for operational dashboards.",
    useCases: ["dashboard", "saas"],
    stackIds: ["react-vite-tailwind", "nextjs-app-router"],
    sections: [
      {
        id: "app-shell",
        title: "Application shell",
        role: "Provide persistent navigation and a predictable content area.",
        blocks: [
          { id: "sidebar", role: "Primary navigation", notes: "Collapsible; remember the user's preference." },
          { id: "topbar", role: "Search, notifications, account menu", notes: "Keep search keyboard-accessible." },
          { id: "content", role: "Scrollable main region", notes: "Use an outlet or route slot." },
        ],
        notes: "Sidebar fixed on desktop; off-canvas drawer with focus trap on mobile.",
      },
      {
        id: "page-header",
        title: "Page header",
        role: "Name the current view and expose primary actions.",
        blocks: [
          { id: "title", role: "Page title + breadcrumb", notes: "One h1 per page." },
          { id: "actions", role: "Date range, filters, export", notes: "Group secondary actions in a menu." },
        ],
        notes: "Wrap actions below the title on narrow screens.",
      },
      {
        id: "kpi-row",
        title: "KPI cards",
        role: "Surface the four most important metrics at a glance.",
        blocks: [
          { id: "kpi-value", role: "Large metric value", notes: "Use tabular numerals." },
          { id: "kpi-delta", role: "Trend vs previous period", notes: "Include direction and time window." },
          { id: "kpi-sparkline", role: "Mini trend chart", notes: "Optional; keep it readable without color." },
        ],
        notes: "One column on mobile, two on tablet, four on desktop.",
      },
      {
        id: "chart-grid",
        title: "Chart grid",
        role: "Show the primary trend and a supporting breakdown.",
        blocks: [
          { id: "primary-chart", role: "Large time-series chart", notes: "Label axes and provide a data table alternative." },
          { id: "secondary-chart", role: "Breakdown or funnel", notes: "Limit to one secondary chart." },
        ],
        notes: "Stack charts on mobile; 2/1 split on desktop.",
      },
      {
        id: "data-table",
        title: "Data table",
        role: "Let operators inspect and act on records.",
        blocks: [
          { id: "filters", role: "Search and filter controls", notes: "Persist filters in the URL." },
          { id: "table", role: "Sortable, paginated table", notes: "Sticky header; keyboard navigation." },
          { id: "row-actions", role: "Row menu", notes: "Destructive actions need confirmation." },
        ],
        notes: "Horizontal scroll with a sticky first column on mobile.",
      },
      {
        id: "activity",
        title: "Activity feed",
        role: "Provide recent context without leaving the dashboard.",
        blocks: [{ id: "activity-list", role: "Timestamped events", notes: "Group by day and virtualize long lists." }],
        notes: "Move below charts on tablet and mobile.",
      },
    ],
    responsive: {
      mobile: "Off-canvas sidebar, one KPI per row, charts stacked, table horizontally scrollable.",
      tablet: "Collapsible icon sidebar, two KPI columns, charts stacked, activity below main content.",
      desktop: "240px sidebar, four KPI columns, 2/1 chart grid, table and activity side by side.",
    },
    references: refs("reactDocs", "shadcnComponents", "shadcnRepo", "tailwindDocs", "ariaPractices", "responsiveBasics"),
  },
  {
    id: "ecommerce-conversion",
    name: "Ecommerce Conversion",
    kind: "ui",
    summary:
      "A product-first storefront structure that moves from category discovery to product detail and checkout with trust signals throughout.",
    useCases: ["ecommerce"],
    stackIds: ["react-vite-tailwind", "nextjs-app-router"],
    sections: [
      {
        id: "announcement",
        title: "Announcement bar",
        role: "Communicate shipping, returns, or a current offer.",
        blocks: [{ id: "offer", role: "Short offer + link", notes: "Dismissible; do not use fake urgency." }],
        notes: "Keep under 40px tall and readable without color.",
      },
      {
        id: "header",
        title: "Storefront header",
        role: "Make search, categories, and cart immediately available.",
        blocks: [
          { id: "brand", role: "Logo", notes: "Link to home." },
          { id: "search", role: "Product search", notes: "Prominent on desktop and mobile." },
          { id: "cart", role: "Cart with item count", notes: "Announce count changes to assistive tech." },
        ],
        notes: "Sticky on product pages; mobile uses a compact two-row header.",
      },
      {
        id: "hero",
        title: "Campaign hero",
        role: "Showcase the season's primary product story.",
        blocks: [
          { id: "campaign-copy", role: "Headline, subcopy, CTA", notes: "One campaign per hero." },
          { id: "campaign-image", role: "Lifestyle or product image", notes: "Provide responsive image sizes." },
        ],
        notes: "Art direction can differ between mobile and desktop via picture sources.",
      },
      {
        id: "categories",
        title: "Category tiles",
        role: "Help shoppers self-select quickly.",
        blocks: [{ id: "category-grid", role: "3-6 category cards", notes: "Use real category imagery and counts." }],
        notes: "Two columns on mobile, three to six on desktop.",
      },
      {
        id: "product-grid",
        title: "Product grid",
        role: "Support browsing with scannable product cards.",
        blocks: [
          { id: "product-card", role: "Image, name, price, rating", notes: "Show sale price without misleading anchors." },
          { id: "quick-add", role: "Variant-aware add to cart", notes: "Open a variant picker when needed." },
          { id: "filters", role: "Category, size, price, color", notes: "Use a drawer on mobile." },
        ],
        notes: "Two columns on mobile, three on tablet, four on desktop.",
      },
      {
        id: "trust",
        title: "Trust and service",
        role: "Answer shipping, returns, and payment questions early.",
        blocks: [
          { id: "shipping", role: "Shipping expectations", notes: "Use real delivery estimates." },
          { id: "returns", role: "Return policy summary", notes: "Link to the full policy." },
          { id: "payments", role: "Accepted payment methods", notes: "Use official payment icons." },
        ],
        notes: "Three compact columns on desktop; stacked list on mobile.",
      },
      {
        id: "reviews",
        title: "Reviews",
        role: "Provide authentic social proof at the product level.",
        blocks: [{ id: "review-list", role: "Rating summary + recent reviews", notes: "Do not invent reviews." }],
        notes: "Show the rating distribution and link to all reviews.",
      },
      {
        id: "newsletter",
        title: "Newsletter",
        role: "Offer a reason to return.",
        blocks: [{ id: "signup", role: "Email field + consent copy", notes: "Include privacy consent and double opt-in." }],
        notes: "Single field on mobile; inline on desktop.",
      },
      {
        id: "footer",
        title: "Footer",
        role: "Expose service, legal, and contact information.",
        blocks: [
          { id: "service-links", role: "Shipping, returns, FAQ, contact", notes: "Use real pages." },
          { id: "legal-links", role: "Privacy, terms, accessibility", notes: "Required before launch." },
        ],
        notes: "Accordion on mobile, four columns on desktop.",
      },
    ],
    responsive: {
      mobile: "Two-column product grid, drawer filters, compact header, sticky add-to-cart on product pages.",
      tablet: "Three-column product grid, visible filters, two-column trust section.",
      desktop: "Four-column product grid, 1280px container, persistent filters and category navigation.",
    },
    references: refs("nextCommerce", "nextDocs", "tailwindDocs", "shadcnComponents", "responsiveBasics", "ariaPractices"),
  },
  {
    id: "docs-three-column",
    name: "Docs Three-Column",
    kind: "ui",
    summary:
      "A documentation layout with global search, a left navigation tree, a readable article column, and an in-page table of contents.",
    useCases: ["docs"],
    stackIds: ["react-vite-tailwind", "nextjs-app-router"],
    sections: [
      {
        id: "header",
        title: "Docs header",
        role: "Provide branding, search, and version context.",
        blocks: [
          { id: "brand", role: "Product docs home", notes: "Link to the docs index." },
          { id: "search", role: "Global docs search", notes: "Keyboard shortcut and result highlighting." },
          { id: "version", role: "Version selector", notes: "Only if multiple versions exist." },
        ],
        notes: "Sticky; search collapses to an icon on mobile.",
      },
      {
        id: "sidebar",
        title: "Left navigation",
        role: "Expose the documentation hierarchy.",
        blocks: [
          { id: "nav-tree", role: "Nested sections and pages", notes: "Highlight the current page and expand ancestors." },
          { id: "nav-filter", role: "Optional quick filter", notes: "Useful above roughly 30 pages." },
        ],
        notes: "Drawer on mobile; fixed 260px column on desktop.",
      },
      {
        id: "article",
        title: "Article",
        role: "Deliver the primary content with strong readability.",
        blocks: [
          { id: "breadcrumb", role: "Section path", notes: "Reflect the nav hierarchy." },
          { id: "content", role: "MDX or Markdown body", notes: "Headings, code blocks, callouts, and tables." },
          { id: "feedback", role: "Was this helpful?", notes: "Store feedback with the page path." },
        ],
        notes: "Limit line length to 65-75 characters; use semantic heading order.",
      },
      {
        id: "toc",
        title: "Table of contents",
        role: "Enable scanning and deep linking.",
        blocks: [{ id: "toc-list", role: "h2/h3 anchors", notes: "Highlight the active section on scroll." }],
        notes: "Hidden below 1200px; optionally available in a mobile sheet.",
      },
      {
        id: "pagination",
        title: "Previous / next",
        role: "Support sequential reading.",
        blocks: [{ id: "page-links", role: "Adjacent page cards", notes: "Use the nav order." }],
        notes: "Stack vertically on mobile.",
      },
      {
        id: "footer",
        title: "Docs footer",
        role: "Provide edit, issue, and legal links.",
        blocks: [
          { id: "edit-link", role: "Edit this page", notes: "Link to the real repository path." },
          { id: "legal", role: "Privacy and terms", notes: "Use real policy pages." },
        ],
        notes: "Compact single row on desktop.",
      },
    ],
    responsive: {
      mobile: "Search icon opens a full-screen search; nav and TOC become sheets; article uses full width.",
      tablet: "Persistent left nav; article full width; TOC hidden behind a button.",
      desktop: "260px nav, fluid article up to 760px, 220px TOC; max-width 1280px.",
    },
    references: refs("docusaurusDocs", "reactDocs", "viteGuide", "tailwindDocs", "ariaPractices"),
  },
  {
    id: "api-resource-modules",
    name: "API Resource Modules",
    kind: "api",
    summary:
      "A backend layout that organizes each domain resource into a module with routes, validation, service logic, and tests, plus shared middleware and health checks.",
    useCases: ["docs", "saas", "dashboard"],
    stackIds: ["express-api", "fastify-api", "django-api"],
    sections: [
      {
        id: "bootstrap",
        title: "Application bootstrap",
        role: "Create the server, register shared plugins, and own the lifecycle.",
        blocks: [
          { id: "entrypoint", role: "Server entry", notes: "No business logic in the entry file." },
          { id: "config", role: "Environment config", notes: "Validate env values at startup." },
          { id: "graceful-shutdown", role: "Signal handling", notes: "Close connections on SIGTERM/SIGINT." },
        ],
        notes: "One bootstrap path for local, test, and production.",
      },
      {
        id: "resource-modules",
        title: "Resource modules",
        role: "Keep domain code discoverable and independently testable.",
        blocks: [
          { id: "routes", role: "HTTP routing", notes: "Thin handlers; map requests to services." },
          { id: "schemas", role: "Input/output validation", notes: "Validate at the boundary." },
          { id: "service", role: "Business logic", notes: "No framework types in the service layer." },
          { id: "repository", role: "Persistence boundary", notes: "Swap the storage implementation without touching routes." },
        ],
        notes: "Use one folder per resource; avoid a global controllers/services dump.",
      },
      {
        id: "middleware",
        title: "Shared middleware",
        role: "Apply cross-cutting concerns consistently.",
        blocks: [
          { id: "request-id", role: "Correlation ID", notes: "Return it in responses and logs." },
          { id: "validation", role: "Schema validation", notes: "Return 422 or 400 with field details." },
          { id: "errors", role: "Error envelope", notes: "Never leak stack traces in production." },
          { id: "cors", role: "CORS policy", notes: "Allowlist origins from config." },
        ],
        notes: "Order matters: request ID, logging, CORS, body parsing, routes, error handler.",
      },
      {
        id: "health",
        title: "Health and readiness",
        role: "Support local checks and deployment probes.",
        blocks: [
          { id: "healthz", role: "Liveness endpoint", notes: "Fast, no external dependencies." },
          { id: "readyz", role: "Readiness endpoint", notes: "Check required dependencies." },
        ],
        notes: "Keep health responses free of secrets.",
      },
      {
        id: "tests",
        title: "Tests",
        role: "Cover the contract and the critical service path.",
        blocks: [
          { id: "route-tests", role: "HTTP contract tests", notes: "Status codes, validation errors, response shape." },
          { id: "service-tests", role: "Domain unit tests", notes: "Mock repositories, not the framework." },
        ],
        notes: "Tests must not depend on a live database unless explicitly marked integration.",
      },
      {
        id: "docs",
        title: "API documentation",
        role: "Describe the contract once and keep examples current.",
        blocks: [
          { id: "openapi", role: "OpenAPI document", notes: "Generate from schemas when possible." },
          { id: "error-catalog", role: "Error codes and envelopes", notes: "Document every public error code." },
        ],
        notes: "Keep docs next to the resource modules.",
      },
    ],
    responsive: {
      mobile: "Not applicable: server-side API. Keep JSON envelopes and error shapes stable for all clients.",
      tablet: "Not applicable: server-side API. Verify pagination and payload sizes for mobile clients.",
      desktop: "Not applicable: server-side API. Target predictable latency and documented rate limits.",
    },
    references: [],
  },
  {
    id: "api-docs-first",
    name: "API Docs-First",
    kind: "api",
    summary:
      "A backend structure where the OpenAPI contract, authentication model, error catalogue, and runnable examples are defined before implementation.",
    useCases: ["docs", "saas"],
    stackIds: ["express-api", "fastify-api", "django-api"],
    sections: [
      {
        id: "overview",
        title: "API overview",
        role: "Explain purpose, base URL, versioning, and compatibility policy.",
        blocks: [
          { id: "introduction", role: "What the API does", notes: "Include a minimal quickstart." },
          { id: "versioning", role: "Version and deprecation policy", notes: "State how breaking changes are announced." },
        ],
        notes: "Put the contract in version control with the code.",
      },
      {
        id: "auth",
        title: "Authentication",
        role: "Make the security model unambiguous.",
        blocks: [
          { id: "scheme", role: "Auth scheme", notes: "Bearer token, API key, or OAuth2 scopes." },
          { id: "errors", role: "401/403 behaviour", notes: "Do not reveal whether a resource exists." },
        ],
        notes: "Provide a safe sandbox key path; never publish production secrets.",
      },
      {
        id: "endpoints",
        title: "Endpoint reference",
        role: "Document each route with request and response examples.",
        blocks: [
          { id: "parameters", role: "Path/query/body parameters", notes: "Mark required fields and constraints." },
          { id: "responses", role: "Success and error responses", notes: "Use realistic example values." },
          { id: "pagination", role: "Pagination contract", notes: "Cursor or page-based; be consistent." },
        ],
        notes: "Generate from OpenAPI where possible; review generated prose.",
      },
      {
        id: "schemas",
        title: "Schemas",
        role: "Define reusable objects and enums.",
        blocks: [{ id: "components", role: "OpenAPI components", notes: "Reuse schemas across endpoints." }],
        notes: "Keep naming consistent across API, SDK, and docs.",
      },
      {
        id: "errors",
        title: "Error catalogue",
        role: "Give clients a stable way to handle failures.",
        blocks: [
          { id: "envelope", role: "Standard error shape", notes: "code, message, details, requestId." },
          { id: "codes", role: "Error code table", notes: "Document retryability for each code." },
        ],
        notes: "Never expose internal exception names.",
      },
      {
        id: "examples",
        title: "Examples",
        role: "Show complete copy-pasteable requests.",
        blocks: [
          { id: "curl", role: "cURL quickstart", notes: "Use placeholder tokens, not real ones." },
          { id: "sdk", role: "Typed client example", notes: "Only if an SDK exists." },
        ],
        notes: "Test examples in CI where feasible.",
      },
      {
        id: "changelog",
        title: "Changelog",
        role: "Track additive and breaking changes.",
        blocks: [{ id: "releases", role: "Dated entries", notes: "Link to migration notes for breaking changes." }],
        notes: "Keep the newest entry first.",
      },
    ],
    responsive: {
      mobile: "Not applicable: server-side API. Provide copyable examples that work on mobile docs readers.",
      tablet: "Not applicable: server-side API. Ensure generated HTML docs are responsive.",
      desktop: "Not applicable: server-side API. Render OpenAPI docs in a readable two-column layout.",
    },
    references: [],
  },
];

const stackById = new Map(STACKS.map((stack) => [stack.id, stack]));
const layoutById = new Map(LAYOUTS.map((layout) => [layout.id, layout]));

export function getStackById(stackId: string): StackDefinition | undefined {
  return stackById.get(stackId);
}

export function getLayoutById(layoutId: string): LayoutDefinition | undefined {
  return layoutById.get(layoutId);
}

export function layoutsForStack(stackId: string): LayoutDefinition[] {
  return LAYOUTS.filter((layout) => layout.stackIds.includes(stackId));
}

export function layoutIdsForStack(stackId: string): string[] {
  return layoutsForStack(stackId).map((layout) => layout.id);
}

export function stackIdsForLayout(layoutId: string): string[] {
  return getLayoutById(layoutId)?.stackIds ?? [];
}

export function featureDefinitionsForStack(stackId: string): FeatureDefinition[] {
  const stack = getStackById(stackId);
  if (!stack) return [];
  return stack.featureIds.map((featureId) => FEATURE_DEFINITIONS[featureId]);
}

export function stacksInCategory(category: StackCategory | "all"): StackDefinition[] {
  return category === "all" ? [...STACKS] : STACKS.filter((stack) => stack.category === category);
}

/** Add stack-specific official references for API layouts at response time. */
export function referencesForLayout(layout: LayoutDefinition, stack: StackDefinition): LayoutReference[] {
  if (layout.references.length > 0) {
    return layout.references.map((reference) => ({ ...reference }));
  }

  switch (stack.id) {
    case "express-api":
      return refs("expressDocs", "expressRepo", "openApiSpec", "vitestGuide", "dockerDocs");
    case "fastify-api":
      return refs("fastifyDocs", "fastifyRepo", "openApiSpec", "vitestGuide", "dockerDocs");
    case "django-api":
      return refs("djangoDocs", "djangoRepo", "drfDocs", "openApiSpec", "pytestDocs", "dockerDocs");
    default:
      return [];
  }
}

/** Layouts compatible with a stack, optionally filtered by use case. */
export function inspirationsFor(
  stackId: string,
  useCase?: UseCase,
): { layouts: LayoutDefinition[]; availableUseCases: UseCase[]; warning?: string } {
  const compatible = layoutsForStack(stackId);
  const availableUseCases = [...new Set(compatible.flatMap((layout) => layout.useCases))];

  if (!useCase) {
    return { layouts: compatible, availableUseCases };
  }

  const filtered = compatible.filter((layout) => layout.useCases.includes(useCase));
  if (filtered.length > 0) {
    return { layouts: filtered, availableUseCases };
  }

  return {
    layouts: compatible,
    availableUseCases,
    warning: `No ${stackId} layout is tagged for "${useCase}". Showing all ${compatible.length} compatible layout(s) instead. Ask the user to pick one of these, or choose a different stack.`,
  };
}
