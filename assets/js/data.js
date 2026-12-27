export const PROFILE = {
  login: "IlhamXkyo",
  name: "Ilham Xkyo",
  location: "Indonesia",
  timezone: "Asia/Jayapura",
  timezoneLabel: "WIT",
  bio: "just want to make something useful",
  reposCount: 49,
  languagesCount: 3,
  monthsBuilding: 10,
  starsCount: 1,
  joined: "2026-02-25",
  githubUrl: "https://github.com/IlhamXkyo",
  reposUrl: "https://github.com/IlhamXkyo?tab=repositories",
  siteUrl: "https://ilhamxkyo.github.io",
  avatarUrl: "https://avatars.githubusercontent.com/u/263917511?v=4",
  aboutParagraphs: [
    "Halo, I am Ilham, a full-stack web developer from Indonesia building calm machinery and tactile browser experiments. Since February 2026, my GitHub has grown into an active workshop of 49 public repositories across JavaScript, TypeScript, Python, and PHP.",
    "Half the workshop builds diagnostic lenses: zero-dependency CLIs that expose LLM stream cadence, MCP token bloat, and AI-flavoured prose. The other half explores live physics: Eulerian wind tunnels, chaotic pendulums, artificial chemistry, and touchless gesture input.",
    "One rule stays consistent: zero unnecessary dependencies, zero dead pixels."
  ],
  stats: [
    { value: 49, display: "49", label: "Public repos" },
    { value: 3, display: "03", label: "Core languages" },
    { value: 10, display: "10", label: "Months shipping" },
    { value: 1, display: "01", label: "GitHub star" }
  ],
  languageMix: [
    { language: "JavaScript", percent: 52, color: "#ff521b" },
    { language: "Python", percent: 22, color: "#2dd4a8" },
    { language: "HTML / CSS", percent: 15, color: "#ffaa3b" },
    { language: "TypeScript", percent: 9, color: "#60a5fa" },
    { language: "PHP", percent: 2, color: "#c2bdb3" }
  ]
};

export const MANIFESTO_WORDS = [
  { text: "Most", hi: false },
  { text: "software", hi: false },
  { text: "hides", hi: false },
  { text: "its", hi: false },
  { text: "machinery", hi: true },
  { text: "behind", hi: false },
  { text: "black", hi: false },
  { text: "boxes.", hi: false },
  { text: "I", hi: false },
  { text: "build", hi: false },
  { text: "zero-dependency", hi: true },
  { text: "lenses,", hi: true },
  { text: "real-time", hi: false },
  { text: "physics", hi: true },
  { text: "laboratories,", hi: false },
  { text: "and", hi: false },
  { text: "full-stack", hi: false },
  { text: "tools", hi: false },
  { text: "that", hi: false },
  { text: "let", hi: false },
  { text: "you", hi: false },
  { text: "see", hi: true },
  { text: "and", hi: false },
  { text: "touch", hi: true },
  { text: "what", hi: false },
  { text: "runs", hi: false },
  { text: "underneath.", hi: false }
];

