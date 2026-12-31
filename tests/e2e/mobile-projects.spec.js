import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });

test("mobile projects, activity and AI badges fit after scrolling and rotating", async ({ page }) => {
  const contributions = Array.from({ length: 365 }, (_, day) => ({
    date: new Date(Date.UTC(2025, 0, day + 1)).toISOString().slice(0, 10),
    count: day % 5, level: day % 5,
  }));
  await page.route("https://github-contributions-api.jogruber.de/**", route =>
    route.fulfill({ json: { contributions } }));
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
