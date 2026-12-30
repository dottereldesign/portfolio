// npm run --silent profile -- [static site directory] [runs] [--mobile-hero] > tmp/profile.json
// A repeatable lab comparison, not a real network or field measurement.
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const [directory, runs] = process.argv.slice(2).filter(arg => arg !== "--mobile-hero");
const root = resolve(directory || fileURLToPath(new URL("../", import.meta.url)));
const count = Number(runs || 3);
if (!Number.isInteger(count) || count < 1) throw new Error("Supply a positive sample count");
const origin = "https://portfolio.test";
const mobile = process.argv.includes("--mobile-hero");
const viewport = mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 };
const cpuSlowdown = mobile ? 4 : 1;
const mime = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2",
  ".png": "image/png", ".avif": "image/avif", ".jpg": "image/jpeg",
};
const contributions = Array.from({ length: 365 }, (_, i) => ({
  date: new Date(Date.UTC(2025, 0, i + 1)).toISOString().slice(0, 10),
  count: i % 5, level: i % 5,
}));
const round = n => +n.toFixed(2);
const median = (numbers, precision) => {
  const sorted = numbers.sort((a, b) => a - b);
  const mid = (sorted[Math.floor(sorted.length / 2)] + sorted[Math.floor((sorted.length - 1) / 2)]) / 2;
  return +mid.toFixed(precision);
};

