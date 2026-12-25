export const PROFILE = {
  login: "IlhamXkyo",
  name: "Ilham Xkyo",
  shortName: "Ilham",
  location: "Indonesia",
  timezone: "Asia/Jayapura",
  timezoneLabel: "WIT",
  bio: "just want to make something useful",
  reposCount: 43,
  languagesCount: 3,
  monthsBuilding: 9,
  starsCount: 1,
  joined: "2026-02-25",
  githubUrl: "https://github.com/IlhamXkyo",
  reposUrl: "https://github.com/IlhamXkyo?tab=repositories",
  siteUrl: "https://ilhamxkyo.github.io",
  avatarUrl: "https://avatars.githubusercontent.com/u/263917511?v=4",
  aboutLead: "I like making complex systems legible.",
  aboutParagraphs: [
    "Halo, I am Ilham, a full-stack web developer from Indonesia who prefers calm interfaces and transparent machinery. My GitHub is an active workshop: 43 public repositories shipped since February 2026 across JavaScript, Python, and PHP.",
    "Part of the work is diagnostic tooling: small zero-dependency lenses that expose what an LLM stream, an MCP server, or AI-heavy prose is actually doing underneath. Another part is interactive physics: fluid tunnels, chaotic pendulums, particle chemistry, and procedural sound running straight in the browser.",
    "One rule holds across every repository: no unnecessary dependencies, no decorative noise."
  ],
  stats: [
    { value: "43", label: "Public repositories" },
    { value: "03", label: "Core languages" },
    { value: "09", label: "Months shipping" },
    { value: "01", label: "GitHub star" }
  ],
  languageMix: [
    { language: "JavaScript", percent: 58 },
    { language: "Python", percent: 19 },
    { language: "CSS / HTML", percent: 13 },
    { language: "PHP", percent: 10 }
  ]
};

