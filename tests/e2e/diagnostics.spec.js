import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";

test("diagnostics are absent from the static homepage and need a local request header", async ({ request }) => {
  const html = await readFile("index.html", "utf8");
  expect(html).not.toContain("command-centre");
  const response = await request.get("/");
  expect(await response.text()).toContain("/command-centre/capture.js");
  expect((await request.get("/command-centre/reports")).status()).toBe(403);
});

test("the footer opens the current recording with motion, sanitised logs and a manual marker", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  const projects = [];
  page.on("request", req => {
    if (req.url().includes("/assets/projects/")) projects.push(req.url());
  });
  await page.goto("/?private=hiddenValue");
  const link = page.getByRole("link", { name: "Command Centre" });
  await expect(link).toHaveAttribute("href", /command-centre\/#.+/);
  await expect(page.locator(".hero__stage")).toHaveClass(/is-ready/);
  await page.waitForFunction(() => performance.getEntriesByName("jw:assembly:end").length > 0);
  expect(projects).toHaveLength(0);
  await page.locator("#education").evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
  await page.waitForFunction(() => ["frame", "assembly", "study", "contacts"].every(id =>
    performance.getEntriesByName("jw:" + id + ":end").length > 0));
  await page.evaluate(() => console.warn("Diagnostic check https://example.test/?private=hiddenValue"));
  await page.keyboard.press("Alt+Shift+KeyM");
  await expect(page.getByRole("status").filter({ hasText: "Marked in Command Centre" })).toBeVisible();
  await page.locator("#work").evaluate(el => el.scrollIntoView({ behavior: "instant" }));
  await expect.poll(() => projects.some(url => url.endsWith("/first-draft.webp"))).toBe(true);
  await expect.poll(() => projects.some(url => url.endsWith("/first-draft-mobile.webp"))).toBe(true);
  await page.locator(".project-card").last().scrollIntoViewIfNeeded();
  await expect.poll(() => projects.length).toBe(14);
  expect(new Set(projects).size).toBe(14);
  const [centre] = await Promise.all([page.waitForEvent("popup"), link.click()]);
  await expect(centre.locator("#animations")).toContainText("Hero frame");
  await expect(centre.locator("#animations")).toContainText("JW turn");
  await expect(centre.locator("#animations")).toContainText("Education pins");
  await expect(centre.locator("#animations")).toContainText("Contact links");
  await expect(centre.locator("#animations")).toContainText("JW assembly");
  await expect(centre.locator("#events")).toContainText("Slowdown marked");
  await expect(centre.locator("#events")).toContainText("Diagnostic check example.test");
  await expect(centre.locator("#resources")).toContainText("main.js");
  await expect(centre.locator("#report")).not.toContainText("hiddenValue");
  await centre.selectOption("#filter", "flags");
  await expect(centre.locator("#events .flag")).toHaveCount(1);
  await centre.setViewportSize({ width: 375, height: 800 });
  expect(await centre.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const audit = await new AxeBuilder({ page: centre }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(audit.violations.map(v => v.id)).toEqual([]);
});
