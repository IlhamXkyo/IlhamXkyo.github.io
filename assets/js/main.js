import {
  PROFILE,
  MANIFESTO_WORDS,
  SELECTED_WORK,
  CRAFT_DISCIPLINES,
  ARCHIVE_REPOS,
  JOURNEY_MILESTONES
} from "./data.js?v=4";
import { initFluidBackground } from "./fluid-webgl.js?v=4";
import { mountProjectPlayground, analyzeSlopText } from "./playgrounds.js?v=4";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// 1. Optional Web Audio tactile click synthesizer (muted by default; user opt-in)
const soundEngine = (() => {
  let enabled = false;
  let ctx = null;
  function play(freq = 640) {
    if (!enabled || document.hidden) return;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.42, now + 0.02);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.025);
    } catch {
      // Audio unavailable
    }
  }
  return {
    play,
    toggle() {
      enabled = !enabled;
      if (enabled) play(780);
      return enabled;
    }
  };
})();

// Toast helper
const toastEl = document.getElementById("toast");
let toastTimer = 0;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2200);
}

// 2. Full-bleed WebGL2 GPU Fluid Background
const fluid = initFluidBackground(document.getElementById("fluid-bg"));
const fluidPauseBtn = document.getElementById("fluid-pause-btn");
const fluidPauseLabel = document.getElementById("fluid-pause-label");
function syncFluidPauseUI() {
  const p = fluid.isPaused();
  fluidPauseLabel.textContent = p ? "PLAY" : "PAUSE";
  fluidPauseBtn.setAttribute("aria-label", p ? "Play background fluid motion" : "Pause background fluid motion");
}
syncFluidPauseUI();
fluidPauseBtn.addEventListener("click", () => {
  fluid.togglePause();
  syncFluidPauseUI();
  soundEngine.play(620);
});

document.getElementById("hero-burst-btn").addEventListener("click", () => {
  fluid.burst(0.68, 0.5, 1.35);
  soundEngine.play(520);
});

// 3. Live WIT (Asia/Jayapura) Clock
const witClockEl = document.getElementById("wit-clock");
const footerClockEl = document.getElementById("footer-clock");
function updateClocks() {
  if (document.hidden) return;
  try {
    const now = new Date();
    const hhmm = new Intl.DateTimeFormat("en-GB", {
      timeZone: PROFILE.timezone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(now);
    const full = new Intl.DateTimeFormat("en-GB", {
      timeZone: PROFILE.timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(now);
    witClockEl.textContent = `${hhmm} ${PROFILE.timezoneLabel}`;
    footerClockEl.textContent = `${full} ${PROFILE.timezoneLabel}`;
  } catch {
    witClockEl.textContent = "WIT";
  }
}
updateClocks();
setInterval(updateClocks, 1000);

// Scroll progress fallback when animation-timeline: scroll() is unsupported
if (!window.CSS?.supports?.("animation-timeline", "scroll()")) {
  const bar = document.getElementById("scroll-progress");
  const onScrollBar = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
  };
  window.addEventListener("scroll", onScrollBar, { passive: true });
  onScrollBar();
}

// 4. Theme Polarity Switch (Obsidian <-> Archival Paper) with View Transitions
const themeBtn = document.getElementById("theme-toggle");
function toggleTheme() {
  const root = document.documentElement;
  const next = root.getAttribute("data-archetype") === "optical-obsidian" ? "archival-paper" : "optical-obsidian";
  const apply = () => {
    root.setAttribute("data-archetype", next);
    const isLight = next === "archival-paper";
    fluid.setLightMode(isLight);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isLight ? "#f4f0e8" : "#060608");
    themeBtn.setAttribute("aria-label", isLight ? "Switch to obsidian dark theme" : "Switch to archival paper light theme");
  };
  soundEngine.play(720);
  if (document.startViewTransition) document.startViewTransition(apply);
  else apply();
}
themeBtn.addEventListener("click", toggleTheme);

const soundBtn = document.getElementById("sound-toggle");
soundBtn.addEventListener("click", () => {
  const on = soundEngine.toggle();
  soundBtn.setAttribute("aria-pressed", String(on));
  soundBtn.setAttribute("aria-label", on ? "Mute tactile sound" : "Enable tactile sound");
  showToast(on ? "Tactile Web Audio enabled" : "Sound muted");
});

// Mobile Drawer
const mobileTrigger = document.getElementById("mobile-menu-trigger");
const mobileDrawer = document.getElementById("mobile-drawer");
function setMobileMenu(open) {
  mobileDrawer.hidden = !open;
  mobileTrigger.setAttribute("aria-expanded", String(open));
}
mobileTrigger.addEventListener("click", () => {
  soundEngine.play(580);
  setMobileMenu(mobileDrawer.hidden);
});
mobileDrawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMobileMenu(false)));

