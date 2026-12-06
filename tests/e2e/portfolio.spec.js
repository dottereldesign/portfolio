import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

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
  await expect(page.getByRole("heading", { level: 1, name: "Jamie Wilson" })).toBeVisible();
  await expect(page.locator(".capabilities__lede").first()).toContainText("Christchurch-based web developer");

  await expect(page.locator(".project-card")).toHaveCount(9);
  await expect(page.getByRole("link", { name: /bewriteback/i })).toHaveCount(0);
});

test("Design preview cycles through three animations in both directions", async ({ page }) => {
  await page.goto("/");
  const preview = page.locator("[data-design-preview]");
  const next = preview.getByRole("button", { name: "Next Design animation" });
  const previous = preview.getByRole("button", { name: "Previous Design animation" });
  const scene = preview.locator("[data-design-scene]:visible");
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const name of ["Colour fan", "Responsive layout", "Pen tool"]) {
      await next.click();
      await expect(scene).toHaveAttribute("data-design-scene", name);
      await expect(preview.locator("[aria-live]")).toContainText(name);
    }
    await previous.focus();
    await page.keyboard.press("Enter");
    await expect(scene).toHaveAttribute("data-design-scene", "Responsive layout");
    await expect(scene.locator(".design-window")).toHaveCSS("animation-name", "none");
    await next.click();
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(scene.locator(".design-curve")).toHaveCSS("animation-name", "design-draw");
  await next.click();
  await expect(scene.locator("i").first()).toHaveCSS("animation-name", "design-fan");
  await next.click();
  await expect(scene.locator(".design-window")).toHaveCSS("animation-name", "design-resize");
});

