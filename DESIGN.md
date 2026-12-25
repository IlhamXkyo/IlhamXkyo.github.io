# DESIGN.md - Ilham Xkyo Portfolio v4 ("Living Optical Playground")

## 1. Visual Thesis
- Combines **Lusion-grade full-bleed real-time GPU Navier-Stokes fluid physics** across deep obsidian (`#060608`), **Studio Dumbar kinetic velocity-reactive typography**, and **Basement.studio volumetric lighting** with **Ilham Xkyo's actual engineering DNA** (zero-dependency `*-lens` profilers, Eulerian fluid & RK4 chaos laboratories, Indonesian touchless air-swipe keyboard, and full-stack software).
- Every featured project in `Selected Work` is a **volumetric, genuinely playable mini-experience** rather than a static icon or thin wireframe graph.

## 2. Token Contract (`optical-obsidian` default, `archival-paper` alternate)
- `--poly-surface-0`: `#060608` (Obsidian) / `#f4f0e8` (Archival Paper)
- `--poly-surface-1`: `#0d0e12` / `#ebe5d9`
- `--poly-surface-2`: `#14161c` / `#e1dacc`
- `--poly-surface-3`: `rgba(13, 14, 18, 0.84)` / `rgba(244, 240, 232, 0.88)`
- `--poly-ink-primary`: `#f3f0e8` (`Lc 98`) / `#151412`
- `--poly-ink-secondary`: `#c2bdb3` (`Lc 67`) / `#3f3c37`
- `--poly-ink-muted`: `#9e9990` (`Lc 48`) / `#5b564f`
- `--poly-accent`: `#ff521b` (Molten Vermilion) / `#d13f10`
- `--poly-signal`: `#2dd4a8` (Optical Emerald) / `#0f766e`
- `--poly-gold`: `#ffaa3b` (Incandescent Amber)
- Concentric geometry: `--poly-radius-outer: 8px; --poly-card-pad: 4px; --poly-radius-inner: 4px;` (buttons `3px`, zero `999px` pill soup).

## 3. Motion & Interaction Stack
- **Full-Bleed GPU Fluid (`fluid-webgl.js`):** Real WebGL2/WebGL1 ping-pong Navier-Stokes Eulerian fluid simulation (advection, curl, vorticity confinement, divergence, pressure projection, molten vermilion/gold/emerald dye emitters + instant pointer/touch splats + click vortex bursts), DPR-capped `<= 1.5`, paused on `document.hidden`, Canvas 2D fallback, Pause/Play control (WCAG 2.2.2), and static art frame under `prefers-reduced-motion: reduce`.
- **Smooth Scroll & Choreography:** `Lenis` synchronized to `GSAP` + `ScrollTrigger` on a single ticker loop (with graceful native fallback), driving scroll-scrubbed word-by-word Manifesto illumination, sticky desktop horizontal `Selected Work` glide with subtle velocity skew, scroll-lit Journey spine, magnetic buttons, and fine-pointer-only optical cursor.
- **Native Platform Primitives:** `<dialog>` modals (`showModal`, `closedby="any"` + fallback, `overscroll-behavior: contain`, `@starting-style` + `overlay` + `allow-discrete`), `<details>` Craft accordion, `document.startViewTransition()` theme & filter transitions, native CSS `animation-timeline: scroll()` progress hairline.