export const SELECTED_WORK = [
  {
    id: "sse-lens",
    index: "01",
    title: "sse-lens",
    subtitle: "LLM & Server-Sent Events stream profiler",
    category: "Developer tooling",
    year: "2026",
    language: "JavaScript",
    featuredSpan: "wide",
    summary:
      "Zero-dependency CLI that profiles and benchmarks Server-Sent Events and LLM streams: time-to-first-token, inter-token cadence, jitter spikes, and stream stability.",
    problem:
      "Streaming AI endpoints often feel sluggish even when average throughput looks healthy. Without per-event timestamps, silent stalls and irregular token bursts stay invisible behind HTTP 200 logs.",
    approach:
      "Built a zero-dependency streaming parser in plain Node.js that timestamps every SSE frame in real time, tracks TTFT and percentile cadence histograms, and exports clean terminal reports without pulling external packages.",
    metrics: [
      { label: "Runtime deps", value: "0" },
      { label: "Focus", value: "TTFT / Cadence" },
      { label: "Language", value: "JavaScript" }
    ],
    tags: ["CLI", "LLM streaming", "TTFT", "Zero-dep"],
    repoUrl: "https://github.com/IlhamXkyo/sse-lens",
    cloneCmd: "git clone https://github.com/IlhamXkyo/sse-lens.git",
    specimenHint: "Live token cadence & jitter trace"
  },
  {
    id: "aeroflow-lab",
    index: "02",
    title: "aeroflow-lab",
    subtitle: "Interactive wind tunnel & vortex acoustics",
    category: "Interactive simulation",
    year: "2026",
    language: "JavaScript",
    featuredSpan: "standard",
    summary:
      "Browser wind tunnel featuring Eulerian Navier-Stokes fluid telemetry and procedural acoustic vortex shedding you can hear.",
    problem:
      "Fluid dynamics textbooks freeze flow into static vector diagrams. Changing angle of attack or flow speed rarely translates into immediate visual and auditory intuition.",
    approach:
      "Implemented a real-time 2D Eulerian solver on HTML5 Canvas paired with a Strouhal-frequency Web Audio oscillator so vortex shedding behind an obstacle becomes both visible and audible as you manipulate flow speed.",
    metrics: [
      { label: "Solver", value: "Eulerian 2D" },
      { label: "Audio", value: "Web Audio API" },
      { label: "Target", value: "60 fps" }
    ],
    tags: ["Fluid sim", "Navier-Stokes", "Web Audio", "Canvas"],
    repoUrl: "https://github.com/IlhamXkyo/aeroflow-lab",
    cloneCmd: "git clone https://github.com/IlhamXkyo/aeroflow-lab.git",
    specimenHint: "Move pointer across airfoil to steer wake"
  },
  {
    id: "mcp-lens",
    index: "03",
    title: "mcp-lens",
    subtitle: "Model Context Protocol token & schema auditor",
    category: "Developer tooling",
    year: "2026",
    language: "JavaScript",
    featuredSpan: "standard",
    summary:
      "Inspects Model Context Protocol servers, profiles tool-definition token weight, and flags schema bloat before your agent pays for it.",
    problem:
      "Attaching several MCP servers quietly injects thousands of tokens of verbose JSON Schema into every agent turn, draining context budgets before a user asks a single question.",
    approach:
      "Created a JSON-RPC inspector that connects directly to MCP servers, enumerates tool/resource payloads, estimates per-schema token weight, and highlights oversized descriptions for trimming.",
    metrics: [
      { label: "Protocol", value: "JSON-RPC 2.0" },
      { label: "Audit target", value: "Tool schemas" },
      { label: "Language", value: "JavaScript" }
    ],
    tags: ["MCP", "JSON-RPC", "Token audit"],
    repoUrl: "https://github.com/IlhamXkyo/mcp-lens",
    cloneCmd: "git clone https://github.com/IlhamXkyo/mcp-lens.git",
    specimenHint: "Hover schema blocks to inspect token weight"
  },
  {
    id: "air-swipe-keyboard",
    index: "04",
    title: "air-swipe keyboard",
    subtitle: "Touchless Indonesian gesture typing & TTS",
    category: "Applied AI & vision",
    year: "2026",
    language: "Python",
    featuredSpan: "wide-alt",
    summary:
      "A floating QWERTY typed in mid-air: MediaPipe hand tracking, a custom Indonesian swipe-path decoder, and instant text-to-speech output.",
    problem:
      "Touchless air-typing demos usually expect slow single-key air taps and English-only lexicons, making natural Indonesian input awkward and tiring.",
    approach:
      "Paired 21-point MediaPipe hand landmark tracking with a geometric path-matching decoder tuned for Indonesian vocabulary and instant speech synthesis so continuous mid-air swipes resolve into spoken words.",
    metrics: [
      { label: "Tracking", value: "21 Landmarks" },
      { label: "Lexicon", value: "Bahasa ID" },
      { label: "Output", value: "Instant TTS" }
    ],
    tags: ["MediaPipe", "Swipe decoder", "TTS", "Python"],
    repoUrl: "https://github.com/IlhamXkyo/air-swipe-keyboard-id",
    cloneCmd: "git clone https://github.com/IlhamXkyo/air-swipe-keyboard-id.git",
    specimenHint: "Simulated mid-air swipe trace across QWERTY"
  },
  {
    id: "slop-lens",
    index: "05",
    title: "slop-lens",
    subtitle: "Stylometrics inspector & AI-writing linter",
    category: "Developer tooling",
    year: "2026",
    language: "JavaScript",
    stars: 1,
    featuredSpan: "standard",
    summary:
      "Real-time stylometrics inspector and heuristic linter for AI-flavoured prose. The first repository in the workshop to earn a GitHub star.",
    problem:
      "AI-generated copy repeats predictable cadences, hollow transitions, and uniform sentence lengths that dilute authentic technical writing.",
    approach:
      "Combined sentence-length variance (burstiness), cliché density scoring, and live phrase highlighting into a fast client-side linter that scores drafts as you type.",
    metrics: [
      { label: "GitHub stars", value: "01" },
      { label: "Signals", value: "Burstiness / Cliché" },
      { label: "Mode", value: "Real-time" }
    ],
    tags: ["Stylometrics", "Linter", "Writing"],
    repoUrl: "https://github.com/IlhamXkyo/slop-lens",
    cloneCmd: "git clone https://github.com/IlhamXkyo/slop-lens.git",
    specimenHint: "Toggle sample to compare AI vs human cadence"
  },
  {
    id: "roblox-store",
    index: "06",
    title: "roblox store",
    subtitle: "End-to-end native PHP & MySQL commerce",
    category: "Web application",
    year: "2026",
    language: "PHP",
    featuredSpan: "standard",
    summary:
      "Full e-commerce build in native PHP and MySQL: authentication, catalogue, cart, order tracking, user reviews, and an admin CRUD dashboard.",
    problem:
      "Campus web assignments often stop at bare CRUD tables without proper session security, input sanitization, or realistic storefront workflows.",
    approach:
      "Treated the assignment as a complete product from day one: prepared SQL statements, CSRF tokens, XSS escaping, structured order-state transitions, and a full admin inventory console without framework bloat.",
    metrics: [
      { label: "Stack", value: "PHP / MySQL" },
      { label: "Hardening", value: "CSRF / XSS" },
      { label: "Scope", value: "Full CRUD" }
    ],
    tags: ["PHP", "MySQL", "Auth", "CSRF/XSS"],
    repoUrl: "https://github.com/IlhamXkyo/roblox-store-task",
    cloneCmd: "git clone https://github.com/IlhamXkyo/roblox-store-task.git",
    specimenHint: "Request & security pipeline schematic"
  },
  {
    id: "the-portfolio",
    index: "07",
    title: "IlhamXkyo.github.io",
    subtitle: "Zero-build optical workshop & living index",
    category: "Web application",
    year: "2026",
    language: "JavaScript",
    featuredSpan: "standard",
    summary:
      "The public home of the workshop: a zero-build living catalog of instruments, simulations, and software built to make complex systems easier to see.",
    problem:
      "Static developer portfolios rarely demonstrate how an engineer actually thinks about performance, visual hierarchy, and browser physics.",
    approach:
      "Architected with pure HTML, modern CSS (APCA contrast tokens, View Transitions, Scroll-Driven Animations, native top-layer dialogs), and Canvas specimens that pause off-screen to preserve battery and 60fps.",
    metrics: [
      { label: "Build step", value: "None" },
      { label: "Motion", value: "60 fps gated" },
      { label: "Accessibility", value: "APCA / ARIA" }
    ],
    tags: ["HTML / CSS / JS", "Canvas", "View Transitions"],
    repoUrl: "https://github.com/IlhamXkyo/IlhamXkyo.github.io",
    cloneCmd: "git clone https://github.com/IlhamXkyo/IlhamXkyo.github.io.git",
    specimenHint: "Optical frame-budget & token blueprint"
  }
];

