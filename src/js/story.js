const motion = matchMedia("(prefers-reduced-motion: reduce)");
const replay = document.querySelector(".story__road-replay");
const figure = replay.closest("figure");

function mountRoad() {
  const image = new Image(342, 308);
  image.draggable = false;
  image.alt = "A yellow enclosed-cab roller compacting the road beside a concrete kerb";
  replay.append(image);

  let observer;
  function play() {
    observer?.disconnect();
    replay.hidden = false;
    replay.disabled = motion.matches;
    // Separate cache keys keep Chromium from resuming the animation in still mode.
    const pose = motion.matches ? "road-still" : "road";
    image.src = `assets/story/pass-3.svg?v=drum-${pose}#${pose}`;
  }

  replay.addEventListener("click", play);
  motion.addEventListener("change", play);
  if (motion.matches || !("IntersectionObserver" in window)) return play();

  // Wait until enough of the platform is in view to see the entrance.
  const threshold = Math.min(0.4, window.innerHeight / (2 * figure.offsetHeight));
  observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= threshold) play();
  }, { threshold });
  observer.observe(figure);
}

const studies = document.querySelectorAll(".story__art");
const query = new URLSearchParams(location.search);
const preview = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)
  || ["art", "timetable", "capstone"].some(key => query.has(key));

async function mountStudy(study) {
  const param = study.dataset.art;
  const options = await import("./story-options.js?v=planner-layers");
  const original = options[param + "Original"];
  const image = new Image(342, 250);
  image.decoding = "async";
  study.querySelector(".story__still").append(image);
  function display([, alt, file]) {
    image.alt = alt;
    image.src = file + "?v=planner-layers";
  }
  if (!preview) return display(original);
  const compare = study.querySelector(".story__original");
  let selected;
  function render(version) {
    selected = version;
    compare.setAttribute("aria-pressed", "false");
    display(selected);
  }
  const { setupCopyPicker } = await import("./copy-picker.js");
  setupCopyPicker({
    picker: study.querySelector("figcaption"),
    hash: study.id, param, versions: options[param], render,
  });
  compare.addEventListener("click", () => {
    const showOriginal = compare.getAttribute("aria-pressed") !== "true";
    compare.setAttribute("aria-pressed", String(showOriginal));
    display(showOriginal ? original : selected);
  });
}

// Reserve the controls before scrolling to a shared preview link.
if (preview) studies.forEach(study => study.classList.add("is-preview"));

// Only load the selected illustration when its chapter comes into view.
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target === figure) mountRoad();
      else mountStudy(target);
    }
  });
  observer.observe(figure);
  studies.forEach(study => observer.observe(study));
} else {
  mountRoad();
  studies.forEach(mountStudy);
}
