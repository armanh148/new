import type { LayoutDefinition } from "../registry/stacksAndLayouts.js";

/**
 * Build a layout-specific React component. It intentionally contains no
 * external images or links so generated projects never ship dead URLs.
 */
export function renderUiBlueprint(layout: LayoutDefinition): string {
  switch (layout.id) {
    case "saas-bento-grid":
      return saasBentoGrid();
    case "agency-split-hero":
      return agencySplitHero();
    case "dashboard-sidebar-kpi":
      return dashboardSidebarKpi();
    case "ecommerce-conversion":
      return ecommerceConversion();
    case "docs-three-column":
      return docsThreeColumn();
    default:
      return genericBlueprint(layout);
  }
}

function saasBentoGrid(): string {
  return `const tiles = [
  {
    title: "Automate the busywork",
    copy: "Describe an outcome once and let the workflow run. Replace this copy with your product's core capability.",
    className: "md:col-span-2 md:row-span-2 bg-gradient-to-br from-cyan-400/20 via-slate-900 to-slate-900",
  },
  {
    title: "See every signal",
    copy: "A single view for the metrics that matter.",
    className: "md:col-span-2 border-white/10 bg-slate-900",
  },
  {
    title: "Connect your tools",
    copy: "Bring your existing stack with you.",
    className: "border-white/10 bg-slate-900",
  },
  {
    title: "Secure by default",
    copy: "Scoped access and an audit trail.",
    className: "border-white/10 bg-slate-900",
  },
  {
    title: "Built for teams",
    copy: "Comments, roles, and shared context.",
    className: "md:col-span-2 border-white/10 bg-slate-900",
  },
];

const plans = [
  {
    name: "Starter",
    price: "$0",
    description: "For trying the workflow.",
    features: ["One workspace", "Core features", "Community support"],
    highlight: false,
  },
  {
    name: "Growth",
    price: "$29",
    description: "For small teams shipping every week.",
    features: ["Unlimited projects", "Priority support", "Advanced permissions"],
    highlight: true,
  },
  {
    name: "Scale",
    price: "Custom",
    description: "For larger organizations.",
    features: ["SSO", "Audit log", "Dedicated onboarding"],
    highlight: false,
  },
];

const faqs = [
  {
    question: "Can I change plans later?",
    answer: "Yes. Replace this answer with your real billing policy.",
  },
  {
    question: "Is there a free trial?",
    answer: "Describe your trial or free tier here.",
  },
  {
    question: "How does onboarding work?",
    answer: "Explain the first-run experience and available support.",
  },
];

export default function Blueprint() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#top" className="text-lg font-semibold tracking-tight">
            Northstar
          </a>
          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex" aria-label="Primary">
            <a href="#product" className="hover:text-white">Product</a>
            <a href="#pricing" className="hover:text-white">Pricing</a>
            <a href="#faq" className="hover:text-white">FAQ</a>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <a href="#faq" className="text-sm text-slate-300 hover:text-white">Log in</a>
            <a href="#pricing" className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950">
              Start free
            </a>
          </div>
          <details className="relative md:hidden">
            <summary className="cursor-pointer list-none rounded-full border border-white/15 px-3 py-1.5 text-sm">
              Menu
            </summary>
            <div className="absolute right-0 mt-3 flex w-48 flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900 p-4 text-sm shadow-xl">
              <a href="#product">Product</a>
              <a href="#pricing">Pricing</a>
              <a href="#faq">FAQ</a>
              <a href="#pricing" className="font-semibold text-cyan-300">Start free</a>
            </div>
          </details>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-[7fr_5fr] lg:items-center">
            <div>
              <p className="mb-5 inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-cyan-300">
                Replace with your category
              </p>
              <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
                The calm way to run your most important work.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
                Replace this paragraph with the concrete outcome your product delivers, who it is for, and why it is different.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#pricing" className="rounded-full bg-cyan-400 px-6 py-3 text-center font-semibold text-slate-950">
                  Start free
                </a>
                <a href="#product" className="rounded-full border border-white/15 px-6 py-3 text-center font-semibold text-white">
                  See how it works
                </a>
              </div>
              <p className="mt-5 text-sm text-slate-400">
                Add verified proof here: customer count, outcome metric, or launch badge.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-cyan-400/20 via-slate-900 to-indigo-500/20 p-4 shadow-2xl">
              <div className="rounded-2xl border border-white/10 bg-slate-950/80 p-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Workspace</p>
                    <p className="mt-1 font-medium">Product overview</p>
                  </div>
                  <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">Live</span>
                </div>
                <div className="grid grid-cols-2 gap-3 py-5">
                  <div className="rounded-xl bg-white/5 p-4">
                    <p className="text-xs text-slate-400">Open work</p>
                    <p className="mt-2 text-2xl font-semibold">24</p>
                  </div>
                  <div className="rounded-xl bg-white/5 p-4">
                    <p className="text-xs text-slate-400">Cycle time</p>
                    <p className="mt-2 text-2xl font-semibold">2.4d</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {[70, 45, 88, 60].map((width, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <span className="w-16 text-xs text-slate-500">Item {index + 1}</span>
                      <div className="h-2 flex-1 rounded-full bg-white/10">
                        <div className="h-2 rounded-full bg-cyan-400" style={{ width: width + "%" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="product" className="border-y border-white/10 bg-white/[0.02]">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="max-w-2xl">
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-cyan-300">Capabilities</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                One surface, fewer handoffs.
              </h2>
              <p className="mt-4 text-slate-400">
                Use the bento grid to explain the product in five scannable ideas. Keep each tile focused on one outcome.
              </p>
            </div>
            <div className="mt-10 grid auto-rows-[minmax(150px,auto)] gap-4 md:grid-cols-4">
              {tiles.map((tile) => (
                <article key={tile.title} className={"rounded-3xl border p-6 " + tile.className}>
                  <h3 className="text-lg font-semibold">{tile.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{tile.copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-14">
          <p className="text-center text-xs uppercase tracking-[0.2em] text-slate-500">
            Add customer logos you have permission to display
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {["Customer logo", "Customer logo", "Customer logo", "Customer logo"].map((label, index) => (
              <div key={index} className="rounded-xl border border-dashed border-white/15 px-4 py-5 text-center text-sm text-slate-500">
                {label}
              </div>
            ))}
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
          <div className="text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Simple pricing</h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-400">
              Replace these plans with your real pricing. Keep the middle plan visually recommended.
            </p>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={
                  "rounded-3xl border p-7 " +
                  (plan.highlight
                    ? "border-cyan-400/60 bg-cyan-400/[0.07] shadow-2xl shadow-cyan-950/40"
                    : "border-white/10 bg-slate-900/70")
                }
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{plan.name}</h3>
                  {plan.highlight ? (
                    <span className="rounded-full bg-cyan-400 px-2.5 py-1 text-xs font-semibold text-slate-950">Popular</span>
                  ) : null}
                </div>
                <p className="mt-6 text-4xl font-semibold">{plan.price}</p>
                <p className="mt-2 text-sm text-slate-400">{plan.description}</p>
                <ul className="mt-6 space-y-3 text-sm text-slate-300">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <span aria-hidden="true" className="text-cyan-300">+</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <a
                  href="#faq"
                  className={
                    "mt-8 block rounded-full px-5 py-3 text-center text-sm font-semibold " +
                    (plan.highlight ? "bg-cyan-400 text-slate-950" : "border border-white/15 text-white")
                  }
                >
                  Choose {plan.name}
                </a>
              </article>
            ))}
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-3xl px-6 py-20">
          <h2 className="text-3xl font-semibold tracking-tight">Questions, answered</h2>
          <div className="mt-8 space-y-3">
            {faqs.map((faq) => (
              <details key={faq.question} className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <summary className="cursor-pointer list-none font-medium">{faq.question}</summary>
                <p className="mt-3 text-sm leading-6 text-slate-400">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="rounded-3xl border border-cyan-400/30 bg-gradient-to-r from-cyan-400/15 to-indigo-500/15 px-8 py-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Ready to replace this headline?</h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-300">
              Repeat the primary action here. Keep the destination identical to the hero call to action.
            </p>
            <a href="#pricing" className="mt-7 inline-block rounded-full bg-cyan-400 px-7 py-3 font-semibold text-slate-950">
              Start free
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-semibold">Northstar</p>
            <p className="mt-3 max-w-xs text-sm text-slate-400">
              Replace with a one-line company description.
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-200">Product</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><a href="#product">Features</a></li>
              <li><a href="#pricing">Pricing</a></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-200">Company</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><a href="#faq">Support</a></li>
              <li><a href="#top">Back to top</a></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-200">Legal</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>Add your privacy policy</li>
              <li>Add your terms of service</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 px-6 py-5 text-center text-xs text-slate-500">
          2026 Your company. Replace placeholder content before launch.
        </div>
      </footer>
    </div>
  );
}
`;
}

