import {
  PROFILE,
  SELECTED_WORK,
  CRAFT_DISCIPLINES,
  ARCHIVE_REPOS,
  JOURNEY_MILESTONES
} from "./data.js";
import { createHeroBench, mountSpecimenCanvas } from "./specimens.js";

document.documentElement.classList.add("js-ready");

// Optional Web Audio micro-acoustics (muted by default; user opts in via header toggle)
const soundEngine = (() => {
  let enabled = false;
  let audioCtx = null;

  function tick(freq = 640) {
    if (!enabled || document.hidden) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.018);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.022);
    } catch {
      // AudioContext unavailable or restricted
    }
  }

  return {
    tick,
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      if (enabled) tick(780);
      return enabled;
    }
  };
})();

// Toast feedback helper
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

// Live WIT (Asia/Jayapura) clock
const witClockEl = document.getElementById("wit-clock");
const footerClockEl = document.getElementById("footer-clock");
function updateClocks() {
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
    witClockEl.textContent = "WIT (UTC+9)";
  }
}
updateClocks();
setInterval(updateClocks, 1000);

// Scroll progress fallback for browsers lacking CSS animation-timeline: scroll()
if (!window.CSS?.supports?.("animation-timeline", "scroll()")) {
  const progressBar = document.getElementById("scroll-progress");
  const updateScroll = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();
}

// Top-layer dialog discrete display exit fallback (modern-web-guidance: animate-to-from-top-layer)
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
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
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  dialog.close();
}

// Bounding-box light-dismiss fallback when <dialog closedby="any"> is unsupported
function wireDialogDismissFallback(dialog) {
  dialog.addEventListener("cancel", (event) => {
    if (!supportsTopLayerExit()) {
      event.preventDefault();
      closeTopLayer(dialog);
    }
  });
  dialog.addEventListener("close", () => {
    dialog.returnValue = "";
  });

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = isOutside(e);
    });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && isOutside(e)) closeTopLayer(dialog);
    });
  }
}

// Theme polarity switch with native View Transitions API
const themeBtn = document.getElementById("theme-toggle");
function toggleTheme() {
  const root = document.documentElement;
  const next =
    root.getAttribute("data-archetype") === "optical-obsidian"
      ? "archival-paper"
      : "optical-obsidian";
  const apply = () => {
    root.setAttribute("data-archetype", next);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", next === "archival-paper" ? "#f4f1ea" : "#0b0b0d");
    themeBtn.setAttribute(
      "aria-label",
      next === "archival-paper" ? "Switch to obsidian dark theme" : "Switch to archival paper light theme"
    );
  };
  soundEngine.tick(720);
  if (document.startViewTransition) {
    document.startViewTransition(apply);
  } else {
    apply();
  }
}
themeBtn.addEventListener("click", toggleTheme);

const soundBtn = document.getElementById("sound-toggle");
soundBtn.addEventListener("click", () => {
  const on = soundEngine.toggle();
  soundBtn.setAttribute("aria-pressed", String(on));
  soundBtn.setAttribute("aria-label", on ? "Mute mechanical click sound" : "Enable mechanical click sound");
  showToast(on ? "Mechanical audio enabled" : "Audio muted");
});

// Mobile navigation drawer
const mobileTrigger = document.getElementById("mobile-menu-trigger");
const mobileDrawer = document.getElementById("mobile-drawer");
function setMobileMenu(open) {
  mobileDrawer.hidden = !open;
  mobileTrigger.setAttribute("aria-expanded", String(open));
  mobileTrigger.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
}
mobileTrigger.addEventListener("click", () => {
  soundEngine.tick(580);
  setMobileMenu(mobileDrawer.hidden);
});
mobileDrawer.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMobileMenu(false));
});

// Mount Hero Optical Bench
const heroBench = createHeroBench({
  canvas: document.getElementById("hero-canvas"),
  captionEl: document.getElementById("bench-caption"),
  actionBtn: document.getElementById("bench-action-btn"),
  pauseBtn: document.getElementById("bench-pause-btn"),
  readouts: [
    document.getElementById("readout-a"),
    document.getElementById("readout-b"),
    document.getElementById("readout-c")
  ],
  onInteract: () => soundEngine.tick(520)
});

document.querySelectorAll("[data-bench-mode]").forEach((tab) => {
  tab.addEventListener("click", () => {
    const mode = tab.getAttribute("data-bench-mode");
    document.querySelectorAll("[data-bench-mode]").forEach((t) => {
      t.setAttribute("aria-selected", String(t === tab));
    });
    soundEngine.tick(680);
    heroBench.setMode(mode);
  });
});

