import { test, expect } from "@playwright/test";

async function checkRibbon(nav, columns) {
  const links = nav.getByRole("link");
  await expect(links).toHaveText(["GitHub", "LinkedIn", "Email", "CV"]);
  await expect(nav).toHaveCSS("opacity", "1");
  await expect(nav).toHaveCSS("column-gap", "2px");
  const fits = await links.evaluateAll((items, columns) => {
    const boxes = items.map(link => link.getBoundingClientRect());
    return document.documentElement.scrollWidth <= innerWidth && items.every((link, i) => {
      const box = boxes[i];
      const arrow = link.querySelector(".contact-card__arrow")?.getBoundingClientRect();
      const column = i % columns;
      return box.height >= 44 && box.height <= 80 && box.left >= 0 && box.right <= innerWidth
        && arrow?.width > 0 && arrow.height > 0 && link.scrollWidth <= link.clientWidth + 1
        && (column === 0 || boxes[i - 1].right <= box.left)
        && box.top === boxes[i - column].top
        && (i < columns || boxes[i - columns].bottom <= box.top);
    });
  }, columns);
  expect(fits).toBe(true);
}

test("contact links form a static ribbon on desktop and mobile with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const nav = page.locator("#connect nav");
  const destinations = links => links.evaluateAll(items => items.map(a => [a.href, a.target]));
  for (const [width, columns] of [[1366, 4], [320, 2]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#connect");
    await expect(nav).toBeInViewport();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator(".hero__content + #connect + #education")).toHaveCount(1);
    const gaps = await nav.evaluate(el => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      const { top, bottom } = el.getBoundingClientRect();
      return {
        before: top - box(".hero__content").bottom,
        after: box("#education").top - bottom,
        section: box("#about-flashcards").top - box("#education").bottom,
      };
    });
    expect(gaps.section).toBeGreaterThan(0);
    expect(Math.abs(gaps.before - 2 * gaps.section)).toBeLessThanOrEqual(1);
    expect(Math.abs(gaps.after - 2 * gaps.section)).toBeLessThanOrEqual(1);
    await expect(nav.locator("select, button")).toHaveCount(0);
    const [github, linkedin, cv, email] = await destinations(page.locator("#quick-links-menu a"));
    expect(await destinations(nav.getByRole("link"))).toEqual([github, linkedin, email, cv]);
    await checkRibbon(nav, columns);
    expect(await nav.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  }
});

test("the social picker previews ten backgrounds and restores the selected one on reload", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?social=1#connect");
  const connect = page.locator("#connect");
  const picker = connect.locator(".draft-picker");
  const select = picker.getByRole("combobox", { name: "Social background" });
  await expect(select).toBeVisible();
  await expect(select.locator("option")).toHaveCount(10);
  await picker.getByRole("button", { name: "Previous social background" }).click();
  await expect(select).toHaveValue("10");
  await picker.getByRole("button", { name: "Next social background" }).click();
  await expect(select).toHaveValue("1");

  const backgrounds = [];
  for (let i = 1; i <= 10; i++) {
    await select.selectOption(String(i));
    await expect(page).toHaveURL(url => url.searchParams.get("social") === String(i) && url.hash === "#connect");
    await expect(connect).toHaveAttribute("data-backdrop", /\S/);
    backgrounds.push(await connect.getAttribute("data-backdrop"));
    await expect(connect.locator("nav").getByRole("link")).toHaveText(["GitHub", "LinkedIn", "Email", "CV"]);
  }
  expect(new Set(backgrounds).size).toBe(10);
  await page.reload();
  await expect(select).toHaveValue("10");
  await expect(connect).toHaveAttribute("data-backdrop", backgrounds[9]);
});

test("a direct contact link skips the assembly and shows the ribbon immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#connect");
  const nav = page.locator("#connect nav");
  await expect(nav).toBeInViewport();
  await expect(nav).toHaveCSS("opacity", "1");
  await expect(page.locator(".hero__stage")).toHaveClass(/is-ready/);
  expect(await page.evaluate(() => performance.getEntriesByType("mark")
    .filter(mark => /^jw:(assembly|contacts):start$/.test(mark.name)))).toHaveLength(0);
});