function agencySplitHero(): string {
  return `const services = [
  {
    title: "Brand systems",
    copy: "Positioning, identity, and the practical guidelines a team can actually use.",
  },
  {
    title: "Product design",
    copy: "Research, flows, interfaces, and prototypes that connect to engineering reality.",
  },
  {
    title: "Build and launch",
    copy: "A focused delivery team for the first release and the iterations after it.",
  },
];

const work = [
  {
    name: "Project one",
    result: "Replace with one verified outcome.",
    detail: "Two sentences on the challenge and what your team changed.",
  },
  {
    name: "Project two",
    result: "Replace with one verified outcome.",
    detail: "Keep the case study short. Link to the full story when it exists.",
  },
];

export default function Blueprint() {
  return (
    <div className="min-h-screen bg-[#f4f0e8] text-stone-950">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <a href="#top" className="text-lg font-semibold uppercase tracking-[0.2em]">Studio</a>
        <nav className="hidden items-center gap-8 text-sm md:flex" aria-label="Primary">
          <a href="#work">Work</a>
          <a href="#services">Services</a>
          <a href="#contact">About</a>
        </nav>
        <a href="#contact" className="hidden rounded-full bg-stone-950 px-5 py-2.5 text-sm font-medium text-white md:inline-block">
          Start a project
        </a>
        <details className="relative md:hidden">
          <summary className="cursor-pointer list-none rounded-full border border-stone-950/20 px-3 py-1.5 text-sm">Menu</summary>
          <div className="absolute right-0 z-20 mt-3 flex w-44 flex-col gap-3 rounded-2xl bg-white p-4 text-sm shadow-xl">
            <a href="#work">Work</a>
            <a href="#services">Services</a>
            <a href="#contact">Contact</a>
          </div>
        </details>
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-7xl gap-10 px-6 pb-16 pt-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pb-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-700">Independent design studio</p>
            <h1 className="mt-6 max-w-2xl text-6xl font-medium leading-[0.95] tracking-[-0.04em] sm:text-7xl">
              Make the next version unmistakably yours.
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-stone-600">
              Replace this with a sharp statement of who you help, what you make, and the change you create.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#contact" className="rounded-full bg-stone-950 px-6 py-3 text-center font-medium text-white">
                Start a project
              </a>
              <a href="#work" className="rounded-full border border-stone-950/25 px-6 py-3 text-center font-medium">
                See selected work
              </a>
            </div>
            <p className="mt-6 text-sm text-stone-500">Add awards, client names, or years of experience only if verified.</p>
          </div>

          <div className="relative">
            <div className="aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-orange-200 via-amber-100 to-stone-300 p-5">
              <div className="flex h-full flex-col justify-between rounded-[1.8rem] border border-white/60 bg-white/50 p-6 backdrop-blur">
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-stone-600">
                  <span>Selected work</span>
                  <span>2026</span>
                </div>
                <div className="space-y-4">
                  <div className="h-32 rounded-2xl bg-stone-950/90" />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-20 rounded-2xl bg-orange-500/80" />
                    <div className="h-20 rounded-2xl bg-white/80" />
                  </div>
                  <p className="text-sm text-stone-700">Replace these shapes with a real project image or product panel.</p>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-5 hidden rounded-2xl bg-stone-950 px-5 py-4 text-white sm:block">
              <p className="text-xs uppercase tracking-[0.2em] text-stone-400">Add a proof point</p>
              <p className="mt-1 text-lg font-medium">Real metric or award</p>
            </div>
          </div>
        </section>

        <section className="border-y border-stone-950/10 bg-white/40">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-6 py-8 sm:grid-cols-4">
            {["Client logo", "Client logo", "Client logo", "Client logo"].map((label, index) => (
              <div key={index} className="rounded-xl border border-dashed border-stone-950/15 px-4 py-5 text-center text-xs uppercase tracking-[0.2em] text-stone-400">
                {label}
              </div>
            ))}
          </div>
        </section>

        <section id="services" className="mx-auto max-w-7xl px-6 py-20">
          <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-700">Services</p>
              <h2 className="mt-4 text-4xl font-medium tracking-tight">A small team, close to the work.</h2>
            </div>
            <div className="divide-y divide-stone-950/10 border-y border-stone-950/10">
              {services.map((service, index) => (
                <article key={service.title} className="grid gap-4 py-7 sm:grid-cols-[3rem_1fr]">
                  <p className="text-sm text-stone-400">0{index + 1}</p>
                  <div>
                    <h3 className="text-xl font-medium">{service.title}</h3>
                    <p className="mt-2 max-w-xl leading-7 text-stone-600">{service.copy}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="work" className="bg-stone-950 py-20 text-stone-100">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-400">Selected work</p>
                <h2 className="mt-4 text-4xl font-medium tracking-tight">Evidence over adjectives.</h2>
              </div>
              <p className="max-w-sm text-sm leading-6 text-stone-400">
                Use real case studies with permission. If a result is not measured, describe the work instead of inventing a number.
              </p>
            </div>
            <div className="mt-12 grid gap-8 lg:grid-cols-2">
              {work.map((project, index) => (
                <article key={project.name} className="group">
                  <div className={"aspect-[16/10] rounded-3xl " + (index === 0 ? "bg-gradient-to-br from-orange-500 to-amber-200" : "bg-gradient-to-br from-stone-700 to-stone-500")} />
                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-medium">{project.name}</h3>
                      <p className="mt-2 max-w-md text-sm leading-6 text-stone-400">{project.detail}</p>
                    </div>
                    <p className="max-w-[10rem] text-right text-sm text-orange-300">{project.result}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-6 py-20 text-center">
          <p className="text-5xl leading-tight tracking-tight sm:text-6xl">
            &ldquo;Replace this with a real client quote. Never publish a testimonial you cannot verify.&rdquo;
          </p>
          <p className="mt-6 text-sm text-stone-500">Client name, role, company</p>
        </section>

        <section id="contact" className="mx-auto max-w-7xl px-6 pb-20">
          <div className="grid gap-10 rounded-[2.5rem] bg-white p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-700">Contact</p>
              <h2 className="mt-4 text-4xl font-medium tracking-tight">Tell us what you are building.</h2>
              <p className="mt-4 max-w-md leading-7 text-stone-600">
                Add current availability, a real email address, and the type of engagements you accept.
              </p>
              <dl className="mt-8 space-y-3 text-sm">
                <div>
                  <dt className="text-stone-400">Email</dt>
                  <dd className="mt-1 font-medium">hello@example.com</dd>
                </div>
                <div>
                  <dt className="text-stone-400">Location</dt>
                  <dd className="mt-1 font-medium">Add your city and time zone</dd>
                </div>
              </dl>
            </div>
            <form className="space-y-4" aria-label="Project enquiry">
              <label className="block text-sm font-medium">
                Name
                <input className="mt-2 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 outline-none focus:border-stone-950" name="name" autoComplete="name" />
              </label>
              <label className="block text-sm font-medium">
                Email
                <input className="mt-2 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 outline-none focus:border-stone-950" name="email" type="email" autoComplete="email" />
              </label>
              <label className="block text-sm font-medium">
                Project summary
                <textarea className="mt-2 min-h-32 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 outline-none focus:border-stone-950" name="summary" />
              </label>
              <button className="w-full rounded-full bg-stone-950 px-6 py-3 font-medium text-white" type="button">
                Send enquiry
              </button>
              <p className="text-xs text-stone-500">
                Wire this button to your real form endpoint. Add consent and privacy copy before launch.
              </p>
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-950/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>2026 Studio. Replace placeholder content before launch.</p>
          <div className="flex gap-5">
            <a href="#top">Back to top</a>
            <span>Add privacy policy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
`;
}