export const SELECTED_WORK = [
  {
    id: "aeroflow-lab",
    index: "01",
    title: "aeroflow-lab",
    subtitle: "Interactive Eulerian wind tunnel and acoustic vortex shedding",
    category: "Interactive simulation",
    year: "2026",
    language: "JavaScript",
    accent: "#ff521b",
    cursorLabel: "DRAG WING",
    interactiveLabel: "DRAG AIRFOIL TO STEER WAKE",
    summary:
      "A browser wind tunnel pairing real-time Navier-Stokes fluid telemetry with Strouhal acoustic vortex shedding you can steer and hear.",
    problem:
      "Fluid dynamics diagrams freeze motion into static textbook arrows. Changing angle of attack or flow speed rarely gives immediate visual and acoustic intuition.",
    approach:
      "Built a real-time 2D Eulerian flow solver on Canvas coupled with Web Audio vortex oscillation so wake turbulence reacts physically as you drag the wing.",
    metrics: [
      { label: "Physics", value: "Eulerian 2D" },
      { label: "Audio", value: "Web Audio API" },
      { label: "Frame target", value: "60 fps" }
    ],
    tags: ["Fluid sim", "Navier-Stokes", "Web Audio"],
    repoUrl: "https://github.com/IlhamXkyo/aeroflow-lab",
    cloneCmd: "git clone https://github.com/IlhamXkyo/aeroflow-lab.git"
  },
  {
    id: "air-swipe-keyboard",
    index: "02",
    title: "air-swipe keyboard",
    subtitle: "Touchless Indonesian gesture typing and instant TTS",
    category: "Applied AI & vision",
    year: "2026",
    language: "Python",
    accent: "#ffaa3b",
    cursorLabel: "SWIPE KEYS",
    interactiveLabel: "DRAG ACROSS KEYS TO SWIPE",
    summary:
      "A floating QWERTY typed in mid-air using 21-point MediaPipe hand tracking, an Indonesian swipe-path decoder, and instant speech synthesis.",
    problem:
      "Air-typing prototypes usually force slow tap-by-tap English input, making natural Indonesian gesture typing impractical.",
    approach:
      "Combined MediaPipe 21-point hand landmarks with a geometric Indonesian lexicon swipe decoder and low-latency TTS so continuous mid-air strokes resolve into spoken words.",
    metrics: [
      { label: "Tracking", value: "21 Landmarks" },
      { label: "Lexicon", value: "Bahasa ID" },
      { label: "Voice", value: "Instant TTS" }
    ],
    tags: ["MediaPipe", "Swipe decoder", "TTS"],
    repoUrl: "https://github.com/IlhamXkyo/air-swipe-keyboard-id",
    cloneCmd: "git clone https://github.com/IlhamXkyo/air-swipe-keyboard-id.git"
  },
  {
    id: "sse-lens",
    index: "03",
    title: "sse-lens",
    subtitle: "Zero-dependency LLM and Server-Sent Events stream profiler",
    category: "Developer tooling",
    year: "2026",
    language: "JavaScript",
    accent: "#2dd4a8",
    cursorLabel: "FIRE STREAM",
    interactiveLabel: "FIRE LIVE STREAM SIMULATION",
    summary:
      "Profiles and benchmarks Server-Sent Events and LLM token streams: time-to-first-token, inter-token cadence, jitter spikes, and stream stability.",
    problem:
      "AI streams often feel sluggish despite healthy average throughput because silent stalls and irregular bursts disappear behind standard HTTP logs.",
    approach:
      "Authored a zero-dependency Node.js SSE frame profiler that timestamps every chunk, computes TTFT and jitter histograms, and exposes cadence drops live.",
    metrics: [
      { label: "Runtime deps", value: "0" },
      { label: "Signals", value: "TTFT / Jitter" },
      { label: "Runtime", value: "Node.js CLI" }
    ],
    tags: ["CLI", "LLM streaming", "TTFT"],
    repoUrl: "https://github.com/IlhamXkyo/sse-lens",
    cloneCmd: "git clone https://github.com/IlhamXkyo/sse-lens.git"
  },
  {
    id: "slop-lens",
    index: "04",
    title: "slop-lens",
    subtitle: "Live stylometrics inspector and AI-writing linter",
    category: "Developer tooling",
    year: "2026",
    language: "JavaScript",
    stars: 1,
    accent: "#ff521b",
    cursorLabel: "TYPE LIVE",
    interactiveLabel: "EDIT TEXT TO SCORE LIVE",
    summary:
      "Real-time stylometrics inspector and heuristic linter for AI-flavoured writing. The first repository in the workshop to earn a GitHub star.",
    problem:
      "LLM prose repeats uniform sentence lengths and hollow transition tropes that flatten authentic human writing.",
    approach:
      "Combined sentence-length variance (burstiness), cliché phrase detection, and cadence scoring into a real-time browser and CLI inspector.",
    metrics: [
      { label: "GitHub stars", value: "01" },
      { label: "Metrics", value: "Burstiness / Cliché" },
      { label: "Feedback", value: "Keystroke live" }
    ],
    tags: ["Stylometrics", "Linter", "Writing"],
    repoUrl: "https://github.com/IlhamXkyo/slop-lens",
    cloneCmd: "git clone https://github.com/IlhamXkyo/slop-lens.git"
  },
  {
    id: "mcp-lens",
    index: "05",
    title: "mcp-lens",
    subtitle: "MCP server token-weight profiler and schema bloat auditor",
    category: "Developer tooling",
    year: "2026",
    language: "JavaScript",
    accent: "#ffaa3b",
    cursorLabel: "INSPECT",
    interactiveLabel: "CLICK TRIM BLOAT TO AUDIT",
    summary:
      "Inspects Model Context Protocol servers, measures per-tool token overhead, and catches schema bloat before your agent pays for it.",
    problem:
      "Connecting multiple MCP servers silently injects thousands of tokens of verbose JSON Schema into every single prompt turn.",
    approach:
      "Built a direct JSON-RPC inspector that maps tool/resource payloads into proportional token budgets and pinpoints oversized schemas for trimming.",
    metrics: [
      { label: "Protocol", value: "JSON-RPC 2.0" },
      { label: "Savings demo", value: "-58% tokens" },
      { label: "Language", value: "JavaScript" }
    ],
    tags: ["MCP", "JSON-RPC", "Token audit"],
    repoUrl: "https://github.com/IlhamXkyo/mcp-lens",
    cloneCmd: "git clone https://github.com/IlhamXkyo/mcp-lens.git"
  },
  {
    id: "torsion-lab",
    index: "06",
    title: "torsion-lab",
    subtitle: "RK4 kinetic chaos lab and phase-space attractor",
    category: "Interactive simulation",
    year: "2026",
    language: "JavaScript",
    accent: "#2dd4a8",
    cursorLabel: "FLING CHAOS",
    interactiveLabel: "CLICK STAGE TO PERTURB ORBIT",
    summary:
      "Kinetic chaos playground exploring RK4 double-pendulum integration, phase-space trails, Lyapunov divergence, and acoustic resonance.",
    problem:
      "Nonlinear chaos is hard to appreciate until you can perturb initial angles yourself and watch two near-identical trajectories tear apart.",
    approach:
      "Implemented a 4th-order Runge-Kutta browser integrator plotting luminous phase trails that respond instantly to pointer impulses.",
    metrics: [
      { label: "Integrator", value: "RK4" },
      { label: "Analysis", value: "Lyapunov / Phase" },
      { label: "Render", value: "60 fps Canvas" }
    ],
    tags: ["RK4", "Chaos math", "Phase-space"],
    repoUrl: "https://github.com/IlhamXkyo/torsion-lab",
    cloneCmd: "git clone https://github.com/IlhamXkyo/torsion-lab.git"
  },
  {
    id: "roblox-store",
    index: "07",
    title: "roblox store",
    subtitle: "Full-stack native PHP and MySQL commerce build",
    category: "Web application",
    year: "2026",
    language: "PHP",
    accent: "#ff521b",
    cursorLabel: "STEP FLOW",
    interactiveLabel: "CLICK TO ADVANCE CHECKOUT",
    summary:
      "End-to-end e-commerce build in native PHP and MySQL: auth, item catalogue, cart, order tracking, reviews, and an admin CRUD console.",
    problem:
      "Academic CRUD builds often skip real security layers and cohesive customer order flows.",
    approach:
      "Engineered a complete storefront with PDO prepared statements, CSRF tokens, XSS escaping, live order status tracking, and inventory CRUD without heavy frameworks.",
    metrics: [
      { label: "Stack", value: "PHP / MySQL" },
      { label: "Security", value: "CSRF / PDO / XSS" },
      { label: "Modules", value: "Store + Admin" }
    ],
    tags: ["PHP", "MySQL", "CSRF/XSS"],
    repoUrl: "https://github.com/IlhamXkyo/roblox-store-task",
    cloneCmd: "git clone https://github.com/IlhamXkyo/roblox-store-task.git"
  }
];