test("selected work lands below the header and the desktop rail stays connected", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.getByRole("link", { name: "View selected work" }).click();
    await expect(page).toHaveURL(/#work$/);
    const header = page.locator(".site-header");
    await expect(header).toHaveClass(/site-header--docked/);
    const headerBottom = () => header.evaluate((el) => el.getBoundingClientRect().bottom);
    const eyebrow = page.locator("#work .work-heading .eyebrow");
    await expect.poll(async () => (await eyebrow.boundingBox()).y - await headerBottom()).toBeGreaterThan(8);
    expect((await eyebrow.boundingBox()).y).toBeLessThan(150);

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

test("the toolkit carousel reveals in sequence and keeps looping on hover", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");

  const toolkit = page.locator("#toolkit");
  await toolkit.scrollIntoViewIfNeeded();
  await expect(toolkit).toHaveClass(/toolkit-carousel--revealed/);
  await expect(toolkit.locator(".toolkit-carousel__item:not([aria-hidden='true'])")).toHaveCount(25);
  await expect(toolkit.locator(".toolkit-carousel__item[aria-hidden='true']")).toHaveCount(25);
  const toolkitImages = toolkit.locator(".toolkit-carousel__item:not([aria-hidden='true']) img");
  await expect(toolkitImages).toHaveCount(18);
  await expect.poll(() => toolkitImages.evaluateAll((images) => images.every((image) => (
    image.complete && image.naturalWidth > 0 && image.currentSrc.startsWith(window.location.origin)
  )))).toBe(true);
  await expect(toolkit.locator('.toolkit-carousel__item[aria-label="Figma"]:not([aria-hidden])')).toHaveCount(1);
  await expect(toolkit.locator(".toolkit-carousel__item > span:not(.toolkit-carousel__icon)")).toHaveCount(0);
  await expect(toolkit.getByRole("button")).toHaveCount(0);
  await expect(page.locator("#cv")).toHaveCount(0);
  const placement = await toolkit.evaluate((element) => ({
    followsHero: Boolean(document.querySelector(".hero").compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING),
    precedesCapabilities: Boolean(element.compareDocumentPosition(document.querySelector(".capabilities")) & Node.DOCUMENT_POSITION_FOLLOWING),
    previousElement: element.previousElementSibling?.className,
  }));
  expect(placement).toEqual({ followsHero: true, precedesCapabilities: true, previousElement: "hero" });

  const entranceMotion = await toolkit.locator(".toolkit-carousel__item:not([aria-hidden='true'])").evaluateAll((items) => items.slice(0, 2).map((item) => {
    const style = getComputedStyle(item);
    return { animationName: style.animationName, delay: Number.parseFloat(style.animationDelay) };
  }));
  expect(entranceMotion[0].animationName).toBe("toolkit-item-reveal");
  expect(entranceMotion[1].delay).toBeGreaterThan(entranceMotion[0].delay);
  await expect(toolkit).toHaveCSS("border-bottom-width", "0px");
  await expect(toolkit.locator(".toolkit-carousel__icon").first()).toHaveCSS("border-top-width", "0px");

  const viewport = toolkit.locator("[data-toolkit-viewport]");
  const movePointerOutsideToolkit = async () => {
    const [box, pageSize] = await Promise.all([toolkit.boundingBox(), page.viewportSize()]);
    if (!box || !pageSize) throw new Error("Toolkit geometry is unavailable");

    const corners = [
      { x: 1, y: 1 },
      { x: pageSize.width - 1, y: 1 },
      { x: 1, y: pageSize.height - 1 },
      { x: pageSize.width - 1, y: pageSize.height - 1 },
    ];
    const point = corners.find(({ x, y }) => (
      x < box.x || x > box.x + box.width || y < box.y || y > box.y + box.height
    ));

    if (!point) throw new Error("No pointer position outside the toolkit was found");
    await page.mouse.move(point.x, point.y);
  };

  await movePointerOutsideToolkit();
  const track = toolkit.locator("[data-toolkit-track]");
  const motionEngine = await track.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      animationName: style.animationName,
      duration: Number.parseFloat(style.animationDuration),
      willChange: style.willChange,
    };
  });
  expect(motionEngine.animationName).toBe("toolkit-carousel-loop");
  expect(motionEngine.duration).toBeGreaterThan(30);
  expect(motionEngine.willChange).toContain("transform");

  const getTrackOffset = () => track.evaluate((element) => {
    const transform = getComputedStyle(element).transform;
    if (transform === "none") return 0;
    const values = transform.slice(transform.indexOf("(") + 1, -1).split(",").map(Number);
    return transform.startsWith("matrix3d") ? values[12] : values[4];
  });
  await expect.poll(getTrackOffset).toBeLessThan(-3);
  expect(await viewport.evaluate((element) => element.scrollLeft)).toBe(0);

  await toolkit.hover();
  const hoveredPosition = await getTrackOffset();
  await page.waitForTimeout(350);
  const positionAfterHover = await getTrackOffset();
  expect(positionAfterHover).toBeLessThan(hoveredPosition - 3);
  expect(await track.evaluate((element) => getComputedStyle(element).animationPlayState)).toBe("running");

  await movePointerOutsideToolkit();
  await expect.poll(getTrackOffset).toBeLessThan(positionAfterHover - 3);
  await expect(page.getByRole("link", { name: "Current CV", exact: true })).toHaveAttribute("href", "assets/Jamie-Wilson-CV.pdf");
  await expect(page.getByRole("link", { name: /cv #2/i })).toHaveAttribute("href", "assets/Jamie-Wilson-CV-v2.pdf");
});

test("the toolkit carousel surface follows the selected theme", async ({ page }) => {
  await page.goto("/");
  const toolkit = page.locator("#toolkit");
  await toolkit.scrollIntoViewIfNeeded();

  const palette = () => toolkit.evaluate((element) => ({
    border: getComputedStyle(element.querySelector(".toolkit-carousel__icon")).borderTopWidth,
    surface: getComputedStyle(element).backgroundColor,
    tile: getComputedStyle(element.querySelector(".toolkit-carousel__icon")).backgroundColor,
  }));
  const lightPalette = await palette();
  expect(lightPalette.border).toBe("0px");

  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(async () => JSON.stringify(await palette())).not.toBe(JSON.stringify(lightPalette));
  expect((await palette()).border).toBe("0px");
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

test("the Jamie Wilson scramble animation runs on mobile and tablet", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });

  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const title = page.locator(".hero__title > span");
    await expect(title).toHaveClass(/is-scramble-ready/);
    await expect(title.locator(".scramble-character")).toHaveCount(12);
    await expect(title.locator(".scramble-space")).toHaveCount(1);
  }
});

