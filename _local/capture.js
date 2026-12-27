(() => {
  // Injected by the loopback server only. No keystrokes, form contents or full URLs.
  const endpoint = "/command-centre/reports";
  const link = document.querySelector('a[href="/command-centre/"]');
  if (!link || !crypto.randomUUID) return;
  const pages = { "/": "Portfolio", "/logo-options/": "Logo options", "/projects/bewriteback/": "BeWriteBack", "/action-plan/": "Action plan" };
  const page = pages[location.pathname.replace(/index\.html$/, "")] || "Preview";
  const round = Math.round;
  const now = () => round(performance.now());
  const supported = window.PerformanceObserver?.supportedEntryTypes || [];
  const metrics = { frames: 0, gaps: 0, peak: 0, tasks: 0, blocking: 0, errors: 0, requests: 0, bytes: 0 };
  const report = {
    id: crypto.randomUUID(), page, start: round(performance.timeOrigin), metrics,
    supported: [], resources: [], events: [], motion: [],
  };
  link.hash = report.id;
  let section = page;
  let queued;
  let lastSent = -1;
  function schedule() {
    queued ??= setTimeout(send, 1100);
  }
  const samples = new Uint32Array(501);
  async function send() {
    clearTimeout(queued);
    queued = undefined;
    const elapsed = now();
    if (lastSent === elapsed) return;
    lastSent = elapsed;
    const nav = performance.getEntriesByType("navigation")[0];
    if (nav) {
      metrics.ttfb = round(nav.responseStart);
      if (nav.domContentLoadedEventEnd) metrics.dom = round(nav.domContentLoadedEventEnd);
      if (nav.loadEventEnd) metrics.load = round(nav.loadEventEnd);
    }
    let count = 0;
    for (let gap = 0; gap < samples.length && metrics.frames; gap++) {
      count += samples[gap];
      if (count >= metrics.frames * 0.95) { metrics.p95 = gap; break; }
    }
    const payload = { ...report, elapsed, viewport: innerWidth + " × " + innerHeight,
      theme: document.documentElement.dataset.theme, reduced: matchMedia("(prefers-reduced-motion: reduce)").matches };
    try {
      const response = await fetch(endpoint, {
        method: "POST", keepalive: true, body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json", "X-Portfolio-Local": "1" },
      });
      if (!response.ok) throw new Error();
      return true;
    } catch {
      lastSent = -1;
      return false;
    }
  }
  const active = new Map();
  function log(kind, message, at = now()) {
    const events = report.events;
    events.push({ at: round(at), section, kind, message: message.slice(0, 175) });
    if (events.length > 62) {
      // A run of slow frames shouldn't evict a warning about the motion.
      const index = events.findIndex(e => e.kind !== "Flag" && e.kind !== "Error" && e.kind !== "Warning");
      events.splice(index < 0 ? 0 : index, 1);
    }
    if (kind === "Error") metrics.errors++;
    schedule();
  }

  // Only sample while the page is moving. Don't count time in background tabs.
  let raf, last = 0, until = 0;
  function tick(time) {
    if (last && time > last) {
      const gap = round(time - last);
      samples[Math.min(500, gap)]++;
      metrics.frames++;
      metrics.peak = Math.max(metrics.peak, gap);
      if (gap >= 34) metrics.gaps++;
      for (const row of active.values()) {
        row.frames++;
        if (gap >= 34) row.gaps++;
        row.peak = Math.max(row.peak, gap);
      }
      if (gap >= 50) log("Gap", gap + " ms between frames · " + ([...active.keys()].join(", ") || "Page"), time);
    }
    last = time;
    if (time < until) raf = requestAnimationFrame(tick);
    else { raf = last = 0; schedule(); }
  }
  function sample(ms) {
    until = Math.max(until, performance.now() + ms);
    if (!raf && !document.hidden) raf = requestAnimationFrame(tick);
  }
  function begin(name, time = now()) {
    if (active.has(name)) return;
    const row = { name, start: round(time), frames: 0, gaps: 0, peak: 0 };
    active.set(name, row);
    report.motion.push(row);
    if (report.motion.length > 32) report.motion.shift();
    sample(3100);
    schedule();
  }
  function end(name, time = now()) {
    const row = active.get(name);
    if (!row) return;
    row.duration = Math.max(0, round(time) - row.start);
    active.delete(name);
    schedule();
  }
  function watch(type, read, options = {}) {
    if (!supported.includes(type)) return;
    new PerformanceObserver(list => list.getEntries().forEach(read)).observe({ type, buffered: true, ...options });
    report.supported.push(type);
  }
  const phases = {
    assembly: "JW assembly", designer: "Designer", developer: "Developer", ampersand: "Ampersand",
    byline: "Name and location", bio: "Intro paragraph", github: "GitHub", codex: "Codex",
  };
  watch("mark", entry => {
    const [, id, action] = /^jw:(\w+):(start|end)$/.exec(entry.name) || [];
    if (Object.hasOwn(phases, id)) (action === "start" ? begin : end)(phases[id], entry.startTime);
  });
  const intro = { "hero-header-in": "Header intro", "hero-kicker-in": "Availability",
    "hero-frame-in": "Hero frame", "hero-rail-in": "Side rail", "hero-side-in": "Social links" };
  // Several elements can participate in the same effect.
  const playing = new Map();
  function track(name, starts) {
    if (!name) return;
    const count = Math.max(0, (playing.get(name) || 0) + (starts ? 1 : -1));
    playing.set(name, count);
    if (starts) begin(name);
    else if (!count) end(name);
  }
  function introEvent(event) {
    track(intro[event.animationName], event.type === "animationstart");
  }
  for (const el of document.querySelectorAll(".hero, .site-header, .hero__side-rail")) {
    for (const type of ["animationstart", "animationend", "animationcancel"]) el.addEventListener(type, introEvent);
  }
  function transition(event) {
    if (event.propertyName !== "transform") return;
    const el = event.target;
    const name = el.closest(".hero__study") ? "Study" :
      el.matches(".project-card") ? "Project hover" : el.matches(".site-header") ? "Header dock" :
      el.matches(".theme-switcher-grid .ball, [data-theme-toggle] .cloud-ball") ? "Theme switch" :
      el.matches(".social-rail") ? "Quick links" : null;
    track(name, event.type === "transitionstart");
  }
  for (const type of ["transitionstart", "transitionend", "transitioncancel"]) document.addEventListener(type, transition);
  let scrollEnd;
  addEventListener("scroll", () => {
    begin("Scroll");
    sample(300);
    clearTimeout(scrollEnd);
    scrollEnd = setTimeout(() => end("Scroll"), 160);
  }, { passive: true });
  document.addEventListener("click", e => {
    const themeSwitch = e.target.closest("[data-theme-toggle], .hero__moogle");
    if (themeSwitch || e.target.closest("[data-quick-links-toggle]")) {
      log("Action", themeSwitch ? "Theme switch" : "Quick links");
      sample(1200);
    }
  }, true);
  if ("IntersectionObserver" in window) {
    const visible = new Map();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) visible.set(entry.target, entry.intersectionRect.height);
      const [element, height] = [...visible].sort((a, b) => b[1] - a[1])[0];
      if (!height) return;
      const name = element.matches(".hero") ? "Hero" : element.matches(".capabilities") ? "Activity" :
        element.matches("#work") ? "Work" : "Footer";
      if (name !== section) { section = name; log("View", name); }
    }, { threshold: [0, .15, .3, .5, .75, 1] });
    document.querySelectorAll(".hero, .capabilities, #work, .site-footer-section").forEach(el => observer.observe(el));
  }

  function filename(url) {
    if (!url) return "";
    try {
      const u = new URL(url, location.origin);
      if (u.origin !== location.origin) return u.hostname || "External";
      return u.pathname.split("/").pop().slice(0, 72) || "Document";
    } catch { return ""; }
  }
  function element(el) {
    return el ? el.localName + (el.classList?.length ? "." + el.classList[0] : "") : "";
  }
  watch("paint", e => {
    if (e.name === "first-contentful-paint") { metrics.fcp = round(e.startTime); schedule(); }
  });
  watch("largest-contentful-paint", e => {
    metrics.lcp = round(e.startTime);
    metrics.largest = element(e.element);
    schedule();
  });
  let windowStart = 0, lastShift = 0, score = 0;
  if (supported.includes("layout-shift")) metrics.cls = 0;
  watch("layout-shift", e => {
    if (e.hadRecentInput) return;
    if (!lastShift || e.startTime - lastShift >= 1000 || e.startTime - windowStart >= 5000) {
      windowStart = e.startTime;
      score = 0;
    }
    lastShift = e.startTime;
    score += e.value;
    metrics.cls = Math.max(metrics.cls, score);
    log("Shift", "+" + e.value.toFixed(4) + " " + element(e.sources?.[0]?.node), e.startTime);
  });
  watch("longtask", e => {
    metrics.tasks++;
    metrics.blocking += round(e.duration - 50);
    metrics.longest = Math.max(metrics.longest || 0, round(e.duration));
    log("Task", round(e.duration) + " ms on main thread", e.startTime);
  });
  watch("long-animation-frame", e => {
    const slow = e.scripts.reduce((a, b) => !a || b.duration > a.duration ? b : a, null);
    const layout = e.scripts.reduce((sum, s) => sum + (s.forcedStyleAndLayoutDuration || 0), 0);
    const source = slow ? [filename(slow.sourceURL), slow.sourceFunctionName].filter(Boolean).join(" / ") : "";
    log("Frame", round(e.duration) + " ms" + (source ? " · " + source + " (" + round(slow.duration) + " ms)" : "") +
      (layout >= 1 ? " · forced layout " + round(layout) + " ms" : ""), e.startTime);
  });
  watch("event", e => {
    if (!e.interactionId || e.duration < 40) return;
    metrics.input = Math.max(metrics.input || 0, round(e.duration));
    log("Input", e.name + " · " + round(e.duration) + " ms " + element(e.target), e.startTime);
  }, { durationThreshold: 40 });
  watch("resource", e => {
    if (e.name.startsWith(location.origin + "/command-centre/") || !e.name.startsWith("http")) return;
    const item = { name: filename(e.name), type: e.initiatorType, at: round(e.startTime), ms: round(e.duration),
      bytes: e.transferSize || (e.encodedBodySize ? 0 : null), status: e.responseStatus || null };
    metrics.requests++;
    metrics.bytes += item.bytes || 0;
    report.resources.push(item);
    if (report.resources.length > 55) {
      report.resources.sort((a, b) => b.ms - a.ms);
      report.resources.pop();
    }
    if (item.status >= 400) log("Error", item.name + " · HTTP " + item.status, item.at);
    schedule();
  });

  const clean = value => String(value || "").split("\n")[0]
    .replace(/https?:\/\/[^\s]+/gi, filename)
    .replace(/\b[\w.-]+@[\w.-]+|\b\w{28,}\b|(?:token|key|password|secret)\s*[:=]\s*\S+/gi, "[redacted]").slice(0, 130);
  window.addEventListener("error", e => {
    if (e.message) log("Error", clean(e.message) + " · " + filename(e.filename) + " " + e.lineno);
    else if (e.target?.src || e.target?.href) log("Error", "Failed to load " + filename(e.target.src || e.target.href));
  }, true);
  window.addEventListener("unhandledrejection", e => log("Error", clean(e.reason?.message || "Unhandled rejection")));
  for (const method of ["warn", "error"]) {
    const original = console[method];
    console[method] = function (...args) {
      original.apply(console, args);
      const first = args[0];
      log(method === "warn" ? "Warning" : "Error", clean(typeof first === "string" ? first : first instanceof Error ? first.message : method));
    };
  }

  let hide;
  window.addEventListener("keydown", async event => {
    if (!event.altKey || !event.shiftKey || event.code !== "KeyM" || event.repeat) return;
    event.preventDefault();
    log("Flag", "Slowdown marked · " + ([...active.keys()].join(", ") || section));
    const ok = await send();
    let notice = document.getElementById("jw-local-status");
    if (!notice) {
      notice = document.createElement("div");
      notice.id = "jw-local-status";
      notice.setAttribute("role", "status");
      notice.style.cssText = "position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:9999;background:#191a17;color:#fffef9;border:1px solid;padding:12px 18px;font-size:14px";
      document.body.append(notice);
    }
    notice.textContent = ok ? "Marked in Command Centre" : "Couldn’t save marker. Refresh the local preview.";
    clearTimeout(hide);
    hide = setTimeout(() => notice.remove(), 1900);
  });
  link.addEventListener("click", send);
  window.addEventListener("load", schedule);
  window.addEventListener("pagehide", send);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      last = raf = 0;
      send();
    } else sample(600);
  });
  sample(3500);
  schedule();
})();