// Case Study Native Modal Dialog
const caseDialog = document.getElementById("case-dialog");
const caseCanvas = document.getElementById("case-canvas");
const caseKicker = document.getElementById("case-kicker");
const caseTitle = document.getElementById("case-title");
const caseHint = document.getElementById("case-hint");
const caseMetrics = document.getElementById("case-metrics");
const caseProblem = document.getElementById("case-problem");
const caseApproach = document.getElementById("case-approach");
const caseTags = document.getElementById("case-tags");
const caseRepoLink = document.getElementById("case-repo-link");
const caseCopyBtn = document.getElementById("case-copy-clone");
let activeCaseRenderer = null;
let activeCloneCmd = "";

wireDialogDismissFallback(caseDialog);
document.getElementById("case-close").addEventListener("click", () => {
  soundEngine.tick(460);
  closeTopLayer(caseDialog);
});
caseDialog.addEventListener("close", () => {
  if (activeCaseRenderer) {
    activeCaseRenderer.destroy();
    activeCaseRenderer = null;
  }
});

caseCopyBtn.addEventListener("click", async () => {
  if (!activeCloneCmd) return;
  soundEngine.tick(740);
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
  soundEngine.tick(620);

  caseKicker.textContent = `${item.index} · ${item.category} · ${item.year}`;
  caseTitle.textContent = item.title;
  caseHint.textContent = item.specimenHint;
  caseProblem.textContent = item.problem;
  caseApproach.textContent = item.approach;
  caseRepoLink.href = item.repoUrl;
  activeCloneCmd = item.cloneCmd;
  caseCopyBtn.setAttribute("data-state", "idle");
  caseCopyBtn.textContent = "Copy git clone";

  caseMetrics.innerHTML = item.metrics
    .map((m) => `<div><dt>${m.label}</dt><dd>${m.value}</dd></div>`)
    .join("");
  caseTags.innerHTML = item.tags.map((tag) => `<span class="plate-tag">${tag}</span>`).join("");

  if (activeCaseRenderer) activeCaseRenderer.destroy();
  caseDialog.showModal();
  requestAnimationFrame(() => {
    activeCaseRenderer = mountSpecimenCanvas(caseCanvas, item.id);
  });
}

// Render Section 2: Selected Work Live Exhibition Grid
const workGrid = document.getElementById("work-grid");
SELECTED_WORK.forEach((item, idx) => {
  const article = document.createElement("article");
  const layoutClass =
    idx === 0 || idx === 3 ? "is-wide" : idx === 1 || idx === 2 ? "is-pair" : "";
  article.className = `specimen-plate reveal ${layoutClass}`.trim();

  const starMarkup = item.stars ? `<span class="plate-star">&#9733; ${item.stars}</span>` : "";
  const slopToggleMarkup =
    item.id === "slop-lens"
      ? `<button type="button" class="plate-slop-toggle mono" data-slop-toggle>Sample: AI</button>`
      : "";

  article.innerHTML = `
    <div class="plate-stage" data-open-case="${item.id}" title="${item.specimenHint}">
      <canvas class="plate-canvas" aria-label="${item.title} interactive visual specimen"></canvas>
      ${slopToggleMarkup}
    </div>
    <div class="plate-meta">
      <div class="plate-top mono">
        <span>${item.index} &middot; ${item.category}</span>
        <span>${item.language} ${starMarkup}</span>
      </div>
      <h3 class="plate-title">${item.title}</h3>
      <p class="plate-subtitle">${item.subtitle}</p>
      <p class="plate-desc">${item.summary}</p>
      <div class="plate-foot">
        <div class="plate-tags mono">
          ${item.tags.slice(0, 3).map((t) => `<span class="plate-tag">${t}</span>`).join("")}
        </div>
        <button type="button" class="plate-open-btn mono" data-open-case="${item.id}">Inspect</button>
      </div>
    </div>
  `;

  workGrid.appendChild(article);

  const canvas = article.querySelector("canvas");
  const controller = mountSpecimenCanvas(canvas, item.id);

  const slopBtn = article.querySelector("[data-slop-toggle]");
  if (slopBtn) {
    slopBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      soundEngine.tick(700);
      const next = controller.toggleSlopMode();
      slopBtn.textContent = next === "ai" ? "Sample: AI" : "Sample: Human";
    });
  }

  article.querySelectorAll("[data-open-case]").forEach((trigger) => {
    trigger.addEventListener("click", () => openCaseStudy(item.id));
  });
});

