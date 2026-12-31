import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 390, height: 664 }, reducedMotion: "no-preference" });

test("the mobile JW stays flush with the frame as its controls appear", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const stage = page.locator(".hero__stage");
  await expect(stage).toHaveClass(/is-playing/);
  // A later layout pass can hide the shift. Check every frame through the
  // last control becoming visible and the handoff to the resting artwork.
  const gaps = await stage.evaluate(async el => {
    const frame = document.querySelector(".page-frame");
    const art = el.querySelector(".hero__art");
    const samples = [];
    do {
      await new Promise(requestAnimationFrame);
      const bounds = frame.getBoundingClientRect();
      const mark = art.getBoundingClientRect();
      samples.push({
        left: mark.left - bounds.left - frame.clientLeft,
        right: bounds.right - frame.clientLeft - mark.right,
      });
    } while (el.classList.contains("is-playing"));
    return samples;
  });
  await expect(stage.locator(".hero__moogle")).toBeVisible();
  await expect(stage.locator(".hero__power")).toBeVisible();
  expect(Math.max(...gaps.map(gap => Math.abs(gap.right)))).toBeLessThan(0.1);
  expect(Math.max(...gaps.map(gap => Math.abs(gap.left - 8)))).toBeLessThan(0.1);
});
