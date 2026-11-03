/* ============================================================
   ILHAM XKYO — interactions
   Vanilla JS. No libraries. ~ one rAF loop for motion.
   ============================================================ */
(() => {
  "use strict";

  const doc = document;
  const $ = (sel, ctx = doc) => ctx.querySelector(sel);
  const $$ = (sel, ctx = doc) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, n) => a + (b - a) * n;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pad = (n, l = 2) => String(n).padStart(l, "0");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const data = window.PORTFOLIO_DATA || { repos: [], categories: {}, langs: {} };

  /* per-project accent colours */
  $$(".card[data-accent]").forEach((card) => {
    card.style.setProperty("--accent", card.dataset.accent);
  });

  /* ---------------- clock ---------------- */
  const clockEl = $("#clock");
  const clockFoot = $("#clockFoot");
  const timeFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jayapura",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
  });
  const clock = () => {
    const t = timeFmt.format(new Date());
    if (clockEl) clockEl.innerHTML = `${t} <em>WIT</em>`;
    if (clockFoot) clockFoot.textContent = `${t} WIT`;
  };
  clock();
  setInterval(clock, 1000);

  /* ---------------- loader ---------------- */
  const loader = $("#loader");
  let ready = false;
  function setReady() {
    if (ready) return;
    ready = true;
    doc.body.classList.add("is-ready");
  }
  if (!loader || reduced) {
    if (loader) loader.remove();
    setReady();
  } else {
    doc.body.classList.add("is-locked");
    const num = $("#loadNum");
    const bar = $("#loadBar");
    const t0 = performance.now();
    const DUR = 1500;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      if (num) num.textContent = "100";
      if (bar) bar.style.width = "100%";
      setTimeout(() => {
        loader.classList.add("is-done");
        doc.body.classList.remove("is-locked");
        setReady();
        setTimeout(() => loader.remove(), 1300);
      }, 160);
    };

    const frame = (now) => {
      const k = clamp((now - t0) / DUR, 0, 1);
      const eased = 1 - Math.pow(1 - k, 3);
      const v = Math.round(eased * 100);
      if (num) num.textContent = pad(v, 3);
      if (bar) bar.style.width = v + "%";
      if (k < 1) requestAnimationFrame(frame);
      else finish();
    };
    requestAnimationFrame(frame);
    setTimeout(() => { if (!finished && doc.body.classList.contains("is-locked")) finish(); }, 3200);
  }

  /* ---------------- cursor + spotlight + coords ---------------- */
  const cursor = $(".cursor");
  const dot = $("#cursorDot");
  const ring = $("#cursorRing");
  const cursorLabel = $("#cursorLabel");
  const spot = $("#spotlight");
  const coordX = $("#coordX");
  const coordY = $("#coordY");
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let ringX = pointerX;
  let ringY = pointerY;
  if (dot) dot.style.transform = `translate3d(${pointerX}px,${pointerY}px,0) translate(-50%,-50%)`;
  if (ring) ring.style.transform = `translate3d(${pointerX}px,${pointerY}px,0) translate(-50%,-50%)`;

  if (finePointer && !reduced && cursor) {
    doc.addEventListener("pointermove", (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (dot) dot.style.transform = `translate3d(${pointerX}px,${pointerY}px,0) translate(-50%,-50%)`;
      if (coordX) coordX.textContent = "X " + pad(Math.round(pointerX), 4);
      if (coordY) coordY.textContent = "Y " + pad(Math.round(pointerY), 4);
    }, { passive: true });

    const follow = () => {
      ringX = lerp(ringX, pointerX, 0.18);
      ringY = lerp(ringY, pointerY, 0.18);
      if (ring) ring.style.transform = `translate3d(${ringX}px,${ringY}px,0) translate(-50%,-50%)`;
      if (spot) {
        doc.documentElement.style.setProperty("--mx", pointerX + "px");
        doc.documentElement.style.setProperty("--my", pointerY + "px");
      }
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);

    const activate = (el) => {
      cursor.classList.add("is-active");
      if (cursorLabel) cursorLabel.textContent = el.dataset.cursor || "Open";
    };
    const deactivate = () => cursor.classList.remove("is-active");

    $$("[data-cursor]").forEach((el) => {
      el.addEventListener("mouseenter", () => activate(el));
      el.addEventListener("mouseleave", deactivate);
      el.addEventListener("blur", deactivate);
    });
  }

  /* ---------------- hero particle field ---------------- */
  const canvas = $("#field");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const hero = $(".hero");
    let W = 0, H = 0, DPR = 1, parts = [], alive = true, started = false;
    const mouse = { x: -9999, y: -9999 };

    const seed = () => {
      const count = reduced ? 0 : Math.round(clamp(W / 15, 32, 105));
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: Math.random() * 1.5 + 0.5,
        a: Math.random() * 0.4 + 0.15
      }));
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      DPR = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      seed();
      if (reduced) draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      if (!parts.length) return;

      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;

        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 20000 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const force = (1 - d / 142) * 1.6;
          p.vx += (dx / d) * force * 0.06;
          p.vy += (dy / d) * force * 0.06;
        }

        p.vx *= 0.995;
        p.vy *= 0.995;
        p.vx = clamp(p.vx, -0.9, 0.9);
        p.vy = clamp(p.vy, -0.9, 0.9);

        if (p.x < -20) p.x = W + 20;
        if (p.x > W + 20) p.x = -20;
        if (p.y < -20) p.y = H + 20;
        if (p.y > H + 20) p.y = -20;
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < parts.length; i++) {
        const a = parts[i];
        for (let j = i + 1; j < parts.length; j++) {
          const b = parts[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 15000) {
            const alpha = (1 - d2 / 15000) * 0.14;
            ctx.strokeStyle = `rgba(217,255,75,${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (const p of parts) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const near = dx * dx + dy * dy < 22000;
        ctx.fillStyle = near ? "rgba(242,238,230,.85)" : `rgba(217,255,75,${p.a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, near ? p.r * 1.6 : p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      if (!alive) { started = false; return; }
      draw();
      requestAnimationFrame(loop);
    };

    const start = () => {
      if (started || reduced) return;
      started = true;
      requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    start();

    if (hero) {
      new IntersectionObserver((entries) => {
        alive = entries[0].isIntersecting && !doc.hidden;
        if (alive) start();
      }, { threshold: 0 }).observe(hero);

      doc.addEventListener("visibilitychange", () => {
        alive = !doc.hidden;
        if (alive) start();
      });
    }

    const heroEl = $(".hero");
    heroEl.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    }, { passive: true });
    heroEl.addEventListener("pointerleave", () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });
  }

  /* ---------------- reveal on scroll ---------------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        revealIO.unobserve(en.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

  $$("[data-reveal]").forEach((el) => revealIO.observe(el));

  /* statement words */
  const wordsEl = $("[data-words]");
  if (wordsEl) {
    const words = wordsEl.textContent.trim().split(/\s+/);
    const accents = ["measurable,", "playable,", "obvious."];
    wordsEl.innerHTML = words.map((w, i) => {
      const accent = accents.includes(w) ? " accent" : "";
      return `<span class="w${accent}" style="transition-delay:${(i * 0.035).toFixed(3)}s">${w}</span>`;
    }).join(" ");
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        wordsEl.classList.add("in");
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(wordsEl);
  }

  /* ---------------- counters ---------------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      countIO.unobserve(el);
      const target = Number(el.dataset.count || 0);
      const length = Number(el.dataset.pad || 0);
      const dur = 1500;
      const t0 = performance.now();
      const tick = (now) => {
        const k = clamp((now - t0) / dur, 0, 1);
        const eased = 1 - Math.pow(1 - k, 4);
        el.textContent = pad(Math.round(target * eased), length);
        if (k < 1) requestAnimationFrame(tick);
      };
      if (reduced) el.textContent = pad(target, length);
      else requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------------- terminal ---------------- */
  const term = $("#terminal");
  if (term) {
    const cmds = $$("[data-cmd]", term);
    const outs = $$(".tout", term);
    const caret = $(".tline--cursor", term);
    outs.forEach((o) => { o.style.visibility = "hidden"; o.textContent = ""; });
    cmds.forEach((c) => { c.textContent = ""; });

    const type = async () => {
      if (reduced) {
        cmds.forEach((c) => { c.textContent = c.dataset.cmd; });
        outs.forEach((o) => { o.style.visibility = "visible"; o.textContent = o.dataset.out; });
        return;
      }
      if (caret) caret.style.visibility = "hidden";
      for (let i = 0; i < cmds.length; i++) {
        const cmd = cmds[i];
        const text = cmd.dataset.cmd || "";
        for (let j = 0; j <= text.length; j++) {
          cmd.textContent = text.slice(0, j);
          await sleep(24);
        }
        const out = outs[i];
        if (out) {
          out.style.visibility = "visible";
          const ot = out.dataset.out || "";
          for (let k = 0; k <= ot.length; k++) {
            out.textContent = ot.slice(0, k);
            await sleep(5);
          }
        }
        await sleep(240);
      }
      if (caret) caret.style.visibility = "visible";
    };

    let ran = false;
    const termIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !ran) {
        ran = true;
        termIO.disconnect();
        setTimeout(type, 260);
      }
    }, { threshold: 0.35 });
    termIO.observe(term);
  }

  /* ---------------- magnetic + tilt ---------------- */
  if (finePointer && !reduced) {
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const mx = e.clientX - r.left - r.width / 2;
        const my = e.clientY - r.top - r.height / 2;
        const scale = el.classList.contains("magnet") ? " scale(1.04)" : "";
        el.style.transform = `translate(${mx * 0.16}px,${my * 0.22}px)${scale}`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });

    $$("[data-tilt]").forEach((el) => {
      const isCard = el.classList.contains("card");
      if (isCard && window.innerWidth <= 900) return;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = "transform .12s ease-out, border-color .5s, box-shadow .5s";
        el.style.transform = `perspective(1100px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg) translateY(-3px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transition = "transform .6s cubic-bezier(.22,1,.36,1), border-color .5s, box-shadow .5s";
        el.style.transform = "";
      });
    });
  }

  /* ---------------- nav / menu ---------------- */
  const nav = $("#nav");
  const burger = $("#burger");
  const menu = $("#menu");

  const setMenu = (open) => {
    if (!menu || !burger) return;
    menu.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", String(!open));
    menu.inert = !open;
    doc.body.classList.toggle("is-locked", open || paletteOpen);
  };

  if (burger && menu) {
    burger.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  }

  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", id);
    });
  });

  /* ---------------- scroll loop ---------------- */
  const scrollFill = $("#scrollFill");
  const toTop = $("#toTop");
  const heroTitle = $(".hero__title");
  const heroGlow = $(".hero__glow");
  const edgeScroll = $("#edgeScroll");
  const timeline = $("#timeline");
  const coordReadout = $(".coords");

  const work = {
    section: $("#work"),
    track: $("#workTrack"),
    fill: $("#workFill"),
    counter: $("#workCounter"),
    pct: $("#workPct"),
    travel: 0,
    cards: $$("#workTrack .card")
  };

  function layoutWork() {
    if (!work.section || !work.track) return;
    if (window.innerWidth <= 900 || reduced) {
      work.travel = 0;
      work.track.style.transform = "";
      work.section.style.height = "";
      if (work.fill) work.fill.style.transform = "scaleX(0)";
      return;
    }
    work.section.style.height = "0px";
    const travel = Math.max(0, work.track.scrollWidth - window.innerWidth);
    work.travel = travel;
    work.section.style.height = `${window.innerHeight + travel}px`;
  }

  function updateWork() {
    if (!work.section || !work.track || !work.travel) return;
    const rect = work.section.getBoundingClientRect();
    const total = work.section.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    const p = clamp(-rect.top / total, 0, 1);
    work.track.style.transform = `translate3d(${(-p * work.travel).toFixed(2)}px,0,0)`;
    if (work.fill) work.fill.style.transform = `scaleX(${p})`;
    if (work.pct) work.pct.textContent = pad(Math.round(p * 100), 3) + "%";
    if (work.counter) {
      const active = clamp(Math.floor(p * work.cards.length) + 1, 1, work.cards.length);
      work.counter.textContent = `${pad(active)} — ${pad(work.cards.length)}`;
    }
  }

  function updateScroll() {
    const y = window.scrollY;
    const max = doc.documentElement.scrollHeight - window.innerHeight;
    if (scrollFill) scrollFill.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
    if (nav) nav.classList.toggle("is-scrolled", y > 30);
    if (edgeScroll) edgeScroll.style.opacity = y > 120 ? "0" : "";
    if (coordReadout) coordReadout.style.opacity = y > window.innerHeight * 0.55 ? "0" : "1";

    if (!reduced && y < window.innerHeight * 1.2) {
      if (heroTitle) heroTitle.style.transform = `translate3d(0,${(y * 0.1).toFixed(2)}px,0)`;
      if (heroGlow) heroGlow.style.transform = `translate3d(0,${(y * 0.18).toFixed(2)}px,0)`;
    }

    updateWork();
    updateActiveNav();

    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const p = clamp((window.innerHeight * 0.72 - r.top) / r.height, 0, 1);
      timeline.style.setProperty("--tlp", p.toFixed(3));
    }
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateScroll();
      ticking = false;
    });
  }, { passive: true });

  window.addEventListener("resize", () => {
    clearTimeout(window.__wresize);
    window.__wresize = setTimeout(() => {
      layoutWork();
      updateScroll();
    }, 160);
  }, { passive: true });

  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => { layoutWork(); updateScroll(); });

  setTimeout(() => { layoutWork(); updateScroll(); }, 300);

  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

  /* nav active link */
  const navLinks = $$(".nav__links a");
  const navSections = navLinks
    .map((a) => ({ link: a, section: $(a.getAttribute("href")) }))
    .filter((x) => x.section);

  function updateActiveNav() {
    if (!navSections.length) return;
    let current = null;
    for (const item of navSections) {
      if (item.section.getBoundingClientRect().top <= window.innerHeight * 0.42) current = item.link;
    }
    navLinks.forEach((l) => l.classList.toggle("is-current", l === current));
  }

  /* ---------------- archive ---------------- */
  const archiveList = $("#archiveList");
  const peek = $("#peek");
  const peekName = $("#peekName");
  const peekLang = $("#peekLang");
  const peekCat = $("#peekCat");

  if (archiveList && data.repos.length) {
    const frag = doc.createDocumentFragment();
    data.repos.forEach((repo, i) => {
      const a = doc.createElement("a");
      a.className = "repo";
      a.href = repo.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.dataset.cat = repo.cat;
      a.dataset.cursor = "Open";
      a.style.setProperty("--dot", (data.langs && data.langs[repo.lang]) || "#918d86");
      a.setAttribute("aria-label", `${repo.name} on GitHub`);
      a.innerHTML = `
        <span class="repo__idx">${pad(i + 1)}</span>
        <span class="repo__main">
          <span class="repo__name">${repo.name}${repo.stars ? `<span class="repo__star">★ ${repo.stars}</span>` : ""}</span>
          <span class="repo__desc">${repo.desc}</span>
        </span>
        <span class="repo__lang"><i></i>${repo.lang}</span>
        <span class="repo__year">${repo.year}</span>
        <span class="repo__arrow" aria-hidden="true">↗</span>`;
      frag.appendChild(a);
    });
    archiveList.appendChild(frag);

    const rows = $$(".repo", archiveList);
    const filters = $$(".filter");
    const archiveNote = $(".archive .sechead__note");

    const applyFilter = (filter) => {
      let shown = 0;
      rows.forEach((row) => {
        const match = filter === "all" || row.dataset.cat === filter;
        if (match) {
          shown++;
          const idx = row.querySelector(".repo__idx");
          if (idx) idx.textContent = pad(shown);
          row.classList.remove("is-hidden");
          requestAnimationFrame(() => row.classList.remove("is-out"));
        } else {
          row.classList.add("is-out");
          setTimeout(() => row.classList.add("is-hidden"), 220);
        }
      });
      if (archiveNote) archiveNote.textContent = `${shown} OF ${data.profile.repos} PUBLIC REPOSITORIES`;
    };

    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        filters.forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        applyFilter(btn.dataset.filter);
      });
    });

    if (finePointer && peek) {
      rows.forEach((row) => {
        const repo = data.repos.find((r) => repoUrlMatches(r.url, row.href));
        row.addEventListener("pointerenter", () => {
          if (!repo) return;
          if (peekName) peekName.textContent = repo.name;
          if (peekLang) peekLang.textContent = repo.lang;
          if (peekCat) peekCat.textContent = (data.categories[repo.cat] || {}).label || repo.cat;
          peek.style.setProperty("--pc", (data.categories[repo.cat] || {}).color || "#d9ff4b");
          peek.classList.add("is-on");
        });
        row.addEventListener("pointermove", (e) => {
          peek.style.left = e.clientX + "px";
          peek.style.top = e.clientY + "px";
        });
        row.addEventListener("pointerleave", () => peek.classList.remove("is-on"));
      });
    }
  }

  function repoUrlMatches(a, b) {
    return a.replace(/\/$/, "") === b.replace(/\/$/, "");
  }

  /* ---------------- command palette ---------------- */
  const palette = $("#palette");
  const paletteInput = $("#paletteInput");
  const paletteList = $("#paletteList");
  let paletteOpen = false;
  let paletteItems = [];
  let paletteSel = 0;

  const paletteData = [
    { label: "Introduction — back to top", kind: "Section", action: "scroll", target: "#top" },
    { label: "About — the human behind the commits", kind: "Section", action: "scroll", target: "#about" },
    { label: "Craft — what I actually build", kind: "Section", action: "scroll", target: "#craft" },
    { label: "Selected work — horizontal showcase", kind: "Section", action: "scroll", target: "#work" },
    { label: "Archive — 19 public repositories", kind: "Section", action: "scroll", target: "#archive" },    { label: "Journey — Feb 2026 to now", kind: "Section", action: "scroll", target: "#journey" },
    { label: "Contact — make something useful", kind: "Section", action: "scroll", target: "#contact" },
    { label: "GitHub — @IlhamXkyo", kind: "Link", action: "open", href: "https://github.com/IlhamXkyo" },
    { label: "Portfolio website — ilhamxkyo.github.io", kind: "Link", action: "open", href: "https://ilhamxkyo.github.io" },
    { label: "All 43 repositories", kind: "Link", action: "open", href: "https://github.com/IlhamXkyo?tab=repositories" }
  ].concat((data.repos || []).map((r) => ({
    label: r.name,
    kind: (data.categories[r.cat] || {}).label || "Repo",
    action: "open",
    href: r.url
  })));

  function renderPalette(q = "") {
    if (!paletteList) return;
    const query = q.trim().toLowerCase();
    paletteItems = paletteData.filter((item) =>
      !query || item.label.toLowerCase().includes(query) || item.kind.toLowerCase().includes(query)
    );
    paletteSel = clamp(paletteSel, 0, Math.max(0, paletteItems.length - 1));
    if (!paletteItems.length) {
      paletteList.innerHTML = '<div class="palette__empty">NO SIGNAL — TRY ANOTHER QUERY</div>';
      return;
    }
    paletteList.innerHTML = paletteItems.map((item, i) => `
      <button class="palette__item${i === paletteSel ? " is-sel" : ""}" data-i="${i}" role="option" aria-selected="${i === paletteSel}">
        <span class="pi">${pad(i + 1)}</span>
        <span class="pt">${escapeHtml(item.label)}</span>
        <span class="pk">${escapeHtml(item.kind)}</span>
      </button>`).join("");
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
  }

  function openPalette() {
    if (!palette) return;
    paletteOpen = true;
    palette.classList.add("is-open");
    palette.setAttribute("aria-hidden", "false");
    doc.body.classList.add("is-locked");
    if (paletteInput) {
      paletteInput.value = "";
      paletteSel = 0;
      renderPalette("");
      setTimeout(() => paletteInput.focus(), 60);
    }
  }

  function closePalette() {
    if (!palette) return;
    paletteOpen = false;
    palette.classList.remove("is-open");
    palette.setAttribute("aria-hidden", "true");
    if (!(menu && menu.classList.contains("is-open"))) doc.body.classList.remove("is-locked");
  }

  function execPalette(item) {
    if (!item) return;
    closePalette();
    if (item.action === "scroll") {
      const target = $(item.target);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }), 80);
    } else if (item.action === "open" && item.href) {
      window.open(item.href, "_blank", "noopener");
    }
  }

  if (palette) {
    doc.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        paletteOpen ? closePalette() : openPalette();
      }
      if (e.key === "Escape") {
        if (paletteOpen) closePalette();
        if (menu && menu.classList.contains("is-open")) setMenu(false);
      }
    });

    palette.addEventListener("click", (e) => {
      if (e.target === palette) closePalette();
    });

    if (paletteList) {
      paletteList.addEventListener("click", (e) => {
        const btn = e.target.closest(".palette__item");
        if (!btn) return;
        execPalette(paletteItems[Number(btn.dataset.i)]);
      });
      paletteList.addEventListener("pointermove", (e) => {
        const btn = e.target.closest(".palette__item");
        if (!btn) return;
        const i = Number(btn.dataset.i);
        if (i === paletteSel) return;
        paletteSel = i;
        $$(".palette__item", paletteList).forEach((el) => {
          const on = Number(el.dataset.i) === i;
          el.classList.toggle("is-sel", on);
          el.setAttribute("aria-selected", String(on));
        });
      });
    }

    if (paletteInput) {
      paletteInput.addEventListener("input", () => { paletteSel = 0; renderPalette(paletteInput.value); });
      paletteInput.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          paletteSel = clamp(paletteSel + 1, 0, paletteItems.length - 1);
          renderPalette(paletteInput.value);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          paletteSel = clamp(paletteSel - 1, 0, paletteItems.length - 1);
          renderPalette(paletteInput.value);
        } else if (e.key === "Enter") {
          e.preventDefault();
          execPalette(paletteItems[paletteSel]);
        }
      });
    }
  }

  updateScroll();
})();