export const CRAFT_DISCIPLINES = [
  {
    id: "tooling",
    index: "01",
    title: "Developer tooling",
    count: "05 repos",
    summary:
      "Inspectors, profilers, and linters for the AI-era toolchain. Small CLIs with zero runtime dependencies that show where tokens, schemas, and git history actually go.",
    capabilities: ["SSE benchmarking", "MCP JSON-RPC", "Context auditing", "Git hygiene", "Stylometrics"],
    repos: [
      { name: "sse-lens", url: "https://github.com/IlhamXkyo/sse-lens" },
      { name: "mcp-lens", url: "https://github.com/IlhamXkyo/mcp-lens" },
      { name: "context-sentry", url: "https://github.com/IlhamXkyo/context-sentry" },
      { name: "repoboost", url: "https://github.com/IlhamXkyo/repoboost" },
      { name: "slop-lens", url: "https://github.com/IlhamXkyo/slop-lens" }
    ]
  },
  {
    id: "simulation",
    index: "02",
    title: "Interactive simulation",
    count: "06 repos",
    summary:
      "Physics rendered with hand-written math: Eulerian fluids, chaotic pendulums with RK4 integration, emergent artificial chemistry, and procedural browser sound.",
    capabilities: ["HTML5 Canvas", "Web Audio API", "Navier-Stokes", "RK4 chaos", "Three.js"],
    repos: [
      { name: "aeroflow-lab", url: "https://github.com/IlhamXkyo/aeroflow-lab" },
      { name: "torsion-lab", url: "https://github.com/IlhamXkyo/torsion-lab" },
      { name: "BioGenesis", url: "https://github.com/IlhamXkyo/BioGenesis" },
      { name: "AetherPulse", url: "https://github.com/IlhamXkyo/AetherPulse" },
      { name: "PegRogue", url: "https://github.com/IlhamXkyo/PegRogue" },
      { name: "NeonDrift", url: "https://github.com/IlhamXkyo/NeonDrift" }
    ]
  },
  {
    id: "web",
    index: "03",
    title: "Web applications",
    count: "04 repos",
    summary:
      "End-to-end applications built cleanly from database schema to browser frame: authentication, catalogues, carts, tracking, admin dashboards, and expressive front-end systems.",
    capabilities: ["Native PHP", "MySQL", "Auth & CSRF/XSS", "CRUD dashboards", "Modern CSS"],
    repos: [
      { name: "roblox-store-task", url: "https://github.com/IlhamXkyo/roblox-store-task" },
      { name: "sentimen-forex-web", url: "https://github.com/IlhamXkyo/sentimen-forex-web" },
      { name: "neon-calculator", url: "https://github.com/IlhamXkyo/neon-calculator" },
      { name: "IlhamXkyo.github.io", url: "https://github.com/IlhamXkyo/IlhamXkyo.github.io" }
    ]
  },
  {
    id: "ai",
    index: "04",
    title: "Applied AI & vision",
    count: "04 repos",
    summary:
      "Practical models solving concrete daily problems: touchless Indonesian hand-gesture keyboards, comic screen reading with voice, live conversation translation, and signal math.",
    capabilities: ["MediaPipe", "Swipe decoding", "Text-to-speech", "Live translation", "Python"],
    repos: [
      { name: "air-swipe-keyboard-id", url: "https://github.com/IlhamXkyo/air-swipe-keyboard-id" },
      { name: "TRSLT_RL_KYO_v1", url: "https://github.com/IlhamXkyo/TRSLT_RL_KYO_v1" },
      { name: "comic-voice-reader", url: "https://github.com/IlhamXkyo/comic-voice-reader" },
      { name: "XAUUSD-Trading-Signal-simulasi", url: "https://github.com/IlhamXkyo/XAUUSD-Trading-Signal-simulasi" }
    ]
  }
];

