/* Erin Cheng — Photography
   Small, dependency-free script: reveals, tone shifts, menu, slow scroll, lightbox. */

(() => {
  window.__siteReady = true;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- images fade in once they've loaded ---------- */
  document.querySelectorAll(".frame__btn img").forEach((img) => {
    const done = () => img.classList.add("is-loaded");
    if (img.complete && img.naturalWidth) done();
    else img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  });

  /* ---------- reveal on scroll ---------- */
  const revealer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -4% 0px", threshold: 0.04 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealer.observe(el));

  /* ---------- paper tone + section label follow the reader ---------- */
  const label = document.querySelector(".wordmark__section");
  const sections = document.querySelectorAll("[data-tone]:not(body)");
  const toneWatcher = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const s = entry.target;
        body.dataset.tone = s.dataset.tone;
        const text = s.dataset.label || "";
        if (text) {
          label.textContent = text;
          label.classList.add("is-on");
        } else {
          label.classList.remove("is-on");
        }
      });
    },
    // a thin band across the middle of the screen decides "where we are"
    { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
  );
  sections.forEach((s) => toneWatcher.observe(s));

  const onScroll = () => body.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- slow, eased scrolling for in-page links ---------- */
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let scrollAnim = null;

  function slowScrollTo(targetY) {
    if (reduceMotion) {
      window.scrollTo(0, targetY);
      return;
    }
    cancelAnimationFrame(scrollAnim);
    const startY = window.scrollY;
    const distance = targetY - startY;
    // unhurried: longer trips take a little longer, within reason
    const duration = Math.min(2200, Math.max(1000, Math.abs(distance) * 0.45));
    let start = null;

    const stopOnInput = () => cancelAnimationFrame(scrollAnim);
    window.addEventListener("wheel", stopOnInput, { passive: true, once: true });
    window.addEventListener("touchstart", stopOnInput, { passive: true, once: true });

    const step = (now) => {
      if (start === null) start = now;
      const t = Math.min(1, (now - start) / duration);
      window.scrollTo(0, startY + distance * ease(t));
      if (t < 1) scrollAnim = requestAnimationFrame(step);
    };
    scrollAnim = requestAnimationFrame(step);
  }

  document.querySelectorAll("a[data-scroll]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      const target = id === "#top" ? document.body : document.querySelector(id);
      if (!target) return;
      e.preventDefault();

      const wasOpen = body.classList.contains("menu-open");
      if (wasOpen) closeMenu();

      const y = id === "#top" ? 0 : target.getBoundingClientRect().top + window.scrollY;
      // let the menu fade a moment before the page starts to move
      setTimeout(() => slowScrollTo(y), wasOpen ? 350 : 0);
      history.replaceState(null, "", id === "#top" ? location.pathname : id);
    });
  });

  /* ---------- ambient details: petals, mist, birds, light motes ---------- */
  const rand = (a, b) => a + Math.random() * (b - a);
  const small = window.innerWidth < 760;

  function ambient(section, kind, count, build) {
    if (!section || reduceMotion) return;
    section.classList.add("has-ambient");
    const layer = document.createElement("div");
    layer.className = `ambient ${kind}`;
    layer.setAttribute("aria-hidden", "true");
    for (let i = 0; i < count; i++) layer.appendChild(build(i));
    section.prepend(layer);
    const size = () => layer.style.setProperty("--fall", `${section.offsetHeight + 40}px`);
    size();
    window.addEventListener("resize", size, { passive: true });
    // only animate while the section is on screen
    new IntersectionObserver(([e]) => layer.classList.toggle("is-active", e.isIntersecting)).observe(section);
  }
  const el = (cls, vars) => {
    const n = document.createElement("span");
    n.className = cls;
    Object.entries(vars).forEach(([k, v]) => n.style.setProperty(`--${k}`, v));
    return n;
  };

  // petals drifting down through "soft spring"
  // density scales with the section's height, so every screen has petals drifting through
  const springEl = document.getElementById("soft-spring");
  const petalCount = springEl
    ? Math.max(20, Math.min(small ? 44 : 75, Math.round(springEl.offsetHeight / (small ? 80 : 38))))
    : 0;
  ambient(springEl, "petals", petalCount, () =>
    el("petal", {
      x: `${rand(0, 100)}%`, s: `${rand(11, 19)}px`, sway: `${rand(30, 90)}px`,
      dur: `${rand(16, 30)}s`, delay: `${-rand(0, 30)}s`,
    })
  );

  // long soft clouds of mist sliding across "layers"
  ambient(document.getElementById("layers"), "mists", small ? 3 : 5, () =>
    el("mist", {
      y: `${rand(5, 90)}%`, w: `${rand(45, 80)}vw`, h: `${rand(120, 260)}px`,
      o: rand(0.35, 0.6).toFixed(2), rise: `${rand(40, 110)}px`,
      dur: `${rand(40, 65)}s`, delay: `${-rand(0, 65)}s`,
    })
  );

  // birds gliding across "layers", above the mist: a few wingbeats, then a long glide
  // Three wing poses share one path structure, so the browser can morph between them.
  const WINGS = {
    up:    "M20 9.5 C17 7.5 12.5 3.5 5 1 C9.5 4.5 13 7.5 16 9.8 C17.4 10.8 18.6 11.2 20 11.2 C21.4 11.2 22.6 10.8 24 9.8 C27 7.5 30.5 4.5 35 1 C27.5 3.5 23 7.5 20 9.5 Z",
    glide: "M20 9 C16.5 7.9 11.5 7.6 3.5 9.2 C9.5 10.7 13.2 10.9 16 10.6 C17.4 11.1 18.6 11.5 20 11.5 C21.4 11.5 22.6 11.1 24 10.6 C26.8 10.9 30.5 10.7 36.5 9.2 C28.5 7.6 23.5 7.9 20 9 Z",
    down:  "M20 9.4 C16 9.3 10 10.8 4.5 14 C8.5 13.6 13 12.6 16 11.6 C17.4 11.8 18.6 11.9 20 11.9 C21.4 11.9 22.6 11.8 24 11.6 C27 12.6 31.5 13.6 35.5 14 C30 10.8 24 9.3 20 9.4 Z",
  };
  // spread evenly down the whole section (one bird per band), like the petals
  const layersEl = document.getElementById("layers");
  const birdCount = layersEl
    ? Math.max(8, Math.min(small ? 18 : 28, Math.round(layersEl.offsetHeight / (small ? 190 : 95))))
    : 0;
  ambient(layersEl, "birds", birdCount, (i) => {
    const b = el("bird", {
      y: `${(((i + rand(0.15, 0.85)) / birdCount) * 96 + 2).toFixed(1)}%`, s: `${rand(30, 46)}px`, o: rand(0.45, 0.7).toFixed(2),
      drift: `${rand(20, 70)}px`, dur: `${rand(40, 70)}s`, delay: `${-rand(0, 70)}s`,
      tilt: `${rand(-6, 6).toFixed(1)}deg`,
    });
    const beat = rand(0.32, 0.45);             // seconds per wingbeat
    const flaps = Math.round(rand(2, 4));      // wingbeats before gliding
    const glide = rand(2.5, 5);                // seconds of gliding
    const poses = ["glide"];
    for (let i = 0; i < flaps; i++) poses.push("up", "down");
    poses.push("glide", "glide");
    const flapTime = flaps * beat * 1.0 + 0.3;
    const total = flapTime + glide;
    const times = poses.map((_, i) =>
      i === poses.length - 1 ? 1 : i === poses.length - 2 ? flapTime / total : (i / (poses.length - 2)) * (flapTime / total)
    );
    b.innerHTML =
      `<svg viewBox="0 0 40 16"><path d="${WINGS.glide}">` +
      `<animate attributeName="d" dur="${total.toFixed(2)}s" begin="${(-rand(0, total)).toFixed(2)}s" repeatCount="indefinite" ` +
      `values="${poses.map((p) => WINGS[p]).join(";")}" keyTimes="${times.map((t) => t.toFixed(3)).join(";")}" ` +
      `calcMode="spline" keySplines="${poses.slice(1).map(() => ".45 0 .55 1").join(";")}"/></path></svg>`;
    return b;
  });

  // specks of light floating up through the intro, and again at the end of the page
  const motes = () =>
    el("mote", {
      x: `${rand(0, 100)}%`, s: `${rand(5, 11)}px`, o: rand(0.6, 1).toFixed(2),
      sway: `${rand(-60, 60)}px`, rise: `${rand(300, 700)}px`,
      dur: `${rand(14, 26)}s`, delay: `${-rand(0, 26)}s`,
    });
  ambient(document.querySelector(".intro"), "motes", small ? 10 : 18, motes);
  ambient(document.getElementById("contact"), "motes", small ? 8 : 14, motes);

  /* ---------- menu ---------- */
  const menu = document.getElementById("menu");
  const toggle = document.querySelector(".menu-toggle");
  const toggleLabel = document.querySelector(".menu-toggle__label");

  function openMenu(fromKeyboard) {
    body.classList.add("menu-open", "is-locked");
    toggle.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-hidden", "false");
    toggleLabel.textContent = "close";
    if (fromKeyboard) setTimeout(() => menu.querySelector("a")?.focus({ preventScroll: true }), 400);
  }
  function closeMenu() {
    body.classList.remove("menu-open", "is-locked");
    toggle.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-hidden", "true");
    toggleLabel.textContent = "menu";
  }
  // e.detail is 0 when the button was "clicked" with Enter/Space rather than a tap or mouse
  toggle.addEventListener("click", (e) =>
    body.classList.contains("menu-open") ? closeMenu() : openMenu(e.detail === 0)
  );

  /* ---------- lightbox ---------- */
  const frames = Array.from(document.querySelectorAll(".frame"));
  const box = document.querySelector(".lightbox");
  const boxImg = box.querySelector(".lightbox__img");
  const boxCap = box.querySelector(".lightbox__caption");
  let current = -1;
  let lastFocus = null;

  function show(index) {
    current = (index + frames.length) % frames.length;
    const frame = frames[current];
    const img = frame.querySelector("img");
    const series = frame.closest(".series").querySelector(".series__title").textContent;
    const cap = frame.querySelector("figcaption").textContent.trim();

    boxImg.classList.remove("is-shown");
    setTimeout(() => {
      boxImg.src = img.currentSrc || img.src;
      boxImg.alt = img.alt;
      boxCap.textContent = `${series} · ${cap}`;
      const reveal = () => boxImg.classList.add("is-shown");
      if (boxImg.complete) requestAnimationFrame(reveal);
      else boxImg.onload = reveal;
    }, box.classList.contains("is-open") ? 400 : 0);
  }

  function openBox(index) {
    lastFocus = document.activeElement;
    show(index);
    box.classList.add("is-open");
    box.setAttribute("aria-hidden", "false");
    body.classList.add("is-locked");
    box.querySelector(".lightbox__close").focus({ preventScroll: true });
  }
  function closeBox() {
    box.classList.remove("is-open");
    box.setAttribute("aria-hidden", "true");
    body.classList.remove("is-locked");
    boxImg.classList.remove("is-shown");
    lastFocus?.focus({ preventScroll: true });
  }

  frames.forEach((frame, i) =>
    frame.querySelector(".frame__btn").addEventListener("click", () => openBox(i))
  );
  box.querySelector(".lightbox__close").addEventListener("click", closeBox);
  box.querySelector(".lightbox__prev").addEventListener("click", () => show(current - 1));
  box.querySelector(".lightbox__next").addEventListener("click", () => show(current + 1));
  box.addEventListener("click", (e) => {
    if (e.target === box) closeBox();
  });

  // swipe on phones
  let touchX = null;
  box.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  box.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", (e) => {
    if (box.classList.contains("is-open")) {
      if (e.key === "Escape") closeBox();
      if (e.key === "ArrowRight") show(current + 1);
      if (e.key === "ArrowLeft") show(current - 1);
      return;
    }
    if (e.key === "Escape" && body.classList.contains("menu-open")) {
      closeMenu();
      toggle.focus();
    }
  });
})();