test("contacts start about half a second before the chair settles while education and work wait for scroll", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // Include the work heading below all three illustrated stories before scrolling.
  await page.setViewportSize({ width: 1440, height: 3650 });
  const requests = [];
  const projects = [];
  page.on("request", req => {
    if (req.url().includes("/assets/projects/")) projects.push(req.url());
    const name = new URL(req.url()).pathname.split("/").pop();
    if (name === "milestones.js") requests.push(name);
  });
  await page.goto("/");
  const work = page.locator("#work");
  await expect(work).toBeInViewport();
  await expect(work).toHaveCSS("opacity", "0");
  const top = () => work.evaluate(el => el.getBoundingClientRect().top + scrollY);
  const before = await top();
  const study = page.locator(".hero__study-grid");
  const nav = page.locator("#connect nav");
  await page.waitForFunction(() => performance.getEntriesByName("jw:contacts:end").length > 0);
  const timing = await page.evaluate(() => ({
    scrolled: scrollY,
    lead: performance.getEntriesByName("jw:chair:end")[0].startTime
      - performance.getEntriesByName("jw:contacts:start")[0].startTime,
  }));
  expect(timing.scrolled).toBe(0);
  expect(timing.lead).toBeGreaterThan(375);
  expect(timing.lead).toBeLessThan(650);
  await expect(nav).toBeInViewport({ ratio: 1 });
  await expect(nav).toHaveCSS("opacity", "1");
  await expect(study).toBeInViewport({ ratio: 1 });
  await expect(study).toHaveCSS("opacity", "0");
  expect(requests).toEqual([]);
  await page.mouse.wheel(0, 40);
  await expect(study).toHaveCSS("opacity", "1");
  await page.waitForFunction(() => performance.getEntriesByName("jw:study:end").length > 0);
  await expect(work).toHaveCSS("opacity", "0");
  expect(requests).toEqual(["milestones.js"]);
  await page.mouse.wheel(0, 240);
  await expect(work).toHaveCSS("opacity", "0");
  expect(projects).toEqual([]);
  await page.mouse.wheel(0, 140);
  await expect(work).toHaveCSS("opacity", "1");
  await expect(work.getByLabel("Work intro version")).toBeVisible();
  await expect.poll(() => projects.length).toBeGreaterThan(0);
  expect(await top()).toBeCloseTo(before, 0);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  for (const group of [nav, study]) await expect(group).toHaveCSS("opacity", "1");
  expect(await page.evaluate(() => performance.getEntriesByName("jw:contacts:start").length)).toBe(1);
  await expect(work).toHaveCSS("opacity", "1");
});

async function openDuringAssembly(page) {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const now = Date.now();
  await page.clock.install({ time: now });
  await page.clock.pauseAt(now + 60_000);
  await page.goto("/");
  await expect(page.locator(".hero__stage")).toHaveClass(/is-playing/);
  await page.clock.fastForward(20);
}

test("one large scroll during the JW assembly cannot start the contacts early", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1650 });
  await openDuringAssembly(page);
  await page.evaluate(() => scrollTo({ top: 320, behavior: "instant" }));
  const chairOffset = () => page.locator('.hero__stage [data-part="chair"]').evaluate(el => {
    const { e, f } = el.transform.baseVal.getItem(0).matrix;
    return Math.hypot(e, f);
  });
  await page.clock.fastForward(2340);
  const parked = await chairOffset();
  await expect(page.locator("#connect nav")).toHaveCSS("opacity", "0");
  await page.clock.fastForward(100);
  const sliding = await chairOffset();
  expect(sliding).toBeLessThan(parked);
  expect(sliding).toBeGreaterThan(0);
  await expect(page.locator(".hero__stage")).toHaveClass(/is-playing/);
  await expect(page.locator("#connect nav")).toHaveCSS("opacity", "1");
  await page.clock.fastForward(810);
  expect(await chairOffset()).toBe(0);
  await expect(page.locator(".hero__stage")).not.toHaveClass(/is-playing/);
});