export const CRAFT_DISCIPLINES = [
  {
    id: "tooling",
    index: "01",
    title: "Developer tooling",
    count: "05 REPOS",
    summary:
      "Inspectors, profilers, and linters for the AI-era toolchain. Zero-dependency CLIs that reveal where tokens, schemas, streams, and git diffs actually go.",
    capabilities: ["SSE profiling", "MCP JSON-RPC", "Context audit", "Git hygiene", "Stylometrics"],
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
    count: "06 REPOS",
    summary:
      "Physics you can poke and hear: Eulerian fluids, RK4 chaotic pendulums, primordial particle chemistry, spatial audio symphonies, and browser arcade builds.",
    capabilities: ["WebGL / Canvas", "Web Audio", "Navier-Stokes", "RK4 chaos", "Three.js"],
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
    count: "04 REPOS",
    summary:
      "Complete products from relational schema to browser compositor: authentication, catalogues, order tracking, dashboards, and expressive front-end systems.",
    capabilities: ["Native PHP", "MySQL", "Auth & CSRF/XSS", "CRUD consoles", "Modern CSS"],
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
    count: "04 REPOS",
    summary:
      "Practical models solving real interaction problems: mid-air Indonesian gesture keyboards, comic screen voice readers, live game chat translation, and signal simulation.",
    capabilities: ["MediaPipe", "Swipe decoding", "TTS", "Live translation", "Python"],
    repos: [
      { name: "air-swipe-keyboard-id", url: "https://github.com/IlhamXkyo/air-swipe-keyboard-id" },
      { name: "TRSLT_RL_KYO_v1", url: "https://github.com/IlhamXkyo/TRSLT_RL_KYO_v1" },
      { name: "comic-voice-reader", url: "https://github.com/IlhamXkyo/comic-voice-reader" },
      { name: "XAUUSD-Trading-Signal-simulasi", url: "https://github.com/IlhamXkyo/XAUUSD-Trading-Signal-simulasi" }
    ]
  }
];

