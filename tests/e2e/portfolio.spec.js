import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const heroIntro = "Jamie Wilson Christchurch, NZ";
const heroRoles = ["DESIGNER", "Developer"];

const makeContributionFixture = () => {
  const startDate = new Date(Date.UTC(2025, 7, 5));
  return Array.from({ length: 365 }, (_, index) => {
    const date = new Date(startDate);
    date.setUTCDate(startDate.getUTCDate() + index);
    return {
      count: index % 5,
      date: date.toISOString().slice(0, 10),
      level: index % 5,
    };
  });
};

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("homepage renders its positioning and selected work", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Jamie Wilson | Christchurch Web Developer");
  const title = page.getByRole("heading", { level: 1, name: "Designer and Developer", exact: true });
  await expect(title).toBeVisible();
  const ampersand = title.locator(":scope > svg.hero__ampersand");
  await expect(ampersand).toBeVisible();
  await expect(ampersand).toHaveAttribute("aria-hidden", "true");
  const roles = title.locator(":scope > span");
  await expect(roles).toHaveText(heroRoles);
  expect(await roles.first().evaluate(el => Number(getComputedStyle(el).fontWeight))).toBeLessThanOrEqual(300);
  await expect(title.locator(":scope > span > *")).toHaveCount(0);
  expect(await title.evaluate(el => ({
    opacity: Array.from(el.children, child => getComputedStyle(child).opacity),
    animations: el.getAnimations({ subtree: true }).length,
  }))).toEqual({ opacity: ["1", "1", "1"], animations: 0 });
  await expect(page.locator(".hero__content .eyebrow--availability")).toHaveText("Available for work");
  await expect(page.locator(".hero__title + p.hero__intro .hero__name")).toHaveText("Jamie Wilson");
  await expect(page.locator(".hero__location")).toHaveText("Christchurch, NZ");
  await expect(page.locator(".hero__intro")).toHaveText(heroIntro);
  await expect(page.locator(".hero__intro strong")).toHaveCSS("opacity", "1");
  await expect(page.locator(".hero__role, .lettering-picker, .intro-picker, #hero-intro, .hero__content .cta")).toHaveCount(0);
  await expect(page.locator("#toolkit, .capabilities__intro, .location-study, .capability-showcase")).toHaveCount(0);
  await expect(page.locator(".site-footer nav a")).toHaveText([/Email/, /Phone/, /LinkedIn/, /GitHub/]);

  await expect(page.getByRole("link", { name: /bewriteback/i })).toHaveCount(0);
});

test("all ten work intros fit on one line on mobile and desktop", async ({ page }) => {
  await page.goto("/?work=1#work");
  const select = page.getByLabel("Work intro version");
  const note = page.locator(".work-heading__note");
  await expect(select.locator("option")).toHaveCount(10);
  await page.getByRole("button", { name: "Previous work intro" }).click();
  await expect(select).toHaveValue("10");
  await page.getByRole("button", { name: "Next work intro" }).click();
  await expect(select).toHaveValue("1");
  await page.evaluate(() => document.fonts.ready);

  for (const width of [320, 1440]) {
    await resizeHero(page, width, 900);
    const versions = new Set();
    for (let i = 1; i <= 10; i++) {
      await select.selectOption(String(i));
      const { text, fits } = await note.evaluate(el => {
        const heading = el.closest(".work-heading").getBoundingClientRect();
        const box = el.getBoundingClientRect();
        const fits = el.scrollHeight <= parseFloat(getComputedStyle(el).lineHeight) + 1
          && el.scrollWidth <= el.clientWidth + 1 && box.left >= heading.left - 1 && box.right <= heading.right + 1;
        return { text: el.textContent.trim(), fits };
      });
      expect(fits, `Work intro ${i} at ${width}px`).toBe(true);
      expect(text).not.toBe("");
      versions.add(text);
    }
    expect(versions.size).toBe(10);
  }
});

test("six project cards show only screenshots and titles in two or three columns", async ({ page }) => {
  await page.goto("/#work");
  const cards = page.locator("a.project-card");
  await expect(cards).toHaveCount(6);
  await expect(cards.locator("p")).toHaveCount(0);
  await cards.last().scrollIntoViewIfNeeded();
  const images = cards.locator("img[src]");
  await expect(images).toHaveCount(6);
  await images.evaluateAll(items => Promise.all(items.map(img => img.decode())));
  // Keep the dark loading fill out of the rounded edges once the images appear.
  const visuals = cards.locator(".project-card__visual--image");
  await expect.poll(() => visuals.evaluateAll(items => items.map(el => getComputedStyle(el).backgroundColor)))
    .toEqual(Array(6).fill("rgba(0, 0, 0, 0)"));
  await page.evaluate(() => document.fonts.ready);

  for (const [width, columns] of [[1440, 3], [600, 2], [390, 2], [320, 2]]) {
    await resizeHero(page, width, 900);
    const fits = await cards.evaluateAll((items, columns) => {
      const boxes = items.map(card => card.getBoundingClientRect());
      return items.every((card, i) => {
        const title = card.querySelector("h3");
        const column = i % columns;
        return card.childElementCount === 2 && card.querySelector("img")?.clientWidth > 0
          && title?.textContent.trim() && title.clientHeight > 0 && title.clientWidth <= card.clientWidth
          && title.scrollWidth <= title.clientWidth + 1 && title.scrollHeight <= title.clientHeight + 1
          && boxes[i].left >= 0 && boxes[i].right <= innerWidth
          && boxes[i].top === boxes[i - column].top
          && (column === 0 || boxes[i - 1].right <= boxes[i].left)
          && (i < columns || boxes[i - columns].bottom <= boxes[i].top);
      });
    }, columns);
    expect(fits, `${width}px with ${columns} columns`).toBe(true);
  }
});

test("First Draft aligns its dark logo panel and two text columns with the work grid", async ({ page }) => {
  await page.goto("/#work");
  const feature = page.getByRole("article", { name: "First Draft" });
  const logo = feature.getByRole("img", { name: "First Draft" });
  await expect(feature.locator("a")).toHaveCount(1);
  await expect(feature.getByRole("link")).toHaveAttribute("href", "https://github.com/dottereldesign/first-draft");
  const panel = feature.locator(".featured-product__logo");
  const intro = feature.locator("[data-draft-intro]");
  const detail = feature.locator("[data-draft-detail]");
  await expect(feature.locator(".featured-product__label")).toHaveText("Featured");
  await expect(panel).toHaveCSS("background-color", "rgb(25, 26, 23)");
  await expect(panel).toHaveCSS("color-scheme", "dark");
  await expect(feature).toContainText("Android");
  await expect(feature).toContainText("Windows");
  await expect(logo).toHaveAttribute("src", "assets/projects/first-draft.svg");
  await logo.evaluate(img => img.decode());
  await page.evaluate(() => document.fonts.ready);

  for (const width of [1440, 1101, 1100, 768, 601, 600, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const row = await feature.boundingBox();
    const mark = await logo.boundingBox();
    const backdrop = await panel.boundingBox();
    const phoneText = await intro.boundingBox();
    const desktopText = await detail.boundingBox();
    const copy = await feature.locator(".featured-product__copy").boundingBox();
    const grid = await page.locator(".project-grid").boundingBox();
    const cards = page.locator(".project-card");
    const first = await cards.first().boundingBox();
    // Fractional grid tracks can round by 1/64 of a CSS pixel.
    expect(row.x).toBeCloseTo(grid.x, 1);
    expect(row.width).toBeCloseTo(grid.width, 1);
    expect(row.y + row.height).toBeLessThan(first.y);
    expect(backdrop.x).toBeCloseTo(first.x, 1);
    expect(mark.x + mark.width / 2).toBeCloseTo(backdrop.x + backdrop.width / 2, 1);
    if (width > 1100) {
      const second = await cards.nth(1).boundingBox();
      expect(backdrop.width).toBeCloseTo(first.width, 1);
      expect(copy.x).toBeCloseTo(second.x, 1);
      expect(copy.x + copy.width).toBeCloseTo(row.x + row.width, 1);
    } else {
      expect(backdrop.y + backdrop.height).toBeLessThan(copy.y);
      expect(backdrop.width).toBeCloseTo(row.width, 1);
      expect(copy.width).toBeCloseTo(row.width, 1);
    }
    expect(phoneText.x).toBeCloseTo(copy.x, 1);
    if (width > 600) {
      const last = await cards.nth(width > 1100 ? 2 : 1).boundingBox();
      expect(desktopText.x).toBeCloseTo(last.x, 1);
      expect(desktopText.y).toBeCloseTo(phoneText.y, 1);
    } else {
      expect(phoneText.x).toBeCloseTo(desktopText.x, 1);
      expect(desktopText.y).toBeGreaterThan(phoneText.y + phoneText.height);
    }
  }
});

test("First Draft previews ten distinct versions with one repository link", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?draft=1#first-draft");
  await expect(page.locator("#work")).toHaveCSS("opacity", "1");
  const feature = page.getByRole("article", { name: "First Draft" });
  const picker = feature.locator(".draft-picker");
  const select = picker.locator("select");
  const copy = feature.locator("h3, [data-draft-intro], [data-draft-detail]");
  await expect(select.locator("option")).toHaveCount(10);
  await picker.getByRole("button", { name: "Previous version" }).click();
  await expect(select).toHaveValue("10");
  await picker.getByRole("button", { name: "Next version" }).click();
  await expect(select).toHaveValue("1");

  const versions = [];
  for (let i = 1; i <= 10; i++) {
    await select.selectOption(String(i));
    await expect(page).toHaveURL(url => url.searchParams.get("draft") === String(i) && url.hash === "#first-draft");
    await expect(copy).toHaveText([/\S/, /\S/, /\S/]);
    versions.push(await copy.allTextContents());
    await expect(feature.locator("a")).toHaveAttribute("href", "https://github.com/dottereldesign/first-draft");
  }
  for (const column of [0, 1, 2]) expect(new Set(versions.map(text => text[column])).size).toBe(10);
  await page.reload();
  await expect(select).toHaveValue("10");
  await expect(copy).toHaveText(versions[9]);
});

test("footer swatches copy the displayed hex and keep it available when copying is blocked", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  // Keep the system clipboard untouched during local runs.
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async hex => { window.copiedColour = hex; } },
    });
  });
  const footer = page.locator(".site-footer");
  const status = footer.getByRole("status");
  const accents = footer.getByRole("group", { name: "Timeline accents" });
  const neutrals = footer.getByRole("group", { name: "JW neutrals" });
  await expect(accents.getByRole("button")).toHaveCount(5);
  await expect(neutrals.getByRole("button")).toHaveCount(10);
  await accents.getByRole("button", { name: "Copy #D360C5" }).click();
  await expect(status).toHaveText("Copied #D360C5");
  expect(await page.evaluate(() => window.copiedColour)).toBe("#D360C5");
  await neutrals.getByRole("button", { name: "Copy #727677" }).press("Enter");
  await expect(status).toHaveText("Copied #727677");
  expect(await page.evaluate(() => window.copiedColour)).toBe("#727677");

  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("Blocked")); });
  await neutrals.getByRole("button", { name: "Copy #191A17" }).click();
  await expect(status.locator("span")).toHaveText("#191A17");
  await expect(status).not.toContainText("Copied");
});

