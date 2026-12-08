/* =========================================================
   STRATEGICALLY OVERTHINKING — site behaviour
   ========================================================= */

/* ---- LAUNCH SWITCH ------------------------------------------------
   true  = show purple "PLACEHOLDER" boxes and orange "GUESS" marks
   false = hide them all (set this before going public)            */
const SHOW_PLACEHOLDERS = true;

(function () {
  const root = document.documentElement;
  root.classList.remove("no-js");
  if (!SHOW_PLACEHOLDERS || new URLSearchParams(location.search).has("clean")) {
    root.classList.add("hide-placeholders");
  }
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- mobile nav ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    });
  }

  /* ---------- scroll reveals + budget bars ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
  }, { threshold: 0.15 }) : null;
  document.querySelectorAll(".reveal, .budget").forEach((el) => io ? io.observe(el) : el.classList.add("is-visible"));

  /* ---------- PRESSDOM flip cards ---------- */
  document.querySelectorAll(".flip").forEach((card) => {
    card.addEventListener("click", () => {
      card.setAttribute("aria-pressed", card.getAttribute("aria-pressed") === "true" ? "false" : "true");
    });
  });

  /* ---------- work filters (work index) ---------- */
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      document.querySelectorAll(".work-grid .cover").forEach((c) => {
        c.hidden = f !== "all" && !(c.dataset.kind || "").split(" ").includes(f);
      });
    });
  });

  initIntro();
  initCarousel();

  /* =========================================================
     HOMEPAGE INTRO — about 6 seconds, once per session
     ========================================================= */
  function initIntro() {
    const hero = document.querySelector(".hero");
    if (!hero) return;
    const intro = document.querySelector(".intro");
    const volEl = hero.querySelector("[data-typewriter]");
    const volText = volEl ? volEl.dataset.typewriter : "";
    const skipBtn = document.querySelector("[data-skip-intro]");
    const replayBtn = document.querySelector("[data-replay-intro]");
    const soundBtn = document.querySelector("[data-sound]");
    const audio = document.querySelector("audio[data-voiceover]");
    let timers = [];
    let soundOn = false;

    // Voiceover: only offered once a file is supplied (audio src not empty). Muted by default.
    if (audio && audio.getAttribute("src") && soundBtn) {
      soundBtn.hidden = false;
      soundBtn.addEventListener("click", () => {
        soundOn = !soundOn;
        soundBtn.setAttribute("aria-pressed", String(soundOn));
        soundBtn.textContent = soundOn ? "Sound: on" : "Sound: off";
        if (!soundOn) audio.pause();
        else { audio.currentTime = 0; audio.play().catch(() => {}); }
      });
    }

    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));

    function finalState() {
      clearTimers();
      if (intro) intro.classList.add("is-done");
      hero.classList.remove("is-animating", "play", "shake");
      if (volEl) volEl.innerHTML = volText;
      if (skipBtn) skipBtn.hidden = true;
      try { sessionStorage.setItem("so-intro-seen", "1"); } catch (e) {}
    }

    function typewrite(total) {
      if (!volEl) return;
      volEl.innerHTML = '<span class="caret">▌</span>';
      const step = total / volText.length;
      [...volText].forEach((_, i) => later(() => {
        volEl.innerHTML = volText.slice(0, i + 1) + (i < volText.length - 1 ? '<span class="caret">▌</span>' : "");
      }, step * (i + 1)));
    }

    function play() {
      clearTimers();
      hero.classList.remove("play", "shake");
      hero.classList.add("is-animating");
      void hero.offsetWidth; // restart CSS animations
      if (skipBtn) skipBtn.hidden = false;
      if (intro) intro.classList.remove("is-done");
      const narrMs = intro ? 1300 : 0; // "Alright, let's do this one more time."
      later(() => {
        if (intro) intro.classList.add("is-done");
        hero.classList.add("play", "shake");
        typewrite(850);
        if (soundOn && audio) { audio.currentTime = 0; audio.play().catch(() => {}); }
      }, narrMs);
      later(finalState, narrMs + 4700); // hero animations finish ≈ 4.6s → total ≈ 6s
    }

    if (skipBtn) skipBtn.addEventListener("click", finalState);
    if (replayBtn) replayBtn.addEventListener("click", () => { if (!reduceMotion) play(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && hero.classList.contains("is-animating")) finalState(); });

    let seen = false;
    try { seen = sessionStorage.getItem("so-intro-seen") === "1"; } catch (e) {}
    if (reduceMotion || seen) { finalState(); if (reduceMotion && replayBtn) replayBtn.hidden = true; }
    else play();
  }

  /* =========================================================
     COMIC-COVER CAROUSEL
     slow drift · pauses on hover/focus · arrows · keys · swipe
     ========================================================= */
  function initCarousel() {
    const car = document.querySelector("[data-carousel]");
    if (!car) return;
    const viewport = car.querySelector(".carousel__viewport");
    const track = car.querySelector(".carousel__track");
    const pauseBtn = car.querySelector("[data-pause]");
    const originals = [...track.children];

    // clone covers so the loop is seamless; clones are hidden from assistive tech
    originals.forEach((el) => {
      const c = el.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      c.setAttribute("tabindex", "-1");
      track.appendChild(c);
    });

    let x = 0, last = performance.now(), hovering = false, userPaused = reduceMotion, dragging = false;
    const speed = 28; // px per second — slow browse
    const loopWidth = () => track.scrollWidth / 2;
    const cardStep = () => originals[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap || 0);
    const wrapX = () => { const w = loopWidth(); if (x <= -w) x += w; if (x > 0) x -= w; };
    const render = () => { track.style.transform = `translate3d(${x}px,0,0)`; };

    function setPaused(p) {
      userPaused = p;
      if (pauseBtn) { pauseBtn.setAttribute("aria-pressed", String(p)); pauseBtn.textContent = p ? "▶ Play" : "❚❚ Pause"; }
    }
    setPaused(userPaused);

    function tick(now) {
      const dt = Math.min(now - last, 64) / 1000; last = now;
      if (!hovering && !userPaused && !dragging && !document.hidden) { x -= speed * dt; wrapX(); render(); }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    let anim = null;
    function nudge(dir) {
      const start = x, target = x - dir * cardStep();
      if (reduceMotion) { x = target; wrapX(); render(); return; }
      const t0 = performance.now(); cancelAnimationFrame(anim);
      const step = (t) => {
        const k = Math.min((t - t0) / 380, 1), e = 1 - Math.pow(1 - k, 3);
        x = start + (target - start) * e; wrapX(); render();
        if (k < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    }

    track.addEventListener("mouseenter", () => (hovering = true));
    track.addEventListener("mouseleave", () => (hovering = false));
    track.addEventListener("focusin", (e) => {
      hovering = true;
      // keep focused cover in view
      const r = e.target.getBoundingClientRect(), v = viewport.getBoundingClientRect();
      if (r.left < v.left + 20 || r.right > v.right - 20) { x += (v.left + 60) - r.left; wrapX(); render(); }
    });
    track.addEventListener("focusout", () => (hovering = false));
    car.querySelector("[data-prev]")?.addEventListener("click", () => nudge(-1));
    car.querySelector("[data-next]")?.addEventListener("click", () => nudge(1));
    pauseBtn?.addEventListener("click", () => setPaused(!userPaused));
    car.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); nudge(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); nudge(-1); }
    });

    // pointer drag / swipe
    let sx = 0, ox = 0, moved = false;
    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragging = true; moved = false; sx = e.clientX; ox = x;
    });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 6) { moved = true; viewport.classList.add("is-dragging"); }
      x = ox + dx; wrapX(); render();
    });
    window.addEventListener("pointerup", () => { dragging = false; viewport.classList.remove("is-dragging"); });
    track.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
    track.addEventListener("dragstart", (e) => e.preventDefault());
  }

  /* footer year */
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
