import { test, expect } from "@playwright/test";

for (const width of [1366, 390]) {
  test(`Trace draws the frame on load at ${width}px, including old preview links`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width, height: 800 });
    // Hold the strokes at the start so even the shortest one is inspectable on slow CI.
    await page.addInitScript(() => {
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (...args) {
        const animation = animate.apply(this, args);
        if (this.closest(".frame-drawing")) animation.pause();
        return animation;
      };
    });
    await page.goto(width === 390 ? "/?frame=10" : "/");
    const frame = page.locator(".page-frame");
    await expect(page.locator(".frame-picker")).toHaveCount(0);
    await expect(frame).toHaveClass(/is-drawing/);
    const timings = await frame.locator(".frame-drawing > i").evaluateAll(lines => lines.map(line => {
      const [stroke] = line.getAnimations();
      const { delay, duration } = stroke.effect.getTiming();
      return [delay, duration];
    }));
    const edges = [[0, 680], [0, 940], [145, 710], [655, 820]];
    if (width > 1024) edges.push([240, 940], [905, 240]);
    expect(timings.sort()).toEqual(edges.sort());

    if (width === 390) await page.evaluate(() => window.scrollTo({ top: 500, behavior: "instant" }));
    else await frame.evaluate(el => el.getAnimations({ subtree: true }).forEach(a => a.finish()));
    await expect(frame.locator(".frame-drawing")).toHaveCount(0);
    await expect(frame).not.toHaveCSS("border-color", "rgba(0, 0, 0, 0)");
  });
}

test("reduced motion keeps the frame static", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?frame=7");
  await expect(page.locator(".frame-picker, .frame-drawing")).toHaveCount(0);
  await expect(page.locator(".page-frame")).not.toHaveCSS("border-color", "rgba(0, 0, 0, 0)");
});