test("section dividers match the social card spacing and the footer aligns with the frame", async ({ page }) => {
  const date = new Date("2031-06-15T12:00:00Z");
  await page.clock.setFixedTime(date);
  await page.goto("/");
  const footer = page.locator(".site-footer");
  await expect(footer.locator(".logo")).toHaveAttribute("href", "#top");
  await expect(footer.locator(".logo img")).toHaveAttribute("src", /^assets\/jamie-wilson-mark\.svg(?:\?v=.+)?$/);
  await expect(page.locator(".hero__side-year")).toHaveText(`Portfolio / ${date.getFullYear()}`);
  await expect(footer.locator(".site-footer__copyright")).toHaveText(`© ${date.getFullYear()} Jamie Wilson`);
  await expect(footer.getByRole("link", { name: "Command Centre" })).toBeVisible();

  for (const width of [1920, 1025, 1024, 390, 320]) {
    await resizeHero(page, width, 844);
    const layout = await footer.evaluate(element => {
      const bounds = selector => document.querySelector(selector).getBoundingClientRect().toJSON();
      const copyright = document.createRange();
      copyright.selectNodeContents(element.querySelector(".site-footer__copyright"));
      const gap = (bounds("#connect").top - bounds(".hero__content").bottom) / 2;
      const activity = bounds(".contribution-activity-grid");
      const lastChapter = Math.max(bounds("#about li:last-child .story__copy").bottom,
        bounds("#about li:last-child figure").bottom);
      return {
        gap,
        dividerGaps: [
          bounds("#work").top - bounds("#education").bottom,
          bounds(".work-heading").top - bounds("#work").top,
          bounds("#about-flashcards").top - bounds(".project-grid").bottom,
          bounds("#flashcards-about-title").top - bounds("#about-flashcards").top,
          bounds("#about").top - bounds(".story__feature").bottom,
          bounds("#about-title").top - bounds("#about").top,
          bounds(".capabilities").top - lastChapter,
          activity.top - bounds(".capabilities").top,
          bounds(".site-footer").top - activity.bottom,
          bounds(".site-footer .logo").top - bounds(".site-footer").top - element.clientTop,
        ],
        header: bounds(".site-header"), rail: bounds(".hero__side-rail"),
        frame: bounds(".page-frame"),
        study: bounds(".hero__study-grid"), footer: bounds(".site-footer"),
        copyright: copyright.getBoundingClientRect().toJSON(),
        linksBottom: Math.max(...Array.from(element.querySelectorAll("a"), a => a.getBoundingClientRect().bottom)),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    const left = width > 1024 ? layout.rail.right : layout.header.left;
    for (const gap of layout.dividerGaps) {
      expect(Math.abs(gap - layout.gap), `Divider spacing at ${width}px`).toBeLessThanOrEqual(1);
    }
    expect(Math.abs(layout.frame.bottom - layout.footer.bottom)).toBeLessThanOrEqual(1);
    expect(Math.abs(layout.frame.right - layout.header.right)).toBeLessThanOrEqual(1);
    for (const box of [layout.study, layout.footer]) {
      expect(Math.abs(box.left - left)).toBeLessThanOrEqual(1);
      expect(Math.abs(box.right - layout.header.right)).toBeLessThanOrEqual(1);
    }
    const center = box => box.left + box.width / 2;
    expect(Math.abs(center(layout.copyright) - center(layout.footer))).toBeLessThanOrEqual(1);
    expect(layout.copyright.top).toBeGreaterThanOrEqual(layout.linksBottom);
    expect(layout.copyright.bottom).toBeLessThanOrEqual(layout.footer.bottom);
    expect(layout.overflow).toBeLessThanOrEqual(0);
  }
});

test("the work intro is static and the story leads into activity above the footer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const intro = page.locator(".work-heading");
  const checkIntro = async () => {
    const still = await intro.evaluate(el => [el, ...el.querySelectorAll("*")].every(node => {
      const style = getComputedStyle(node);
      return style.opacity === "1" && style.transform === "none" && style.clipPath === "none"
        && style.animationName === "none" && style.transitionDuration === "0s";
    }));
    expect(still).toBe(true);
  };
  await checkIntro();
  await expect(page.locator("#work + #about-flashcards + #about + .capabilities + .site-footer-section")).toHaveCount(1);
  for (const width of [1366, 390]) {
    await page.setViewportSize({ width, height: 768 });
    await intro.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
    await checkIntro();
    const gaps = await intro.evaluate(el => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      const divider = box("#work").top;
      const note = box(".work-heading__note");
      const feature = Math.min(box(".featured-product__logo").top, box(".featured-product__copy").top);
      return {
        aboveDivider: divider - box("#education").bottom,
        belowDivider: el.getBoundingClientRect().top - divider,
        aboveNote: note.top - box(".work-heading h2").bottom,
        belowNote: feature - note.bottom,
      };
    });
    expect(Math.abs(gaps.aboveDivider - gaps.belowDivider)).toBeLessThanOrEqual(1);
    expect(Math.abs(gaps.belowNote - gaps.aboveNote)).toBeLessThanOrEqual(1);
    const last = await page.locator(".project-card").last().boundingBox();
    const footer = await page.locator(".site-footer").boundingBox();
    for (const id of ["github", "codex"]) {
      const box = await page.locator(`[data-${id}-activity]`).boundingBox();
      expect(box.y).toBeGreaterThan(last.y + last.height);
      expect(box.y + box.height).toBeLessThan(footer.y);
    }
  }
});

test("the short About section alternates the certificate, diploma and degree around one roller", async ({ page }) => {
  await page.goto("/?degree=1");
  const section = page.locator("#about-flashcards");
  const certificate = section.locator(".story__copy").first();
  const diploma = section.locator(".story__copy--diploma");
  const degree = section.locator("#about-degree");
  await expect(degree.getByRole("combobox", { name: "Degree version" })).toHaveValue("1");
  await expect(diploma.locator("h3")).toHaveText("A full timetable");
  await expect(diploma.locator("p")).toHaveText([
    /Diploma in Web Development and Design at Ara/,
    /planned my shifts around classes.*Top Student Award and the Top Project Award/,
  ]);
  await expect(section.locator("h2")).toHaveText("About me.");
  await expect(certificate.locator("h3")).toHaveText("Before I built websites");
  await expect(certificate.locator("p")).toHaveText([
    /I used to work in civil construction, building roads, kerbs and channels.*Lewis Pass.*Certificate in Information Technology Essentials/,
    /Fitting a course around a 70-hour week.*flashcards at the motel/,
  ]);
  await expect(section.locator("p strong, p b")).toHaveCount(0);
  for (const paragraph of await section.locator("p:visible").all()) {
    await expect(paragraph).toHaveCSS("font-weight", "400");
  }
  await expect(section.locator("figure")).toHaveCount(1);
  const image = section.locator("figure img");
  await expect(image).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  const height = await section.evaluate(el => el.offsetHeight);
  await section.locator("figure").scrollIntoViewIfNeeded();
  await expect(image).toHaveAttribute("src", /^assets\/story\/pass-3\.svg(?:\?[^#]+)?#road-still$/);
  await expect(diploma.locator(".draft-picker, select, button")).toHaveCount(0);
  await image.evaluate(img => img.decode());
  expect(await section.evaluate(el => el.offsetHeight)).toBe(height);
  const replay = section.getByRole("button", { name: "Replay road roller animation" });
  await expect(replay).toBeDisabled();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(image).toHaveAttribute("src", /^assets\/story\/pass-3\.svg(?:\?[^#]+)?#road$/);
  await expect(replay).toBeEnabled();
  await expect(section.locator("figure select, figcaption, ol")).toHaveCount(0);
  await expect(section.locator("figure").getByRole("button")).toHaveCount(1);
  await expect(image).toHaveAttribute("alt", /yellow enclosed-cab roller/);
  await image.evaluate(async img => {
    await img.decode();
    img.addEventListener("load", () => img.dataset.replays = String(Number(img.dataset.replays || 0) + 1));
  });
  await image.click();
  await expect(image).toHaveAttribute("data-replays", "1");
  await replay.press("Enter");
  await expect(image).toHaveAttribute("data-replays", "2");
  for (const width of [1920, 1440, 1025, 1024, 801, 800, 600, 390, 320]) {
    await resizeHero(page, width, 844);
    const title = await section.locator("h2").boundingBox();
    const text = await certificate.boundingBox();
    const art = await section.locator("figure").boundingBox();
    const awards = await diploma.boundingBox();
    const bachelor = await degree.boundingBox();
    expect(awards.y).toBeGreaterThan(Math.max(art.y + art.height, text.y + text.height));
    expect(bachelor.y).toBeGreaterThan(awards.y + awards.height);
    expect(bachelor.x).toBeCloseTo(text.x, 1);
    expect(bachelor.x + bachelor.width).toBeLessThanOrEqual(width > 800 ? width / 2 : width);
    const gap = Math.min(text.y, art.y) - (title.y + title.height);
    expect(gap, "Gap below About me at " + width + "px").toBeCloseTo(20, 1);
    const frameRight = await page.locator(".page-frame").evaluate(frame =>
      frame.getBoundingClientRect().right - parseFloat(getComputedStyle(frame).borderRightWidth));
    expect(frameRight - (art.x + art.width), "Road inset at " + width + "px").toBeCloseTo(8, 1);
    if (width > 800) {
      expect(awards.x).toBeGreaterThanOrEqual(width / 2);
      expect(text.x + text.width).toBeLessThan(art.x);
      expect(art.y).toBeLessThan(text.y + text.height);
      expect(text.y).toBeLessThan(art.y + art.height);
    } else {
      expect(awards.x).toBeCloseTo(text.x, 1);
      expect(art.y).toBeGreaterThan(text.y + text.height);
    }
  }
});

test("the short About diploma story stays fixed on old preview links", async ({ page }) => {
  await page.goto("/?diploma=8#about-diploma");
  const diploma = page.locator("#about-diploma");
  await expect(diploma.locator("h3")).toHaveText("A full timetable");
  await expect(diploma.locator("p")).toHaveText([
    /By the time I got my certificate.*Web Development and Design at Ara/,
    /planned my shifts around classes.*Top Student Award and the Top Project Award/,
  ]);
  await expect(diploma.locator("select, button")).toHaveCount(0);
});

test("the short About degree preview cycles ten drafts and restores the selected version", async ({ page }) => {
  await page.goto("/?work=2");
  const degree = page.locator("#about-degree");
  const picker = degree.getByRole("combobox", { name: "Degree version" });
  const paragraphs = degree.locator("p:visible");
  const earlier = page.locator("#about-flashcards .story__copy:not(#about-degree)");
  const original = await earlier.allTextContents();
  await degree.scrollIntoViewIfNeeded();
  await expect(picker).toHaveValue("1");
  await expect(picker.locator("option")).toHaveCount(10);
  await page.evaluate(() => document.fonts.ready);

  for (const width of [1250, 320]) {
    await resizeHero(page, width, 900);
    const height = await degree.evaluate(el => el.offsetHeight);
    const drafts = new Set();
    for (let i = 1; i <= 10; ++i) {
      await expect(picker).toHaveValue(String(i));
      await expect(degree.locator("#degree-title")).toBeVisible();
      await expect(paragraphs).toHaveCount(2);
      const text = (await degree.locator("h3:visible, p:visible").allTextContents()).join(" ");
      expect(text).toContain("Hail");
      expect(text).toMatch(/Bachelor/i);
      expect(text).toMatch(/\bcapstone\b/i);
      expect(text).toMatch(/\bfinal[- ]year\b/i);
      expect(text).not.toMatch(/\b(Reefton|Lewis Pass|flashcards?|intern(ship)?)\b/i);
      drafts.add(text);
      expect(await degree.evaluate(el => el.offsetHeight)).toBe(height);
      await degree.getByRole("button", { name: "Next degree version" }).click();
    }
    expect(drafts.size).toBe(10);
    await expect(picker).toHaveValue("1");
    expect(await earlier.allTextContents()).toEqual(original);
  }

  await degree.getByRole("button", { name: "Previous degree version" }).press("Enter");
  await expect(picker).toHaveValue("10");
  await picker.selectOption("4");
  await expect(page).toHaveURL(/\?work=2&degree=4#about-degree$/);
  const selected = await paragraphs.allTextContents();
  await page.reload();
  await expect(picker).toHaveValue("4");
  await expect(paragraphs).toHaveText(selected);
});

test("the short About road carries the landscape in before the sign, cones and roller", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/assets/story/pass-3.svg#road");
  const scene = page.locator(".scene");
  const timing = await scene.evaluate(el => el.getAnimations({ subtree: true }).map(({ animationName, effect }) => {
    const { delay, duration } = effect.getTiming();
    return { name: animationName, start: delay, end: delay + duration };
  }));
  const road = timing.find(track => track.name === "extend");
  const drops = timing.filter(track => track.name === "land");
  const roller = timing.find(track => track.name === "drive");
  const wheels = timing.filter(track => track.name === "roll");
  expect(wheels).toHaveLength(3);
  for (const wheel of wheels) {
    expect(wheel.start).toBe(roller.start);
    expect(wheel.end).toBe(roller.end);
  }
  expect(drops).toHaveLength(4);
  expect(Math.min(...drops.map(track => track.start))).toBeGreaterThanOrEqual(road.end);
  expect(roller.start).toBeGreaterThanOrEqual(Math.max(...drops.map(track => track.end)));
  const platform = scene.locator(".roadbed");
  await expect(platform).toHaveCSS("animation-name", "extend");
  expect(await platform.locator(".scenery").evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);

  await page.goto("/assets/story/pass-3.svg#road-still");
  expect(await scene.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("the story loads each scene on approach and cycles its illustrations independently", async ({ page }) => {
  const requests = [];
  page.on("request", request => {
    if (request.url().includes("/assets/story/")) requests.push(request.url());
  });
  await page.goto("/");
  const story = page.getByRole("region", { name: "About me.", exact: true });
  const figures = story.locator("figure");
  await expect(figures).toHaveCount(6);
  await expect(story.getByRole("combobox")).toHaveCount(0);
  await expect(story.getByRole("button", { name: "Replay" })).toHaveCount(0);
  expect(requests).toHaveLength(0);
  const height = await story.evaluate(el => el.offsetHeight);
  for (const figure of await figures.all()) {
    await figure.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
    const img = figure.locator("img");
    const scene = await figure.getAttribute("data-scene");
    const check = async number => {
      await expect(img).toHaveAttribute("src", `assets/story/${scene}-${number}.svg#still`);
      await img.evaluate(el => el.decode());
      await expect(img).not.toHaveAttribute("alt", "");
      await expect(figure.locator("[aria-live]")).toHaveText(`0${number} / 03`);
    };
    await check(1);
    await figure.getByRole("button", { name: /Previous illustration/ }).click();
    await check(3);
    await figure.getByRole("button", { name: /Previous illustration/ }).press("Enter");
    await check(2);
  }
  await expect(story.locator('img[src$="-2.svg#still"]')).toHaveCount(6);
  await figures.last().getByRole("button", { name: /Next illustration/ }).click();
  await expect(story.locator('img[src$="-2.svg#still"]')).toHaveCount(5);
  expect(await story.evaluate(el => el.offsetHeight)).toBe(height);
  expect(await story.locator(".story__timeline").evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(story.locator('img[src$=".svg"]')).toHaveCount(6);
});

test("story previews mix chapter and line motion and replay without animating the first chapter", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // Record starts so the test also catches effects that finish before the next assertion.
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    window.playedChapters = [];
    Element.prototype.animate = function (...args) {
      const row = this.closest(".story__timeline > li");
      if (row) window.playedChapters.push(row);
      return animate.apply(this, args);
    };
  });
  const story = page.locator("#about");
  const chapters = story.getByRole("combobox", { name: "Chapters" });
  const line = story.getByRole("combobox", { name: "Line + nodes" });
  const plays = () => page.evaluate(() => window.playedChapters.length);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await story.evaluate(el => el.scrollIntoView({ behavior: "instant" }));
    for (const control of [chapters, line]) {
      await expect(control).toBeVisible();
      await expect(control).toHaveValue("1");
      await expect(control.locator("option")).toHaveCount(5);
    }
    for (const change of [
      () => chapters.selectOption("3"),
      () => line.selectOption("5"),
      () => story.getByRole("button", { name: "Replay" }).click(),
    ]) {
      const before = await plays();
      await change();
      await expect.poll(plays).toBeGreaterThan(before);
    }
    await expect(chapters).toHaveValue("3");
    await expect(line).toHaveValue("5");
    const rows = story.locator(".story__timeline > li");
    await expect(rows.nth(1)).toBeInViewport();
    expect(await rows.first().evaluate(row => window.playedChapters.includes(row))).toBe(false);
  }
});

test("the mobile story stacks each scene without overflow and supports swiping", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#about");
  const image = page.locator("#about figure").first().locator("img");
  await expect(image).toBeVisible();
  await expect.poll(async () => (await page.locator("#about-title").boundingBox()).y)
    .toBeGreaterThan((await page.locator(".site-header").boundingBox()).height);
  const box = await image.boundingBox();
  await page.mouse.move(box.x + 150, box.y + 50);
  await page.mouse.down();
  await page.mouse.move(box.x + 50, box.y + 50);
  await page.mouse.up();
  await expect(image).toHaveAttribute("src", /pass-2\.svg/);
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    for (const row of await page.locator("#about li").all()) {
      const copy = await row.locator(".story__copy").boundingBox();
      const art = await row.locator("figure").boundingBox();
      expect(art.y).toBeGreaterThanOrEqual(copy.y + copy.height);
      expect(art.x + art.width).toBeLessThan(width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test("selected work lands below the header and the desktop rail stays connected", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#work");
    await expect(page).toHaveURL(/#work$/);
    await expect(page.locator("#work")).toHaveCSS("opacity", "1");
    const header = page.locator(".site-header");
    await expect(header).toHaveClass(/site-header--docked/);
    const headerBottom = () => header.evaluate((el) => el.getBoundingClientRect().bottom);
    await expect(page.locator("#work .eyebrow")).toHaveCount(0);
    const heading = page.locator("#work .work-heading h2");
    await expect.poll(async () => (await heading.boundingBox()).y - await headerBottom()).toBeGreaterThan(8);
    const sectionGap = await page.locator("#work").evaluate(el => parseFloat(getComputedStyle(el).paddingTop));
    await expect.poll(async () => Math.abs((await heading.boundingBox()).y - await headerBottom() - sectionGap)).toBeLessThanOrEqual(2);

    if (width > 1024) {
      const rail = page.locator(".hero__side-rail");
      const seam = async () => Math.abs((await rail.boundingBox()).y - await headerBottom());
      await expect.poll(seam).toBeLessThanOrEqual(1.5);
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(header).not.toHaveClass(/site-header--docked/);
      await expect.poll(seam).toBeLessThanOrEqual(1.5);
    }
  }
});

test("desktop theme changes use a single 560ms snapshot fade in both directions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  for (const theme of ["dark", "light"]) {
    const fade = await page.evaluate(async () => {
      const start = document.startViewTransition.bind(document);
      let transition;
      document.startViewTransition = (...args) => (transition = start(...args));
      document.querySelector("[data-theme-toggle]").click();
      document.startViewTransition = start;
      await transition.ready;
      const snapshots = document.getAnimations().filter(a => a.effect.pseudoElement?.startsWith("::view-transition"));
      const timings = snapshots.map(a => a.effect.getTiming().duration);
      await transition.finished;
      return timings;
    });
    expect(fade).toEqual([560]);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  }
});

test("theme state is announced and persists across a reload", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Switch to dark theme" });

  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("the hero copy stays visible and still throughout the JW assembly", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  let deskRequests = 0;
  page.on("request", request => {
    if (request.url().includes("/jw-desks/03-pc.svg")) deskRequests++;
  });
  const now = Date.now();
  await page.clock.install({ time: now });
  await page.clock.pauseAt(now + 60_000);

  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    deskRequests = 0;
    await page.setViewportSize(viewport);
    await page.goto("/");
    const stage = page.locator(".hero__stage");
    await expect(page.locator(".hero__title > span")).toHaveText(heroRoles);
    await expect(page.locator(".hero__name")).toHaveText("Jamie Wilson");
    await expect(page.locator(".hero__location")).toHaveText("Christchurch, NZ");
    await expect(page.locator(".hero__intro")).toHaveText(heroIntro);
    await page.evaluate(() => document.fonts.ready);
    await expect(stage).toHaveClass(/is-playing/);

    const copy = page.locator(".hero__title, .hero__title *, .hero__intro, .hero__intro *");
    const capture = () => copy.evaluateAll(elements => elements.map(el => {
      const { x, y, width, height } = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return { x, y, width, height, opacity: style.opacity, visibility: style.visibility,
        transform: style.transform, animations: el.getAnimations().length };
    }));
    const initial = await capture();
    for (const part of initial) {
      expect(part).toMatchObject({ opacity: "1", visibility: "visible", animations: 0 });
      expect(part.height).toBeGreaterThan(0);
    }
    await page.clock.fastForward(20);
    let elapsed = 0;
    for (const ms of [440, 1300, 1720, 2500, 2750, 3260]) {
      await page.clock.fastForward(ms - elapsed);
      elapsed = ms;
      expect(await capture()).toEqual(initial);
    }
    await expect(stage).not.toHaveClass(/is-playing/);
    expect(deskRequests).toBe(1);
  }
});

// The browser's animation timeline runs independently from Playwright's JS clock.
async function seekTurn(page, elapsed) {
  await page.locator('[data-part="lower"]').evaluate((lower, time) => {
    for (const animation of lower.getAnimations({ subtree: true })) {
      animation.pause();
      animation.currentTime = time;
    }
  }, elapsed);
}

test("the inline JW matches the first frame even when the desk loads slowly", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const now = Date.now();
  await page.clock.install({ time: now });
  await page.clock.pauseAt(now + 60_000);
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route("**/jw-desks/03-pc.svg*", async route => {
    await pending;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const flat = page.locator(".hero__initial");
  await expect(flat).toBeVisible();
  await expect(page.locator("svg.hero__art")).toHaveCount(0);
  await page.clock.fastForward(3000);
  // Compare the filled shapes, excluding their outlines on both sides.
  const first = await flat.locator("g").evaluate(group => group.getBoundingClientRect().toJSON());
  release();
  await expect(page.locator(".hero__stage")).toHaveClass(/is-playing/);
  await expect(flat).toBeHidden();
  await seekTurn(page, 0);
  // A rotated SVG group's bounding box includes the corners of empty space
  // around each face. Project the actual polygon vertices to screen pixels.
  const next = await page.locator("[data-face]").evaluateAll(faces => {
    const points = faces.flatMap(face => {
      const transform = face.getScreenCTM();
      return Array.from(face.points, point => point.matrixTransform(transform));
    });
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);
    const x = Math.min(...xs), y = Math.min(...ys);
    return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
  });
  for (const key of ["x", "y", "width", "height"]) {
    expect(Math.abs(first[key] - next[key])).toBeLessThan(0.1);
  }
});

test("the static desk is available if the motion module or the SVG fetch fails", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const failed of ["script", "fetch"]) {
    await page.route("**/*", route => {
      const req = route.request();
      if (failed === "script" && req.url().includes("jw-motion.js")) return route.abort();
      if (failed === "fetch" && req.url().includes("03-pc.svg") && req.resourceType() !== "image") return route.abort();
      return route.fallback();
    });
    await page.goto("/");
    const desk = page.locator(".hero__mark");
    await expect(desk).toBeVisible();
    await desk.evaluate(img => img.decode());
    await expect(page.locator("#connect nav")).toHaveCSS("opacity", "1");
    await expect(page.locator(".hero__power, .hero__moogle").filter({ visible: true })).toHaveCount(0);
    await page.unroute("**/*");
  }
});

test("light mode uses a clean hero surface and a distinct contribution scale", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect.poll(
    () => page.locator(".hero").evaluate((hero) => getComputedStyle(hero).backgroundColor),
  ).toBe("rgb(248, 245, 238)");

  const palette = await page.evaluate(() => {
    const hero = document.querySelector(".hero");
    const heroTitle = document.querySelector(".hero__title");
    const panel = document.querySelector(".github-activity__panel");
    const levels = [...document.querySelectorAll(".github-activity__legend i")];
    return {
      heroBackground: getComputedStyle(hero).backgroundImage,
      heroTitleBackground: getComputedStyle(heroTitle).backgroundImage,
      heroTitleBlend: getComputedStyle(heroTitle).mixBlendMode,
      levelColours: levels.map((level) => getComputedStyle(level).backgroundColor),
      panelBackground: getComputedStyle(panel).backgroundColor,
      panelBorder: getComputedStyle(panel).borderColor,
    };
  });

  expect(palette.heroBackground).toBe("none");
  expect(palette.heroTitleBackground).toBe("none");
  expect(palette.heroTitleBlend).toBe("normal");
  expect(new Set(palette.levelColours).size).toBe(5);
  expect(palette.levelColours[0]).not.toBe(palette.panelBackground);
  expect(palette.panelBorder).not.toBe("rgba(0, 0, 0, 0)");
});

for (const [width, height] of [[1366, 768], [1716, 1270], [390, 640]]) {
  test(`activity calendars load on scroll at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const modules = [];
    let contributionRequests = 0;
    page.on("request", request => {
      const match = new URL(request.url()).pathname.match(/\/(github|codex)-activity\.js$/);
      if (match) modules.push(match[1]);
    });
    await page.route(/github-contributions-api\.jogruber\.de\/v4\/dottereldesign\?y=last$/, route => {
      contributionRequests += 1;
      return route.fulfill({ json: { contributions: makeContributionFixture(), total: { lastYear: 730 } } });
    });

    await page.goto("/");
    // Allow initial intersections and idle prefetch callbacks to run before checking.
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestIdleCallback(() => resolve(), { timeout: 1500 })));
    });
    const github = page.locator("[data-github-calendar]");
    const codex = page.locator("[data-codex-calendar]");
    await expect(github.locator("*")).toHaveCount(0);
    await expect(codex.locator("*")).toHaveCount(0);
    expect(contributionRequests).toBe(0);
    expect(modules).toEqual([]);

    if (width === 390) {
      // Keep the second stacked calendar offscreen while the first one loads.
      await github.evaluate(grid => grid.scrollIntoView({ behavior: "instant", block: "end" }));
      await expect(github.locator(".github-calendar__cell")).toHaveCount(178);
      await expect(codex).not.toBeInViewport();
      await expect(codex.locator("*")).toHaveCount(0);
      expect(modules).toEqual(["github"]);
      await codex.evaluate(grid => grid.scrollIntoView({ behavior: "instant", block: "center" }));
    } else {
      // Force a real scroll even when both grids fit in the initial tall viewport.
      await page.locator(".contribution-activity-grid").evaluate(grid => {
        grid.scrollIntoView({ behavior: "instant", block: "center" });
      });
    }

    await expect(page.locator(".github-activity__stats dd")).toHaveText(["359", "4", "143", "4 days", "4 days"]);
    await expect(github).toHaveAccessibleName("359 GitHub contributions by Jamie Wilson in the last six months");
    await expect(page.getByRole("link", { name: "View Jamie’s GitHub profile" })).toHaveAttribute("href", "https://github.com/dottereldesign");
    await expect(github).toHaveCSS("--week-count", "26");
    await expect(github.locator(".github-calendar__month")).toHaveText(["Mar", "Apr", "May", "Jun", "Jul", "Aug"]);
    await expect(codex.locator(".codex-calendar__month")).toHaveCount(6);
    await expect(codex.locator(".codex-calendar__cell")).toHaveCount(182);
    const panels = await page.locator(".activity-panel").evaluateAll(cards => cards.map(card => {
      const grid = card.querySelector(".github-calendar");
      const stats = card.querySelector("dl");
      const bounds = grid.getBoundingClientRect();
      return {
        offset: Math.round(bounds.top - card.getBoundingClientRect().top),
        size: [bounds.width, bounds.height],
        statsOffset: Math.round(stats.getBoundingClientRect().top - bounds.bottom),
        overflow: grid.scrollWidth > grid.clientWidth || stats.scrollWidth > stats.clientWidth,
      };
    }));
    expect(panels[0].overflow).toBe(false);
    expect(panels[0]).toEqual(panels[1]);
    expect(contributionRequests).toBe(1);
    expect(modules.sort()).toEqual(["codex", "github"]);
  });
}

test("GitHub activity updates saved data and retains it when the live refresh fails", async ({ page }) => {
  const originalContributions = makeContributionFixture();
  const updatedContributions = originalContributions.map((entry) => ({ ...entry }));
  updatedContributions.at(-1).count = 12;
  updatedContributions.at(-1).level = 4;
  let responseMode = "original";

  await page.route(
    /github-contributions-api\.jogruber\.de\/v4\/dottereldesign\?y=last$/,
    (route) => {
      if (responseMode === "failure") return route.abort("failed");
      const contributions = responseMode === "updated"
        ? updatedContributions
        : originalContributions;
      return route.fulfill({
        body: JSON.stringify({ contributions, total: { lastYear: 730 } }),
        contentType: "application/json",
        status: 200,
      });
    },
  );

  await page.goto("/");
  let activity = page.locator("[data-github-activity]");
  await activity.scrollIntoViewIfNeeded();
  await expect(activity.locator("[data-github-total]")).toHaveText("359");
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem("jw-github-contributions-v1"))?.data?.contributions?.at(-1)?.count
  ))).toBe(4);

  responseMode = "updated";
  await page.reload();
  activity = page.locator("[data-github-activity]");
  await activity.scrollIntoViewIfNeeded();
  await expect(activity.locator("[data-github-total]")).toHaveText("367");
  await expect(activity.locator("[data-github-peak]")).toHaveText("12");
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem("jw-github-contributions-v1"))?.data?.contributions?.at(-1)?.count
  ))).toBe(12);

  responseMode = "failure";
  await page.reload();
  activity = page.locator("[data-github-activity]");
  await activity.scrollIntoViewIfNeeded();
  await expect(activity).toHaveClass(/is-ready/);
  await expect(activity).toHaveClass(/is-stale/);
  await expect(activity).not.toHaveClass(/is-error/);
  await expect(activity.locator("[data-github-total]")).toHaveText("367");
  await expect(activity.locator("[data-github-peak]")).toHaveText("12");
  await expect(activity.locator("[data-github-status]")).toHaveText("Saved GitHub activity · live update unavailable");
  await expect(activity.locator(".github-calendar__cell")).toHaveCount(178);
  await expect(activity.locator(".github-calendar__fallback")).toHaveCount(0);
});

test("GitHub activity keeps the calendar shell when no saved or live data is available", async ({ page }) => {
  await page.route(
    /github-contributions-api\.jogruber\.de\/v4\/dottereldesign\?y=last$/,
    (route) => route.abort("failed"),
  );

  await page.goto("/");
  const activity = page.locator("[data-github-activity]");
  await activity.scrollIntoViewIfNeeded();
  await expect(activity).toHaveClass(/is-ready/);
  await expect(activity).toHaveClass(/is-stale/);
  await expect(activity.locator("[data-github-status]")).toHaveText("Live update unavailable · calendar retained");
  await expect(activity.locator(".github-activity__stats dd")).toHaveText(["—", "—", "—", "—", "—"]);
  await expect(activity.locator(".github-calendar__cell")).toHaveCount(182);
  await expect(activity.locator(".github-calendar__cell.is-loading")).toHaveCount(0);
  await expect(activity.locator(".github-calendar__fallback")).toHaveCount(0);
});

test("GitHub contribution greens scatter in from newest to oldest", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const contributions = makeContributionFixture();
  await page.route(
    /github-contributions-api\.jogruber\.de\/v4\/dottereldesign\?y=last$/,
    (route) => route.fulfill({
      body: JSON.stringify({ contributions, total: { lastYear: 730 } }),
      contentType: "application/json",
      status: 200,
    }),
  );

  await page.goto("/");
  const activity = page.locator("[data-github-activity]");
  await activity.scrollIntoViewIfNeeded();
  await expect(activity).toHaveClass(/is-ready/);
  await expect(activity).toHaveClass(/is-reveal-active/);

  const activeCells = activity.locator('.github-calendar__cell:not([data-level="0"])');
  await expect(activeCells).toHaveCount(143);
  const delays = await activeCells.evaluateAll((cells) => cells.map((cell) => (
    Number.parseFloat(cell.style.getPropertyValue("--reveal-delay"))
  )));
  expect(new Set(delays).size).toBe(delays.length);
  expect(delays.at(-1)).toBe(0);
  expect(delays[0]).toBeGreaterThan(delays.at(-1));

  const oldestActiveCell = activeCells.first();
  await expect(oldestActiveCell).not.toHaveClass(/is-reveal-ready/);
  const oldestActiveLevel = await oldestActiveCell.getAttribute("data-level");
  const finalColour = await activity.locator(`.github-activity__legend i[data-level="${oldestActiveLevel}"]`).evaluate(
    (cell) => getComputedStyle(cell).backgroundColor,
  );
  await expect(oldestActiveCell).toHaveCSS("background-color", finalColour);
});

test("Codex animates the final six months of the supplied snapshot and retains its stats", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route(
    /github-contributions-api\.jogruber\.de\/v4\/dottereldesign\?y=last$/,
    (route) => route.fulfill({
      body: JSON.stringify({ contributions: makeContributionFixture(), total: { lastYear: 730 } }),
      contentType: "application/json",
      status: 200,
    }),
  );

  await page.goto("/");
  const codex = page.locator("[data-codex-activity]");
  await codex.scrollIntoViewIfNeeded();
  await expect(codex).toHaveClass(/is-ready/);
  await expect(codex).toHaveClass(/is-reveal-active/);
  const cells = codex.locator(".codex-calendar__cell");
  await expect(cells).toHaveCount(182);
  const levels = await cells.evaluateAll(items => items.map(cell => cell.dataset.level).join(""));
  expect(levels.slice(0, 7)).toBe("3432110");
  expect(levels.slice(-7)).toBe("4442200");
  const months = codex.locator(".codex-calendar__month");
  await expect(months).toHaveText(["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]);
  expect(await months.evaluateAll(items => items.map(month => Number(month.style.gridColumnStart))))
    .toEqual([2, 6, 11, 15, 19, 24]);
  await expect(codex.locator(".codex-calendar__day")).toHaveText(["Mon", "Wed", "Fri"]);
  await expect(codex.locator('.codex-calendar__cell[data-level="1"]').first()).toHaveCSS("background-color", "rgb(13, 42, 69)");
  await expect(codex.locator('.codex-calendar__cell[data-level="4"]').first()).toHaveCSS("background-color", "rgb(1, 105, 204)");
  await expect(codex.getByText("Jamie", { exact: true })).toBeVisible();
  await expect(codex.getByText("@dotterel", { exact: true })).toBeVisible();
  await expect(codex.getByText("Codex", { exact: true })).toBeVisible();
  await expect(codex.getByText("20.6B", { exact: true })).toBeVisible();
  await expect(codex.getByText("484.9M", { exact: true })).toBeVisible();
  await expect(codex.getByText("3h 49m", { exact: true })).toBeVisible();
  await expect(codex.getByText("69 days", { exact: true })).toBeVisible();
  await expect(codex.getByText("82 days", { exact: true })).toBeVisible();
  await expect(codex.locator("img")).toHaveCount(0);
  await expect(codex.locator(".codex-activity__scroll")).toHaveCSS("overflow-y", "hidden");

  const activeCells = codex.locator('.codex-calendar__cell:not([data-level="0"])');
  const revealDelays = await activeCells.evaluateAll((cells) => cells.map((cell) => (
    Number.parseFloat(cell.style.getPropertyValue("--reveal-delay"))
  )));
  expect(new Set(revealDelays).size).toBe(revealDelays.length);
  expect(revealDelays.at(-1)).toBe(0);
  expect(revealDelays[0]).toBeGreaterThan(revealDelays.at(-1));

  await expect(page.locator("[data-github-activity]")).toHaveClass(/is-ready/);
  await expect(codex.locator("[data-codex-calendar]")).toHaveCSS("--week-count", "26");
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const calendar = codex.locator(".codex-activity__scroll");
    await calendar.scrollIntoViewIfNeeded();
    await expect(calendar).toHaveCSS("scrollbar-width", "none");
    await expect(calendar).toHaveCSS("overflow-x", "auto");
    const stats = codex.locator(".codex-activity__stats");
    expect(await stats.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});

test("contribution cards sit side by side on desktop and stack on tablet and mobile", async ({ page }) => {
  await page.route(
    /github-contributions-api\.jogruber\.de\/v4\/dottereldesign\?y=last$/,
    (route) => route.fulfill({
      body: JSON.stringify({ contributions: makeContributionFixture(), total: { lastYear: 730 } }),
      contentType: "application/json",
      status: 200,
    }),
  );

  const cardPositions = async () => page.locator(".contribution-activity-grid").evaluate((grid) => {
    const github = grid.querySelector("[data-github-activity]").getBoundingClientRect();
    const codex = grid.querySelector("[data-codex-activity]").getBoundingClientRect();
    return {
      codex: { bottom: codex.bottom, left: codex.left, top: codex.top },
      github: { bottom: github.bottom, left: github.left, top: github.top },
    };
  });

  await page.goto("/");
  let positions = await cardPositions();
  expect(Math.abs(positions.github.top - positions.codex.top)).toBeLessThan(2);
  expect(positions.codex.left).toBeGreaterThan(positions.github.left);

  for (const viewport of [
    { width: 1024, height: 768 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    positions = await cardPositions();
    expect(positions.codex.top).toBeGreaterThan(positions.github.bottom);
    expect(Math.abs(positions.github.left - positions.codex.left)).toBeLessThan(2);
  }
});

async function resizeHero(page, width, height) {
  await page.setViewportSize({ width, height });
  // Measure after the responsive layout has painted.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

test("the portfolio uses variable Inter for text, italics and Māori macrons", async ({ page }) => {
  await page.goto("/");
  for (const [style, text] of [["600 24px Inter", "Designer"], ["italic 500 24px Inter", "me."], ["16px Inter", "ā"]]) {
    const weights = await page.evaluate(async ([style, text]) =>
      (await document.fonts.load(style, text)).map(face => face.weight), [style, text]);
    expect(weights).toContain("100 900");
  }
  const copy = page.locator([
    ".hero__content .eyebrow", ".hero__title > span", ".hero__intro", ".hero__name",
    ".hero__study-item :is(time, p, h2)", ".hero__side-rail", ".work-heading em",
    ".featured-product__label", ".project-card h3",
    ".story h2 em", ".story__chapter", ".story__preview select", ".story__replay",
    ".activity-panel__key", ".site-footer__copyright",
  ].join(", "));
  expect(await copy.evaluateAll(items => [...new Set(items.map(item => getComputedStyle(item).fontFamily))]))
    .toEqual(["Inter, sans-serif"]);
  await expect(page.locator(".work-heading em")).toHaveCSS("font-style", "italic");
});

test("the Inter case study heading fits its column on tablets and phones", async ({ page }) => {
  await page.goto("/projects/bewriteback/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("#case-title span")).toHaveCSS("font-family", /^"?Inter"?(,|$)/);
  for (const width of [1024, 761, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const title = page.locator("#case-title");
    await expect.poll(() => title.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});

test("education pins fit with double spacing after the contact links and stay visible with reduced motion", async ({ page }) => {
  await page.goto("/");
  const study = page.locator(".hero__study");
  await expect(study.locator("button, select")).toHaveCount(0);
  await expect(study.locator(".hero__study-item p")).toContainText(["Certificate", "Diploma", "Bachelor of ICT"]);
  await expect(study.locator(".hero__study-item time")).toHaveText(["2021", "2022", "2025"]);
  await expect(study.locator(".hero__study-item time").first()).toHaveAttribute("datetime", "2021");
  await expect(study.locator(".hero__study-item h2")).toHaveText([
    "Information Technology Essentials", "Web Development & Design", "Software Development",
  ]);
  await page.evaluate(() => document.fonts.ready);
  for (const [width, theme] of [[1366, "light"], [768, "light"], [320, "dark"]]) {
    if (theme === "dark") await page.locator("[data-theme-toggle]").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await resizeHero(page, width, 844);
    const layout = await study.evaluate(section => {
      const grid = section.querySelector(".hero__study-grid").getBoundingClientRect();
      const labels = section.querySelectorAll(".hero__study-item :is(p, h2)");
      return {
        above: grid.top - document.querySelector("#connect").getBoundingClientRect().bottom,
        below: document.querySelector("#work").getBoundingClientRect().top - grid.bottom,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        labelsFit: [...labels].every(label => {
          const box = label.getBoundingClientRect();
          return box.width > 0 && box.height > 0 && label.scrollWidth <= label.clientWidth + 1
            && box.left >= grid.left - 1 && box.right <= grid.right + 1
            && box.top >= grid.top - 1 && box.bottom <= grid.bottom + 1;
        }),
      };
    });
    const context = `${width}px in ${theme} mode`;
    expect(layout.above, context).toBeGreaterThan(0);
    expect(Math.abs(layout.above - 2 * layout.below), context).toBeLessThanOrEqual(1);
    expect(layout.overflow, context).toBeLessThanOrEqual(0);
    expect(layout.labelsFit, context).toBe(true);
  }
  await study.scrollIntoViewIfNeeded();
  await expect(study.locator(".hero__study-grid")).toBeVisible();
  expect(await study.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});

for (const [width, direction] of [[1366, "left to right"], [390, "top to bottom"]]) {
  test(`education traces ${direction} once and drops each pin when the line reaches it`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width, height: 420 });
    await page.goto("/");
    const grid = page.locator(".hero__study-grid");
    await expect(grid).not.toBeInViewport();
    const scrollToStudy = () => grid.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
    await scrollToStudy();
    // Freeze the first frame so short segments can be measured without timed sleeps.
    await page.waitForFunction(() => {
      const effects = document.querySelector(".hero__study-grid").getAnimations({ subtree: true });
      if (!effects.length) return false;
      effects.forEach(effect => effect.pause());
      return true;
    });
    const segments = await grid.evaluate((el, vertical) => {
      const start = vertical ? "top" : "left";
      const size = vertical ? "height" : "width";
      return [...el.querySelectorAll("article")].map(item => {
        const part = selector => item.querySelector(selector);
        const animation = selector => part(selector).getAnimations()[0];
        const line = animation(".study-line");
        const { delay, duration, easing } = line.effect.getTiming();
        line.currentTime = delay + duration / 2;
        const half = part(".study-line").getBoundingClientRect();
        const year = animation("time").effect;
        const delays = ["time", ".study-node", ".study-halo", ".study-copy"]
          .map(selector => animation(selector).effect.getTiming().delay);
        line.currentTime = delays[0];
        const tip = part(".study-line").getBoundingClientRect();
        item.getAnimations({ subtree: true }).forEach(effect => effect.finish());
        const full = part(".study-line").getBoundingClientRect();
        const marker = part(".study-node").getBoundingClientRect();
        return {
          delay, duration, easing, delays,
          lineStart: full[start], lineEnd: full[start] + full[size],
          tipAtDrop: tip[start] + tip[size], markerCentre: marker[start] + marker[size] / 2,
          dropDuration: year.getTiming().duration, drop: year.getKeyframes().map(frame => frame.transform),
          drift: half[start] - full[start], progress: half[size] / full[size],
        };
      });
    }, width === 390);
    expect(segments).toHaveLength(3);
    expect(segments[0].lineStart).toBeCloseTo(segments[0].markerCentre, 1);
    expect(segments.at(-1).lineEnd).toBeCloseTo(segments.at(-1).markerCentre, 1);
    for (const [i, segment] of segments.entries()) {
      expect(segment.easing).toBe("linear");
      expect(segment.drift).toBeCloseTo(0);
      expect(segment.progress).toBeCloseTo(0.5);
      if (i) {
        expect(segment.lineStart).toBeCloseTo(segments[i - 1].lineEnd, 1);
        expect(segment.delay).toBeCloseTo(segments[i - 1].delay + segments[i - 1].duration);
      }
      expect(segment.tipAtDrop).toBeCloseTo(segment.markerCentre, 1);
      expect(segment.delays).toEqual([0, 140, 195, 240].map(offset => segment.delays[0] + offset));
      expect(segment.dropDuration).toBe(630);
      const axis = width === 390 ? "X" : "Y";
      expect(segment.drop).toEqual([...[-32, 5, -2].map(px => `translate${axis}(${px}px)`), "none"]);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(grid).not.toBeInViewport();
    await scrollToStudy();
    await expect(grid).toBeInViewport();
    expect(await grid.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  });
}

test("old preview links keep the final intro and education pins", async ({ page }) => {
  await page.goto("/?preview=intro&intro=1&study=2");
  await expect(page.locator(".hero__intro")).toHaveText(heroIntro);
  await expect(page.locator("#hero-intro, .intro-picker, .study-picker")).toHaveCount(0);
  await expect(page.locator(".hero__study time").first()).toHaveCSS("background-color", "rgb(247, 181, 38)");
});

test("the header leaves 16px above and below the controls and 8px at the sides", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 390, 1440]) {
    await resizeHero(page, width, 844);
    const header = await page.locator(".site-header").boundingBox();
    const logo = await page.locator(".site-header .logo img").boundingBox();
    const toggle = await page.locator("[data-theme-toggle]").boundingBox();
    const last = width < 800 ? await page.locator(".quick-links__toggle-dots").boundingBox() : toggle;
    const border = 1;
    expect(logo.x - header.x - border).toBeCloseTo(8, 0);
    expect(header.x + header.width - last.x - last.width - border).toBeCloseTo(8, 0);
    for (const item of [logo, toggle]) {
      expect(item.y - header.y - border).toBeCloseTo(16, 0);
      expect(header.y + header.height - item.y - item.height - border).toBeCloseTo(16, 0);
    }
  }
});

async function expectHeroCopy(page, { left, right, top, bottom }) {
  const rows = await page.locator(".hero__title > span").evaluateAll(items => items.map(item => {
    const range = document.createRange();
    range.selectNodeContents(item);
    const lines = new Set(Array.from(range.getClientRects(), rect => Math.round(rect.top))).size;
    return { display: getComputedStyle(item).display, lines, y: item.getBoundingClientRect().top };
  }));
  expect(rows).toHaveLength(heroRoles.length);
  for (const row of rows) expect(row).toMatchObject({ display: "block", lines: 1 });
  expect(rows[1].y).toBeGreaterThan(rows[0].y);

  for (const selector of [".hero__content .eyebrow--availability", ".hero__title", ".hero__intro"]) {
    const item = page.locator(selector);
    const box = await item.boundingBox();
    expect(box.x, selector).toBeGreaterThanOrEqual(left);
    expect(box.x + box.width, selector).toBeLessThanOrEqual(right);
    expect(box.y, selector).toBeGreaterThanOrEqual(top);
    expect(await item.evaluate(el => el.scrollWidth <= el.clientWidth), selector).toBe(true);
    top = box.y + box.height;
  }
  expect(top).toBeLessThan(bottom);
}

test("the hero fits and matches the solid header in both themes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const artwork = page.locator("svg.hero__art");
  await expect(artwork).toBeVisible();
  await expect(page.locator(".hero__name")).toBeVisible();
  await expect(page.locator(".site-header")).toHaveCSS("background-image", "none");
  for (const theme of ["light", "dark"]) {
    if (theme === "dark") await page.locator("[data-theme-toggle]").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    const background = theme === "light" ? "rgb(248, 245, 238)" : "rgb(25, 26, 23)";
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", theme === "light" ? "#f8f5ee" : "#191a17");
    for (const logo of await page.locator(".logo img").all()) {
      await expect(logo).toHaveCSS("filter", theme === "light" ? "none" : "brightness(0) invert(1)");
    }
    for (const selector of ["body", ".hero", ".site-header"]) {
      await expect(page.locator(selector)).toHaveCSS("background-color", background);
      await expect(page.locator(selector)).toHaveCSS("background-image", "none");
    }
    for (const selector of [".site-header", ".hero__side-rail", ".github-activity__panel", ".codex-activity__panel"]) {
      await expect(page.locator(selector)).toHaveCSS("box-shadow", "none");
      await expect(page.locator(selector)).toHaveCSS("backdrop-filter", "none");
    }
    await expect(page.locator(".hero__model, .hero__dock-item")).toHaveCount(0);
    for (const [width, height] of [[1920, 1080], [1920, 844], [1440, 844], [1366, 768], [1024, 844], [801, 660]]) {
      await resizeHero(page, width, height);
      const mark = await artwork.boundingBox();
      for (const [button, part] of [["power", "tower"], ["moogle", "plush"]]) {
        const hit = await page.locator(".hero__" + button).boundingBox();
        const target = await artwork.locator(`[data-part="${part}"]`).boundingBox();
        expect(hit.x + hit.width / 2).toBeCloseTo(target.x + target.width / 2, 0);
        expect(hit.y + hit.height / 2).toBeCloseTo(target.y + target.height / 2, 0);
      }
      const content = await page.locator(".hero__content").boundingBox();
      expect(mark.x).toBeCloseTo(content.x + content.width / 2, 0);
      await expect(page.locator(".hero__controls")).toHaveCount(0);
      const header = await page.locator(".site-header").boundingBox();
      const study = await page.locator(".hero__study").boundingBox();
      // The qualifications can continue below the fold, but the JW must fit.
      expect(mark.y + mark.height).toBeLessThan(height);
      expect(content.y + content.height).toBeLessThan(height);
      const frame = await page.locator(".page-frame").boundingBox();
      const innerRight = frame.x + frame.width - 1; // Exclude the 1px border.
      expect(innerRight - (mark.x + mark.width)).toBeCloseTo(8, 0);
      expect(mark.y).toBeGreaterThan(header.y + header.height);
      expect(mark.y + mark.height).toBeLessThan(study.y);
      await expectHeroCopy(page, { left: content.x, right: mark.x, top: header.y + header.height, bottom: study.y });
    }
  }
});

async function expectPcOff(art) {
  for (const part of ["power-light", "acer", "wallpaper", "veil", "login"]) {
    await expect(art.locator(`[data-part="${part}"]`)).toHaveCSS("opacity", "0");
  }
}

async function expectSoundLogin(art) {
  await expect(art.locator('[data-part="acer"]')).toHaveCSS("opacity", "0");
  for (const part of ["power-light", "wallpaper", "veil", "login"]) {
    await expect(art.locator(`[data-part="${part}"]`)).toHaveCSS("opacity", "1");
  }
  await expect(art.locator('[data-part="login"] text')).toHaveText(["J", "Jamie", "Sign in"]);
}

test("the JW stays Ivory even on old palette links", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const url of ["/", "/?palette=4"]) {
    await page.goto(url);
    const art = page.locator("svg.hero__art");
    await expect(art).toBeVisible();
    await expect(page.locator(".palette-picker, #jw-colours")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /JW colours/ })).toHaveCount(0);
    await expect(art.locator('#plate polygon:not([fill^="url"])').first()).toHaveCSS("fill", "rgb(255, 254, 249)");
    await expect(art.locator("#plate stop").first()).toHaveCSS("stop-color", "rgb(226, 225, 222)");
    await expect(art.locator('[data-part="pad"] rect')).toHaveCSS("fill", "rgb(197, 197, 195)");
    const lights = art.locator('[data-part="power-light"] circle');
    await expect(lights).toHaveCount(2);
    for (const light of await lights.all()) await expect(light).toHaveCSS("fill", "rgb(250, 188, 28)");
    await expect(art.locator('[data-part="chair"] ellipse').first()).toHaveCSS("fill", "rgb(142, 143, 144)");
  }
});

test("hover hints follow the Moogle and tower without switching theme or PC power", async ({ page }) => {
  await page.goto("/");
  const art = page.locator("svg.hero__art");
  async function expectHint(active) {
    for (const name of ["moogle", "power"]) {
      const hint = art.locator(`[data-hint="${name}"]`);
      if (name === active) {
        await expect.poll(() => hint.evaluate(el => Number(getComputedStyle(el).opacity))).toBeGreaterThan(0);
      } else {
        await expect(hint).toHaveCSS("opacity", "0");
      }
    }
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expectPcOff(art);
  }
  await expectHint();
  await page.locator(".hero__moogle").hover();
  await expectHint("moogle");
  await page.locator(".hero__power").hover();
  await expectHint("power");
  await page.mouse.move(0, 0);
  await expectHint();
});

test("the Moogle glow and header toggle share the saved theme independently of PC power", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?moogle=11");
  const art = page.locator("svg.hero__art");
  const figure = art.locator('[data-part="moogle"]');
  const glow = art.locator('[data-part="glow"]');
  const button = page.getByRole("button", { name: "Moogle glow and dark mode", exact: true });
  const header = page.locator("[data-theme-toggle]");
  async function expectTheme(theme) {
    const dark = theme === "dark";
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(header).toHaveAttribute("aria-pressed", String(dark));
    await expect(button).toHaveAttribute("aria-pressed", String(dark));
    await expect(glow).toHaveCSS("opacity", dark ? "1" : "0");
  }
  await expect(page.locator(".moogle-picker, #hero-moogle")).toHaveCount(0);
  await expect(figure).toBeVisible();
  await expectTheme("light");

  await button.scrollIntoViewIfNeeded();
  const box = await figure.boundingBox();
  const monitor = await art.locator('[data-part="monitor"]').boundingBox();
  expect(box.x + box.width).toBeLessThan(monitor.x);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expectTheme("dark");
  await expectPcOff(art);
  await page.reload();
  await expectTheme("dark");

  await page.getByRole("button", { name: "Turn on the PC" }).click();
  await header.click();
  await expectTheme("light");
  await button.press("Space");
  await expectTheme("dark");
  await expectSoundLogin(art);
});

test("reduced motion and old screen links keep the single Form workstation off", async ({ page }) => {
  for (const url of ["/", "/?concept=1&view=empty&motion=3&screen=7&setup=9&light=5"]) {
    await page.goto(url);
    const image = page.locator(".hero__stage > img.hero__mark");
    await expect(image).toHaveAttribute("src", /^assets\/jw-desks\/03-pc\.svg(?:\?|$)/);
    await expect(image).toHaveAttribute("alt", /office chair.*curved ultrawide monitor.*on the J of a single JW logo/i);
    await expect(page.locator(".hero__controls, .hero__motion, .lamp-rig, .light-picker, [data-lamp-pull]")).toHaveCount(0);
    await expect(page.locator(".desk-picker, .screen-picker, #screen-viewer, .screen-expand")).toHaveCount(0);
    await expect(page.locator(".hero__stage")).toHaveClass(/is-ready/);
    const art = page.locator("svg.hero__art");
    await expect(art).toHaveAttribute("role", "img");
    await expect(art).toHaveAccessibleName(await image.getAttribute("alt"));
    await expect(art).toBeVisible();
    await expect(image).toBeHidden();
    await expectPcOff(art);
  }
});

test("the theme toggle has a flat light blue sky, yellow sun and ivory moon", async ({ page }) => {
  await page.goto("/");
  const toggle = page.locator("[data-theme-toggle]");
  const orb = toggle.locator(".orb > circle");
  const sky = await toggle.evaluate(button => {
    const style = getComputedStyle(button, "::before");
    return { colour: style.backgroundColor, image: style.backgroundImage };
  });
  expect(sky).toEqual({ colour: "rgb(13, 189, 246)", image: "none" });
  await expect(orb).toHaveCSS("fill", "rgb(250, 188, 28)");
  await toggle.click();
  await expect(orb).toHaveCSS("fill", "rgb(255, 253, 242)");
  await toggle.click();
  await expect(orb).toHaveCSS("fill", "rgb(250, 188, 28)");
});

test("the standalone Sound artwork also starts with the monitor and tower off", async ({ page }) => {
  await page.goto("/");
  await page.goto(await page.locator(".hero__mark").evaluate(image => image.src));
  const art = page.locator("svg").first();
  await expect(page.locator("svg > title")).toHaveText("JW · Form · Sound");
  await expectPcOff(art);
  await expect(art.locator('[data-part="chrome"], [data-part="desktop"], [data-part="github"], #flat-preview')).toHaveCount(0);
});

test("old chair links keep the default chair grounded without a mat or chair controls", async ({ page }) => {
  await page.goto("/?chair=5");
  await expect(page.locator(".chair-picker, .hero__chair")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /previous chair|next chair/i })).toHaveCount(0);

  // Inspect the final image in its own coordinate system, independent of Assembly timing.
  await page.goto(await page.locator(".hero__mark").evaluate(image => image.src));
  const chair = page.locator('[data-part="chair"]');
  await expect(chair).toBeVisible();
  await expect(page.locator('[data-part="mat"]')).toHaveCount(0);
  await expect(chair.locator('path[d="M-6 -62Q1 -65 8 -61L24 -52"]')).toHaveCount(0); // Old seat highlight.
  const { height, bottom } = await chair.evaluate(element => {
    const seat = element.getBBox();
    return { height: seat.height, bottom: seat.y + seat.height };
  });
  expect(height).toBeGreaterThan(85);
  expect(height).toBeLessThan(150);
  // The lowest caster still touches the original floor in SVG coordinates.
  expect(Math.abs(bottom - 433.79)).toBeLessThan(1);
});

test("legacy motion links use Cascade and work links skip the assembly", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const now = Date.now();
  await page.clock.install({ time: now });
  await page.clock.pauseAt(now + 60_000);
  await page.goto("/?intro=4&eclipse=5&screen=20&motion=5&lettering=3", { waitUntil: "domcontentloaded" });
  const stage = page.locator(".hero__stage");
  await expect(stage.locator("svg.hero__art.hero__motion")).toBeVisible();
  await expect(page.locator(".eclipse-motion, .eclipse-picker, .motion-picker, .hero [data-replay]")).toHaveCount(0);
  await expect(page.locator(".hero__intro")).toHaveText(heroIntro);
  await expect(page.getByRole("combobox", { name: "Introduction" })).toHaveCount(0);
  await expect(stage.locator('[data-part="mat"]')).toHaveCount(0);
  await expect(stage.locator('[data-part="chair"]')).toHaveCount(1);
  const faces = stage.locator('[data-part="lower"] [data-face]');
  await expect(faces).toHaveCount(3);
  await expect(stage.locator('[data-part="upper"], [data-part="leg"], [data-part="top"]')).toHaveCount(0);
  const equipment = await stage.locator('[data-part="studio"] > [data-part]').evaluateAll(
    parts => parts.map(part => part.dataset.part).sort(),
  );
  expect(equipment).toEqual(["keys", "monitor", "tower"]);
  const monitor = stage.locator('[data-part="monitor"]');
  await page.clock.fastForward(20); // Establish the animation's first frame.
  const poses = () => faces.evaluateAll(strokes => strokes.map(stroke => getComputedStyle(stroke.parentNode).transform));
  await seekTurn(page, 0);
  const initial = await poses();
  // Cascade rotates the right stroke, then the middle, then the J.
  for (let count = 1; count <= 3; count++) {
    await page.clock.fastForward(count === 1 ? 420 : 210);
    await seekTurn(page, 420 + (count - 1) * 210);
    const current = await poses();
    expect(current.map((pose, i) => pose !== initial[i])).toEqual([true, count >= 2, count === 3]);
  }
  await expect(monitor).toHaveCSS("opacity", "0");
  await page.clock.fastForward(1810);
  await expect(monitor).toHaveCSS("opacity", "1");
  await page.clock.fastForward(500);
  // The keyboard must still sit in the J's projected plane at handoff.
  const keyboard = stage.locator('[data-part="keys"] rect').first();
  const placement = await keyboard.evaluate(el => {
    const matrix = el.ownerSVGElement.getScreenCTM().inverse().multiply(el.getScreenCTM());
    return [matrix.b, matrix.e, matrix.f];
  });
  expect(placement[0]).toBeCloseTo(1 / Math.sqrt(3), 3);
  expect(placement[1]).toBeCloseTo(181, 1);
  expect(placement[2]).toBeCloseTo(294.68, 1);
  await page.clock.fastForward(100);
  await expect(stage.locator("svg.hero__motion")).toHaveCount(0);
  await expect(stage.locator("svg.hero__art")).toBeVisible();
  await page.clock.fastForward(5500); // Waiting past the old automatic boot must leave the PC off.
  await expectPcOff(stage);
  await expect(stage.locator("img.hero__mark")).toBeHidden();
  await expect(stage.locator("img.hero__mark")).toHaveAttribute("src", /^assets\/jw-desks\/03-pc\.svg(?:\?[^#]*)?$/);

  await page.goto("/?intro=2#work");
  await expect(stage).toHaveClass(/is-ready/);
  await expect(page.locator(".hero__intro strong")).toHaveCSS("opacity", "1");
  await expect(stage.locator("svg.hero__motion")).toHaveCount(0);
  await expect(stage.locator("svg.hero__art")).toBeVisible();
  await expect(stage.getByRole("button", { name: "Turn on the PC" })).toBeEnabled();
  await expectPcOff(stage);
});

test("the tower boots from Acer to Jamie and can shut down or restart at any point", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const now = Date.now();
  await page.clock.install({ time: now });
  await page.clock.pauseAt(now + 60_000);
  await page.goto("/");
  const art = page.locator("svg.hero__art");
  const screen = art.locator('[data-part="screen"]');
  await expect(screen.locator("..")).toHaveAttribute("clip-path", "url(#jw-ultrawide)");
  const layer = name => screen.locator(`[data-part="${name}"]`);
  const opacity = name => layer(name).evaluate(el => Number(el.getAttribute("opacity")));
  await expect(page.locator(".hero__power")).toBeHidden();
  await page.clock.fastForward(20);
  await page.clock.fastForward(2260);
  await expect(art).toHaveClass(/hero__motion/);
  await expectPcOff(art);
  const power = page.locator(".hero__power");
  await expect(power).toHaveAccessibleName("Turn on the PC");
  await expect(layer("wallpaper").locator("image")).not.toHaveAttribute("href");
  const wallpaper = page.waitForResponse(response => response.url().endsWith("/jw-desks/sound.webp"));
  await power.press("Enter");
  expect((await wallpaper).ok()).toBe(true);
  await expect(power).toHaveAccessibleName("Turn off the PC");
  await expect(art.locator('[data-part="power-light"]')).toHaveCSS("opacity", "1");
  await page.clock.fastForward(20);
  let elapsed = 0;
  async function advanceTo(ms) {
    await page.clock.fastForward(ms - elapsed);
    elapsed = ms;
  }

  await advanceTo(300);
  expect(await opacity("acer")).toBe(1);
  await expect(layer("acer")).toHaveCSS("filter", "none");
  expect(await opacity("wallpaper")).toBe(0);
  expect(await opacity("login")).toBe(0);
  const pose = await layer("spinner").getAttribute("transform");
  await advanceTo(900);
  await expect(layer("spinner")).not.toHaveAttribute("transform", pose);
  await advanceTo(1330);
  await expect(art).not.toHaveClass(/hero__motion/);
  expect(await opacity("acer")).toBe(0);
  expect(await opacity("wallpaper")).toBe(0);
  await advanceTo(1570);
  expect(await opacity("wallpaper")).toBeGreaterThan(0);
  expect(await opacity("wallpaper")).toBeLessThan(1);
  const size = await layer("wallpaper").boundingBox();
  await advanceTo(1880);
  expect(await opacity("login")).toBeGreaterThan(0);
  expect(await opacity("login")).toBeLessThan(1);
  await advanceTo(2200);
  expect(await layer("wallpaper").boundingBox()).toEqual(size);
  await expectSoundLogin(art);
  for (const part of ["wallpaper", "login"]) await expect(layer(part)).toHaveCSS("filter", "none");
  for (const part of ["desktop", "password", "launcher", "chrome", "github"]) await expect(layer(part)).toHaveCount(0);
  const tower = await art.locator('[data-part="tower"]').boundingBox();
  await page.mouse.click(tower.x + tower.width / 2, tower.y + tower.height / 2);
  await expectPcOff(art);
  await expect(power).toHaveAccessibleName("Turn on the PC");

  // Interrupt the second boot and wait past its deadline to catch stale frames.
  await power.press("Enter");
  await page.clock.fastForward(20);
  await page.clock.fastForward(300);
  expect(await opacity("acer")).toBe(1);
  expect(await opacity("login")).toBe(0);
  await power.press("Space");
  await expectPcOff(art);
  await page.clock.fastForward(3000);
  await expectPcOff(art);
  await expect(power).toHaveAccessibleName("Turn on the PC");
  await power.press("Enter");
  await page.clock.fastForward(20);
  await page.clock.fastForward(2200);
  await expectSoundLogin(art);
  await expect(power).toHaveAccessibleName("Turn off the PC");
  await expect(page.locator(".hero__motion, .hero__github")).toHaveCount(0);
});

test("the hero stacks the JW, availability, roles and introduction on phones and tablets", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".hero__name")).toBeVisible();
  await expect(page.locator("svg.hero__art")).toBeVisible();
  for (const [width, height] of [[320, 568], [390, 844], [393, 852], [430, 932], [600, 1024], [768, 1024], [1024, 1200], [844, 390], [800, 600]]) {
    await resizeHero(page, width, height);
    if (width <= 600 && height > width) {
      const gaps = await page.locator(".page-frame").evaluate(frame => {
        const bounds = frame.getBoundingClientRect();
        const style = getComputedStyle(frame);
        const mark = document.querySelector("svg.hero__art").getBoundingClientRect();
        return {
          left: mark.left - bounds.left - parseFloat(style.borderLeftWidth),
          right: bounds.right - mark.right - parseFloat(style.borderRightWidth),
        };
      });
      expect(gaps.left, `left JW gap at ${width}px`).toBeCloseTo(8, 2);
      expect(gaps.right, `right JW gap at ${width}px`).toBeCloseTo(8, 2);
    }
    const header = await page.locator(".site-header").boundingBox();
    const study = await page.locator(".hero__study").boundingBox();
    const mark = await page.locator("svg.hero__art").boundingBox();
    expect(mark.x).toBeGreaterThanOrEqual(0);
    expect(mark.x + mark.width).toBeLessThanOrEqual(width);
    expect(mark.y).toBeGreaterThanOrEqual(header.y + header.height);
    await expectHeroCopy(page, { left: 0, right: width, top: mark.y + mark.height, bottom: study.y });
  }
});

test("the JW keeps its static 74% disc and 80% ring across themes and screen sizes", async ({ page }) => {
  await page.goto("/?layout=5");
  await expect(page.locator(".hero__controls")).toHaveCount(0);
  const stage = page.locator(".hero__stage");
  const waves = stage.locator("svg.hero__waves");
  await expect(waves).toHaveAttribute("aria-hidden", "true");
  const accents = await page.locator('[aria-label="Timeline accents"]').getAttribute("data-colours");
  const [yellow, orange, , blue, cyan] = accents.split(" ");
  const fills = await waves.locator("rect, path").evaluateAll(shapes =>
    shapes.map(shape => shape.getAttribute("fill").toUpperCase()));
  expect(fills).toEqual([yellow, orange, blue, cyan]);
  for (const theme of ["light", "dark"]) {
    if (theme === "dark") await page.locator("[data-theme-toggle]").click();
    for (const [width, height] of [[390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
      await resizeHero(page, width, height);
      await expect(stage.locator("svg.hero__art")).toBeVisible();
      const circles = await stage.evaluate(element => {
        const markWidth = element.querySelector("svg.hero__art").getBoundingClientRect().width;
        const disc = getComputedStyle(element.querySelector(".hero__waves"));
        const ring = getComputedStyle(element, "::after");
        return [disc, ring].map(style => {
          return {
            width: parseFloat(style.width) / markWidth,
            height: parseFloat(style.height) / markWidth,
            boxSizing: style.boxSizing,
            radius: style.borderRadius,
            animation: style.animationName,
            visible: style.display !== "none" && style.visibility === "visible" && Number(style.opacity) > 0
              && (style === disc || (style.content !== "none" && style.borderTopColor !== "rgba(0, 0, 0, 0)"
                && parseFloat(style.borderTopWidth) > 0)),
          };
        });
      });
      for (const [index, ratio] of [0.74, 0.8].entries()) {
        const circle = circles[index];
        expect(circle, `${theme} at ${width}px`).toMatchObject({
          visible: true, animation: "none", boxSizing: "border-box", radius: "50%",
        });
        expect(circle.width).toBeCloseTo(ratio, 3);
        expect(circle.height).toBeCloseTo(ratio, 3);
      }
    }
  }
});

test("only the tower toggles the PC on mobile and reduced motion skips boot", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const now = Date.now();
  await page.clock.install({ time: now });
  await page.clock.pauseAt(now + 60_000);
  await page.goto("/?screen=10");
  const art = page.locator("svg.hero__art");
  await expect(art).toBeVisible();
  await expect(page.getByRole("button", { name: "Turn on the PC" })).toBeVisible();
  const clickPart = async part => {
    const box = await art.locator(`[data-part="${part}"]`).boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  };
  for (const viewport of [{ width: 844, height: 390 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const monitor = await art.locator('[data-part="monitor"]').boundingBox();
    const power = await page.locator(".hero__power").boundingBox();
    expect(power.y).toBeGreaterThan(monitor.y + monitor.height);
    await clickPart("monitor");
    await expectPcOff(art);
  }
  await clickPart("tower");
  await expectSoundLogin(art);
  await expect(page.getByRole("button", { name: "Turn off the PC" })).toBeEnabled();
  await expect(page.locator(".hero__motion")).toHaveCount(0);
  await clickPart("tower");
  await expectPcOff(art);
  await expect(page.getByRole("button", { name: "Turn on the PC" })).toBeEnabled();
  await clickPart("tower");
  await expectSoundLogin(art);
});

test("mobile quick links support keyboard dismissal without page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const toggle = page.locator("[data-quick-links-toggle]");
  await page.getByRole("button", { name: "Open portfolio links" }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  const widths = await page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(widths.scroll).toBe(widths.client);
});

test("crawl files are publicly reachable from the local build", async ({ request }) => {
  const [robots, sitemap, caseStudy, actionPlan, reviewCv, favicon, adaptiveFavicon, lightFavicon, darkFavicon, touchIcon] = await Promise.all([
    request.get("/robots.txt"),
    request.get("/sitemap.xml"),
    request.get("/projects/bewriteback/"),
    request.get("/action-plan/"),
    request.get("/assets/Jamie-Wilson-CV-v2.pdf"),
    request.get("/favicon.ico"),
    request.get("/assets/favicons/jw.svg"),
    request.get("/assets/favicons/favicon-light.png"),
    request.get("/assets/favicons/favicon-dark.png"),
    request.get("/assets/favicons/apple-touch-icon.png"),
  ]);

  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain("Sitemap: https://dottereldesign.github.io/portfolio/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain("projects/bewriteback/");
  expect(caseStudy.ok()).toBeTruthy();
  expect(actionPlan.ok()).toBeTruthy();
  expect(reviewCv.ok()).toBeTruthy();
  expect(reviewCv.headers()["content-type"]).toContain("application/pdf");
  expect(favicon.ok()).toBeTruthy();
  expect(adaptiveFavicon.ok()).toBeTruthy();
  expect(adaptiveFavicon.headers()["content-type"]).toContain("image/svg+xml");
  for (const png of [lightFavicon, darkFavicon, touchIcon]) {
    expect(png.ok()).toBeTruthy();
    expect(png.headers()["content-type"]).toContain("image/png");
  }
});

test("action plan is static and organised", async ({ page }) => {
  await page.goto("/action-plan/");
  await expect(page).toHaveURL(/\/action-plan\/$/);
  await expect(page).toHaveTitle("Portfolio Action Plan | Jamie Wilson");
  await expect(page.getByRole("heading", { level: 1, name: "Portfolio & job-search action plan" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Start here" })).toBeVisible();
  await expect(page.locator('input[type="checkbox"]')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,follow");
});

test("action plan remains readable without mobile overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/action-plan/");

  const widths = await page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));

  expect(widths.scroll).toBe(widths.client);
  await expect(page.getByRole("heading", { level: 2, name: "Start here" })).toBeVisible();
  await expect(page.getByText("Jade Software", { exact: true })).toBeVisible();
});

test("Jamie Wilson mark is active and logo options shows three responsive 3x3 studies", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".site-header .logo img")).toHaveAttribute("src", /^assets\/jamie-wilson-mark\.svg(?:\?v=.+)?$/);
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"][sizes="any"]')).toHaveAttribute("href", "assets/favicons/jw.svg");
  await page.goto("/logo-options/");

  await expect(page).toHaveURL(/\/logo-options\/$/);
  await expect(page).toHaveTitle("Logo Options | Jamie Wilson");
  await expect(page.getByRole("heading", { level: 1, name: /Twenty-seven ways to sign the work/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Nine new directions" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Nine variations of 02" })).toBeVisible();
  const sheets = page.locator(".concept-sheet img");
  await expect(sheets).toHaveCount(3);
  await expect(page.locator(".concept-sheet__numbers span")).toHaveCount(27);
  for (let index = 0; index < 3; index += 1) {
    const sheet = sheets.nth(index);
    await sheet.scrollIntoViewIfNeeded();
    await expect(sheet).toBeVisible();
    await expect.poll(() => sheet.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  const widths = await page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(widths.scroll).toBe(widths.client);
  await expect(page.locator(".concept-sheet img").first()).toBeVisible();
});

for (const route of ["/", "/projects/bewriteback/", "/action-plan/", "/logo-options/"]) {
  test(`@accessibility ${route} has no serious WCAG regressions`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const seriousViolations = results.violations.filter(({ impact }) => ["critical", "serious"].includes(impact));

    expect(seriousViolations, JSON.stringify(seriousViolations, null, 2)).toEqual([]);
  });
}