test("light mode uses a clean hero surface and a distinct contribution scale", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect.poll(
    () => page.locator(".hero").evaluate((hero) => getComputedStyle(hero).backgroundColor),
  ).toBe("rgb(245, 241, 233)");

  const palette = await page.evaluate(() => {
    const hero = document.querySelector(".hero");
    const heroTitle = document.querySelector(".hero__title");
    const heroRole = document.querySelector(".hero__role");
    const panel = document.querySelector(".github-activity__panel");
    const levels = [...document.querySelectorAll(".github-activity__legend i")];
    return {
      heroBackground: getComputedStyle(hero).backgroundImage,
      heroRoleBlend: getComputedStyle(heroRole).mixBlendMode,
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
  expect(palette.heroRoleBlend).toBe("normal");
  expect(new Set(palette.levelColours).size).toBe(5);
  expect(palette.levelColours[0]).not.toBe(palette.panelBackground);
  expect(palette.panelBorder).not.toBe("rgba(0, 0, 0, 0)");
});

test("GitHub contributions prefetch before the visitor reaches the activity panel", async ({ page }) => {
  let contributionRequests = 0;
  const contributions = makeContributionFixture();

  await page.route(
    /github-contributions-api\.jogruber\.de\/v4\/dottereldesign\?y=last$/,
    async (route) => {
      contributionRequests += 1;
      await route.fulfill({
        body: JSON.stringify({ contributions, total: { lastYear: 730 } }),
        contentType: "application/json",
        status: 200,
      });
    },
  );

  await page.goto("/");
  const activity = page.locator("[data-github-activity]");
  const distanceBelowViewport = await activity.evaluate(
    (element) => element.getBoundingClientRect().top - window.innerHeight,
  );
  expect(distanceBelowViewport).toBeGreaterThan(0);
  await expect.poll(() => contributionRequests).toBe(1);

  await activity.scrollIntoViewIfNeeded();
  await expect(activity).toHaveClass(/is-ready/);
  await expect(activity.locator("[data-github-total]")).toHaveText("359 contributions in the last six months");
  await expect(activity.locator("[data-github-calendar]")).toHaveCSS("--week-count", "26");
});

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
  await expect(activity.locator("[data-github-total]")).toHaveText("359 contributions in the last six months");
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem("jw-github-contributions-v1"))?.data?.contributions?.at(-1)?.count
  ))).toBe(4);

  responseMode = "updated";
  await page.reload();
  activity = page.locator("[data-github-activity]");
  await activity.scrollIntoViewIfNeeded();
  await expect(activity.locator("[data-github-total]")).toHaveText("367 contributions in the last six months");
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
  await expect(activity.locator("[data-github-total]")).toHaveText("367 contributions in the last six months");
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

