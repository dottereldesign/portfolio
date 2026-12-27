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

test("old card links keep the static ribbon on desktop and mobile with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const nav = page.locator("#connect nav");
  const destinations = links => links.evaluateAll(items => items.map(a => [a.href, a.target]));
  for (const [width, columns] of [[1366, 4], [320, 2]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?cards=3#connect");
    await expect(nav).toBeInViewport();
    await page.evaluate(() => document.fonts.ready);
    expect(await nav.evaluate(el =>
      document.querySelector("#education").getBoundingClientRect().bottom <= el.getBoundingClientRect().top
      && el.getBoundingClientRect().bottom <= document.querySelector("#work").getBoundingClientRect().top
    )).toBe(true);
    await expect(page.locator('#connect [aria-label="Card style"]')).toHaveCount(0);
    await expect(page.locator("#connect select, #connect button")).toHaveCount(0);
    const [github, linkedin, cv, email] = await destinations(page.locator("#quick-links-menu a"));
    expect(await destinations(nav.getByRole("link"))).toEqual([github, linkedin, email, cv]);
    await checkRibbon(nav, columns);
    expect(await nav.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  }
});

test("tall screens require more scrolling for links than for education", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1650 });
  const requests = [];
  const projects = [];
  page.on("request", req => {
    if (req.url().includes("/assets/projects/")) projects.push(req.url());
    const name = new URL(req.url()).pathname.split("/").pop();
    if (["contact-cards.js", "milestones.js"].includes(name)) requests.push(name);
  });
  await page.goto("/");
  const work = page.locator("#work");
  await expect(work).toBeInViewport();
  await expect(work).toHaveCSS("opacity", "0");
  const top = () => work.evaluate(el => el.getBoundingClientRect().top + scrollY);
  const before = await top();
  const groups = [page.locator(".hero__study-grid"), page.locator("#connect nav")];
  for (const group of groups) {
    await expect(group).toBeInViewport({ ratio: 1 });
    await expect(group).toHaveCSS("opacity", "0");
  }
  expect(requests).toEqual([]);
  await page.mouse.wheel(0, 40);
  await expect(groups[0]).toHaveCSS("opacity", "1");
  await page.waitForFunction(() => performance.getEntriesByName("jw:study:end").length > 0);
  await expect(groups[1]).toHaveCSS("opacity", "0");
  await expect(work).toHaveCSS("opacity", "0");
  expect(requests).toEqual(["milestones.js"]);
  await page.mouse.wheel(0, 240);
  for (const group of groups) await expect(group).toHaveCSS("opacity", "1");
  expect(requests.sort()).toEqual(["contact-cards.js", "milestones.js"]);
  await expect(work).toHaveCSS("opacity", "0");
  expect(projects).toEqual([]);
  await page.mouse.wheel(0, 140);
  await expect(work).toHaveCSS("opacity", "1");
  await expect(work.getByLabel("Work intro version")).toBeVisible();
  await expect.poll(() => projects.length).toBeGreaterThan(0);
  expect(await top()).toBeCloseTo(before, 0);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  for (const group of groups) await expect(group).toHaveCSS("opacity", "1");
  await expect(work).toHaveCSS("opacity", "1");
});

test("one large scroll past the threshold still separates both visible entrances", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1650 });
  await page.goto("/");
  await page.evaluate(() => scrollTo({ top: 320, behavior: "instant" }));
  await expect(page.locator("#connect nav")).toHaveCSS("opacity", "1");
  const marks = await page.evaluate(() => performance.getEntriesByType("mark")
    .map(entry => entry.name).filter(name => /^jw:(study|contacts):/.test(name)));
  expect(marks.slice(0, 3)).toEqual(["jw:study:start", "jw:study:end", "jw:contacts:start"]);
});

test("keyboard focus reveals the contact links without a scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1650 });
  await page.goto("/");
  const nav = page.locator("#connect nav");
  await expect(nav).toHaveCSS("opacity", "0");
  await nav.locator("a").first().focus();
  await expect(nav).toHaveCSS("opacity", "1");
  // The focus indicator moves the arrow. The Thread reveal must stay off.
  expect(await nav.evaluate(el => el.getAnimations({ subtree: true })
    .every(animation => animation.transitionProperty === "translate"))).toBe(true);
  expect(await page.evaluate(() => performance.getEntriesByName("jw:contacts:start").length)).toBe(0);
  const work = page.locator("#work");
  await expect(work).toHaveCSS("opacity", "0");
  await work.locator("a").first().evaluate(el => el.focus({ preventScroll: true }));
  await expect(work).toHaveCSS("opacity", "1");
  await expect(work).toHaveClass(/is-ready/);
});

for (const [width, columns] of [[1366, 4], [390, 2]]) {
  test("Thread draws the contact ribbon once on scroll at " + width + "px", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width, height: 420 });
    await page.goto("/?ribbon=7");
    const nav = page.locator("#connect nav");
    const reveal = () => nav.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
    await expect(page.locator("#connect button, #connect select")).toHaveCount(0);
    await expect(nav).not.toBeInViewport();
    await expect(nav).toHaveCSS("opacity", "0");
    expect(await nav.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
    await reveal();
    await expect(nav).toHaveCSS("opacity", "1");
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
    await nav.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)));
    await checkRibbon(nav, columns);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect(nav).not.toBeInViewport();
    await reveal();
    await expect(nav).toBeInViewport();
    expect(await nav.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  });
}
