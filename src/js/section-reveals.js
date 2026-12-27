function whenVisible(element, reveal, rootMargin = "0px", threshold = 0) {
  if (!element) return;
  if (!("IntersectionObserver" in window)) return reveal();
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || entry.intersectionRatio < threshold) return;
    observer.disconnect();
    reveal();
  }, { rootMargin, threshold });
  observer.observe(element);
}

// The Codex heading and totals can appear before the calendar scrolls into view.
const codex = document.querySelector("[data-codex-activity]");
whenVisible(codex, () => codex.classList.add("is-reveal-active"), "0px 0px -12% 0px");

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const contacts = document.querySelector("#connect nav");
// Tabbing to a link should never have to wait for scrolling or a module.
contacts?.addEventListener("focusin", () => contacts.classList.add("is-ready"), { once: true });

function revealGrid(grid, id, load, threshold) {
  whenVisible(grid, async () => {
    if (grid.classList.contains("is-ready")) return;
    try {
      if (reduced.matches || !grid.animate) return;
      const { animateGrid } = await load();
      if (reduced.matches || grid.classList.contains("is-ready")) return;
      const effects = animateGrid(grid);
      performance.mark(`jw:${id}:start`);
      const finish = () => effects.forEach(effect => effect.cancel());
      reduced.addEventListener("change", finish, { once: true });
      grid.addEventListener("focusin", finish, { once: true });
      Promise.allSettled(effects.map(effect => effect.finished)).then(() => {
        reduced.removeEventListener("change", finish);
        grid.removeEventListener("focusin", finish);
        performance.mark(`jw:${id}:end`);
      });
    } catch (error) {
      console.warn("Showing static " + id, error);
    } finally {
      grid.classList.add("is-ready");
    }
  }, "0px", threshold);
}

// Even if a tall viewport includes both rows, keep them quiet until scrolling.
// Restored positions, section links and pages with no scroll range also work.
const triggers = ["scroll", "pageshow", "resize", "hashchange"];
function watchSections() {
  if (window.scrollY <= 0 && !["#education", "#connect"].includes(location.hash)
      && document.documentElement.scrollHeight > window.innerHeight) return;
  triggers.forEach(type => window.removeEventListener(type, watchSections));
  revealGrid(document.querySelector(".hero__study-grid"), "study", () => import("./milestones.js?v=scroll"), .15);
  revealGrid(contacts, "contacts", () => import("./contact-cards.js?v=scroll"), .25);
  whenVisible(document.querySelector("[data-github-calendar]"), () => import("./github-activity.js?v=activity-3"));
  whenVisible(document.querySelector("[data-codex-calendar]"), () => import("./codex-activity.js?v=activity-3"));
}
triggers.forEach(type => window.addEventListener(type, watchSections, { passive: true }));
// pageshow handles scroll restoration. Avoid forcing layout during module setup.
if (document.readyState === "complete") watchSections();

// The work grid follows the hero. Keep the forward lookahead short enough
// that offscreen images don't compete with the initial artwork.
const projectImages = document.querySelectorAll(".project-grid img[data-src]");

function loadProjectImage(image) {
  image.onload = image.onerror = () => {
    image.hidden = false;
    image.onload = image.onerror = null;
  };
  image.src = image.dataset.src;
  image.removeAttribute("data-src");
}

if ("IntersectionObserver" in window) {
  const previews = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      previews.unobserve(entry.target);
      loadProjectImage(entry.target.querySelector("img[data-src]"));
    }
  }, { rootMargin: "450px 0px 120px" });

  projectImages.forEach(image => previews.observe(image.parentElement));
} else {
  projectImages.forEach(loadProjectImage);
}
