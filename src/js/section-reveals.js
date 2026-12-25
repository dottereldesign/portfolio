const study = document.querySelector("[data-study-reveal]");

if (study) {
  const bounds = study.getBoundingClientRect();
  const visibleHeight = Math.max(0, Math.min(window.innerHeight, bounds.bottom) - Math.max(0, bounds.top));
  const isVisibleOnLoad = window.scrollY < 10 && visibleHeight >= bounds.height * 0.25;

  if (isVisibleOnLoad) study.classList.add("hero__study--initial-reveal");
  study.classList.add("hero__study--reveal-ready");

  const revealStudy = () => study.classList.add("is-visible");

  if ("IntersectionObserver" in window) {
    const studyVisibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      revealStudy();
      studyVisibility.disconnect();
    }, { threshold: 0.2, rootMargin: "0px 0px -4% 0px" });

    window.requestAnimationFrame(() => studyVisibility.observe(study));
  } else {
    revealStudy();
  }
}

const workSection = document.querySelector("#work[data-section-reveal]");

if (workSection) {
  const workHeading = workSection.querySelector(".work-heading");

  workSection.classList.add("work--reveal-ready");

  if ("IntersectionObserver" in window) {
    const revealWorkHeading = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      workSection.classList.add("is-visible");
      revealWorkHeading.disconnect();
    }, { threshold: 0.3, rootMargin: "0px 0px -8% 0px" });

    if (workHeading) revealWorkHeading.observe(workHeading);
  } else {
    workSection.classList.add("is-visible");
  }
}

function whenVisible(element, reveal, rootMargin = "0px") {
  if (!element) return;
  if (!("IntersectionObserver" in window)) return reveal();
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    reveal();
  }, { rootMargin });
  observer.observe(element);
}

// The Codex heading and totals are already in the HTML. Keep their original
// entrance even if a tall viewport shows the top of the card before scrolling.
const codex = document.querySelector("[data-codex-activity]");
whenVisible(codex, () => codex.classList.add("is-reveal-active"), "0px 0px -12% 0px");

// Wait for actual scrolling, then load each grid independently at the viewport
// edge. A restored scroll position and pages too short to scroll also qualify.
const triggers = ["scroll", "pageshow", "resize"];
function watchCalendars() {
  if (window.scrollY <= 0 && document.documentElement.scrollHeight > window.innerHeight) return;
  triggers.forEach(type => window.removeEventListener(type, watchCalendars));
  whenVisible(document.querySelector("[data-github-calendar]"), () => import("./github-activity.js?v=perf-2"));
  whenVisible(document.querySelector("[data-codex-calendar]"), () => import("./codex-activity.js?v=perf-2"));
}
triggers.forEach(type => window.addEventListener(type, watchCalendars, { passive: true }));
if (window.scrollY > 0 || document.readyState === "complete") watchCalendars();

// Observe the fixed-ratio frames so loading a screenshot never shifts its card.
const projectImages = document.querySelectorAll(".project-card__visual img[data-src]");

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
  }, { rootMargin: "450px 0px" });

  projectImages.forEach(image => previews.observe(image.parentElement));
} else {
  projectImages.forEach(loadProjectImage);
}