export const ARCHIVE_REPOS = [
  { index: "01", title: "IlhamXkyo.github.io", cat: "web", categoryLabel: "Web", language: "JavaScript", stars: 0, description: "Living optical playground portfolio with real-time WebGL fluid and playable labs.", url: "https://github.com/IlhamXkyo/IlhamXkyo.github.io" },
  { index: "02", title: "air-swipe-keyboard-id", cat: "ai", categoryLabel: "AI & Audio", language: "Python", stars: 0, description: "Touchless floating QWERTY with MediaPipe gestures, Indonesian swipe decoding, and instant TTS.", url: "https://github.com/IlhamXkyo/air-swipe-keyboard-id" },
  { index: "03", title: "sse-lens", cat: "tools", categoryLabel: "Tooling", language: "JavaScript", stars: 0, description: "CLI for profiling and benchmarking SSE and LLM streams: TTFT, cadence, stability.", url: "https://github.com/IlhamXkyo/sse-lens" },
  { index: "04", title: "slop-lens", cat: "tools", categoryLabel: "Tooling", language: "JavaScript", stars: 1, description: "Real-time anti-slop stylometrics inspector and AI-writing heuristic linter.", url: "https://github.com/IlhamXkyo/slop-lens" },
  { index: "05", title: "aeroflow-lab", cat: "sim", categoryLabel: "Simulation", language: "JavaScript", stars: 0, description: "Wind tunnel with Eulerian Navier-Stokes telemetry and acoustic vortex shedding.", url: "https://github.com/IlhamXkyo/aeroflow-lab" },
  { index: "06", title: "torsion-lab", cat: "sim", categoryLabel: "Simulation", language: "JavaScript", stars: 0, description: "Kinetic chaos lab: phase-space telemetry, Lyapunov exponents, RK4, and acoustic resonance.", url: "https://github.com/IlhamXkyo/torsion-lab" },
  { index: "07", title: "BioGenesis", cat: "sim", categoryLabel: "Simulation", language: "JavaScript", stars: 0, description: "Emergent artificial life and primordial particle chemistry sandbox.", url: "https://github.com/IlhamXkyo/BioGenesis" },
  { index: "08", title: "AetherPulse", cat: "sim", categoryLabel: "Simulation", language: "JavaScript", stars: 0, description: "3D generative particle symphony with procedural spatial audio.", url: "https://github.com/IlhamXkyo/AetherPulse" },
  { index: "09", title: "PegRogue", cat: "sim", categoryLabel: "Simulation", language: "JavaScript", stars: 0, description: "Physics roguelike pachinko and relic deckbuilder inspired by Peglin and Balatro.", url: "https://github.com/IlhamXkyo/PegRogue" },
  { index: "10", title: "NeonDrift", cat: "sim", categoryLabel: "Simulation", language: "JavaScript", stars: 0, description: "3D arcade midnight expressway drifter and traffic dodger.", url: "https://github.com/IlhamXkyo/NeonDrift" },
  { index: "11", title: "neon-calculator", cat: "web", categoryLabel: "Web", language: "CSS", stars: 0, description: "A neon-lit calculator experiment and the first repository on the account.", url: "https://github.com/IlhamXkyo/neon-calculator" },
  { index: "12", title: "XAUUSD-Trading-Signal-simulasi", cat: "ai", categoryLabel: "AI & Audio", language: "Python", stars: 0, description: "Gold signal calculation simulator.", url: "https://github.com/IlhamXkyo/XAUUSD-Trading-Signal-simulasi" },
  { index: "13", title: "sentimen-forex-web", cat: "web", categoryLabel: "Web", language: "HTML", stars: 0, description: "Forex sentiment web experiment.", url: "https://github.com/IlhamXkyo/sentimen-forex-web" },
  { index: "14", title: "TRSLT_RL_KYO_v1", cat: "ai", categoryLabel: "AI & Audio", language: "Python", stars: 0, description: "Audio-to-text translation for live conversations in hangout games.", url: "https://github.com/IlhamXkyo/TRSLT_RL_KYO_v1" },
  { index: "15", title: "comic-voice-reader", cat: "ai", categoryLabel: "AI & Audio", language: "Python", stars: 0, description: "Comic screen reader with comic-book styling, smart scroll tracking, and instant voice.", url: "https://github.com/IlhamXkyo/comic-voice-reader" },
  { index: "16", title: "roblox-store-task", cat: "web", categoryLabel: "Web", language: "PHP", stars: 0, description: "Roblox item e-commerce: auth, catalogue, cart, tracking, reviews, and admin CRUD.", url: "https://github.com/IlhamXkyo/roblox-store-task" },
  { index: "17", title: "repoboost", cat: "tools", categoryLabel: "Tooling", language: "JavaScript", stars: 0, description: "Git repository velocity booster, bloat purifier, and ghost-diff eliminator.", url: "https://github.com/IlhamXkyo/repoboost" },
  { index: "18", title: "mcp-lens", cat: "tools", categoryLabel: "Tooling", language: "JavaScript", stars: 0, description: "MCP server inspection, token-weight profiling, and schema bloat auditing.", url: "https://github.com/IlhamXkyo/mcp-lens" },
  { index: "19", title: "context-sentry", cat: "tools", categoryLabel: "Tooling", language: "JavaScript", stars: 0, description: "Universal AI context and token bloat profiler that syncs ignore files.", url: "https://github.com/IlhamXkyo/context-sentry" }
];

export const JOURNEY_MILESTONES = [
  {
    date: "FEB 2026",
    title: "First signal",
    text: "The account opens with a small loud experiment committed in public.",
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
    text: "Fluids, chaos, particles, sound, games, and voice readers shipped back to back.",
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
    text: "The -lens family begins alongside the first portfolio release. Observation turns into a dedicated craft.",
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
    text: "Streams measured down to the millisecond, paired with a floating Indonesian keyboard typed in mid-air.",
    links: [
      { label: "sse-lens", url: "https://github.com/IlhamXkyo/sse-lens" },
      { label: "air-swipe-keyboard-id", url: "https://github.com/IlhamXkyo/air-swipe-keyboard-id" }
    ]
  },
  {
    date: "NOW",
    title: "Next signal",
    text: "49 public repositories and counting. The next lab is usually already open in a terminal tab.",
    links: [{ label: "All 49 repositories", url: "https://github.com/IlhamXkyo?tab=repositories" }]
  }
];
