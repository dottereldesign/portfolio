import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test.describe("public mobile portfolio", () => {
  test.use({ hasTouch: true, isMobile: true, reducedMotion: "reduce" });

  test("the regular Pages URL lets visitors tap through all ten styles", async ({ page }) => {
    // Serve the local build under a non-loopback host and Pages subdirectory.
    const root = "https://portfolio.test/portfolio/";
    await page.route(root + "**", async route => {
      const file = route.request().url().slice(root.length);
      await route.fulfill({ response: await page.request.get("/" + file) });
    });
    await page.goto(root);
    const select = page.getByLabel("Jamie illustration style");
    const next = page.getByRole("button", { name: "Next Jamie style" });
    await expect(select).toHaveValue("1");
    for (let i = 1; i <= 10; i++) {
      await next.tap();
      await expect(select).toHaveValue(String(i % 10 + 1));
    }
    await page.getByRole("button", { name: "Previous Jamie style" }).tap();
    await expect(page).toHaveURL(root + "?jamie=10");
    await expect(page.locator(".hero__ride [data-face]")).toBeInViewport();
    await page.reload();
    await expect(select).toHaveValue("10");
  });
});

async function scrollToY(page, top) {
  await page.evaluate(y => {
    window.scrollTo({ top: y, behavior: "instant" });
    return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
  }, top);
}

test("scrolling rolls the desk chair into the left lane, picks up Jamie and reverses", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?jamie=3#demo");
  await expect(page.getByLabel("Jamie illustration style")).toHaveValue("3");
  await page.evaluate(() => document.fonts.ready);
  const original = page.locator('[data-part="chair"]');
  const ride = page.locator(".hero__ride");
  const chair = ride.locator(":scope > g").first();
  const rider = ride.locator(":scope > g").last();
  await expect(original).toBeVisible();
  await expect(ride).toBeHidden();
  const home = await original.boundingBox();

  await scrollToY(page, 150);
  await expect(original).toBeHidden();
  await expect(rider).toBeInViewport();
  const frame = await page.locator(".page-frame").boundingBox();
  await expect.poll(async () => (await chair.boundingBox()).x - frame.x - 1).toBeCloseTo(8, 0);
  const rolling = await chair.boundingBox();
  const walking = await rider.boundingBox();
  expect(rolling.y + rolling.height).toBeLessThan(walking.y + walking.height - 20);

  await scrollToY(page, 300);
  const name = page.locator(".hero__name");
  await expect.poll(async () => {
    const seat = await chair.boundingBox();
    const label = await name.boundingBox();
    return Math.abs(seat.y + seat.height - label.y - label.height);
  }).toBeLessThan(18);
  const parked = await rider.boundingBox();
  expect(parked.x + parked.width).toBeLessThan((await name.boundingBox()).x);

  await scrollToY(page, 0);
  await expect(ride).toBeHidden();
  await expect(original).toBeVisible();
  const restored = await original.boundingBox();
  expect(restored.x).toBeCloseTo(home.x, 0);
  expect(restored.y).toBeCloseTo(home.y, 0);
});

test("reduced motion keeps the chair still and lets users inspect all ten styles", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?jamie=3#demo");
  const controls = page.getByRole("group", { name: "Jamie illustration preview" });
  const select = controls.getByRole("combobox");
  await expect(controls).toBeVisible();
  await expect(select.locator("option")).toHaveCount(10);
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const logo = await page.locator(".site-header .logo").boundingBox();
    const picker = await controls.boundingBox();
    const theme = await page.locator("[data-theme-toggle]").boundingBox();
    expect(picker.x).toBeGreaterThanOrEqual(logo.x + logo.width);
    expect(picker.x + picker.width).toBeLessThanOrEqual(theme.x);
  }

  await scrollToY(page, 300);
  await expect(page.locator('[data-part="chair"]')).toBeVisible();
  await expect(page.locator(".hero__ride")).toBeHidden();
  // An explicit replay switches straight to the seated pose in reduced motion.
  const replay = controls.getByRole("button", { name: "Replay chair ride" });
  await replay.click();
  const face = page.locator(".hero__ride [data-face]");
  await expect(face).toBeInViewport();
  const styles = new Set();
  for (let i = 1; i <= 10; i++) {
    await select.selectOption(String(i));
    await expect(page).toHaveURL(url => url.searchParams.get("jamie") === String(i));
    styles.add(await face.innerHTML());
  }
  expect(styles.size).toBe(10);
  await controls.getByRole("button", { name: "Next Jamie style" }).click();
  await expect(select).toHaveValue("1");
  await controls.getByRole("button", { name: "Previous Jamie style" }).click();
  await expect(select).toHaveValue("10");
  await replay.click();
  await expect(page.locator(".hero__ride")).toBeHidden();
});