export const ARCHIVE_REPOS = [
  {
    index: "01",
    title: "IlhamXkyo.github.io",
    cat: "web",
    categoryLabel: "Web",
    year: "2026",
    language: "JavaScript",
    stars: 0,
    description: "Personal portfolio and living optical workshop index.",
    url: "https://github.com/IlhamXkyo/IlhamXkyo.github.io",
    workId: "the-portfolio"
  },
  {
    index: "02",
    title: "air-swipe-keyboard-id",
    cat: "ai",
    categoryLabel: "AI & Audio",
    year: "2026",
    language: "Python",
    stars: 0,
    description: "Touchless floating QWERTY with MediaPipe gestures, Indonesian swipe decoding, and instant TTS.",
    url: "https://github.com/IlhamXkyo/air-swipe-keyboard-id",
    workId: "air-swipe-keyboard"
  },
  {
    index: "03",
    title: "sse-lens",
    cat: "tools",
    categoryLabel: "Tooling",
    year: "2026",
    language: "JavaScript",
    stars: 0,
    description: "CLI for profiling and benchmarking SSE and LLM streams: TTFT, cadence, stability.",
    url: "https://github.com/IlhamXkyo/sse-lens",
    workId: "sse-lens"
  },
  {
    index: "04",
    title: "slop-lens",
    cat: "tools",
    categoryLabel: "Tooling",
    year: "2026",
    language: "JavaScript",
    stars: 1,
    description: "Real-time anti-slop stylometrics inspector and AI-writing heuristic linter.",
    url: "https://github.com/IlhamXkyo/slop-lens",
    workId: "slop-lens"
  },
  {
    index: "05",
    title: "aeroflow-lab",
    cat: "sim",
    categoryLabel: "Simulation",
    year: "2026",
    language: "JavaScript",
    stars: 0,
    description: "Wind tunnel with Eulerian Navier-Stokes telemetry and acoustic vortex shedding.",
    url: "https://github.com/IlhamXkyo/aeroflow-lab",
    workId: "aeroflow-lab"
  },
  {
    index: "06",
    title: "torsion-lab",
    cat: "sim",
    categoryLabel: "Simulation",
    year: "2026",
    language: "JavaScript",
    stars: 0,
    description: "Kinetic chaos lab: phase-space telemetry, Lyapunov exponents, RK4, and acoustic resonance.",
    url: "https://github.com/IlhamXkyo/torsion-lab"
  },
  {
    index: "07",
    title: "BioGenesis",
    cat: "sim",
    categoryLabel: "Simulation",
    year: "2026",
    language: "JavaScript",
    stars: 0,
    description: "Emergent artificial life and primordial particle chemistry sandbox.",
    url: "https://github.com/IlhamXkyo/BioGenesis"
  },
  {
    index: "08",
    title: "AetherPulse",
    cat: "sim",
    categoryLabel: "Simulation",
    year: "2026",
    language: "JavaScript",
    stars: 0,
    description: "3D generative particle symphony with procedural spatial audio.",
    url: "https://github.com/IlhamXkyo/AetherPulse"
  },
  {
    index: "09",
    title: "PegRogue",
    cat: "sim",
    categoryLabel: "Simulation",
    year: "2026",
    language: "JavaScript",
    stars: 0,
    description: "Physics roguelike pachinko and relic deckbuilder inspired by Peglin and Balatro.",
    url: "https://github.com/IlhamXkyo/PegRogue"
  },
  {
    index: "10",
    title: "NeonDrift",
    cat: "sim",
    categoryLabel: "Simulation",
    year: "2026",
    language: "JavaScript",
    stars: 0,
    description: "3D arcade midnight expressway drifter and traffic dodger.",
    url: "https://github.com/IlhamXkyo/NeonDrift"
  },
  {
    index: "11",
    title: "neon-calculator",
    cat: "web",
    categoryLabel: "Web",
    year: "2026",
    language: "CSS",
    stars: 0,
    description: "A neon-lit calculator experiment and the first repository on the account.",
    url: "https://github.com/IlhamXkyo/neon-calculator"
  },
  {
    index: "12",
    title: "XAUUSD-Trading-Signal-simulasi",
    cat: "ai",
    categoryLabel: "AI & Audio",
    year: "2026",
    language: "Python",
    stars: 0,
    description: "Gold signal calculation simulator.",
    url: "https://github.com/IlhamXkyo/XAUUSD-Trading-Signal-simulasi"
  },
  {
    index: "13",
    title: "sentimen-forex-web",
    cat: "web",
    categoryLabel: "Web",
    year: "2026",
    language: "HTML",
    stars: 0,
    description: "Forex sentiment web experiment.",
    url: "https://github.com/IlhamXkyo/sentimen-forex-web"
  },
  {
    index: "14",
    title: "TRSLT_RL_KYO_v1",
    cat: "ai",
    categoryLabel: "AI & Audio",
    year: "2026",
    language: "Python",
    stars: 0,
    description: "Audio-to-text translation for live conversations in hangout games.",
    url: "https://github.com/IlhamXkyo/TRSLT_RL_KYO_v1"
  },
  {
    index: "15",
    title: "comic-voice-reader",
    cat: "ai",
    categoryLabel: "AI & Audio",
    year: "2026",
    language: "Python",
    stars: 0,
    description: "Comic screen reader with panel-aware styling, smart scroll tracking, and instant voice.",
    url: "https://github.com/IlhamXkyo/comic-voice-reader"
  },
  {
    index: "16",
    title: "roblox-store-task",
    cat: "web",
    categoryLabel: "Web",
    year: "2026",
    language: "PHP",
    stars: 0,
    description: "Roblox item e-commerce: auth, catalogue, cart, tracking, reviews, and admin CRUD.",
    url: "https://github.com/IlhamXkyo/roblox-store-task",
    workId: "roblox-store"
  },
  {
    index: "17",
    title: "repoboost",
    cat: "tools",
    categoryLabel: "Tooling",
    year: "2026",
    language: "JavaScript",
    stars: 0,
    description: "Git repository velocity booster, bloat purifier, and ghost-diff eliminator.",
    url: "https://github.com/IlhamXkyo/repoboost"
  },
  {
    index: "18",
    title: "mcp-lens",
    cat: "tools",
    categoryLabel: "Tooling",
    year: "2026",
    language: "JavaScript",
    stars: 0,
    description: "MCP server inspection, token-weight profiling, and schema bloat auditing.",
    url: "https://github.com/IlhamXkyo/mcp-lens",
    workId: "mcp-lens"
  },
  {
    index: "19",
    title: "context-sentry",
    cat: "tools",
    categoryLabel: "Tooling",
    year: "2026",
    language: "JavaScript",
    stars: 0,
    description: "Universal AI context and token bloat profiler that syncs ignore rules.",
    url: "https://github.com/IlhamXkyo/context-sentry"
  }
];

