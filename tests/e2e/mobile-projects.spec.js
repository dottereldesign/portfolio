import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });

test.beforeEach(async ({ page }) => {
  const contributions = Array.from({ length: 365 }, (_, day) => ({
    date: new Date(Date.UTC(2025, 0, day + 1)).toISOString().slice(0, 10),
    count: day % 5, level: day % 5,
  }));
  await page.route("https://github-contributions-api.jogruber.de/**", route =>
    route.fulfill({ json: { contributions } }));
});

test("activity palettes change both calendars and keys without moving the cards", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?activity=10#activity");
  const select = page.getByLabel("Activity palette", { exact: true });
  await expect(select).toHaveValue("10");
  await expect(select.locator("option")).toHaveCount(10);
  await page.locator("[data-codex-activity]").scrollIntoViewIfNeeded();
  await expect(page.locator(".codex-calendar__cell")).toHaveCount(182);
  await expect(page.locator("[data-github-activity]")).toHaveClass(/is-ready/);
  await page.getByLabel("Next activity palette").tap();
  await expect(select).toHaveValue("1");
  const panels = page.locator(".activity-panel");
  const heights = await panels.evaluateAll(items => items.map(el => el.offsetHeight));
  for (const theme of ["light", "dark"]) {
    if (theme === "dark") await page.locator("[data-theme-toggle]").tap();
    const pairs = new Set();
    for (let i = 1; i <= 10; i++) {
      await select.selectOption(String(i));
      const result = await panels.evaluateAll(items => items.map(panel => {
        const colour = el => getComputedStyle(el).backgroundColor;
        const key = [...panel.querySelectorAll(".activity-panel__legend i")].map(colour);
        const cells = [...panel.querySelectorAll(".github-calendar i[data-level]")];
        return {
          key, height: panel.offsetHeight,
          matches: cells.length > 0 && cells.every(el => colour(el) === key[el.dataset.level]),
        };
      }));
      expect(result.map(item => item.height)).toEqual(heights);
      for (const { key, matches } of result) {
        expect(new Set(key).size).toBe(5);
        expect(matches).toBe(true);
      }
      pairs.add(JSON.stringify(result.map(item => item.key)));
    }
    expect(pairs.size).toBe(10);
  }
  await expect(page).toHaveURL(/activity=10#activity$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("mobile projects, activity and AI badges fit after scrolling and rotating", async ({ page }) => {
  await page.goto("/");

  await page.locator(".featured-product__logo").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Next version", exact: true }).tap();
  await expect(page.getByLabel("First Draft version")).toHaveValue("2");
  await page.locator(".project-card").first().scrollIntoViewIfNeeded();
  await page.locator(".project-card").last().scrollIntoViewIfNeeded();
  await expect(page.locator(".project-grid img[src]:not([hidden])")).toHaveCount(7);

  for (const source of ["github", "codex"]) {
    const panel = page.locator(`[data-${source}-activity]`);
    await panel.scrollIntoViewIfNeeded();
    await expect(panel.locator(`.${source}-calendar__month`)).toHaveCount(6);
  }
  const badges = page.locator(".chat-recap li");
  await badges.last().scrollIntoViewIfNeeded();
  await expect(badges.locator("strong")).toHaveText(["21.23K", "0.1%", "1%"]);

  for (const [width, height] of [[320, 568], [568, 320]]) {
    await page.setViewportSize({ width, height });
    const items = page.locator(".featured-product, .project-card, .activity-panel, .chat-recap li");
    await expect.poll(() => items.evaluateAll(nodes =>
      document.documentElement.scrollWidth <= innerWidth && nodes.every(node => {
        const box = node.getBoundingClientRect();
        return box.width > 0 && box.left >= 0 && box.right <= innerWidth;
      }))).toBe(true);
  }
});
