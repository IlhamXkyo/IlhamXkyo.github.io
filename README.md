# Ilham Xkyo | Systems Made Visible

Hand-coded portfolio for **Ilham Xkyo** ([@IlhamXkyo](https://github.com/IlhamXkyo)), built from real public GitHub profile and repository data.

No framework, no build step, no trackers. Pure HTML, CSS, and vanilla ES modules.

## Run locally

Because the site uses native ES modules (`type="module"`), serve it over HTTP from this folder:

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Then open **http://127.0.0.1:8080/**.

## Structure

```text
index.html             semantic markup, native <details> accordion, native <dialog> modals
DESIGN.md              token contract, APCA contrast table, grid, and interaction notes
assets/css/main.css    dual-polarity tokens (Obsidian / Archival Paper), View Transitions, scroll-driven progress
assets/js/data.js      GitHub profile, 7 featured case studies, 4 disciplines, 19 indexed repos, 6 milestones
assets/js/specimens.js 60fps Canvas specimens (Aeroflow NACA 2412, SSE oscilloscope, RK4 chaos, MCP audit, Air-Swipe, Slop-Lens)
assets/js/main.js      dialogs, command palette, View Transitions, search/filtering, WIT clock, optional Web Audio clicks
```

## Highlights

- **Hero Optical Bench (3 live modes):** Switch between `FLOW` (interactive NACA 2412 wind tunnel + optical reticle), `STREAM` (`sse-lens` token oscilloscope + burst injection), and `PHASE` (`torsion-lab` RK4 double-pendulum chaos orbit), complete with a WCAG `Pause`/`Play` control.
- **7 bespoke live project specimens:** Each featured repository renders its own interactive/animated canvas plate and opens an in-site `<dialog>` case study with problem/approach notes, metrics, and one-click `git clone` copy.
- **Dual polarity:** Switch smoothly between **Optical Obsidian** and **Archival Paper** via the View Transitions API.
- **Native `<details>` Craft ledger & searchable Archive:** Filter all 19 indexed repositories by category or keyword, with an explicit empty state and reset control.
- **Clickable Journey & Command Palette (`Ctrl`/`Cmd` + `K`):** Every repository mentioned across the Feb 2026 to Nov 2026 chronology links directly to GitHub; `Cmd+K` searches sections, case studies, repos, and quick actions.
- **Accessible & battery-conscious:** Off-screen canvases pause automatically via `IntersectionObserver` and `visibilitychange`, APCA-calibrated contrast (`Lc 97 / 65 / 47`), keyboard `:focus-visible`, and `prefers-reduced-motion` support.

## Type

Space Grotesk, Instrument Serif, and JetBrains Mono via Google Fonts with system fallbacks.