function dashboardSidebarKpi(): string {
  return `const navigation = [
  { label: "Overview", active: true },
  { label: "Customers", active: false },
  { label: "Projects", active: false },
  { label: "Reports", active: false },
  { label: "Settings", active: false },
];

const kpis = [
  { label: "Revenue", value: "$48,200", delta: "+12.4%", note: "vs previous 30 days" },
  { label: "Active accounts", value: "1,284", delta: "+4.1%", note: "vs previous 30 days" },
  { label: "Conversion", value: "3.8%", delta: "+0.6pt", note: "vs previous 30 days" },
  { label: "Churn", value: "1.2%", delta: "-0.3pt", note: "lower is better" },
];

const chart = [38, 52, 44, 68, 60, 76, 72, 88, 81, 94, 86, 98];

const rows = [
  { name: "Acme Co.", plan: "Growth", status: "Active", mrr: "$290" },
  { name: "Northwind", plan: "Scale", status: "Active", mrr: "$1,200" },
  { name: "Contoso", plan: "Starter", status: "Trial", mrr: "$0" },
  { name: "Globex", plan: "Growth", status: "Past due", mrr: "$290" },
  { name: "Initech", plan: "Scale", status: "Active", mrr: "$1,200" },
];

export default function Blueprint() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <div className="flex min-h-screen">
        <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-5 lg:flex" aria-label="Sidebar">
          <a href="#overview" className="px-3 text-lg font-semibold tracking-tight">Atlas</a>
          <nav className="mt-8 space-y-1">
            {navigation.map((item) => (
              <a
                key={item.label}
                href="#overview"
                className={
                  "block rounded-lg px-3 py-2 text-sm font-medium " +
                  (item.active ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-100")
                }
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-auto rounded-xl bg-slate-100 p-4">
            <p className="text-xs font-medium uppercase tracking-[0.15em] text-slate-500">Demo data</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Replace with your API. Do not ship seeded production data.</p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex items-center gap-3">
              <details className="relative lg:hidden">
                <summary className="cursor-pointer list-none rounded-lg border border-slate-300 px-3 py-1.5 text-sm">Menu</summary>
                <div className="absolute left-0 mt-2 flex w-48 flex-col gap-1 rounded-xl border border-slate-200 bg-white p-2 text-sm shadow-xl">
                  {navigation.map((item) => (
                    <a key={item.label} href="#overview" className="rounded-lg px-3 py-2 hover:bg-slate-100">{item.label}</a>
                  ))}
                </div>
              </details>
              <label className="hidden items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 sm:flex">
                <span className="text-xs text-slate-400">Search</span>
                <input className="w-44 bg-transparent text-sm outline-none" placeholder="Search customers" aria-label="Search customers" />
              </label>
            </div>
            <div className="flex items-center gap-3">
              <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" type="button">Export</button>
              <div className="grid h-8 w-8 place-items-center rounded-full bg-slate-950 text-xs font-semibold text-white">JD</div>
            </div>
          </header>

          <main id="overview" className="p-4 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Overview</p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight">Business health</h1>
              </div>
              <div className="flex gap-2">
                <button className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm" type="button">Last 30 days</button>
                <button className="rounded-lg bg-slate-950 px-3 py-1.5 text-sm text-white" type="button">New report</button>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {kpis.map((kpi) => (
                <article key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-slate-500">{kpi.label}</p>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">{kpi.delta}</span>
                  </div>
                  <p className="mt-4 text-3xl font-semibold tabular-nums">{kpi.value}</p>
                  <p className="mt-1 text-xs text-slate-400">{kpi.note}</p>
                </article>
              ))}
            </div>

            <div className="mt-4 grid gap-4 xl:grid-cols-3">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold">Recurring revenue</h2>
                    <p className="mt-1 text-xs text-slate-500">Demo dataset. Replace with your time series.</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">Monthly</span>
                </div>
                <div className="mt-8 flex h-52 items-end gap-2" role="img" aria-label="Demo revenue chart">
                  {chart.map((height, index) => (
                    <div key={index} className="flex-1 rounded-t bg-slate-900/80" style={{ height: height + "%" }} />
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="font-semibold">Plan mix</h2>
                <p className="mt-1 text-xs text-slate-500">Demo distribution.</p>
                <div className="mt-7 space-y-5">
                  {[
                    { label: "Growth", value: 52 },
                    { label: "Scale", value: 31 },
                    { label: "Starter", value: 17 },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-sm">
                        <span>{item.label}</span>
                        <span className="text-slate-500">{item.value}%</span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-slate-100">
                        <div className="h-2 rounded-full bg-slate-900" style={{ width: item.value + "%" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="mt-4 grid gap-4 xl:grid-cols-3">
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white xl:col-span-2">
                <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-semibold">Accounts</h2>
                    <p className="mt-1 text-xs text-slate-500">Sortable table placeholder.</p>
                  </div>
                  <div className="flex gap-2">
                    <input className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none" placeholder="Filter" aria-label="Filter accounts" />
                    <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" type="button">Filter</button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-medium">Account</th>
                        <th className="px-5 py-3 font-medium">Plan</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 text-right font-medium">MRR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rows.map((row) => (
                        <tr key={row.name} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-medium">{row.name}</td>
                          <td className="px-5 py-3 text-slate-600">{row.plan}</td>
                          <td className="px-5 py-3">
                            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700">{row.status}</span>
                          </td>
                          <td className="px-5 py-3 text-right tabular-nums">{row.mrr}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="font-semibold">Recent activity</h2>
                <ol className="mt-5 space-y-5">
                  {[
                    "New account created",
                    "Invoice paid",
                    "Plan upgraded",
                    "Trial started",
                  ].map((activity, index) => (
                    <li key={activity} className="flex gap-3">
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-slate-900" />
                      <div>
                        <p className="text-sm font-medium">{activity}</p>
                        <p className="mt-1 text-xs text-slate-500">{index + 1} hour ago placeholder</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
`;
}