test("scrolling to offscreen cards on mobile can start Thread before the chair", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 680 });
  await openDuringAssembly(page);
  const nav = page.locator("#connect nav");
  await expect(nav).not.toBeInViewport();
  await nav.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
  await expect(nav).toHaveCSS("opacity", "1");
  expect(await nav.locator("a").last().evaluate(link => link.getAnimations()
    .some(animation => animation.effect.getKeyframes()[0].clipPath))).toBe(true);
  await expect(page.locator(".hero__stage")).not.toHaveClass(/contacts-ready/);
});

test("keyboard focus reveals the contact links without a scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1650 });
  await openDuringAssembly(page);
  const nav = page.locator("#connect nav");
  await expect(nav).toHaveCSS("opacity", "0");
  await nav.locator("a").first().focus();
  await expect(nav).toHaveCSS("opacity", "1");
  await page.clock.fastForward(3250);
  await expect(page.locator(".hero__stage")).not.toHaveClass(/is-playing/);
  // The focus indicator moves the arrow. The Thread reveal must stay off.
  expect(await nav.evaluate(el => el.getAnimations({ subtree: true })
    .every(animation => animation.transitionProperty === "translate"))).toBe(true);
  const work = page.locator("#work");
  await expect(work).toHaveCSS("opacity", "0");
  await work.locator("a").first().evaluate(el => el.focus({ preventScroll: true }));
  await expect(work).toHaveCSS("opacity", "1");
  await expect(work).toHaveClass(/is-ready/);
});

for (const [width, columns] of [[1366, 4], [390, 2]]) {
  test("Thread waits for offscreen contacts to scroll into view and plays once at " + width + "px", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width, height: 420 });
    await page.goto("/");
    const nav = page.locator("#connect nav");
    const reveal = () => nav.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
    await expect(nav.locator("select, button")).toHaveCount(0);
    await page.waitForFunction(() => performance.getEntriesByName("jw:assembly:end").length > 0);
    await expect(nav).not.toBeInViewport();
    await expect(nav).toHaveCSS("opacity", "0");
    // A small scroll exposing only the top quarter must leave the reveal pending.
    await nav.evaluate(el => {
      const { top, height } = el.getBoundingClientRect();
      scrollBy({ top: top - innerHeight + height / 4, behavior: "instant" });
    });
    await expect(nav).toBeInViewport({ ratio: .2 });
    await expect(nav).toHaveCSS("opacity", "0");
    expect(await page.evaluate(() => performance.getEntriesByName("jw:contacts:start").length)).toBe(0);
    await reveal();
    // Read the short-lived keyframes as soon as the start mark is recorded.
    await page.waitForFunction(() => performance.getEntriesByName("jw:contacts:start").length > 0);
    const segments = await nav.locator("a").evaluateAll(links => links.map(link => {
      const [line] = link.getAnimations();
      const [label] = link.querySelector("span").getAnimations();
      const [arrow] = link.querySelector("svg").getAnimations().filter(a => a.effect.getKeyframes()[0].transform);
      const { delay, duration } = line.effect.getTiming();
      const drawn = delay + duration * line.effect.getKeyframes()[1].computedOffset;
      const opening = delay + duration * line.effect.getKeyframes()[2].computedOffset;
      return { delay, drawn, opening, label: label.effect.getTiming().delay, arrow: arrow.effect.getTiming().delay };
    }));
    for (const [i, segment] of segments.entries()) {
      expect(segment.delay).toBe(i ? segments[i - 1].drawn : 0);
      expect(segment.label).toBeGreaterThan(segment.opening);
      expect(segment.arrow).toBeGreaterThan(segment.label);
    }
    await page.waitForFunction(() => performance.getEntriesByName("jw:contacts:end").length > 0);
    await expect(nav).toBeInViewport({ ratio: 1 });
    await checkRibbon(nav, columns);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect(nav).not.toBeInViewport();
    await reveal();
    await expect(nav).toBeInViewport();
    expect(await nav.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
    expect(await page.evaluate(() => performance.getEntriesByName("jw:contacts:start").length)).toBe(1);
  });
}
