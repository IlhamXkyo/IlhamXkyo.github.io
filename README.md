# Ilham Xkyo | Complex Systems Made Alive

Hand-coded interactive portfolio for **Ilham Xkyo** ([@IlhamXkyo](https://github.com/IlhamXkyo)), built from real public GitHub profile and repository data.

No framework, no build step, no trackers. Pure HTML, CSS, vanilla ES modules, and WebGL2 GLSL.

![Hero Preview](preview/01-hero.webp)

Live site: [https://ilhamxkyo.github.io](https://ilhamxkyo.github.io)

## Run locally

Serve over HTTP from this directory (required for native ES modules):

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Then open **http://127.0.0.1:8080/**.

## Structure

```text
index.html               semantic layout, full-bleed fluid stage, native <details> & <dialog>
DESIGN.md                dual-polarity token contract, APCA contrast targets, motion architecture
assets/css/main.css      Obsidian / Archival Paper tokens, View Transitions, scroll progress, responsive grid
assets/js/data.js        profile stats, 7 featured labs, 4 disciplines, 19 archive repos, 6 milestones
assets/js/fluid-webgl.js full-bleed WebGL2 ping-pong Navier-Stokes fluid solver with curl & Canvas 2D fallbacks
assets/js/playgrounds.js 7 playable project showcases (Aeroflow, swipeable Air-Swipe + TTS, SSE, Slop-Lens, MCP, Torsion RK4, Store)
assets/js/main.js        Lenis + GSAP ScrollTrigger choreography, live interactive terminal, Archive peek, CMD+K
```

## Highlights

- **Full-bleed WebGL2 GPU fluid:** Real-time Eulerian Navier-Stokes velocity, curl, vorticity confinement, pressure projection, and dye advection reacting to cursor velocity, clicks, and scroll momentum, with a `PAUSE`/`PLAY` control and reduced-motion static render.
- **Kinetic scroll choreography:** `Lenis` smooth inertia synced to `GSAP ScrollTrigger` for the word-by-word Manifesto reveal, desktop sticky horizontal `Selected Work` glide, velocity-reactive typography skew, and scroll-lit Journey spine.
- **7 playable showcase stages:** Drag the titanium airfoil in `aeroflow-lab`, swipe Indonesian words + hear TTS on `air-swipe keyboard`, fire simulated streams in `sse-lens`, edit prose live in `slop-lens`, trim schema bloat in `mcp-lens`, fling RK4 chaos in `torsion-lab`, and step through checkout in `roblox store`.
- **Interactive `ilham@workshop` terminal:** Supports real commands (`help`, `whoami`, `ls labs`, `fluid burst`, `slop "..."`, `open <project>`, `theme`, `clear`).
- **Dual polarity & native primitives:** Smooth Obsidian / Archival Paper polarity toggle via View Transitions API, native `<details>` Craft accordion, searchable Archive with floating cursor preview, and `Ctrl`/`Cmd+K` Command Palette.

## Type

Space Grotesk, Instrument Serif, and JetBrains Mono via Google Fonts with system fallbacks.