function ecommerceConversion(): string {
  return `const categories = [
  { name: "New arrivals", accent: "from-orange-200 to-amber-50" },
  { name: "Everyday", accent: "from-sky-200 to-cyan-50" },
  { name: "Limited", accent: "from-rose-200 to-pink-50" },
];

const products = [
  { name: "Product one", price: "$48", detail: "Demo product", accent: "from-stone-200 to-stone-100" },
  { name: "Product two", price: "$64", detail: "Demo product", accent: "from-amber-200 to-orange-100" },
  { name: "Product three", price: "$36", detail: "Demo product", accent: "from-sky-200 to-cyan-100" },
  { name: "Product four", price: "$72", detail: "Demo product", accent: "from-rose-200 to-pink-100" },
  { name: "Product five", price: "$52", detail: "Demo product", accent: "from-emerald-200 to-lime-100" },
  { name: "Product six", price: "$88", detail: "Demo product", accent: "from-violet-200 to-purple-100" },
  { name: "Product seven", price: "$42", detail: "Demo product", accent: "from-stone-300 to-stone-100" },
  { name: "Product eight", price: "$58", detail: "Demo product", accent: "from-orange-200 to-yellow-100" },
];

export default function Blueprint() {
  return (
    <div className="min-h-screen bg-[#faf8f4] text-stone-950">
      <div className="bg-stone-950 px-4 py-2 text-center text-xs text-white">
        Free shipping over $75. Replace with your real offer.
      </div>

      <header className="sticky top-0 z-20 border-b border-stone-200 bg-[#faf8f4]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4 sm:px-6">
          <a href="#top" className="shrink-0 text-xl font-semibold tracking-tight">FORM</a>
          <nav className="hidden gap-5 text-sm text-stone-600 md:flex" aria-label="Primary">
            <a href="#categories">Shop</a>
            <a href="#products">New arrivals</a>
            <a href="#reviews">Reviews</a>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <label className="hidden items-center rounded-full border border-stone-300 bg-white px-4 py-2 sm:flex">
              <span className="sr-only">Search products</span>
              <input className="w-40 bg-transparent text-sm outline-none" placeholder="Search" />
            </label>
            <button className="rounded-full border border-stone-300 px-4 py-2 text-sm" type="button">Cart 0</button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-7xl gap-3 px-4 py-6 sm:px-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="flex min-h-[28rem] flex-col justify-end rounded-[2rem] bg-gradient-to-br from-orange-300 via-amber-100 to-stone-200 p-8 sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-stone-700">Seasonal edit</p>
            <h1 className="mt-4 max-w-xl text-5xl font-medium leading-[1.02] tracking-tight sm:text-6xl">
              Objects for slower mornings.
            </h1>
            <p className="mt-5 max-w-md leading-7 text-stone-700">
              Replace with the campaign story and a real product benefit. Keep one message per hero.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#products" className="rounded-full bg-stone-950 px-6 py-3 text-sm font-medium text-white">Shop the edit</a>
              <a href="#categories" className="rounded-full border border-stone-950/25 px-6 py-3 text-sm font-medium">Browse categories</a>
            </div>
          </div>
          <div className="grid min-h-64 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-[2rem] bg-gradient-to-br from-rose-200 to-pink-100 p-7">
              <p className="text-xs uppercase tracking-[0.2em] text-stone-600">Featured</p>
              <p className="mt-3 text-2xl font-medium">The daily carry</p>
              <p className="mt-2 text-sm text-stone-600">Swap in a product image.</p>
            </div>
            <div className="rounded-[2rem] bg-gradient-to-br from-sky-200 to-cyan-100 p-7">
              <p className="text-xs uppercase tracking-[0.2em] text-stone-600">Just in</p>
              <p className="mt-3 text-2xl font-medium">Small-batch goods</p>
              <p className="mt-2 text-sm text-stone-600">Swap in a product image.</p>
            </div>
          </div>
        </section>

        <section id="categories" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">Shop by category</p>
              <h2 className="mt-3 text-3xl font-medium tracking-tight">Start somewhere good.</h2>
            </div>
            <a href="#products" className="hidden text-sm underline underline-offset-4 sm:block">View all</a>
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {categories.map((category) => (
              <a key={category.name} href="#products" className={"rounded-3xl bg-gradient-to-br p-7 " + category.accent}>
                <p className="text-lg font-medium">{category.name}</p>
                <p className="mt-12 text-sm text-stone-600">Replace with category count</p>
              </a>
            ))}
          </div>
        </section>

        <section id="products" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">All products</p>
              <h2 className="mt-3 text-3xl font-medium tracking-tight">The full collection.</h2>
            </div>
            <div className="flex gap-2">
              <button className="rounded-full border border-stone-300 px-4 py-2 text-sm" type="button">Filter</button>
              <button className="rounded-full border border-stone-300 px-4 py-2 text-sm" type="button">Sort</button>
            </div>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-4">
            {products.map((product) => (
              <article key={product.name} className="group">
                <div className={"relative aspect-[4/5] overflow-hidden rounded-2xl bg-gradient-to-br " + product.accent}>
                  <span className="absolute left-3 top-3 rounded-full bg-white/80 px-2 py-1 text-[10px] uppercase tracking-wide text-stone-600">
                    Demo
                  </span>
                </div>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-medium">{product.name}</h3>
                    <p className="mt-1 text-xs text-stone-500">{product.detail}</p>
                  </div>
                  <p className="text-sm tabular-nums">{product.price}</p>
                </div>
                <button className="mt-3 w-full rounded-full border border-stone-300 py-2 text-xs font-medium group-hover:bg-stone-950 group-hover:text-white" type="button">
                  Add to cart
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-stone-200 bg-white/60">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
            {[
              { title: "Shipping", copy: "Add real delivery timelines and costs." },
              { title: "Returns", copy: "Link to your actual return policy." },
              { title: "Support", copy: "Add a real support channel and hours." },
            ].map((item) => (
              <div key={item.title}>
                <h3 className="font-medium">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{item.copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="reviews" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">Reviews</p>
              <h2 className="mt-3 text-3xl font-medium tracking-tight">What customers say.</h2>
              <p className="mt-4 text-sm leading-6 text-stone-600">
                Do not invent reviews. Connect your review provider and show verified purchases only.
              </p>
              <div className="mt-6 rounded-2xl bg-white p-5">
                <p className="text-3xl font-medium">4.8 / 5</p>
                <p className="mt-1 text-sm text-stone-500">Placeholder rating from your real review data</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[1, 2, 3, 4].map((index) => (
                <article key={index} className="rounded-2xl border border-stone-200 bg-white p-5">
                  <p className="text-sm text-amber-600">5 / 5</p>
                  <p className="mt-3 text-sm leading-6 text-stone-700">
                    Replace this with a verified customer review imported from your review platform.
                  </p>
                  <p className="mt-4 text-xs text-stone-500">Verified customer</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
          <div className="rounded-[2rem] bg-stone-950 px-6 py-12 text-center text-white sm:px-12">
            <h2 className="text-3xl font-medium tracking-tight">Get first access to new drops.</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-stone-300">
              Add double opt-in and privacy consent before collecting email addresses.
            </p>
            <form className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row">
              <input className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-stone-400" placeholder="Email address" type="email" aria-label="Email address" />
              <button className="rounded-full bg-white px-6 py-3 text-sm font-medium text-stone-950" type="button">Subscribe</button>
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 text-sm sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div>
            <p className="text-lg font-semibold">FORM</p>
            <p className="mt-3 max-w-xs text-stone-600">Replace with your shop description and real contact details.</p>
          </div>
          <div>
            <p className="font-medium">Shop</p>
            <ul className="mt-3 space-y-2 text-stone-600">
              <li><a href="#products">All products</a></li>
              <li><a href="#categories">Categories</a></li>
            </ul>
          </div>
          <div>
            <p className="font-medium">Service</p>
            <ul className="mt-3 space-y-2 text-stone-600">
              <li>Shipping policy</li>
              <li>Returns policy</li>
              <li>Contact</li>
            </ul>
          </div>
          <div>
            <p className="font-medium">Legal</p>
            <ul className="mt-3 space-y-2 text-stone-600">
              <li>Privacy policy</li>
              <li>Terms of service</li>
              <li>Accessibility</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-stone-200 py-5 text-center text-xs text-stone-500">
          2026 Your shop. Replace placeholder content before launch.
        </div>
      </footer>
    </div>
  );
}
`;
}

