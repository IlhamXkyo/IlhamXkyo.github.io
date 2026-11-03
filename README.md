# Ilham Xkyo — Signals & Systems

A hand-coded portfolio for **Ilham Xkyo** ([@IlhamXkyo](https://github.com/IlhamXkyo)), built entirely from the public GitHub profile and repository data.

No framework, no build step, no trackers. Just HTML, CSS, and vanilla JavaScript.

## Run it

From this folder:

```bash
python -m http.server 5177 --bind 127.0.0.1
```

Then open **http://127.0.0.1:5177/**.

## What's inside

```
index.html            structure + all real content
assets/css/main.css   design system, layout, motion, responsive, reduced-motion
assets/js/data.js     GitHub profile + 19 most recent repositories (public API, Nov 2026)
assets/js/main.js     canvas field, cursor, reveals, horizontal work, filters, palette
```

## Interaction notes

- **Loader** counts in, then releases the page.
- **Interactive particle field** in the hero reacts to the pointer.
- **Custom cursor** with contextual labels (`data-cursor`), blended dot only.
- **Magnetic buttons / tilt cards** on precise pointers.
- **Scroll-driven horizontal work** section: the page pins while 7 project cards travel sideways (falls back to a grid on mobile and with `prefers-reduced-motion`).
- **Archive filters** (All / Tooling / Simulation / Web / AI & Audio) with a floating repository preview on hover.
- **Live terminal** in About types the real GitHub bio.
- **Command palette**: `Ctrl`/`Cmd` + `K`, searchable across sections and repositories.
- **Live clock** in WIT (UTC+9), scroll progress, active-section nav.
- **Reduced motion**: all animation collapses to a static, fully readable layout.

## Data

Profile facts (43 public repos, 1 star, joined Feb 2026, JavaScript/Python/PHP) and repository descriptions are taken from the public GitHub API for `IlhamXkyo`. Archive lists the 19 most recently updated repositories out of 43; the rest link to GitHub.

## Type

Space Grotesk, Instrument Serif, and JetBrains Mono via Google Fonts (loaded non-blocking, with system fallbacks).