// 5. Native Dialog Top-Layer Exit & Light-Dismiss Fallbacks (modern-web-guidance)
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) return false;
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

async function closeTopLayer(dialog) {
  if (!dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute("data-closing", "");
    const anims = dialog.getAnimations({ subtree: true });
    if (anims.length > 0) {
      await Promise.race([
        Promise.allSettled(anims.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 600))
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  dialog.close();
}

function wireDialogFallbacks(dialog) {
  dialog.addEventListener("cancel", (e) => {
    if (!supportsTopLayerExit()) {
      e.preventDefault();
      closeTopLayer(dialog);
    }
  });
  dialog.addEventListener("close", () => {
    dialog.returnValue = "";
  });
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let downOut = false;
    dialog.addEventListener("pointerdown", (e) => { downOut = outside(e); });
    dialog.addEventListener("pointerup", (e) => { if (downOut && outside(e)) closeTopLayer(dialog); });
  }
}

// 6. Render Scroll-Scrubbed Manifesto Words
const manifestoTextEl = document.getElementById("manifesto-text");
manifestoTextEl.innerHTML = MANIFESTO_WORDS.map(
  (w) => `<span class="m-word ${w.hi ? "is-hi" : ""}">${w.text}</span>`
).join("");
const manifestoWords = [...manifestoTextEl.querySelectorAll(".m-word")];

// 7. Render Playable Selected Work Plates
const workTrack = document.getElementById("work-track");
const caseDialog = document.getElementById("case-dialog");
const caseKicker = document.getElementById("case-kicker");
const caseTitle = document.getElementById("case-title");
const caseSummary = document.getElementById("case-summary");
const caseMetrics = document.getElementById("case-metrics");
const caseProblem = document.getElementById("case-problem");
const caseApproach = document.getElementById("case-approach");
const caseTags = document.getElementById("case-tags");
const caseRepoLink = document.getElementById("case-repo-link");
const caseCopyBtn = document.getElementById("case-copy-clone");
let activeCloneCmd = "";

wireDialogFallbacks(caseDialog);
document.getElementById("case-close").addEventListener("click", () => {
  soundEngine.play(480);
  closeTopLayer(caseDialog);
});

caseCopyBtn.addEventListener("click", async () => {
  if (!activeCloneCmd) return;
  soundEngine.play(740);
  try {
    await navigator.clipboard.writeText(activeCloneCmd);
    caseCopyBtn.setAttribute("data-state", "copied");
    caseCopyBtn.textContent = "Copied git clone";
    showToast("Clone command copied");
    setTimeout(() => {
      caseCopyBtn.setAttribute("data-state", "idle");
      caseCopyBtn.textContent = "Copy git clone";
    }, 1800);
  } catch {
    showToast(activeCloneCmd);
  }
});

function openCaseStudy(workId) {
  const item = SELECTED_WORK.find((w) => w.id === workId);
  if (!item) return;
  soundEngine.play(660);
  caseKicker.textContent = `${item.index} · ${item.category} · ${item.year}`;
  caseTitle.textContent = item.title;
  caseSummary.textContent = item.summary;
  caseProblem.textContent = item.problem;
  caseApproach.textContent = item.approach;
  caseRepoLink.href = item.repoUrl;
  activeCloneCmd = item.cloneCmd;
  caseCopyBtn.setAttribute("data-state", "idle");
  caseCopyBtn.textContent = "Copy git clone";
  caseMetrics.innerHTML = item.metrics
    .map((m) => `<div><dt>${m.label}</dt><dd>${m.value}</dd></div>`)
    .join("");
  caseTags.innerHTML = item.tags.map((t) => `<span class="modal-tag">${t}</span>`).join("");
  caseDialog.showModal();
}

SELECTED_WORK.forEach((item) => {
  const card = document.createElement("article");
  card.className = "work-plate";
  const star = item.stars ? `<span class="plate-star">&#9733; ${item.stars}</span>` : "";

  card.innerHTML = `
    <div class="plate-stage" data-cursor="${item.cursorLabel}"></div>
    <div class="plate-body">
      <div class="plate-head-row">
        <h3 class="plate-title">${item.title}${star}</h3>
        <span class="plate-index mono tabular">${item.index} / 07</span>
      </div>
      <p class="plate-sub">${item.subtitle}</p>
      <div class="plate-bar mono">
        <span class="plate-cue">${item.interactiveLabel}</span>
        <button type="button" class="plate-case-btn mono" data-open-case="${item.id}" data-cursor="CASE">CASE STUDY &#8599;</button>
      </div>
    </div>
  `;

  workTrack.appendChild(card);
  mountProjectPlayground(card.querySelector(".plate-stage"), item.id, soundEngine.play);
  card.querySelector("[data-open-case]").addEventListener("click", () => openCaseStudy(item.id));
});

// 8. Render Workshop Profile & Real Interactive Typeable Terminal
document.getElementById("about-prose").innerHTML = PROFILE.aboutParagraphs.map((p) => `<p>${p}</p>`).join("");
const statsContainer = document.getElementById("about-stats");
statsContainer.innerHTML = PROFILE.stats
  .map((s) => `<div class="stat-item"><dd data-count-to="${s.value}">${s.display}</dd><dt>${s.label}</dt></div>`)
  .join("");

document.getElementById("lang-bar").innerHTML = PROFILE.languageMix
  .map((l) => `<span class="lang-seg" style="width:${l.percent}%;background:${l.color}"></span>`)
  .join("");
document.getElementById("lang-legend").innerHTML = PROFILE.languageMix
  .map((l) => `<li><span class="lang-swatch" style="background:${l.color}"></span>${l.language} ${l.percent}%</li>`)
  .join("");

// Animated count-up on stats when entering view
if (!reducedMotion) {
  let statsAnimated = false;
  const statObs = new IntersectionObserver(
    (entries) => {
      if (!entries[0]?.isIntersecting || statsAnimated) return;
      statsAnimated = true;
      statsContainer.querySelectorAll("[data-count-to]").forEach((el) => {
        const target = Number(el.dataset.countTo);
        const start = performance.now();
        const dur = 850;
        const step = (now) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const cur = Math.round(eased * target);
          el.textContent = String(cur).padStart(2, "0");
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    },
    { threshold: 0.3 }
  );
  statObs.observe(statsContainer);
}

// Live Typeable Interactive Terminal
const termOutput = document.getElementById("terminal-output");
const termForm = document.getElementById("terminal-form");
const termInput = document.getElementById("terminal-input");

function appendTerm(text, cls = "") {
  const p = document.createElement("p");
  p.className = `term-line ${cls}`.trim();
  p.textContent = text;
  termOutput.appendChild(p);
  termOutput.scrollTop = termOutput.scrollHeight;
}

function runTerminalCommand(raw) {
  const cmd = raw.trim();
  if (!cmd) return;
  appendTerm(`ilham@workshop ~$ ${cmd}`, "term-cmd");
  soundEngine.play(680);

  const lower = cmd.toLowerCase();
  if (lower === "help") {
    appendTerm("Available commands:", "term-muted");
    appendTerm("  whoami               show Ilham Xkyo profile & live WIT time");
    appendTerm("  ls labs              list featured interactive builds");
    appendTerm("  open <name>          open case study (e.g. open aeroflow-lab)");
    appendTerm("  slop <sentence>      run real-time slop-lens stylometrics scorer");
    appendTerm("  fluid burst          inject molten vortex burst into WebGL fluid");
    appendTerm("  theme                switch Obsidian / Archival Paper polarity");
    appendTerm("  clear                clear terminal history");
  } else if (lower === "whoami") {
    appendTerm("Ilham Xkyo (@IlhamXkyo) · Indonesia (WIT / UTC+9)", "term-ok");
    appendTerm("\"just want to make something useful\": 49 public repos since Feb 2026.");
  } else if (lower === "ls" || lower === "ls labs") {
    SELECTED_WORK.forEach((w) => appendTerm(`  ${w.index}  ${w.id.padEnd(20, " ")} [${w.language}]`));
  } else if (lower.startsWith("open ")) {
    const query = lower.slice(5).trim();
    const match = SELECTED_WORK.find((w) => w.id.includes(query) || w.title.toLowerCase().includes(query));
    if (match) {
      appendTerm(`Opening case study: ${match.title}...`, "term-ok");
      openCaseStudy(match.id);
    } else {
      appendTerm(`No featured lab matching "${query}". Try: ls labs`, "term-accent");
    }
  } else if (lower.startsWith("slop ")) {
    const sample = cmd.slice(5).replace(/^["']|["']$/g, "");
    const res = analyzeSlopText(sample);
    appendTerm(`slop-lens score: ${res.score}/100 (${res.verdict}) · burstiness ${res.burstiness}%`, res.score >= 60 ? "term-accent" : "term-ok");
    if (res.hits.length) appendTerm(`flagged cliches: ${res.hits.join(", ")}`, "term-muted");
  } else if (lower.startsWith("fluid")) {
    fluid.burst(0.66, 0.52, 1.6);
    fluid.burst(0.32, 0.45, 1.3);
    appendTerm("Injected dual vortex impulse into GPU fluid canvas.", "term-ok");
  } else if (lower === "theme") {
    toggleTheme();
    appendTerm(`Switched polarity -> ${document.documentElement.getAttribute("data-archetype")}`, "term-ok");
  } else if (lower === "clear") {
    termOutput.innerHTML = "";
  } else {
    appendTerm(`zsh: command not found: ${cmd}. Type 'help' to see available commands.`, "term-accent");
  }
}

appendTerm("ilham@workshop ~$ whoami", "term-cmd");
appendTerm("ilhamxkyo · 49 public repos · zero-dependency tools & browser physics labs", "term-ok");
appendTerm("ilham@workshop ~$ ls stack/", "term-cmd");
appendTerm("javascript (52%)  python (22%)  html/css (15%)  typescript (9%)  php (2%)");
appendTerm("Type 'help' or click any shortcut below to interact live.", "term-muted");

termForm.addEventListener("submit", (e) => {
  e.preventDefault();
  runTerminalCommand(termInput.value);
  termInput.value = "";
});

document.querySelectorAll("[data-term-cmd]").forEach((btn) => {
  btn.addEventListener("click", () => runTerminalCommand(btn.getAttribute("data-term-cmd")));
});

// 9. Render Craft Native <details> Accordion
const craftList = document.getElementById("craft-list");
CRAFT_DISCIPLINES.forEach((disc, idx) => {
  const details = document.createElement("details");
  details.className = "craft-item";
  if (idx === 0) details.open = true;
  details.innerHTML = `
    <summary class="craft-summary" data-cursor="EXPAND">
      <span class="craft-idx mono tabular">${disc.index}</span>
      <span class="craft-name">${disc.title}</span>
      <span class="craft-count mono tabular">${disc.count}</span>
    </summary>
    <div class="craft-panel">
      <div>
        <p class="craft-summary-text">${disc.summary}</p>
        <div class="craft-caps mono">
          ${disc.capabilities.map((c) => `<span class="craft-cap">${c}</span>`).join("")}
        </div>
      </div>
      <div class="craft-repos-wrap">
        <span class="craft-repos-label mono">REPOSITORIES</span>
        <div class="craft-repos">
          ${disc.repos
            .map(
              (r) =>
                `<a class="repo-link-chip mono" href="${r.url}" target="_blank" rel="noopener noreferrer" data-cursor="GITHUB">${r.name} <span aria-hidden="true">&#8599;</span></a>`
            )
            .join("")}
        </div>
      </div>
    </div>
  `;
  details.addEventListener("toggle", () => soundEngine.play(560));
  craftList.appendChild(details);
});

// 10. Render Living Archive with Floating Cursor Peek & Search
const archiveList = document.getElementById("archive-list");
const archiveEmpty = document.getElementById("archive-empty");
const archiveSearch = document.getElementById("archive-search-input");
const archiveFilters = document.getElementById("archive-filters");
const peekEl = document.getElementById("archive-peek");
const peekCat = document.getElementById("peek-cat");
const peekLang = document.getElementById("peek-lang");
const peekTitle = document.getElementById("peek-title");
const peekDesc = document.getElementById("peek-desc");

let currentFilter = "all";
let currentQuery = "";

function renderArchiveDOM() {
  const q = currentQuery.trim().toLowerCase();
  const rows = ARCHIVE_REPOS.filter((repo) => {
    if (currentFilter !== "all" && repo.cat !== currentFilter) return false;
    if (!q) return true;
    return (
      repo.title.toLowerCase().includes(q) ||
      repo.description.toLowerCase().includes(q) ||
      repo.language.toLowerCase().includes(q) ||
      repo.categoryLabel.toLowerCase().includes(q)
    );
  });

  archiveList.setAttribute("data-state", rows.length === 0 ? "empty" : "ready");
  archiveEmpty.hidden = rows.length > 0;
  archiveList.innerHTML = rows
    .map((repo) => {
      const star = repo.stars ? `<span class="archive-star mono">&#9733; ${repo.stars}</span>` : "";
      return `
        <a class="archive-row" href="${repo.url}" target="_blank" rel="noopener noreferrer" data-repo-idx="${repo.index}" data-cursor="OPEN">
          <span class="archive-idx mono tabular">${repo.index}</span>
          <span class="archive-name">${repo.title}${star}</span>
          <p class="archive-desc">${repo.description}</p>
          <span class="archive-lang mono">${repo.language}</span>
          <span class="archive-cat mono">${repo.categoryLabel}</span>
          <span class="archive-arrow mono" aria-hidden="true">&#8599;</span>
        </a>
      `;
    })
    .join("");

  if (finePointer) {
    archiveList.querySelectorAll(".archive-row").forEach((row) => {
      const repo = ARCHIVE_REPOS.find((r) => r.index === row.dataset.repoIdx);
      if (!repo) return;
      row.addEventListener("pointerenter", () => {
        peekCat.textContent = repo.categoryLabel;
        peekLang.textContent = repo.language;
        peekTitle.textContent = repo.title;
        peekDesc.textContent = repo.description;
        peekEl.classList.add("is-open");
      });
      row.addEventListener("pointerleave", () => {
        peekEl.classList.remove("is-open");
      });
      row.addEventListener("pointermove", (e) => {
        const x = Math.min(window.innerWidth - 344, e.clientX + 22);
        const y = Math.min(window.innerHeight - 170, Math.max(80, e.clientY - 64));
        peekEl.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1)`;
      });
    });
  }
}

function updateArchive(withTransition) {
  if (withTransition && document.startViewTransition) {
    document.startViewTransition(() => renderArchiveDOM());
  } else {
    renderArchiveDOM();
  }
}

archiveFilters.querySelectorAll("[data-filter]").forEach((tab) => {
  tab.addEventListener("click", () => {
    currentFilter = tab.dataset.filter;
    archiveFilters.querySelectorAll("[data-filter]").forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
    soundEngine.play(620);
    updateArchive(true);
  });
});

archiveSearch.addEventListener("input", (e) => {
  currentQuery = e.target.value;
  updateArchive(false);
});

document.getElementById("archive-reset-btn").addEventListener("click", () => {
  currentFilter = "all";
  currentQuery = "";
  archiveSearch.value = "";
  archiveFilters.querySelectorAll("[data-filter]").forEach((t) => {
    t.setAttribute("aria-selected", String(t.dataset.filter === "all"));
  });
  soundEngine.play(640);
  updateArchive(true);
  archiveSearch.focus();
});
renderArchiveDOM();

// 11. Render Clickable Journey Chronology
document.getElementById("journey-list").innerHTML = JOURNEY_MILESTONES.map(
  (m) => `
    <li class="timeline-item">
      <span class="timeline-date mono tabular">${m.date}</span>
      <h3 class="timeline-title">${m.title}</h3>
      <p class="timeline-text">${m.text}</p>
      <div class="timeline-links">
        ${m.links
          .map(
            (l) =>
              `<a class="repo-link-chip mono" href="${l.url}" target="_blank" rel="noopener noreferrer" data-cursor="GITHUB">${l.label} <span aria-hidden="true">&#8599;</span></a>`
          )
          .join("")}
      </div>
    </li>
  `
).join("");

// Copy URL & Back to Top
const copyProfileBtn = document.getElementById("copy-profile-btn");
copyProfileBtn.addEventListener("click", async () => {
  soundEngine.play(740);
  try {
    await navigator.clipboard.writeText(PROFILE.githubUrl);
    copyProfileBtn.setAttribute("data-state", "copied");
    copyProfileBtn.textContent = "Copied github.com/IlhamXkyo";
    showToast("Profile URL copied");
    setTimeout(() => {
      copyProfileBtn.setAttribute("data-state", "idle");
      copyProfileBtn.textContent = "Copy @IlhamXkyo URL";
    }, 1800);
  } catch {
    showToast(PROFILE.githubUrl);
  }
});

let activeLenis = null;
document.getElementById("back-to-top").addEventListener("click", () => {
  soundEngine.play(580);
  if (activeLenis) activeLenis.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
});

// 12. Native Command Palette (<dialog> Ctrl+K / Cmd+K)
const cmdDialog = document.getElementById("cmd-dialog");
const cmdInput = document.getElementById("cmd-input");
const cmdList = document.getElementById("cmd-list");
const cmdEmpty = document.getElementById("cmd-empty");
let cmdSelection = 0;
let cmdResults = [];

wireDialogFallbacks(cmdDialog);

function jumpTo(id) {
  const el = document.querySelector(id);
  if (!el) return;
  if (activeLenis) activeLenis.scrollTo(el);
  else el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
}

const COMMANDS = [
  { title: "Jump to Selected Work (Playable Showcase)", group: "Section", run: () => jumpTo("#work") },
  { title: "Jump to Interactive Terminal & Profile", group: "Section", run: () => jumpTo("#lab") },
  { title: "Jump to Craft Disciplines", group: "Section", run: () => jumpTo("#craft") },
  { title: "Jump to Living Archive (19 repos)", group: "Section", run: () => jumpTo("#archive") },
  { title: "Jump to Chronology Journey", group: "Section", run: () => jumpTo("#journey") },
  { title: "Pulse WebGL Fluid Vortex", group: "Action", run: () => fluid.burst(0.65, 0.5, 1.5) },
  { title: "Switch Obsidian / Archival Paper theme", group: "Action", run: toggleTheme },
  { title: "Toggle tactile Web Audio clicks", group: "Action", run: () => soundBtn.click() },
  { title: "Pause / Play background WebGL fluid", group: "Action", run: () => fluidPauseBtn.click() },
  ...SELECTED_WORK.map((w) => ({
    title: `Case Study: ${w.title} (${w.subtitle})`,
    group: "Case Study",
    run: () => openCaseStudy(w.id)
  })),
  ...ARCHIVE_REPOS.map((r) => ({
    title: `${r.title} (${r.language})`,
    group: "GitHub Repo",
    run: () => window.open(r.url, "_blank", "noopener,noreferrer")
  }))
];

function renderCommands(q = "") {
  const clean = q.trim().toLowerCase();
  cmdResults = clean
    ? COMMANDS.filter((c) => c.title.toLowerCase().includes(clean) || c.group.toLowerCase().includes(clean))
    : COMMANDS.slice(0, 14);
  cmdSelection = 0;
  cmdEmpty.hidden = cmdResults.length > 0;
  cmdList.innerHTML = cmdResults
    .map(
      (c, i) => `
        <li>
          <button type="button" class="cmd-item" role="option" data-cmd-idx="${i}" aria-selected="${i === 0}">
            <span class="cmd-item-title">${c.title}</span>
            <span class="cmd-item-group mono">${c.group}</span>
          </button>
        </li>
      `
    )
    .join("");
  cmdList.querySelectorAll("[data-cmd-idx]").forEach((btn) => {
    btn.addEventListener("click", () => executeCommand(Number(btn.dataset.cmdIdx)));
  });
}

function updateCmdSelection(next) {
  if (!cmdResults.length) return;
  cmdSelection = (next + cmdResults.length) % cmdResults.length;
  cmdList.querySelectorAll("[data-cmd-idx]").forEach((btn, i) => {
    btn.setAttribute("aria-selected", String(i === cmdSelection));
    if (i === cmdSelection) btn.scrollIntoView({ block: "nearest" });
  });
}

async function executeCommand(idx) {
  const item = cmdResults[idx];
  if (!item) return;
  soundEngine.play(740);
  await closeTopLayer(cmdDialog);
  item.run();
}

function openCmdPalette() {
  soundEngine.play(640);
  cmdInput.value = "";
  renderCommands("");
  cmdDialog.showModal();
  cmdInput.focus();
}

document.getElementById("cmd-trigger").addEventListener("click", openCmdPalette);
document.getElementById("mobile-cmd-trigger").addEventListener("click", () => {
  setMobileMenu(false);
  openCmdPalette();
});
document.getElementById("cmd-close").addEventListener("click", () => closeTopLayer(cmdDialog));
cmdInput.addEventListener("input", (e) => renderCommands(e.target.value));
cmdInput.addEventListener("keydown", (e) => {
  if (e.isComposing) return;
  if (e.key === "ArrowDown") { e.preventDefault(); updateCmdSelection(cmdSelection + 1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); updateCmdSelection(cmdSelection - 1); }
  else if (e.key === "Enter") { e.preventDefault(); executeCommand(cmdSelection); }
});
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (cmdDialog.open) closeTopLayer(cmdDialog);
    else openCmdPalette();
  }
});

// 13. Desktop-only Spring Optical Cursor & Magnetic Buttons
if (finePointer && !reducedMotion) {
  const cursorEl = document.getElementById("optical-cursor");
  const labelEl = document.getElementById("cursor-label");
  let mx = -100;
  let my = -100;
  let cx = -100;
  let cy = -100;

  window.addEventListener("pointermove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    cursorEl.classList.add("is-active");
    const target = e.target.closest?.("[data-cursor]");
    if (target) {
      labelEl.textContent = target.dataset.cursor;
      cursorEl.classList.add("has-label");
    } else {
      cursorEl.classList.remove("has-label");
    }
  }, { passive: true });

  document.addEventListener("pointerleave", () => cursorEl.classList.remove("is-active"));

  const animateCursor = () => {
    cx += (mx - cx) * 0.18;
    cy += (my - cy) * 0.18;
    cursorEl.style.transform = `translate3d(${cx - 17}px, ${cy - 17}px, 0)`;
    requestAnimationFrame(animateCursor);
  };
  requestAnimationFrame(animateCursor);

  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width * 0.5)) * 0.22;
      const dy = (e.clientY - (r.top + r.height * 0.5)) * 0.26;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "translate3d(0, 0, 0)";
    });
  });
}

// 14. Active Nav Spy (cleanly resets on Hero)
const navLinks = [...document.querySelectorAll(".site-nav a")];
const navSections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
function syncNavSpy() {
  if (window.scrollY < 260) {
    navLinks.forEach((a) => a.removeAttribute("aria-current"));
    return;
  }
  const pivot = window.scrollY + window.innerHeight * 0.35;
  let active = "";
  for (const sec of navSections) {
    if (sec.offsetTop <= pivot) active = `#${sec.id}`;
  }
  navLinks.forEach((a) => {
    if (a.getAttribute("href") === active) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", syncNavSpy, { passive: true });
syncNavSpy();

// 15. Smooth Inertia Scroll (Lenis) + GSAP ScrollTrigger Choreography with Native Fallback
const workCounter = document.getElementById("work-counter");
const workRailFill = document.getElementById("work-rail-fill");
const manifestoGhost = document.getElementById("manifesto-ghost");
const spineFill = document.getElementById("timeline-spine-fill");
const kineticHeadings = [...document.querySelectorAll(".kinetic-type")];

function updateManifestoProgress(p) {
  const litCount = Math.round(p * manifestoWords.length);
  manifestoWords.forEach((w, i) => w.classList.toggle("is-lit", i < litCount));
  if (manifestoGhost) {
    manifestoGhost.style.transform = `translate3d(${(-p * 240).toFixed(1)}px, -50%, 0)`;
  }
}

function updateWorkHud(progress) {
  const clamped = Math.max(0, Math.min(1, progress));
  const idx = Math.min(SELECTED_WORK.length, Math.max(1, Math.round(clamped * (SELECTED_WORK.length - 1)) + 1));
  workCounter.textContent = `${String(idx).padStart(2, "0")} / 0${SELECTED_WORK.length}`;
  workRailFill.style.transform = `scaleX(${Math.max(0.14, clamped)})`;
}

async function initMotionChoreography() {
  if (reducedMotion) {
    manifestoWords.forEach((w) => w.classList.add("is-lit"));
    spineFill.style.transform = "scaleY(1)";
    return;
  }

  try {
    const [lenisMod, gsapMod, stMod] = await Promise.all([
      import("https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm"),
      import("https://cdn.jsdelivr.net/npm/gsap@3.12.7/+esm"),
      import("https://cdn.jsdelivr.net/npm/gsap@3.12.7/ScrollTrigger/+esm")
    ]);

    const Lenis = lenisMod.default || lenisMod.Lenis;
    const gsap = gsapMod.gsap || gsapMod.default;
    const ScrollTrigger = stMod.ScrollTrigger || stMod.default;
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 0.95 });
    activeLenis = lenis;

    let currentSkew = 0;
    lenis.on("scroll", (e) => {
      ScrollTrigger.update();
      fluid.setScrollImpulse(e.velocity || 0);
      const heroRatio = Math.min(1, window.scrollY / Math.max(1, window.innerHeight * 0.95));
      fluid.setScrollDim(heroRatio);

      // Studio Dumbar velocity-reactive clamped kinetic skew
      const targetSkew = Math.max(-3.2, Math.min(3.2, (e.velocity || 0) * 0.055));
      currentSkew += (targetSkew - currentSkew) * 0.18;
      kineticHeadings.forEach((el) => {
        el.style.transform = `skewY(${currentSkew.toFixed(2)}deg)`;
      });
    });

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
      if (Math.abs(currentSkew) > 0.02) {
        currentSkew *= 0.88;
        kineticHeadings.forEach((el) => {
          el.style.transform = `skewY(${currentSkew.toFixed(2)}deg)`;
        });
      }
    });
    gsap.ticker.lagSmoothing(0);

    // Smooth anchor navigation via Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href.length < 2) return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -60 });
      });
    });

    // Scroll-scrubbed Manifesto
    ScrollTrigger.create({
      trigger: "#manifesto",
      start: "top 78%",
      end: "bottom 38%",
      scrub: 0.4,
      onUpdate: (self) => updateManifestoProgress(self.progress)
    });

    // Desktop Sticky Horizontal Glide for Selected Work
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", () => {
      const getDist = () => {
        const vp = document.querySelector(".work-viewport");
        return Math.max(0, workTrack.scrollWidth - vp.clientWidth + 64);
      };
      gsap.to(workTrack, {
        x: () => -getDist(),
        ease: "none",
        scrollTrigger: {
          trigger: "#work-sticky",
          start: "top 64px",
          end: () => `+=${Math.max(1200, getDist() * 1.05)}`,
          pin: true,
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => updateWorkHud(self.progress)
        }
      });
    });

    // Scroll-lit Chronology Spine
    ScrollTrigger.create({
      trigger: "#journey-list",
      start: "top 70%",
      end: "bottom 55%",
      scrub: 0.4,
      onUpdate: (self) => {
        spineFill.style.transform = `scaleY(${Math.max(0.12, self.progress)})`;
      }
    });
  } catch {
    // Graceful native scroll fallback if offline / CDN blocked
    const fallbackScroll = () => {
      const man = document.getElementById("manifesto");
      const r = man.getBoundingClientRect();
      const mp = Math.max(0, Math.min(1, (window.innerHeight * 0.8 - r.top) / (r.height + window.innerHeight * 0.2)));
      updateManifestoProgress(mp);
      const jr = document.getElementById("journey-list").getBoundingClientRect();
      const jp = Math.max(0.12, Math.min(1, (window.innerHeight * 0.7 - jr.top) / Math.max(1, jr.height)));
      spineFill.style.transform = `scaleY(${jp})`;
    };
    window.addEventListener("scroll", fallbackScroll, { passive: true });
    fallbackScroll();
  }
}

initMotionChoreography();