function docsThreeColumn(): string {
  return `const navigation = [
  {
    label: "Getting started",
    items: ["Introduction", "Installation", "Quickstart"],
  },
  {
    label: "Guides",
    items: ["Configuration", "Deployment", "Troubleshooting"],
  },
  {
    label: "Reference",
    items: ["CLI", "API", "Changelog"],
  },
];

const toc = ["Overview", "Install the package", "Create a page", "Next steps"];

export default function Blueprint() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
          <a href="#top" className="font-semibold tracking-tight">Docs</a>
          <span className="hidden rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-500 sm:inline">v1.0</span>
          <div className="ml-auto flex items-center gap-3">
            <label className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2">
              <span className="sr-only">Search documentation</span>
              <input className="w-32 bg-transparent text-sm outline-none sm:w-56" placeholder="Search docs" />
            </label>
            <button className="hidden rounded-lg border border-slate-300 px-3 py-2 text-sm sm:block" type="button">GitHub</button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_200px]">
        <aside className="hidden border-r border-slate-200 py-10 pr-6 lg:block" aria-label="Documentation navigation">
          <details className="mb-6 rounded-lg border border-slate-200 p-3 lg:hidden">
            <summary className="cursor-pointer text-sm font-medium">Browse docs</summary>
          </details>
          {navigation.map((group) => (
            <section key={group.label} className="mb-7">
              <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">{group.label}</h2>
              <ul className="mt-3 space-y-1">
                {group.items.map((item, index) => (
                  <li key={item}>
                    <a
                      href="#article"
                      className={
                        "block rounded-md px-2 py-1.5 text-sm " +
                        (group.label === "Getting started" && index === 0
                          ? "bg-slate-100 font-medium text-slate-950"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-950")
                      }
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </aside>

        <main id="article" className="min-w-0 py-10">
          <nav className="text-xs text-slate-500" aria-label="Breadcrumb">
            <a href="#top">Docs</a> / Getting started / Introduction
          </nav>
          <article className="mt-5 max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">Getting started</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight">Build your first page</h1>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              Replace this with a clear explanation of what the reader will accomplish. Keep the first paragraph short and outcome-focused.
            </p>

            <div className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-900">
              Add a real callout for prerequisites, warnings, or version-specific behavior.
            </div>

            <section id="overview" className="mt-10">
              <h2 className="text-2xl font-semibold tracking-tight">Overview</h2>
              <p className="mt-4 leading-7 text-slate-600">
                Documentation should be scannable. Use short paragraphs, descriptive headings, and one idea per section.
              </p>
            </section>

            <section id="install" className="mt-10">
              <h2 className="text-2xl font-semibold tracking-tight">Install the package</h2>
              <p className="mt-4 leading-7 text-slate-600">
                Show the exact command a reader needs. Replace this example with your package name.
              </p>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-5 text-sm text-slate-100">
                <code>npm install your-package</code>
              </pre>
            </section>

            <section id="create" className="mt-10">
              <h2 className="text-2xl font-semibold tracking-tight">Create a page</h2>
              <p className="mt-4 leading-7 text-slate-600">
                Keep examples complete enough to run. Add expected output after the code block.
              </p>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-5 text-sm text-slate-100">
                <code>npm run dev</code>
              </pre>
            </section>

            <section id="next" className="mt-10">
              <h2 className="text-2xl font-semibold tracking-tight">Next steps</h2>
              <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-slate-600">
                <li>Link to the next page in the reading order.</li>
                <li>Add a working edit link that points at the real repository path.</li>
                <li>Connect the feedback control to your analytics endpoint.</li>
              </ul>
            </section>

            <div className="mt-12 flex flex-col gap-4 rounded-xl border border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-600">Was this page helpful?</p>
              <div className="flex gap-2">
                <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm" type="button">Yes</button>
                <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm" type="button">No</button>
              </div>
            </div>

            <nav className="mt-10 grid gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2" aria-label="Previous and next">
              <a href="#top" className="rounded-xl border border-slate-200 p-4">
                <span className="text-xs text-slate-500">Previous</span>
                <span className="mt-1 block text-sm font-medium">Introduction</span>
              </a>
              <a href="#install" className="rounded-xl border border-slate-200 p-4 text-right">
                <span className="text-xs text-slate-500">Next</span>
                <span className="mt-1 block text-sm font-medium">Installation</span>
              </a>
            </nav>
          </article>
        </main>

        <aside className="hidden py-10 xl:block" aria-label="On this page">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">On this page</p>
          <ul className="mt-4 space-y-2 border-l border-slate-200 pl-4 text-sm text-slate-600">
            {toc.map((item, index) => (
              <li key={item}>
                <a href="#article" className={index === 0 ? "font-medium text-slate-950" : "hover:text-slate-950"}>{item}</a>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>2026 Your project docs. Replace placeholder content.</p>
          <div className="flex gap-5">
            <span>Edit this page</span>
            <span>Privacy</span>
            <a href="#top">Back to top</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
`;
}

function genericBlueprint(layout: LayoutDefinition): string {
  const sections = layout.sections
    .map(
      (section) => `        <section key="${section.id}" id="${section.id}" className="mx-auto max-w-5xl px-6 py-12">
          <h2 className="text-2xl font-semibold">${section.title}</h2>
          <p className="mt-3 text-slate-400">${section.role}</p>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
${section.blocks
  .map(
    (block) => `            <div className="rounded-xl border border-white/10 bg-white/5 p-5">
              <h3 className="font-medium">${block.role}</h3>
              <p className="mt-2 text-sm text-slate-400">${block.notes}</p>
            </div>`,
  )
  .join("\n")}
          </div>
        </section>`,
    )
    .join("\n");

  return `export default function Blueprint() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-white/10 px-6 py-5">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <p className="font-semibold">${layout.name}</p>
          <p className="text-sm text-slate-400">Generated layout starter</p>
        </div>
      </header>
      <main>
${sections}
      </main>
      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-slate-500">
        Replace placeholder content before launch.
      </footer>
    </div>
  );
}
`;
}