export const JOURNEY_MILESTONES = [
  {
    date: "FEB 2026",
    title: "First signal",
    text: "The account opens with a small experiment committed in public.",
    links: [{ label: "neon-calculator", url: "https://github.com/IlhamXkyo/neon-calculator" }]
  },
  {
    date: "AUG 2026",
    title: "Shipping for real",
    text: "Native PHP, MySQL, authentication, cart, tracking, and admin CRUD: a campus project treated like a shipped product.",
    links: [{ label: "roblox-store-task", url: "https://github.com/IlhamXkyo/roblox-store-task" }]
  },
  {
    date: "SEP 2026",
    title: "The laboratory",
    text: "Fluids, chaos, particles, sound, games, and voice utilities built in rapid succession.",
    links: [
      { label: "BioGenesis", url: "https://github.com/IlhamXkyo/BioGenesis" },
      { label: "AetherPulse", url: "https://github.com/IlhamXkyo/AetherPulse" },
      { label: "PegRogue", url: "https://github.com/IlhamXkyo/PegRogue" },
      { label: "NeonDrift", url: "https://github.com/IlhamXkyo/NeonDrift" },
      { label: "TRSLT_RL_KYO_v1", url: "https://github.com/IlhamXkyo/TRSLT_RL_KYO_v1" },
      { label: "comic-voice-reader", url: "https://github.com/IlhamXkyo/comic-voice-reader" }
    ]
  },
  {
    date: "OCT 2026",
    title: "Instruments",
    text: "The lens family takes shape alongside the first public portfolio. Observation turns into a dedicated craft.",
    links: [
      { label: "slop-lens", url: "https://github.com/IlhamXkyo/slop-lens" },
      { label: "repoboost", url: "https://github.com/IlhamXkyo/repoboost" },
      { label: "mcp-lens", url: "https://github.com/IlhamXkyo/mcp-lens" },
      { label: "context-sentry", url: "https://github.com/IlhamXkyo/context-sentry" }
    ]
  },
  {
    date: "NOV 2026",
    title: "Touchless",
    text: "Streams measured down to the millisecond, paired with a floating keyboard operated in mid-air.",
    links: [
      { label: "sse-lens", url: "https://github.com/IlhamXkyo/sse-lens" },
      { label: "air-swipe-keyboard-id", url: "https://github.com/IlhamXkyo/air-swipe-keyboard-id" }
    ]
  },
  {
    date: "NOW",
    title: "Next signal",
    text: "43 public repositories and still shipping. The next instrument is usually already open in a terminal tab.",
    links: [{ label: "All 43 repositories", url: "https://github.com/IlhamXkyo?tab=repositories" }]
  }
];
