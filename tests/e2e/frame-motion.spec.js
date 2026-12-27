import { test, expect } from "@playwright/test";

test("the frame animates on load and wraps between ten shareable previews", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?frame=10", { waitUntil: "domcontentloaded" });
  const frame = page.locator(".page-frame");
  const picker = page.locator(".site-header .frame-picker");
  const select = picker.getByRole("combobox", { name: "Frame animation" });
  await expect(frame).toHaveClass(/is-drawing/);
  await expect(select.locator("option")).toHaveCount(10);
  await expect(select).toHaveValue("10");
  await expect(frame).not.toHaveClass(/is-drawing/);

  await picker.getByRole("button", { name: "Next frame animation" }).click();
  await expect(frame).toHaveClass(/is-drawing/);
  await expect(select).toHaveValue("1");
  await picker.getByRole("button", { name: "Previous frame animation" }).click();
  await expect(select).toHaveValue("10");
  await select.selectOption("6");
  await expect(page).toHaveURL(url => url.searchParams.get("frame") === "6");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(frame).toHaveClass(/is-drawing/);
  await expect(select).toHaveValue("6");
  await expect(frame).not.toHaveClass(/is-drawing/);
});

test("the mobile frame picker fits and allows manual replay with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/?frame=7");
  const frame = page.locator(".page-frame");
  const picker = page.locator(".site-header .frame-picker");
  await expect(picker.getByRole("combobox")).toHaveValue("7");
  await expect(frame).not.toHaveClass(/is-drawing/);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 760 });
    await expect(picker).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    for (const button of await picker.getByRole("button").all()) {
      await button.click({ trial: true });
    }
  }
  await picker.getByRole("button", { name: "Replay frame animation" }).click();
  await expect(frame).toHaveClass(/is-drawing/);
  await expect(frame).not.toHaveClass(/is-drawing/);
  await expect(picker.getByRole("combobox")).toHaveValue("7");
});

test("each choice draws a distinct frame and scrolling restores the static borders", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const frame = page.locator(".page-frame");
  const initial = await frame.evaluate(el => getComputedStyle(el).borderColor);
  const variants = await page.locator(".frame-picker select").evaluate(select => {
    const frame = document.querySelector(".page-frame");
    return Array.from(select.options, option => {
      select.value = option.value;
      select.dispatchEvent(new Event("change"));
      const animations = frame.getAnimations({ subtree: true });
      return animations.map(animation => {
        const { duration, delay } = animation.effect.getTiming();
        return [duration, delay, animation.effect.getKeyframes()];
      });
    });
  });
  for (const strokes of variants) expect(strokes.length).toBeGreaterThanOrEqual(4);
  expect(new Set(variants.map(strokes => JSON.stringify(strokes))).size).toBe(10);
  await expect(frame.locator(".frame-drawing")).toHaveCount(1);
  await page.evaluate(() => window.scrollTo({ top: 500, behavior: "instant" }));
  await expect(frame.locator(".frame-drawing")).toHaveCount(0);
  await expect(frame).toHaveCSS("border-color", initial);
});
