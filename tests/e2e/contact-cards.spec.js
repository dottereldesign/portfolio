import { test, expect } from "@playwright/test";

test("contact cards link to the existing profiles and wrap through ten styles", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#connect");
  const section = page.locator("#connect");
  const cards = section.locator("nav").getByRole("link");
  const picker = section.getByRole("combobox", { name: "Card style" });
  const destinations = links => links.evaluateAll(items => items.map(a => [a.href, a.target]));
  const [github, linkedin, cv, email] = await destinations(page.locator("#quick-links-menu a"));
  await expect(cards).toHaveCount(4);
  expect(await destinations(cards)).toEqual([github, linkedin, email, cv]);
  expect(await section.evaluate(el =>
    document.querySelector("#education").getBoundingClientRect().bottom <= el.getBoundingClientRect().top
    && el.getBoundingClientRect().bottom <= document.querySelector("#work").getBoundingClientRect().top
  )).toBe(true);
  await expect(picker.locator("option")).toHaveCount(10);
  await expect(picker).toHaveValue("1");
  await section.getByRole("button", { name: "Previous card style" }).click();
  await expect(picker).toHaveValue("10");
  await section.getByRole("button", { name: "Next card style" }).click();
  await expect(picker).toHaveValue("1");
  await page.goto("/?cards=7#connect");
  await expect(picker).toHaveValue("7");

  for (const [width, columns] of [[1366, 4], [320, 2]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    for (let style = 1; style <= 10; style++) {
      await picker.selectOption(String(style));
      const fits = await cards.evaluateAll((links, columns) => {
        const boxes = links.map(link => link.getBoundingClientRect());
        return document.documentElement.scrollWidth <= innerWidth && links.every((link, i) => {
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
      expect(fits, `Style ${style} at ${width}px`).toBe(true);
    }
  }
});