function observe() {
  const stats = window.profileStats = { frames: [], animations: [], tasks: [], lcp: 0, cls: 0 };
  let previous = 0, sampleAt = 0;
  function tick(now) {
    if (previous) stats.frames.push(now - previous);
    previous = now;
    // Includes pending CSS animations and transitions, not JS frame callbacks.
    if (now >= sampleAt) {
      stats.animations.push(document.getAnimations().length);
      sampleAt = now + 150;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  const watch = (type, fn) => new PerformanceObserver(list => list.getEntries().forEach(fn))
    .observe({ type, buffered: true });
  watch("longtask", e => stats.tasks.push(e.duration));
  watch("largest-contentful-paint", e => { stats.lcp = e.startTime; });
  watch("layout-shift", e => { if (!e.hadRecentInput) stats.cls += e.value; });
}

async function run(browser) {
  const context = await browser.newContext({
    viewport, reducedMotion: "no-preference", serviceWorkers: "block",
    isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  let requests = 0, bytes = 0, external = 0, deskRequests = 0, revealModules = 0;
  // Serve a production-like hostname without binding a port or loading local diagnostics.
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.hostname === "github-contributions-api.jogruber.de") {
      return route.fulfill({ json: { contributions }, headers: { "Access-Control-Allow-Origin": "*" } });
    }
    if (url.origin !== origin) {
      external++;
      return route.abort();
    }
    const path = resolve(root, url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname.slice(1)));
    const body = path.startsWith(root + sep) && await readFile(path).catch(() => null);
    if (!body) {
      errors.push("Missing " + url.pathname);
      return route.fulfill({ status: 404 });
    }
    requests++;
    if (url.pathname.endsWith("/03-pc.svg")) deskRequests++;
    if (/\/(milestones|contact-cards)\.js$/.test(url.pathname)) revealModules++;
    bytes += body.length;
    return route.fulfill({ body, contentType: mime[extname(path)] });
  });
  const cdp = await context.newCDPSession(page);
  if (mobile) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpuSlowdown });
  await cdp.send("Performance.enable");
  await page.addInitScript(observe);
  let before = {};
  const phases = {};
  async function phase(name, action, wait) {
    await action();
    await page.waitForTimeout(wait);
    const { metrics } = await cdp.send("Performance.getMetrics");
    const after = Object.fromEntries(metrics.map(m => [m.name, m.value]));
    const delta = key => after[key] - (before[key] || 0);
    const ms = key => round(delta(key) * 1000);
    const { frames, animations, tasks } = await page.evaluate(() => {
      const s = window.profileStats;
      return { frames: s.frames.splice(0), animations: s.animations.splice(0), tasks: s.tasks.splice(0) };
    });
    frames.sort((a, b) => a - b);
    phases[name] = {
      layouts: delta("LayoutCount"), layoutMs: ms("LayoutDuration"),
      styles: delta("RecalcStyleCount"), styleMs: ms("RecalcStyleDuration"),
      scriptMs: ms("ScriptDuration"), taskMs: ms("TaskDuration"),
      p95GapMs: round(frames[Math.floor(frames.length * .95)] || 0),
      maxGapMs: round(frames.at(-1) || 0), gapsOver33ms: frames.filter(n => n > 33.5).length,
      peakAnimations: Math.max(0, ...animations), longTasks: tasks.length,
      blockingMs: round(tasks.reduce((t, n) => t + n - 50, 0)),
    };
    before = after;
  }
  const scroll = selector => page.locator(selector).evaluate(el =>
    el.scrollIntoView({ behavior: "smooth", block: "start" }));
  await phase("hero", async () => {
    await page.goto(origin);
    if (!await page.locator(".hero__stage").count()) return page.waitForTimeout(3500);
    await page.waitForFunction(() => performance.getEntriesByName("jw:assembly:end").length, null, { polling: 100 });
  }, 120);
  const load = await page.evaluate(() => {
    const chair = performance.getEntriesByName("jw:chair:end")[0];
    const contacts = performance.getEntriesByName("jw:contacts:start")[0];
    return {
      loadMs: performance.getEntriesByType("navigation")[0].loadEventEnd,
      fcpMs: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
      earlyLcpMs: window.profileStats.lcp, initialCls: window.profileStats.cls,
      ...(chair && contacts ? { chairToContactsMs: contacts.startTime - chair.startTime } : {}),
    };
  });
  phases.load = { ...load, requests, bytes, deskRequests, revealModules, externalBlocked: external };
  await phase("educationAndLinks", async () => {
    if (!await page.locator("#connect").count()) return;
    // Centre the later row, including on older checkouts with the opposite order.
    await page.locator("#connect, #education").last().evaluate(el => el.scrollIntoView({ behavior: "smooth", block: "center" }));
    // Older checkouts predate the timing marks for these two rows.
    if (!await page.locator("html.scroll-reveals").count()) return page.waitForTimeout(2500);
    await page.waitForFunction(() => ["study", "contacts"].every(id =>
      performance.getEntriesByName("jw:" + id + ":end").length), null, { polling: 100 });
  }, 120);
  if (mobile) {
    if (errors.length) throw new Error(errors.join(", "));
    await context.close();
    return phases;
  }
  await phase("work", () => scroll("#work"), 1800);
  await phase("hover", () => page.locator(".project-card").first().hover(), 750);
  await page.locator("[data-theme-toggle]").hover();
  await phase("activity", () => scroll(".capabilities"), 3900);
  const switchTheme = () => page.locator("[data-theme-toggle]").click();
  await phase("theme", switchTheme, 1100);
  await phase("themeBack", switchTheme, 1100);
  if (errors.length) throw new Error(errors.join(", "));
  if (await page.locator("[data-github-calendar] [data-level]").count() < 176 ||
    !await page.locator("[data-github-calendar] [data-level='4']").count() ||
    await page.locator(".codex-calendar__cell").count() !== 182) throw new Error("Missing activity data");
  phases.total = { requests, bytes, externalBlocked: external };
  await context.close();
  return phases;
}

const browser = await chromium.launch();
try {
  const samples = [];
  for (let i = 0; i < count; i++) samples.push(await run(browser));
  const medians = {};
  for (const [phase, data] of Object.entries(samples[0])) {
    medians[phase] = Object.fromEntries(Object.keys(data).map(key =>
      [key, median(samples.map(sample => sample[phase][key]), key === "initialCls" ? 5 : 2)]));
  }
  console.log(JSON.stringify({ chromium: browser.version(), viewport, cpuSlowdown, medians, samples }, null, 2));
} finally {
  await browser.close();
}
