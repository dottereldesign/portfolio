import { test, expect } from "@playwright/test";

test.use({ isMobile: true, hasTouch: true });

test.beforeEach(async ({ page, baseURL }) => {
  const origin = new URL(baseURL).origin;
  await page.route(url => url.origin !== origin, route => route.abort());
});

test("touch controls cycle independently and reload alongside both copy choices", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?work=3&draft=8#work");
  const preview = page.locator("#work .work-preview");
  const cards = preview.getByRole("combobox", { name: "Card design", exact: true });
  const layout = preview.getByRole("combobox", { name: "Section layout", exact: true });
  const tap = name => preview.getByRole("button", { name, exact: true }).tap();

  for (const select of [cards, layout]) {
    await expect(select).toHaveValue("1");
    await expect(select.locator("option")).toHaveCount(10);
    expect(await select.evaluate(el => Array.from(el.options, opt => opt.value)))
      .toEqual(Array.from({ length: 10 }, (_, i) => String(i + 1)));
  }
  const twoColumns = await page.locator(".project-grid a.project-card").evaluateAll(items => {
    const [first, second, third] = items.map(el => el.getBoundingClientRect());
    return first.top === second.top && second.left >= first.right && third.top >= first.bottom;
  });
  expect(twoColumns).toBe(true);
  await tap("Previous card design");
  await expect(cards).toHaveValue("10");
  await expect(layout).toHaveValue("1");
  await tap("Next card design");
  await expect(cards).toHaveValue("1");
  await cards.selectOption("7");
  await tap("Previous section layout");
  await expect(layout).toHaveValue("10");
  await tap("Next section layout");
  await expect(layout).toHaveValue("1");
  await layout.selectOption("4");
  const url = new URL(page.url());
  expect(url.hash).toBe("#work");
  expect(Object.fromEntries(url.searchParams)).toMatchObject({ cards: "7", layout: "4", work: "3", draft: "8" });

  await page.reload();
  await expect(cards).toHaveValue("7");
  await expect(layout).toHaveValue("4");
  await expect(page.getByLabel("Work intro version")).toHaveValue("3");
  await expect(page.getByLabel("First Draft version")).toHaveValue("8");
});

test("switching to the reel keeps the current project in view and every link reachable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto("/?cards=7&layout=7#work");
  const projects = page.locator(".project-card");
  const preview = page.locator(".work-preview");
  await expect(preview).toBeInViewport();
  const southern = projects.nth(4);
  await page.evaluate(() => document.fonts.ready);
  await southern.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(southern).toBeInViewport({ ratio: 1 });
  await expect(southern.locator("img[src]:not([hidden])")).toHaveCount(2);
  await preview.getByRole("button", { name: "Next section layout" }).tap();
  await expect(preview).toBeInViewport();
  await expect(southern).toBeInViewport({ ratio: .9 });
  const next = page.getByRole("button", { name: "Next project", exact: true });
  await next.tap();
  await expect(next).toBeDisabled();
  await expect(projects.last()).toBeInViewport({ ratio: .9 });
  await expect(projects.last().locator("img[src]:not([hidden])")).toHaveCount(2);
  await page.getByRole("button", { name: "Previous project", exact: true }).tap();
  await expect(southern).toBeInViewport({ ratio: .9 });
});

test.describe("static projects", () => {
  test.use({ javaScriptEnabled: false });
  test("phone fallback shows both views and keeps all the site links accessible", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#work");
    await expect(page.locator(".work-preview")).toBeHidden();
    await expect(page.locator("[data-quick-links-menu]")).toBeHidden();
    await expect(page.locator("#connect a")).toHaveCount(4);
    await expect(page.locator(".project-card")).toHaveCount(6);
    const screens = page.locator(".project-visual noscript img");
    await expect(screens).toHaveCount(14);
    await screens.last().evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => screens.evaluateAll(images =>
      images.every(img => img.clientWidth && img.clientHeight && img.naturalWidth)
    )).toBe(true);
  });
});

for (const width of [320, 1440]) {
  test(`all 100 combinations keep both devices in each crop at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 900 });
    await page.goto("/?cards=1&layout=1#work");
    const preview = page.locator("#work .work-preview");
    await expect(preview).toBeVisible();
    await expect(preview.locator("option")).toHaveCount(20);
    await expect(page.locator(".project-grid .project-visual")).toHaveCount(7);

    const { failure, designs, layouts } = await preview.evaluate(async controls => {
      await document.fonts.ready;
      const scenes = [...document.querySelectorAll(".project-grid .project-visual")];
      const cards = [...document.querySelectorAll(".project-card")];
      const designs = new Set();
      const layouts = new Set();
      function choose(label, index) {
        const select = controls.querySelector(`select[aria-label="${label}"]`);
        select.value = String(index);
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
      // WebKit rate-limits history writes. Exercise real URL updates in the touch test above.
      const replace = history.replaceState;
      history.replaceState = () => {};
      try {
        for (let layout = 1; layout <= 10; layout++) {
          choose("Section layout", layout);
          layouts.add(cards.map(el => [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight].join(",")).join("|"));
          for (let card = 1; card <= 10; card++) {
            choose("Card design", card);
            const root = document.documentElement;
            if (root.scrollWidth > root.clientWidth) return { failure: { layout, card, issue: "horizontal overflow" } };
            const phone = scenes[0].querySelector(".project-phone").getBoundingClientRect();
            if (layout === 1) designs.add([phone.x, phone.y, phone.width, phone.height].join(","));
            for (const [index, scene] of scenes.entries()) {
              const crop = scene.getBoundingClientRect();
              for (const device of [".project-desktop", ".project-phone"]) {
                const box = scene.querySelector(device)?.getBoundingClientRect();
                if (!box || Math.min(box.right, crop.right) <= Math.max(box.left, crop.left)
                    || Math.min(box.bottom, crop.bottom) <= Math.max(box.top, crop.top)) {
                  return { failure: { layout, card, index, device, issue: "outside crop" } };
                }
                const image = scene.querySelector(device + " img:not([hidden])");
                if (image && image.offsetTop + image.offsetHeight > image.parentElement.clientHeight + 1)
                  return { failure: { layout, card, index, device, issue: "image outside bezel" } };
              }
            }
          }
        }
        return { failure: null, designs: designs.size, layouts: layouts.size };
      } finally {
        history.replaceState = replace;
      }
    });
    expect(failure).toBeNull();
    expect(designs).toBe(10);
    expect(layouts).toBe(10);
  });
}
