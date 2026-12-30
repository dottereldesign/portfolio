const motion = matchMedia("(prefers-reduced-motion: reduce)");
const scenes = {
  road: { file: "pass-3.svg?v=drum", alt: "A yellow enclosed-cab roller compacting the road beside a concrete kerb" },
  timetable: { file: "timetable.svg?v=week-colours", alt: "A weekly planner filled with classes and support shifts" },
};

function mountScene(figure) {
  const scene = figure.dataset.scene;
  const { file, alt } = scenes[scene];
  const replay = figure.querySelector(".story__replay");
  const image = new Image(342, 308);
  image.draggable = false;
  image.alt = alt;
  replay.append(image);

  let observer;
  function play() {
    observer?.disconnect();
    replay.hidden = false;
    replay.disabled = motion.matches;
    // Separate cache keys keep Chromium from resuming the animation in still mode.
    const pose = motion.matches ? scene + "-still" : scene;
    image.src = `assets/story/${file}-${pose}#${pose}`;
  }

  replay.addEventListener("click", play);
  motion.addEventListener("change", play);
  if (motion.matches || !("IntersectionObserver" in window)) return play();

  // Wait until enough of the illustration is in view to see the entrance.
  const threshold = Math.min(0.4, window.innerHeight / (2 * figure.offsetHeight));
  observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= threshold) play();
  }, { threshold });
  observer.observe(figure);
}

const study = document.querySelector("#capstone-art");
const query = new URLSearchParams(location.search);
const preview = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)
  || query.has("art") || query.has("capstone");

async function mountCapstone() {
  const { capstone, capstoneOriginal } = await import("./story-options.js?v=app-layers");
  const image = new Image(342, 250);
  image.decoding = "async";
  study.querySelector(".story__still").append(image);
  function display([, alt, file]) {
    image.alt = alt;
    image.src = file + "?v=planner-layers";
  }
  if (!preview) return display(capstoneOriginal);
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
    hash: study.id, param: "capstone", versions: capstone, render,
  });
  compare.addEventListener("click", () => {
    const showOriginal = compare.getAttribute("aria-pressed") !== "true";
    compare.setAttribute("aria-pressed", String(showOriginal));
    display(showOriginal ? capstoneOriginal : selected);
  });
}

// Reserve the controls before scrolling to a shared preview link.
if (preview) study.classList.add("is-preview");

// Only load the selected illustration when its chapter comes into view.
const figures = document.querySelectorAll(".story [data-scene], #capstone-art");
function mount(figure) {
  if (figure === study) mountCapstone();
  else mountScene(figure);
}
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      mount(target);
    }
  });
  figures.forEach(figure => observer.observe(figure));
} else {
  figures.forEach(mount);
}
