/**
 * Everything the motion sections say, link to and show. Edit this file to make them yours:
 * components read from here and hold no copy. Image lists ship empty, so the download contains
 * no artwork; empty slots draw a soft gradient until you add your own photos or screenshots.
 */
export const motionConfig = {
  brand: {
    name: "HeiGin",
    /** Leave unset to use the HeiGin mark from @heigin/ui; set a path to use your own logo. */
    logoSrc: undefined as string | undefined,
    href: "/",
  },

  /** A header that sits wide over the hero and folds into a floating pill once the page scrolls. */
  navbar: {
    links: [
      { label: "Product", href: "#product" },
      { label: "Agents", href: "#agents" },
      { label: "Pricing", href: "#pricing" },
      { label: "Docs", href: "#docs" },
    ],
    cta: { label: "Get started", href: "#start" },
    /** Pixels of scroll before the header folds; it opens again a little above this. */
    threshold: 80,
    /** Gap between the folded pill and the top of the window, in pixels. */
    offset: 12,
  },

  /** Plan cards with a monthly/yearly switch: prices roll digit by digit, a savings chip pops in. */
  pricing: {
    eyebrow: "Pricing",
    title: "Plans that grow with your team",
    currency: "$",
    monthlyLabel: "Monthly",
    yearlyLabel: "Yearly",
    savingsLabel: "Save 17%",
    defaultPeriod: "monthly" as "monthly" | "yearly",
    plans: [
      {
        name: "Starter",
        monthly: 29,
        yearly: 290,
        popular: false,
        features: ["Shared inbox for email and WhatsApp", "Pipeline and deal stages", "Up to 3 seats", "Community support"],
        cta: { label: "Start with Starter", href: "#start" },
      },
      {
        name: "Growth",
        monthly: 79,
        yearly: 790,
        popular: true,
        features: ["Everything in Starter", "Agents that draft replies", "Approvals and audit log", "Up to 15 seats", "Priority support"],
        cta: { label: "Start with Growth", href: "#start" },
      },
      {
        name: "Scale",
        monthly: 199,
        yearly: 1990,
        popular: false,
        features: ["Everything in Growth", "Custom agent workflows", "SSO and roles", "Unlimited seats", "A named success manager"],
        cta: { label: "Talk to sales", href: "#sales" },
      },
    ],
  },

  /** A stack of cards that holds the screen while you scroll; each new card covers the last. */
  stack: {
    ariaLabel: "Product areas",
    cards: [
      { label: "Inbox", alt: "" },
      { label: "Pipeline", alt: "" },
      { label: "Agents", alt: "" },
      { label: "Approvals", alt: "" },
      { label: "Reports", alt: "" },
    ] as { label: string; alt: string; src?: string }[],
  },

  /** Cards fly in from deep inside the page around a clear centre that holds the headline. */
  flyIn: {
    /** Line breaks set the lines that rise in one by one. */
    headline: "Every customer.\nOne calm inbox.",
    support: "WhatsApp, email and calls in one place, with agents that draft the replies for you to approve.",
    /** Decorative cards (hidden from screen readers), so they need no alt text. */
    items: [] as { src: string; size: "sm" | "md" | "lg"; hideMobile?: boolean }[],
    /** Cards drawn when `items` is empty: a size per slot. */
    placeholders: ["lg", "md", "sm", "lg", "md", "sm", "md", "lg", "sm", "md", "lg", "sm"] as ("sm" | "md" | "lg")[],
  },

  /** A how-it-works row: a bead draws the line as you scroll and each step lights up as it is reached. */
  process: {
    ariaLabel: "How it works",
    steps: [
      { title: "Connect", text: "Bring WhatsApp, email and calls into one shared inbox.", image: undefined as string | undefined, alt: "" },
      { title: "Triage", text: "Agents sort every thread and draft the next reply.", image: undefined as string | undefined, alt: "" },
      { title: "Decide", text: "Pick a branch with a number key, or write your own answer.", image: undefined as string | undefined, alt: "" },
      { title: "Close", text: "Follow every deal from the first message to the signed quote.", image: undefined as string | undefined, alt: "" },
    ],
  },

  /** A statement that rises in line by line the first time it scrolls into view. Strong parts read in full ink, the rest muted. */
  textReveal: {
    segments: [
      { text: "HeiGin keeps every customer conversation in one place,", strong: true },
      { text: "and its agents sort each thread, draft the reply and wait for your yes before anything is sent." },
    ] as { text: string; strong?: boolean }[],
  },

  /** A list of names that brightens around the pointer like a lens, with a photo for the nearest one. */
  hoverIndex: {
    label: "Inside HeiGin",
    ariaLabel: "Product areas",
    /** The photo card is decorative (hidden from screen readers), so images need no alt text. */
    items: [
      { label: "Inbox", href: "#inbox" },
      { label: "Approvals", href: "#approvals" },
      { label: "Deals", href: "#deals" },
      { label: "Contacts", href: "#contacts" },
      { label: "Reports", href: "#reports" },
      { label: "Timeline", href: "#timeline" },
      { label: "Tasks", href: "#tasks" },
      { label: "Workspaces", href: "#workspaces" },
      { label: "Records", href: "#records" },
      { label: "Views", href: "#views" },
      { label: "Onboarding", href: "#onboarding" },
      { label: "Settings", href: "#settings" },
    ] as { label: string; href: string; image?: string }[],
  },

  /** A gallery that holds the screen while you scroll: each photo moves up from a corner to take the centre. */
  diagonal: {
    headline: ["One deal,", "start to finish"],
    photos: [
      { title: "Monday", text: "A question lands on WhatsApp and an agent drafts the answer", emphasis: "in under a minute." },
      { title: "Tuesday", text: "The lead moves to Qualified, with", emphasis: "the whole thread attached." },
      { title: "Wednesday", text: "A quote goes out after", emphasis: "one press of Approve." },
      { title: "Thursday", text: "Follow-ups are booked, so", emphasis: "nobody has to remember them." },
      { title: "Friday", text: "The quote comes back signed and", emphasis: "the deal moves to Won." },
    ] as { title: string; text: string; emphasis?: string; src?: string; alt?: string }[],
  },

  /** A feature tile that opens a detail sheet rising from the bottom of the window. */
  featureDialog: {
    label: "Agents, 01",
    title: "Approvals before anything is sent",
    image: undefined as string | undefined,
    alt: "",
    sheet: {
      title: "Nothing leaves without your yes",
      text: "Every reply an agent drafts waits in one queue. Read it, change it or approve it with a single key, and the thread moves on.",
      cta: { label: "See how approvals work", href: "#approvals" },
      media: [{ alt: "" }, { alt: "" }] as { src?: string; alt: string }[],
      stats: [
        { value: "1 key", label: "To approve a draft" },
        { value: "Every step", label: "Kept in the audit log" },
        { value: "0", label: "Messages sent without approval" },
      ],
      banner: { alt: "" } as { src?: string; alt: string },
      outro: "Built for teams who answer customers all day and still want the last word.",
    },
  },

  /** A conveyor of square photos on one baseline that shrink as they travel; drag it, scroll past it or step with the arrows. */
  scaleSlider: {
    ariaLabel: "Photo slider",
    slides: [{ alt: "" }, { alt: "" }, { alt: "" }, { alt: "" }, { alt: "" }, { alt: "" }, { alt: "" }, { alt: "" }] as { src?: string; alt: string }[],
  },

  /** A menu button that sweeps open a drawer; hovering a category opens a second panel beside it. */
  drawer: {
    menuLabel: "Menu",
    closeLabel: "Close",
    primary: [
      {
        label: "Product",
        href: "#product",
        items: [
          { label: "Inbox", href: "#inbox" },
          { label: "Pipeline", href: "#pipeline" },
          { label: "Agents", href: "#agents" },
          { label: "Approvals", href: "#approvals" },
        ],
      },
      {
        label: "Solutions",
        href: "#solutions",
        items: [
          { label: "Sales teams", href: "#sales" },
          { label: "Support", href: "#support" },
          { label: "Agencies", href: "#agencies" },
          { label: "Clinics", href: "#clinics" },
        ],
      },
      {
        label: "Resources",
        href: "#resources",
        items: [
          { label: "Docs", href: "#docs" },
          { label: "Templates", href: "#templates" },
          { label: "Changelog", href: "#changelog" },
          { label: "Guides", href: "#guides" },
        ],
      },
      {
        label: "Company",
        href: "#company",
        items: [
          { label: "About", href: "#about" },
          { label: "Careers", href: "#careers" },
          { label: "Contact", href: "#contact" },
          { label: "Press", href: "#press" },
        ],
      },
    ],
    explore: { label: "Explore all", href: "#product" },
    cards: [
      { label: "Agents", href: "#agents", alt: "" },
      { label: "Templates", href: "#templates", alt: "" },
    ] as { label: string; href: string; src?: string; alt: string }[],
    footer: [
      { label: "Pricing", href: "#pricing" },
      { label: "Contact", href: "#contact" },
    ],
  },

  /** A dark section that rises over the page like the night side of a planet, with sunrise on its edge, then lifts away as a glow. */
  horizon: {
    before: { headline: ["Every thread,", "answered"] },
    dark: {
      headline: ["After hours,", "the agents keep going"],
      text: "Replies are drafted while the team is offline, and",
      emphasis: "nothing is sent until someone says yes.",
    },
    after: {
      headline: ["Back at your desk", "before the first call"],
      text: "Every draft waits in one queue,",
      emphasis: "ready for your yes.",
      cta: { label: "Open the queue", href: "#approvals" },
    },
    /** The glow from the edge of the planet outwards: white, gold, orange, red. Swap it for a night blue or a green. */
    ramp: ["#fffefa", "#ffdda7", "#fea853", "#eb773a", "#ca4033", "#a31f34", "#7b1336"],
    /** The dark side's colour. */
    night: "#02050c",
    /** How round the horizon is: 0 flat, 1 very round. */
    curveDepth: 0.3,
    /** How tall the glow reaches over the light page, as a share of the window height. */
    glowHeight: 0.36,
    /** Scroll distance; 1 is about three screens. */
    scrollLength: 1,
  },

  /** A dark hero that breaks up into square cells as you scroll, flipping to the light section underneath in a ragged front. */
  pixelWipe: {
    dark: {
      headline: ["A thread that waits", "overnight goes cold"],
      text: "Leads ask at midnight and expect",
      emphasis: "an answer by breakfast.",
    },
    light: {
      headline: ["Answered", "by morning"],
      text: "Agents draft every reply overnight, so the day starts with",
      emphasis: "one press of Approve.",
    },
    /** Cell size in pixels. */
    cellSize: 72,
    /** How ragged the front is: 0 a straight line, higher breaks it up. */
    raggedness: 4,
    /** Share of cells that pass through the two accent colours on their way to light. */
    accent: 0.35,
    accentColors: ["#33452d", "#dee1da"],
    /** Scroll distance; 1 is about two screens. */
    scrollLength: 1.6,
  },

  /** A ring of photos in soft, hand-cut shapes that turns around the headline on scroll and can be dragged round. */
  orbit: {
    headline: ["Every channel,", "one inbox."],
    text: "Mail, chat and calls land in one place, and every thread keeps",
    emphasis: "its whole history.",
    ariaLabel: "Photo ring. Drag it or use the arrow keys to turn it.",
    /** Photos on the ring. Images are decorative, so alt text is optional. */
    photos: Array.from({ length: 10 }, () => ({ alt: "" })) as { src?: string; alt: string }[],
    /** How far out the ring sits, as a share of the smaller side of the window. */
    radius: 0.37,
    /** 0 soft circles, 1 near squares. */
    roundness: 0.65,
    /** How much the shapes stretch when the ring spins fast; 0 turns it off. */
    flex: 0.06,
    /** Turns of the ring across the whole scroll. */
    turns: 0.5,
    drag: true,
  },

  /** A footer with a glow rising off the bottom edge and a brand name scaled to fill the width. */
  footer: {
    columns: [
      {
        label: "Product",
        links: [
          { label: "Inbox", href: "#inbox" },
          { label: "Pipeline", href: "#pipeline" },
          { label: "Agents", href: "#agents" },
          { label: "Approvals", href: "#approvals" },
        ],
      },
      {
        label: "Company",
        links: [
          { label: "About", href: "#about" },
          { label: "Careers", href: "#careers" },
          { label: "Changelog", href: "#changelog" },
          { label: "Contact", href: "mailto:office@heigin.com" },
        ],
      },
      {
        label: "Resources",
        links: [
          { label: "Docs", href: "#docs" },
          { label: "Templates", href: "#templates" },
          { label: "Guides", href: "#guides" },
        ],
      },
      {
        label: "Follow",
        links: [
          { label: "LinkedIn", href: "#linkedin" },
          { label: "X", href: "#x" },
        ],
      },
    ],
    legal: [
      { label: "Privacy", href: "#privacy" },
      { label: "Terms", href: "#terms" },
    ],
    copyright: "HeiGin 2026",
    backToTop: "Back to top",
    /** The giant word across the bottom; it refits itself to the full width. */
    wordmark: "HeiGin",
    /** How high the glow's arch climbs in the centre, in percent of the footer height. */
    arch: 95,
    glow: "#33452d",
  },

  /** A small capsule pinned to the top that names the section you are in; it grows into the section list, then a detail card. */
  island: {
    listLabel: "Sections",
    closeLabel: "Close",
    backLabel: "Back",
    goLabel: "Scroll to section",
    /** Seconds per morph. */
    duration: 0.65,
    /** Pixels the capsule overshoots on a grow, the same for small and large moves. */
    overshoot: 6,
    /** Blur, in pixels, on the outgoing content as the new one comes in. */
    blur: 3,
    sections: [
      { name: "Inbox", text: "Mail, chat and calls in one thread per customer, sorted before anyone opens it.", alt: "" },
      { name: "Agents", text: "Drafts, summaries and follow-ups written for you, each waiting for a yes.", alt: "" },
      { name: "Pipeline", text: "Every deal on one board, moved by the conversations behind it.", alt: "" },
    ] as { name: string; text: string; src?: string; alt: string }[],
  },

  /**
   * An accordion of steps beside a pastel panel. Each step has its own card that plays out what the
   * step does: a draft writes itself, a risky clause gets flagged and fixed, a counter-offer is agreed,
   * two signatures are drawn and the health rings fill. Steps advance on their own until someone picks one.
   */
  lifecycle: {
    title: "Contracts, from first draft to renewal.",
    text: "HeiGin drafts, reviews and tracks every agreement, so legal is never the bottleneck.",
    /** Seconds each step holds before the next opens. Set 0 to advance only on click. */
    interval: 6.5,
    draft: {
      label: "Draft",
      text: "Start from your own playbook. HeiGin writes the first version in seconds.",
      title: "Mutual NDA",
      meta: "Acme Inc. × Northwind",
      status: "Drafting",
      prompt: "2-year term, Delaware law, mutual",
      clauses: [
        { name: "Definitions", note: "Standard" },
        { name: "Confidential information", note: "Standard" },
        { name: "Term and termination", note: "2 years" },
      ],
    },
    review: {
      label: "Review",
      text: "Every clause checked against your standards, with risks flagged before you read a word.",
      title: "Master Services Agreement",
      meta: "Section 7 · Liability",
      status: "High risk",
      resolved: "Resolved",
      before: "Supplier’s total liability under this Agreement shall be",
      risky: "unlimited",
      fix: "capped at 12 months of fees",
      after: ", except for gross negligence.",
      flag: { title: "Uncapped liability", text: "Your playbook caps liability at 12 months of fees.", accept: "Accept change", ignore: "Ignore" },
    },
    negotiate: {
      label: "Negotiate",
      text: "Counter, comment and settle changes in one thread instead of twelve emails.",
      title: "Payment terms",
      meta: "Northwind MSA · 2 parties",
      status: "Open",
      agreed: "Agreed",
      messages: [
        { from: "them", text: "Could we move payment to net 60?" },
        { from: "us", text: "Net 45, and we’ll waive the setup fee." },
        { from: "them", text: "Works for us. Accepting." },
      ] as { from: "us" | "them"; text: string }[],
      outcome: "Change accepted · Net 60 → Net 45",
    },
    sign: {
      label: "Sign",
      text: "Send for signature the moment both sides agree. No PDFs, no printing.",
      title: "Mutual NDA",
      meta: "Ready for signature",
      body: "By signing below, both parties agree to the terms of this Mutual Non-Disclosure Agreement, effective November 19, 2026.",
      signHere: "Sign here",
      signedAt: ["Signed · 10:42 AM", "Signed · 10:44 AM"],
      signers: [
        { name: "Maya Okafor", org: "Acme Inc." },
        { name: "Jordan Reyes", org: "Northwind" },
      ],
      /** "{n} of {total} signed" */
      progress: "{n} of {total} signed",
    },
    track: {
      label: "Track",
      text: "Renewals, deadlines and obligations surfaced before they cost you.",
      title: "Contract health",
      meta: "12 active agreements",
      status: "Live",
      rings: [
        { label: "Renewals", value: 86, color: "#f59e0b" },
        { label: "Obligations", value: 96, color: "#22c55e" },
        { label: "Compliance", value: 85, color: "#22c55e" },
      ],
      next: "Northwind MSA renews in 30 days",
    },
  },

  /**
   * A page assembled by a swarm of agent cursors. Each layer is measured, placed and labelled as a cursor
   * reaches it, the page scrolls to follow the build, and a toolbar counts the layers and plays it again.
   */
  tour: {
    agents: 14,
    /** Colours the cursors cycle through. */
    colors: ["#f43f5e", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#06b6d4", "#ec4899", "#eab308"],
    /** The faces in the toolbar; leave empty for initials. */
    avatars: [] as { src: string; initials: string }[],
    agentsLabel: "agents",
    layersLabel: "layers",
    play: "Tour",
    playing: "Touring",
    replay: "Replay the build",
    hint: "Auto-scroll while the swarm builds",
    /** What the toolbar says while the swarm reads the page before it builds. */
    scanning: "Scanning page…",
    /** Milliseconds between layers at 1×. */
    step: 520,
    /** A backdrop photo behind the window; unset draws a soft gradient. */
    backdrop: undefined as string | undefined,
    page: {
      name: "Noor Haddad",
      role: "Design engineer · Lisbon",
      photo: undefined as string | undefined,
      bio: "I design and build software for teams that move fast. I lead design engineering at HeiGin and write about interfaces, motion and the craft of shipping.",
      links: "Find me on GitHub, LinkedIn and YouTube, or reach me by email.",
      workTitle: "Selected work",
      work: [
        { title: "Inbox that sorts itself", src: undefined as string | undefined },
        { title: "Approvals in one tap", src: undefined as string | undefined },
        { title: "Pipeline at a glance", src: undefined as string | undefined },
      ],
      notesTitle: "Field notes",
      notesMeta: "4 trips · 120 photos",
      notes: [
        { caption: "Porto, March", src: undefined as string | undefined },
        { caption: "Sintra, June", src: undefined as string | undefined },
        { caption: "Azores, May", src: undefined as string | undefined },
        { caption: "Madeira, Sept", src: undefined as string | undefined },
        { caption: "Lisbon, April", src: undefined as string | undefined },
        { caption: "Évora, Oct", src: undefined as string | undefined },
      ],
      talksTitle: "Talks",
      talks: [
        { title: "Motion that explains — Interface Week", meta: "Nov 2026 · 300 seats" },
        { title: "Shipping design systems with agents — Config Lisbon", meta: "Sep 2026 · 180 seats" },
        { title: "The quiet dashboard — Product Circle", meta: "Jun 2026 · 90 seats" },
      ],
      quoteTitle: "Kind words",
      quoteCount: "1 / 4",
      quote: "“Bring Noor an idea you can’t quite explain. You’ll get back something better than you pictured.”",
      quoteBy: "Ines Duarte · Head of Product",
      videosTitle: "Latest videos",
      videosLink: "Channel ↗",
      videos: [
        { title: "Designing an inbox that sorts itself", meta: "12K views · 2 days ago", src: undefined as string | undefined },
        { title: "Approvals in one tap, start to finish", meta: "8.4K views · 1 week ago", src: undefined as string | undefined },
        { title: "Motion that explains, not decorates", meta: "21K views · 2 weeks ago", src: undefined as string | undefined },
        { title: "Building a metric card from scratch", meta: "6.1K views · 3 weeks ago", src: undefined as string | undefined },
        { title: "Tables people actually read", meta: "9.8K views · 1 month ago", src: undefined as string | undefined },
        { title: "Empty states with a point of view", meta: "4.3K views · 1 month ago", src: undefined as string | undefined },
      ],
      contributionsTitle: "Shipping streak",
      contributions: "1,238 contributions in the last 6 months",
    },
  },

  /**
   * A dark hero with a violet horizon glowing at its foot. Scroll and the horizon rises into a vast arc that
   * sweeps over the page; behind it a blueprint of the app draws itself, fills in as the real screen, and the
   * camera pushes in.
   */
  glow: {
    nav: ["Product", "Agents", "Customers", "Pricing", "Docs"],
    headline: "Design-led software for busy teams.",
    primary: { label: "Book a demo", href: "#demo" },
    secondary: { label: "Ask AI", href: "#ask" },
    stats: [
      { value: "4.2M", label: "messages sorted" },
      { value: "50+", label: "teams on board" },
      { value: "9/10", label: "renew each year" },
    ],
    /** The glow: rim, core and haze. */
    colors: { rim: "#f4f1ff", peak: "#ffc8a6", core: "#8b7cff", haze: "#4b3fd8", night: "#05060f", paper: "#f4f4f6" },
    /** The close-up the camera lands on after the light flip: a white phone with the mark and a line typing in. */
    outro: { time: "12:00", headline: "Built for busy teams." },
    screen: {
      time: "9:41",
      greeting: "Good morning, Ren",
      lines: [
        { lead: "Your inbox is", value: "sorted" },
        { lead: "Replies drafted", value: "12" },
        { lead: "Waiting on you", value: "3 approvals" },
        { lead: "Renewing soon", value: "Northwind" },
      ],
      cta: "Review the queue",
      listTitle: "This week",
      list: [
        { name: "Northwind renewal", meta: "Due Friday", value: "$48k" },
        { name: "Acme onboarding", meta: "Kick-off Tuesday", value: "12 seats" },
      ],
    },
  },

  /** Dots that line a panel's edge, stream inward and pack into a logo. */
  particleMark: {
    /**
     * The logo, as one SVG path in a `size` by `size` box. With `stroke`, the path is a line that wide;
     * leave it undefined for a filled shape, where a path inside another cuts a hole. Solid, simple shapes pack best.
     */
    shape: {
      size: 64,
      path: "M14 0H50A14 14 0 0 1 64 14V50A14 14 0 0 1 50 64H14A14 14 0 0 1 0 50V14A14 14 0 0 1 14 0ZM35.4 12H42V38.7H35.4ZM22 25.3H28.6V52H22Z",
      stroke: undefined as number | undefined,
    },
    colors: { ink: "#4361ee", panel: "#f2f2f2", dot: "#ffffff" },
    replay: "Replay",
    title: "Every channel, one inbox",
    text: "Email, WhatsApp, Instagram and web chat arrive from every side. HeiGin packs them into one place your whole team can work from.",
    /** Sample facts. Replace them with your own before you publish. */
    facts: [
      { label: "Channels", value: "6" },
      { label: "Set-up", value: "1 day" },
    ],
    /** Small squares scattered over the sheet: % from the left, % from the top, filled or not. */
    squares: [
      [9, 14, true],
      [78, 12, false],
      [94, 39, true],
      [16, 53, false],
      [68, 61, false],
      [41, 70, true],
      [6, 73, false],
      [74, 75, false],
      [68, 92, true],
      [88, 92, false],
    ] as [number, number, boolean][],
  },

  watercolorFooter: {
    brand: "Jog",
    headline: "Stay in your flow. Leave the,",
    detail: "building, and busywork to Jog.",
    action: "Learn more",
    href: "/",
  },

  /** A footer over a one-colour illustration, with birds crossing the sky. */
  illustratedFooter: {
    /** A wide picture (16:9 works best) with an empty sky at the top. Leave unset for a plain engraved fade. */
    image: undefined as string | undefined,
    /** Prints a photo as fine engraved lines in the ink colour. Turn off for finished one-colour artwork. */
    engrave: true,
    colors: { ink: "#5146b8", paper: "#fbfcf1" },
    text: "The CRM where people and agents share the work. Every message answered, every deal kept warm.",
    note: "HeiGin © 2026, made for busy teams",
    columns: [
      {
        label: "Menu",
        links: [
          { label: "Product", href: "#product" },
          { label: "Agents", href: "#agents" },
          { label: "Customers", href: "#customers" },
          { label: "Careers", href: "#careers" },
        ],
      },
      {
        label: "Legal",
        links: [
          { label: "Terms of Service", href: "#terms" },
          { label: "Privacy Policy", href: "#privacy" },
          { label: "Cookie Policy", href: "#cookies" },
          { label: "Security", href: "#security" },
        ],
      },
    ],
  },
};

export type MotionConfig = typeof motionConfig;