test("Codex activity recreates the supplied six-month card and animates its blue grid", async ({ page }) => {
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
  await expect(codex.locator(".codex-calendar__cell")).toHaveCount(176);
  await expect(codex.locator(".codex-calendar__month")).toHaveCount(7);
  await expect(codex.locator(".codex-calendar__month")).toHaveText(["Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]);
  await expect(codex.locator(".codex-calendar__day")).toHaveText(["Mon", "Wed", "Fri"]);
  await expect(codex.locator('.codex-calendar__cell[data-level="1"]').first()).toHaveCSS("background-color", "rgb(13, 42, 69)");
  await expect(codex.locator('.codex-calendar__cell[data-level="4"]').first()).toHaveCSS("background-color", "rgb(1, 105, 204)");
  await expect(codex.getByText("Jamie", { exact: true })).toBeVisible();
  await expect(codex.getByText("@dotterel", { exact: true })).toBeVisible();
  await expect(codex.getByText("Codex", { exact: true })).toBeVisible();
  await expect(codex.getByText("10.1B", { exact: true })).toBeVisible();
  await expect(codex.getByText("245.9M", { exact: true })).toBeVisible();
  await expect(codex.getByText("6 days", { exact: true })).toBeVisible();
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
  const calendarLayouts = await page.evaluate(() => {
    const readLayout = (calendar, cell) => {
      const calendarStyle = getComputedStyle(calendar);
      const cellStyle = getComputedStyle(cell);
      return {
        borderRadius: cellStyle.borderRadius,
        cellHeight: cellStyle.height,
        cellWidth: cellStyle.width,
        columnGap: calendarStyle.columnGap,
        columns: calendarStyle.gridTemplateColumns,
        rowGap: calendarStyle.rowGap,
        rows: calendarStyle.gridTemplateRows,
      };
    };

    return {
      codex: readLayout(
        document.querySelector("[data-codex-calendar]"),
        document.querySelector(".codex-calendar__cell"),
      ),
      github: readLayout(
        document.querySelector("[data-github-calendar]"),
        document.querySelector(".github-calendar__cell"),
      ),
    };
  });
  expect(calendarLayouts.codex).toEqual(calendarLayouts.github);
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

test("the hero uses one front-facing laptop with a covered webcam and compact dock", async ({ page }) => {
  await page.goto("/");

  const laptop = page.locator(".hero__model--static");
  const artwork = laptop.locator(".hero__static-laptop-art img");
  const dockItems = laptop.locator(".hero__dock-item");

  await expect(laptop).toBeVisible();
  await expect(page.locator("[data-laptop-picker], [data-laptop-option], .hero__laptop-controls")).toHaveCount(0);
  await expect(artwork).toBeVisible();
  await expect(dockItems).toHaveCount(11);
  await expect(page.locator(".hero__model-canvas")).toHaveCount(0);
  await expect(artwork).toHaveJSProperty("complete", true);
  expect(await artwork.evaluate((image) => image.currentSrc)).toMatch(/laptop-portrait-01\.(avif|webp)$/);

  const dockScale = await laptop.locator("[data-laptop-dock]").evaluate((element) => {
    const matrix = new DOMMatrix(getComputedStyle(element).transform);
    return {
      x: Math.hypot(matrix.m11, matrix.m12),
      y: Math.hypot(matrix.m21, matrix.m22),
    };
  });
  expect(dockScale.x).toBeCloseTo(1, 3);
  expect(dockScale.y).toBeCloseTo(1, 3);

  for (const [width, height] of [[1911, 903], [1366, 768], [1024, 768], [768, 1024], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const image = await artwork.boundingBox();
    const header = await page.locator(".site-header").boundingBox();
    const study = await page.locator(".hero__study").boundingBox();
    expect(image.x).toBeGreaterThanOrEqual(0);
    if (width > 800 && width > height) {
      const croppedFraction = (image.x + image.width - width) / image.width;
      expect(croppedFraction).toBeGreaterThan(0.15);
      expect(croppedFraction).toBeLessThan(0.2);
      const dock = await laptop.locator("[data-laptop-dock]").boundingBox();
      expect(dock.x + dock.width).toBeLessThan(width);
      // The opaque laptop occupies the middle 70% of the padded image.
      expect(image.y + image.height * 0.15).toBeGreaterThan(header.y + header.height);
      expect(image.y + image.height * 0.85).toBeLessThan(study.y);
    } else {
      expect(image.x + image.width).toBeLessThanOrEqual(width);
      expect(image.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
      expect(image.y + image.height).toBeLessThanOrEqual(study.y);
    }
  }

  const figma = laptop.locator('.hero__dock-item[data-label="Figma"]');
  const figmaScale = await figma.evaluate((element) => {
    const itemWidth = Number.parseFloat(getComputedStyle(element).width);
    const imageWidth = Number.parseFloat(getComputedStyle(element.querySelector("img")).width);
    return imageWidth / itemWidth;
  });
  expect(figmaScale).toBeCloseTo(0.7, 2);
  await figma.hover();
  expect(await figma.evaluate((element) => getComputedStyle(element).transform)).not.toBe("none");
  await expect.poll(() => figma.evaluate((element) => getComputedStyle(element, "::after").opacity)).toBe("1");

  const heroResources = await page.evaluate(() => performance.getEntriesByType("resource").map(({ name }) => name));
  expect(heroResources.some((name) => /macbook\.glb|laptop-runtime/.test(name))).toBeFalsy();
});

test("display headings protect descenders and body copy has readable leading", async ({ page }) => {
  await page.goto("/");
  const heading = page.locator("#capabilities-title em");
  await heading.scrollIntoViewIfNeeded();

  const typography = await page.evaluate(() => {
    const primaryHeadingLine = document.querySelector("#capabilities-title > span");
    const headingElement = document.querySelector("#capabilities-title em");
    const paragraph = document.querySelector(".capabilities__lede");
    const headingStyle = getComputedStyle(headingElement);
    const paragraphStyle = getComputedStyle(paragraph);
    return {
      primaryLineRatio: primaryHeadingLine.getBoundingClientRect().height / Number.parseFloat(getComputedStyle(primaryHeadingLine).lineHeight),
      accentLineRatio: headingElement.getBoundingClientRect().height / Number.parseFloat(headingStyle.lineHeight),
      headingBoxRatio: headingElement.getBoundingClientRect().height / Number.parseFloat(headingStyle.fontSize),
      paragraphLineRatio: Number.parseFloat(paragraphStyle.lineHeight) / Number.parseFloat(paragraphStyle.fontSize),
      headingWhiteSpace: headingStyle.whiteSpace,
    };
  });

  expect(typography.primaryLineRatio).toBeLessThan(1.2);
  expect(typography.accentLineRatio).toBeLessThan(1.2);
  expect(typography.headingBoxRatio).toBeGreaterThan(1);
  expect(typography.paragraphLineRatio).toBeGreaterThanOrEqual(1.65);
  expect(typography.headingWhiteSpace).toBe("nowrap");
});

test("the South Island location study fills the work-principle panel", async ({ page }) => {
  await page.goto("/");
  const panels = page.locator(".capabilities__intro");
  const studies = page.locator(".location-study");

  await expect(panels).toHaveCount(1);
  await expect(studies).toHaveCount(1);
  await expect(studies.locator(".location-study__marker")).toHaveCount(1);
  await expect(studies.getByText("Christchurch, NZ", { exact: true })).toHaveCount(1);
  await expect(studies.getByText(/43\.5321|172\.6362/)).toHaveCount(0);
  await expect(page.getByText(/How I work \/ 0\d/)).toHaveCount(1);
  await expect(studies.first().locator("figcaption")).toHaveCount(0);
  await expect(panels.first()).toHaveCSS("border-top-width", "0px");
  await expect(panels.first()).toHaveCSS("border-bottom-width", "0px");

  const expectedSources = ["south-island-architecture-cutout.webp"];

  for (let index = 0; index < 1; index += 1) {
    const panel = panels.nth(index);
    const image = studies.nth(index).locator("img");
    await panel.scrollIntoViewIfNeeded();
    await expect(panel).toHaveClass(/is-visible/);
    await expect(image).toHaveAttribute("loading", "lazy");
    await expect(image).toHaveAttribute("src", new RegExp(expectedSources[index]));
    await expect.poll(() => image.evaluate((element) => element.complete && element.naturalWidth > 0)).toBe(true);
  }

  const architectureSurface = await studies.first().evaluate((element) => ({
    background: getComputedStyle(element).backgroundColor,
    overlay: getComputedStyle(element, "::after").backgroundImage,
  }));
  expect(architectureSurface.background).toBe("rgba(0, 0, 0, 0)");
  expect(architectureSurface.overlay).toBe("none");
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

test("the toolkit remains tidy without mobile overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#toolkit").scrollIntoViewIfNeeded();

  const widths = await page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));

  expect(widths.scroll).toBe(widths.client);
  const viewport = page.locator("#toolkit [data-toolkit-viewport]");
  const carouselWidths = await viewport.evaluate((element) => ({ client: element.clientWidth, scroll: element.scrollWidth }));
  expect(carouselWidths.scroll).toBeGreaterThan(carouselWidths.client);
  const reducedMotionState = await page.locator("#toolkit [data-toolkit-track]").evaluate((element) => {
    const style = getComputedStyle(element);
    return { animationName: style.animationName, transform: style.transform, willChange: style.willChange };
  });
  expect(reducedMotionState).toEqual({ animationName: "none", transform: "none", willChange: "auto" });
  await expect(page.locator("#toolkit .toolkit-carousel__item").first()).toBeVisible();
});

test("crawl files are publicly reachable from the local build", async ({ request }) => {
  const [robots, sitemap, caseStudy, actionPlan, reviewCv, favicon, lightFavicon, darkFavicon] = await Promise.all([
    request.get("/robots.txt"),
    request.get("/sitemap.xml"),
    request.get("/projects/bewriteback/"),
    request.get("/action-plan/"),
    request.get("/assets/Jamie-Wilson-CV-v2.pdf"),
    request.get("/favicon.ico"),
    request.get("/assets/favicons/favicon-light.png"),
    request.get("/assets/favicons/favicon-dark.png"),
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
  expect(lightFavicon.ok()).toBeTruthy();
  expect(darkFavicon.ok()).toBeTruthy();
  expect(lightFavicon.headers()["content-type"]).toContain("image/png");
  expect(darkFavicon.headers()["content-type"]).toContain("image/png");
});

test("action plan is static, organised and linked from the footer", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /action plan/i }).click();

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

test("Jamie Wilson mark is active and the footer links to three responsive 3x3 studies", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".site-header .logo img")).toHaveAttribute("src", "assets/jamie-wilson-mark.svg");
  await expect(page.locator('link[rel="icon"][media="(prefers-color-scheme: dark)"]')).toHaveAttribute("href", "assets/favicons/favicon-dark.png");
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "assets/favicons/apple-touch-icon.png");
  await page.getByRole("link", { name: /logo options/i }).click();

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
