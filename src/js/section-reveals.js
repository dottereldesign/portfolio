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

async function revealGrid(grid, id, load) {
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
    return Promise.allSettled(effects.map(effect => effect.finished)).then(() => {
      reduced.removeEventListener("change", finish);
      grid.removeEventListener("focusin", finish);
      performance.mark(`jw:${id}:end`);
    });
  } catch (error) {
    console.warn("Showing static " + id, error);
  } finally {
    grid.classList.add("is-ready");
  }
}

function revealContacts() {
  const stage = document.querySelector(".hero__stage");
  const show = () => contacts.classList.add("is-ready");
  if (!stage || reduced.matches || !contacts.animate || !("IntersectionObserver" in window)
      || (location.hash && location.hash !== "#top")
      || document.documentElement.classList.contains("static-desk")) return show();

  // Only cards already in view wait for the chair. A quick scroll can beat the intro.
  let inView = false;
  let waitForChair = true;
  const chair = new MutationObserver(check);
  const visibility = new IntersectionObserver(entries => {
    // The thread draws through the centre of each card.
    for (const entry of entries) {
      inView = entry.intersectionRatio >= .5;
      if (!inView) waitForChair = false;
    }
    check();
  }, { threshold: .5 });

  function stopWatching() {
    chair.disconnect();
    visibility.disconnect();
  }
  function skip() {
    stopWatching();
    show();
  }
  contacts.addEventListener("focusin", skip, { once: true });
  const thread = import("./contact-cards.js?v=scroll").catch(error => {
    console.warn("Showing static contacts", error);
    skip();
  });
  function check() {
    const ready = stage.classList.contains("is-ready");
    if (ready && !stage.classList.contains("has-art")) return skip();
    if (!inView) return;
    if (waitForChair) {
      if (!ready) return;
      if (stage.classList.contains("is-playing") && !stage.classList.contains("contacts-ready")) return;
    }
    stopWatching();
    revealGrid(contacts, "contacts", () => thread);
  }
  chair.observe(stage, { attributes: true, attributeFilter: ["class"] });
  visibility.observe(contacts);
  check();
}
if (contacts) revealContacts();

// Keep the work heading behind its own scroll point, even on tall screens.
function afterScroll(fraction, limit, hashes, reveal) {
  const events = ["scroll", "resize", "hashchange"];
  let distance;
  function check(event) {
    if (!event || event.type === "resize") {
      distance = Math.min(limit, innerHeight * fraction, document.documentElement.scrollHeight - innerHeight);
    }
    if (window.scrollY < distance && !hashes.includes(location.hash)) return;
    for (const type of events) window.removeEventListener(type, check);
    reveal();
  }
  for (const type of events) window.addEventListener(type, check, { passive: true });
  check();
}

const work = document.querySelector("#work");
const workHashes = ["#work", "#first-draft"];
work?.addEventListener("focusin", showWork, { once: true });

// Education still waits for a scroll, even if all the pins fit on screen.
// Restored positions, section links and pages with no scroll range also work.
const triggers = ["scroll", "pageshow", "resize", "hashchange"];
function watchSections() {
  if (window.scrollY <= 0 && !["#education", "#connect", ...workHashes].includes(location.hash)
      && document.documentElement.scrollHeight > window.innerHeight) return;
  triggers.forEach(type => window.removeEventListener(type, watchSections));
  const study = document.querySelector(".hero__study-grid");
  whenVisible(study, () => revealGrid(study, "study", () => import("./milestones.js?v=pin-endpoints")), "0px", .15);
  afterScroll(.4, 400, workHashes, showWork);
  whenVisible(document.querySelector("[data-github-calendar]"), () => import("./github-activity.js?v=activity-3"));
  whenVisible(document.querySelector("[data-codex-calendar]"), () => import("./codex-activity.js?v=activity-3"));
}
triggers.forEach(type => window.addEventListener(type, watchSections, { passive: true }));
// pageshow handles scroll restoration. Avoid forcing layout during module setup.
if (document.readyState === "complete") watchSections();

function loadProjectImage(image) {
  image.onload = image.onerror = () => {
    image.hidden = false;
    image.onload = image.onerror = null;
  };
  image.src = image.dataset.src;
  image.removeAttribute("data-src");
}

// Keep wording controls local unless the URL explicitly requests a preview.
function wordingPicker(param, selector, load) {
  if (new URLSearchParams(location.search).has(param)) load();
  else if (["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
    whenVisible(document.querySelector(selector), load, "0px 0px 80px");
  }
}

function showWork() {
  if (!work || work.classList.contains("is-ready")) return;
  work.classList.add("is-ready");

  // Even on a tall screen, leave work previews out of the initial JW assembly.
  wordingPicker("work", ".work-heading", () => import("./work-intro-preview.js"));
  wordingPicker("draft", "#first-draft", () => import("./first-draft-preview.js?v=shared-picker"));

  const projectImages = work.querySelectorAll(".project-grid img[data-src]");
  if (!("IntersectionObserver" in window)) return projectImages.forEach(loadProjectImage);
  const previews = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      previews.unobserve(entry.target);
      loadProjectImage(entry.target.querySelector("img[data-src]"));
    }
  }, { rootMargin: "450px 0px 120px" });

  projectImages.forEach(image => previews.observe(image.parentElement));
}
