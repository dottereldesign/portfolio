import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 375, height: 548 }, hasTouch: true, isMobile: true, reducedMotion: "no-preference" });

test("About plays after rotating between the first glimpse and the entrance, then replays on tap", async ({ page }) => {
  await page.goto("/");
  const road = page.locator('[data-scene="road"]');
  // Enter just far enough to preload the SVG without starting its timeline.
  await road.evaluate(el => scrollBy({ top: el.getBoundingClientRect().top - innerHeight + 18, behavior: "instant" }));
  await expect(road.locator("img")).toBeAttached();
  await expect(road.locator("button")).toBeHidden();
  await page.setViewportSize({ width: 667, height: 254 });

  for (const scene of ["road", "timetable", "capstone"]) {
    const figure = page.locator(`[data-scene="${scene}"]`);
    await figure.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const image = figure.locator("img");
    await expect(figure.locator("button")).toBeVisible();
    await expect.poll(() => image.evaluate(el => el.naturalWidth)).toBeGreaterThan(0);
    const first = await image.getAttribute("src");
    await figure.locator("button").tap();
    await expect(image).not.toHaveAttribute("src", first);
    await expect.poll(() => image.evaluate(el => el.naturalWidth)).toBeGreaterThan(0);
  }
});

test("the docked header responds at the edges and the mobile menu stays put after tapping", async ({ page }) => {
  await page.goto("/");
  await page.locator("#connect nav").evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(page.locator("#connect nav")).toHaveClass(/is-ready/);
  await page.locator("#education").evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(page.locator(".hero__study-grid")).toHaveClass(/is-ready/);
  await expect(page.locator(".site-header")).toHaveClass(/site-header--docked/);

  const menu = page.locator("[data-quick-links-toggle]");
  const before = await menu.boundingBox();
  await menu.tap();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("[data-quick-links-menu]")).toBeVisible();
  await page.touchscreen.tap(35, 210);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toHaveCSS("transform", "none");
  expect((await menu.boundingBox()).y).toBeCloseTo(before.y, 0);

  const toggle = page.locator("[data-theme-toggle]");
  const box = await toggle.boundingBox();
  const original = await toggle.getAttribute("aria-pressed");
  await page.touchscreen.tap(box.x + box.width / 2, box.y - 6);
  await expect(toggle).not.toHaveAttribute("aria-pressed", original);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height + 6);
  await expect(toggle).toHaveAttribute("aria-pressed", original);
});

test("contact fields and footer controls fit a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#contact");
  await page.locator(".contact-form__topics label").last().tap();
  await expect(page.locator('.contact-form input[type="radio"]').last()).toBeChecked();
  const email = page.locator('.contact-form input[type="email"]');
  await email.tap();
  await expect(email).toBeFocused();
  await expect(email).toHaveCSS("font-size", "16px");
  const footer = page.locator(".site-footer");
  await footer.scrollIntoViewIfNeeded();
  const links = await footer.locator("nav a").evaluateAll(items => items.map(el => el.getBoundingClientRect().height));
  expect(links).toHaveLength(4);
  expect(Math.min(...links)).toBeGreaterThanOrEqual(44);
  const swatches = footer.locator("[data-colours]").last().locator("button");
  await expect(swatches).toHaveCount(10);
  expect((await swatches.first().boundingBox()).y).toEqual((await swatches.last().boundingBox()).y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
