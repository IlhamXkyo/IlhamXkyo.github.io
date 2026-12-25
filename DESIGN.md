# DESIGN.md - Ilham Xkyo Portfolio v3 ("Optical Instrument & Physics Workshop")

## 1. Identity & Art Direction
- **Owner:** Ilham Xkyo (`@IlhamXkyo`, Indonesia, `Asia/Jayapura` WIT)
- **Core Thesis:** Ilham builds zero-dependency optical lenses (`sse-lens`, `mcp-lens`, `slop-lens`, `context-sentry`), browser physics laboratories (`aeroflow-lab`, `torsion-lab`, `BioGenesis`, `AetherPulse`), and practical full-stack / applied-AI software (`air-swipe-keyboard-id`, `roblox-store-task`).
- **Visual Direction:** Machined precision optical instrument meets editorial engineering craft (referencing `rauno.me`, `linear.app`, `teenage.engineering`, `press.stripe.com`, and `lusion.co`).
- **Anti-Slop Commitment (Production Public Site):**
  - Zero `border-radius: 999px` pill badges, status capsules, or rounded filter chips (use sharp machined `3px-4px` geometry and `1px` hairlines).
  - Zero purple/indigo neon glows (`#6366f1`, `#8b5cf6`, `#a855f7`) and zero cliché constellation particle backgrounds.
  - Zero internal developer meta-labels (`01 //`, `KEEP SCROLLING`, `FIG. 01`, `IDENTITY`).
  - Zero static Unicode symbol placeholders (`≈`, `#`) for projects: every featured project renders its own bespoke interactive/animated specimen plate.
  - Zero artificial preloader delaying First Contentful Paint.

## 2. Dual-Polarity Polymorphic Token Contract
Default polarity is `optical-obsidian` (`[data-archetype="optical-obsidian"]`), switchable seamlessly via `document.startViewTransition()` to `archival-paper` (`[data-archetype="archival-paper"]`).

### Primary Polarity: `optical-obsidian`
| Token | Value | Role / APCA Target |
|---|---|---|
| `--poly-surface-0` | `#0b0b0d` | Base matte warm obsidian canvas |
| `--poly-surface-1` | `#111216` | Section alternating & specimen stage |
| `--poly-surface-2` | `#17191f` | Interactive panels, inputs, drawers |
| `--poly-surface-3` | `rgba(23, 25, 31, 0.92)` | Top-layer backdrop blur & sticky header |
| `--poly-ink-primary` | `#f2efe9` | Warm alabaster headlines & body (`Lc ~ 97`) |
| `--poly-ink-secondary` | `#c0bbb2` | Supporting prose (`Lc ~ 64`) |
| `--poly-ink-muted` | `#9f9a90` | Technical labels & timestamps (`Lc ~ 47`) |
| `--poly-accent` | `#ff5a1f` | International Signal Orange instrument marking |
| `--poly-accent-ink` | `#0b0b0d` | High-contrast dark ink on accent fill (`Lc ~ 62`) |
| `--poly-signal` | `#34d399` | Live stream / oscilloscope telemetry trace |
| `--poly-border-subtle` | `rgba(242, 239, 233, 0.10)` | `1px` architectural grid hairlines |
| `--poly-border-strong` | `rgba(242, 239, 233, 0.24)` | Active & hover boundaries |

### Secondary Polarity: `archival-paper`
| Token | Value | Role |
|---|---|---|
| `--poly-surface-0` | `#f4f1ea` | Warm archival cotton paper |
| `--poly-surface-1` | `#ece7dc` | Specimen mount surface |
| `--poly-surface-2` | `#e3ddd0` | Elevated input & drawer ground |
| `--poly-surface-3` | `rgba(244, 241, 234, 0.92)` | Header & top-layer glass |
| `--poly-ink-primary` | `#161513` | Deep archival ink |
| `--poly-ink-secondary` | `#3f3c37` | Secondary copy |
| `--poly-ink-muted` | `#5a564f` | Monospace index & metadata |
| `--poly-accent` | `#d44211` | Vermilion press accent |
| `--poly-accent-ink` | `#faf8f4` | Crisp light ink on accent |

## 3. Concentric Spatial Geometry & Grid
- **Grid:** 12 columns desktop (`max-width: 1360px`, gutter `24px`, outer margin `clamp(20px, 4vw, 48px)`), 4 columns mobile (`390x844`).
- **Concentric Radii:** `--poly-radius-outer: 8px; --poly-card-pad: 4px; --poly-radius-inner: 4px;` (exact `R_inner = R_outer - Padding`). Buttons use `3px` machined corners.
- **Rhythm:** Loose (Hero atmospheric bench) -> Asymmetric Exhibition (7 Selected Work live specimens) -> Tight Precision Ledger (4 Craft `<details>` accordions & 19-row filterable Archive) -> Editorial Split (About portrait + clickable 6-step Journey) -> Quiet Closing Statement.

## 4. Typography Triad
- **Display / Sans:** `Space Grotesk` (headlines `-0.04em`, line-height `0.94`, fluid `clamp(2.85rem, 6.4vw + 0.6rem, 6.2rem)`).
- **Editorial Accent:** `Instrument Serif` italic (`visible.`, pull-quote emphasis).
- **Technical / Telemetry:** `JetBrains Mono` with mandatory `font-variant-numeric: tabular-nums` on every counter, clock, coordinate, percentage, and benchmark readout.

## 5. Motion & Native Platform APIs
- **Scroll Progress:** Native CSS `animation-timeline: scroll(root block)` inside `@supports (animation-timeline: scroll())` and `@media (prefers-reduced-motion: no-preference)`, with lightweight JS scroll fallback.
- **Top-Layer Modals:** Native `<dialog>` (`showModal()`, `closedby="any"` + bounding-box fallback, `overscroll-behavior: contain` on `:modal` and `::backdrop`, `@starting-style` + `overlay` + `transition-behavior: allow-discrete` + `canTransitionDisplay()` exit fallback).
- **State Continuity:** `document.startViewTransition()` for polarity switching and archive filter updates, with reduced-motion animation suppression and focus preservation.
- **Accordion:** Native `<details>` / `<summary>` (no headings inside `<summary>`) with `::details-content` `interpolate-size: allow-keywords` and rotated `::before` chevron.
- **Canvas Hygiene:** `Math.min(window.devicePixelRatio, 2)`, automatic pause when scrolled off-screen (`IntersectionObserver`) or hidden tab (`visibilitychange`), visible Pause/Play toggle (WCAG 2.2.2), and crisp static render under `prefers-reduced-motion: reduce`.