// Render Section 3: Native <details> Craft Accordion
const craftList = document.getElementById("craft-list");
CRAFT_DISCIPLINES.forEach((disc, idx) => {
  const details = document.createElement("details");
  details.className = "craft-item reveal";
  if (idx === 0) details.open = true;

  details.innerHTML = `
    <summary class="craft-summary">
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
                `<a class="repo-link-chip mono" href="${r.url}" target="_blank" rel="noopener noreferrer">${r.name} <span aria-hidden="true">&#8599;</span></a>`
            )
            .join("")}
        </div>
      </div>
    </div>
  `;
  details.addEventListener("toggle", () => soundEngine.tick(540));
  craftList.appendChild(details);
});

// Render Section 4: Filterable Living Archive with View Transitions + Empty State
const archiveList = document.getElementById("archive-list");
const archiveEmpty = document.getElementById("archive-empty");
const archiveSearch = document.getElementById("archive-search-input");
const archiveFilters = document.getElementById("archive-filters");
let currentFilter = "all";
let currentQuery = "";

function renderArchiveDOM() {
  const q = currentQuery.trim().toLowerCase();
  const filtered = ARCHIVE_REPOS.filter((repo) => {
    const catOk = currentFilter === "all" || repo.cat === currentFilter;
    if (!catOk) return false;
    if (!q) return true;
    return (
      repo.title.toLowerCase().includes(q) ||
      repo.description.toLowerCase().includes(q) ||
      repo.language.toLowerCase().includes(q) ||
      repo.categoryLabel.toLowerCase().includes(q)
    );
  });

  archiveList.setAttribute("data-state", filtered.length === 0 ? "empty" : "ready");
  archiveEmpty.hidden = filtered.length > 0;
  archiveList.innerHTML = filtered
    .map((repo) => {
      const star = repo.stars ? `<span class="archive-star mono">&#9733; ${repo.stars}</span>` : "";
      return `
        <a class="archive-row" href="${repo.url}" target="_blank" rel="noopener noreferrer">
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
}

function updateArchive(useTransition = false) {
  if (useTransition && document.startViewTransition) {
    document.startViewTransition(() => renderArchiveDOM());
  } else {
    renderArchiveDOM();
  }
}

archiveFilters.querySelectorAll("[data-filter]").forEach((tab) => {
  tab.addEventListener("click", () => {
    currentFilter = tab.getAttribute("data-filter");
    archiveFilters.querySelectorAll("[data-filter]").forEach((t) => {
      t.setAttribute("aria-selected", String(t === tab));
    });
    soundEngine.tick(620);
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
    t.setAttribute("aria-selected", String(t.getAttribute("data-filter") === "all"));
  });
  soundEngine.tick(640);
  updateArchive(true);
  archiveSearch.focus();
});

renderArchiveDOM();

// Render Section 5: About & Clickable Journey
document.getElementById("about-paragraphs").innerHTML = PROFILE.aboutParagraphs
  .map((p) => `<p>${p}</p>`)
  .join("");

document.getElementById("about-stats").innerHTML = PROFILE.stats
  .map((s) => `<div class="stat-cell"><dd>${s.value}</dd><dt>${s.label}</dt></div>`)
  .join("");

const langColors = ["#ff5a1f", "#34d399", "#f2efe9", "#8c877e"];
document.getElementById("lang-bar").innerHTML = PROFILE.languageMix
  .map(
    (l, i) =>
      `<span class="lang-seg" style="width:${l.percent}%;background:${langColors[i % langColors.length]}"></span>`
  )
  .join("");

document.getElementById("lang-legend").innerHTML = PROFILE.languageMix
  .map(
    (l, i) =>
      `<li><span class="lang-swatch" style="background:${langColors[i % langColors.length]}"></span>${l.language} ${l.percent}%</li>`
  )
  .join("");

document.getElementById("journey-list").innerHTML = JOURNEY_MILESTONES.map(
  (m) => `
    <li class="timeline-item reveal">
      <span class="timeline-date mono tabular">${m.date}</span>
      <div>
        <h4 class="timeline-title">${m.title}</h4>
        <p class="timeline-text">${m.text}</p>
        <div class="timeline-links">
          ${m.links
            .map(
              (l) =>
                `<a class="repo-link-chip mono" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label} <span aria-hidden="true">&#8599;</span></a>`
            )
            .join("")}
        </div>
      </div>
    </li>
  `
).join("");

// Copy profile URL & Back to top
const copyProfileBtn = document.getElementById("copy-profile-btn");
copyProfileBtn.addEventListener("click", async () => {
  soundEngine.tick(720);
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

document.getElementById("back-to-top").addEventListener("click", () => {
  soundEngine.tick(580);
  window.scrollTo({ top: 0 });
});

// Command Palette (Ctrl+K / Cmd+K) using native <dialog>
const cmdDialog = document.getElementById("cmd-dialog");
const cmdInput = document.getElementById("cmd-input");
const cmdList = document.getElementById("cmd-list");
const cmdEmpty = document.getElementById("cmd-empty");
let cmdSelection = 0;
let cmdResults = [];

wireDialogDismissFallback(cmdDialog);

const COMMANDS = [
  { title: "Jump to Selected Work", group: "Section", run: () => document.getElementById("work").scrollIntoView() },
  { title: "Jump to Craft Disciplines", group: "Section", run: () => document.getElementById("craft").scrollIntoView() },
  { title: "Jump to Living Archive", group: "Section", run: () => document.getElementById("archive").scrollIntoView() },
  { title: "Jump to About & Journey", group: "Section", run: () => document.getElementById("about").scrollIntoView() },
  { title: "Jump to Contact", group: "Section", run: () => document.getElementById("contact").scrollIntoView() },
  { title: "Switch Obsidian / Archival Paper theme", group: "Action", run: toggleTheme },
  {
    title: "Toggle mechanical click sound",
    group: "Action",
    run: () => soundBtn.click()
  },
  {
    title: "Pause / Play hero simulation",
    group: "Action",
    run: () => {
      const paused = heroBench.togglePause();
      showToast(paused ? "Hero simulation paused" : "Hero simulation running");
    }
  },
  ...SELECTED_WORK.map((w) => ({
    title: `Inspect ${w.title} (${w.subtitle})`,
    group: "Case Study",
    run: () => openCaseStudy(w.id)
  })),
  ...ARCHIVE_REPOS.map((r) => ({
    title: `${r.title} (${r.language})`,
    group: "GitHub Repo",
    run: () => window.open(r.url, "_blank", "noopener,noreferrer")
  }))
];

function renderCommands(query = "") {
  const q = query.trim().toLowerCase();
  cmdResults = q
    ? COMMANDS.filter(
        (c) => c.title.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
      )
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
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-cmd-idx"));
      executeCommand(idx);
    });
  });
}

function updateCmdSelection(nextIdx) {
  if (!cmdResults.length) return;
  cmdSelection = (nextIdx + cmdResults.length) % cmdResults.length;
  cmdList.querySelectorAll("[data-cmd-idx]").forEach((btn, i) => {
    btn.setAttribute("aria-selected", String(i === cmdSelection));
    if (i === cmdSelection) btn.scrollIntoView({ block: "nearest" });
  });
}

async function executeCommand(idx) {
  const item = cmdResults[idx];
  if (!item) return;
  soundEngine.tick(720);
  await closeTopLayer(cmdDialog);
  item.run();
}

function openCmdPalette() {
  soundEngine.tick(640);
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
  if (e.key === "ArrowDown") {
    e.preventDefault();
    updateCmdSelection(cmdSelection + 1);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    updateCmdSelection(cmdSelection - 1);
  } else if (e.key === "Enter") {
    e.preventDefault();
    executeCommand(cmdSelection);
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (cmdDialog.open) closeTopLayer(cmdDialog);
    else openCmdPalette();
  }
});

// Scroll reveal + active nav spy
const revealEls = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
);
revealEls.forEach((el) => revealObserver.observe(el));

const navLinks = [...document.querySelectorAll(".site-nav a")];
const sections = navLinks
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);
function syncNavSpy() {
  if (window.scrollY < 260) {
    navLinks.forEach((a) => a.removeAttribute("aria-current"));
    return;
  }
  const pivot = window.scrollY + window.innerHeight * 0.35;
  let activeId = "";
  for (const sec of sections) {
    if (sec.offsetTop <= pivot) activeId = `#${sec.id}`;
  }
  navLinks.forEach((a) => {
    if (a.getAttribute("href") === activeId) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", syncNavSpy, { passive: true });
syncNavSpy();
