import type { ServiceName } from "@/components/heroes/service-logos";

/**
 * Everything the hero templates say and link to. Edit this file to make them yours: the brand,
 * the copy, the links and which integrations appear. Components read from here and hold no copy.
 */
export const heroesConfig = {
  brand: {
    name: "HeiGin",
    /** Leave unset to use the HeiGin mark from @heigin/ui; set a path to use your own logo. */
    logoSrc: undefined as string | undefined,
    href: "/",
  },
  nav: [
    { label: "Product", href: "#product" },
    { label: "Agents", href: "#agents" },
    { label: "Integrations", href: "#integrations" },
    { label: "Pricing", href: "#pricing" },
    { label: "Docs", href: "#docs" },
  ],
  cta: {
    primary: { label: "Get started", href: "#start" },
    secondary: { label: "Book a demo", href: "#demo" },
    signIn: { label: "Log in", href: "#login" },
  },

  /**
   * A studio portfolio: a tilted wall of case-study covers that opens into "Selected work".
   * The case studies below are sample content. Replace the clients, logos and projects with your
   * own work before you publish; real logos should only appear for clients you have worked with.
   */
  wall: {
    nav: [
      { label: "Work", href: "#work" },
      { label: "Services", href: "#services" },
      { label: "Studio", href: "#studio" },
      { label: "Journal", href: "#journal" },
    ],
    cta: { label: "Book a call", href: "#contact" },
    cursorLabel: "Book a call",
    cardLabel: "View case study",
    hint: "Move to look around, scroll to open",
    pauseLabel: "Pause motion",
    resumeLabel: "Play motion",
    sheetTitle: "Selected work",
    sheetIntro: "Brand, product and launch work for teams that sweat the details. A few favourites from the last two years.",
    /** Cover photos, used in turn by the case studies. Leave empty for generated gradient covers. */
    covers: [] as string[],
    /** Short lines set as type tiles between the covers. */
    taglines: ["Brand.\nProduct.\nMotion.", "Selected work\n’19 – ’26", "Small studio,\nbig launches."],
    caseStudies: [
      { client: "Notion", logo: "notion", project: "Onboarding that teaches itself", services: "Product design · Motion", year: "2026" },
      { client: "Slack", logo: "slack", project: "A launch film in four colours", services: "Campaign · 3D", year: "2026" },
      { client: "Linear", logo: "linear", project: "A quieter changelog", services: "Brand · Web", year: "2026" },
      { client: "Stripe", logo: "stripe", project: "Checkout for forty markets", services: "Product · Localisation", year: "2025" },
      { client: "Figma", logo: "figma", project: "Keynote stage visuals", services: "Event · Motion", year: "2025" },
      { client: "OpenAI", logo: "openai", project: "A help centre that answers back", services: "Content design · Web", year: "2025" },
      { client: "GitHub", logo: "github", project: "Annual report, in code", services: "Editorial · Data", year: "2025" },
      { client: "Zendesk", logo: "zendesk", project: "Support, redrawn", services: "Illustration · Brand", year: "2024" },
      { client: "HubSpot", logo: "hubspot", project: "A design system for 40 teams", services: "Design systems", year: "2024" },
      { client: "Zapier", logo: "zapier", project: "Automation, explained in a minute", services: "Explainer · Motion", year: "2024" },
    ] as { client: string; logo: ServiceName; project: string; services: string; year: string }[],
  },

  /** Light hero with a product window over a drifting archive collage. */
  archive: {
    title: "Meet HeiGin, the CRM whose agents do the follow-ups",
    subtitle: "HeiGin agents read the inbox, update the pipeline and draft every reminder, then wait for your approval before anything goes out.",
    plate: { title: "Meet HeiGin Agents", detail: "Approve once, they handle the rest", href: "#agents" },
  },

  /** Dark hero with a tilted dashboard that settles into place. */
  tracer: {
    title: "Every agent run, accounted for",
    subtitle: "See what each HeiGin agent did, what it cost and how long it took, from the first message to the approved send.",
    copyPrompt: {
      label: "Copy agent prompt",
      copied: "Copied",
      text: "Connect this project to HeiGin: install @heigin/ui, wrap each agent call with the HeiGin tracer, and set HEIGIN_KEY from your workspace settings.",
    },
    builtFor: "Built for the",
    models: ["claude", "openai", "gemini", "mistral"] as ServiceName[],
    worksWithLabel: "Works with the tools your team already uses",
    worksWith: ["slack", "hubspot", "salesforce", "gmail", "whatsapp", "notion", "stripe"] as ServiceName[],
  },

  /** Light asymmetric finance intelligence hero with a frosted AI card over a twilight mountain ridge. */
  finance: {
    nav: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
    ],
    signInLabel: "Sign in",
    title: "AI-powered\nintelligence built for\nthe future of finance",
    subtitle:
      "Unlock smarter decisions with real-time insights, automated workflows, and seamless integrations — so your team can focus on what matters most.",
    ctaLabel: "Start for free",
    urlBar: "/heigin.ai",
    /** Twilight mountain landscape photo. Leave empty for a dusk gradient fallback. */
    image: "" as string,
    partners: ["stripe", "hubspot", "salesforce", "aws"] as ServiceName[],
    prompts: [
      {
        question: "Should we allocate ₹20L to enterprise expansion now, or phase it across Q3?",
        analyzed: "analyzed 12 market & pipeline signals",
        answer:
          "Based on current pipeline velocity and net retention trends, waiting for a perfect quarter underperforms a staged rollout. Consider allocating 40% immediately to high-intent inbound coverage and pacing the remaining 60% over the next 3–6 months to preserve runway while capturing Q3 expansion.",
        chips: ["live CRM data", "revenue forecast"],
      },
      {
        question: "Which enterprise accounts show renewal risk in the next 45 days?",
        analyzed: "analyzed 184 account touchpoints",
        answer:
          "Three mid-market accounts dropped below 60% weekly seat utilisation after last month's billing cycle. Automated executive check-ins and usage summaries have been drafted for your approval, prioritising Kaveri Textiles and Deccan Logistics first.",
        chips: ["usage telemetry", "renewal signals"],
      },
    ],
  },

  /** Crisp Swiss-margin dev workflow hero with floating light & dark cards over misty emerald hills. */
  workflow: {
    nav: [
      { label: "Platform", href: "#platform" },
      { label: "Solutions", href: "#solutions" },
      { label: "About", href: "#about" },
      { label: "Blog", href: "#blog" },
      { label: "Contact", href: "#contact" },
    ],
    eyebrow: "Next-Gen Agent Platform 2026",
    title: "Turn Complex AI Models\nInto Live Workflows",
    subtitle:
      "Orchestrate agentic loops, connect private knowledge bases, and manage production-grade prompt schemas in record time. Bridge the gap between models and users.",
    primaryCta: "Get started for free",
    secondaryCta: "Watch 2-Min Demo",
    reassurances: ["No credit card required", "14-day free trial"],
    trustLogos: ["github", "linear", "notion", "openai", "claude", "figma", "postgresql", "aws"] as ServiceName[],
    /** Misty emerald mountain landscape photo. Leave empty for a sage gradient fallback. */
    image: "" as string,
    models: ["Claude Opus 5.5", "GPT-5 Ultra", "Gemini 3 Pro"],
    memoryCopy:
      "HeiGin's rapid compilation over the last few deployments has largely been driven by agentic state preservation and the expansion of embedded memory layers across workspace clusters. Teams are integrating prompts, vector indices, and downstream tool schemas directly into unified execution graphs.",
    schemaTitle: "heigin agent_schema.yaml",
    schemaBody:
      "\"Embedded system models are rapidly reshaping how revenue pipelines validate approval steps. Instead of delegating tasks to slow synchronous queues, we coordinate context natively through direct memory mapping.\"",
    schemaTag: "Issue HG-402",
  },

  /** Sharp-cornered (0px radius) Swiss-grid voice agent hero over procedural blue Bayer-dithered pixel mountains. */
  voice: {
    nav: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "FAQ", href: "#faq" },
      { label: "Contact", href: "#contact" },
    ],
    loginLabel: "Login",
    eyebrow: "Trusted by fast-growing startups & teams",
    title: "Every Customer Call,\nHandled Perfectly.",
    subtitle:
      "AI voice agents that answer, qualify, book, support, and close conversations — 24/7, without hiring more people.",
    voices: [
      { id: "sophie", region: "US", name: "Sophie" },
      { id: "arjun", region: "IN", name: "Arjun" },
      { id: "maya", region: "UK", name: "Maya" },
    ],
    presets: [
      {
        label: "Make a phone call",
        transcript: "This side Luna from HeiGin Voice. It’s great talking to you — shall I qualify your inbound demo request?",
      },
      {
        label: "Qualify a lead",
        transcript: "I’ve confirmed team size (45 seats), target rollout in Q3, and booked Thursday 2:00 PM IST on Asha’s calendar.",
      },
      {
        label: "Tell me a joke",
        transcript: "Why did the CRM call router win an award? Because it never dropped a single follow-up.",
      },
    ],
    trustLabel: "Trusted by experts at leading companies",
    trustPartners: ["salesforce", "hubspot", "stripe", "aws"] as ServiceName[],
    statementLead:
      "Deploy in minutes. Integrate with your existing tools. Scale from hundreds to millions of conversations without adding headcount.",
    statementBold:
      "Connect with 40+ platforms including Salesforce, HubSpot, Slack, Zapier, AWS, OpenAI, Azure, Twilio, Google Workspace, and more.",
  },

  /** Dark hero with a figure drawn in light and typed characters. */
  code: {
    /**
     * A cut-out portrait: PNG or WebP with a transparent background, head and shoulders. It is blurred to a
     * dark shape with a lit face. Leave unset for the light without a figure. From another host, it needs CORS.
     */
    portrait: undefined as string | undefined,
    nav: [
      { label: "Home", href: "#home" },
      { label: "Product", href: "#product" },
      { label: "Pricing", href: "#pricing" },
    ],
    news: { badge: "New", label: "Agent approvals are here", href: "#approvals" },
    title: [{ text: "Built where agents" }, { text: "meet", dim: true }, { text: "judgement." }] as { text: string; dim?: boolean }[],
    text: "HeiGin drafts the reply, updates the deal and books the call. You decide what goes out.",
    action: "Start with your inbox",
    /** Sample numbers. Replace them with your own before you publish. */
    stats: [
      { value: "92%", label: "Replies drafted for you" },
      { value: "3x", label: "More follow-ups sent" },
      { value: "< 48 hrs", label: "From sign-up to first agent" },
    ],
  },

  /** Bright hero over a meadow drawn in pixels. */
  meadow: {
    /**
     * `day` has a tall cloud bank and someone looking at it; `golden` is empty hills with the sun low;
     * `shirt` and `robe` stand closer, waist-deep in long grass.
     */
    scene: "day" as "day" | "golden" | "shirt" | "robe",
    /** Size of one pixel, in px. Bigger is chunkier and lighter to draw. */
    pixel: 3,
    title: "Leave the inbox running.",
    text: "Agents answer, file and follow up while you're out. Anything that needs you will still be there.",
  },
};

export type HeroesConfig = typeof heroesConfig;

/** Display names for the service marks, used as accessible names and labels. */
export const serviceLabels: Record<ServiceName, string> = {
  slack: "Slack",
  hubspot: "HubSpot",
  salesforce: "Salesforce",
  gmail: "Gmail",
  whatsapp: "WhatsApp",
  googleCalendar: "Google Calendar",
  notion: "Notion",
  linear: "Linear",
  zapier: "Zapier",
  intercom: "Intercom",
  zendesk: "Zendesk",
  stripe: "Stripe",
  claude: "Claude",
  openai: "OpenAI",
  gemini: "Gemini",
  mistral: "Mistral",
  vercelAiSdk: "Vercel AI SDK",
  github: "GitHub",
  figma: "Figma",
  jira: "Jira",
  postgresql: "PostgreSQL",
  aws: "AWS",
};
