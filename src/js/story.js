const motion = matchMedia("(prefers-reduced-motion: reduce)");
const scenes = {
  road: { file: "pass-3.svg?v=clean-kerb", alt: "A yellow enclosed-cab roller compacting the road beside a concrete kerb" },
  timetable: { file: "timetable.svg?v=d459f88c", alt: "A weekly planner filled with classes and support shifts" },
  capstone: { file: "capstone.svg?v=fa740e45", alt: "A miniature school above a phone showing Newsletters and School events" },
};

function mountScene(figure) {
  const scene = figure.dataset.scene;
  const { file, alt } = scenes[scene];
  const replay = figure.querySelector(".story__replay");
  const image = new Image(342, 308);
  image.draggable = false;
  image.alt = alt;
  replay.append(image);

  // Fetch on first sight, but don't start the SVG clock at the edge of the viewport.
  const source = `assets/story/${file}`;
  const artwork = fetch(source).then(response => response.ok ? response.blob() : null).catch(() => null);
  let observer;
  let objectURL;
  function releaseURL() {
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = null;
  }
  async function play() {
    window.removeEventListener("resize", watchForEntrance);
    observer?.disconnect();
    const blob = await artwork;
    // Reassigning the same src can fire load but keep the finished SVG timeline.
    // Give each play a fresh document, reusing the original download.
    releaseURL();
    if (blob) objectURL = URL.createObjectURL(blob);
    const pose = motion.matches ? scene + "-still" : scene;
    image.src = `${objectURL || source}#${pose}`;
    replay.hidden = false;
    replay.disabled = motion.matches;
  }

  // Keep the original image available if the browser blocks blob images.
  image.addEventListener("error", () => {
    if (!objectURL) return;
    releaseURL();
    image.src = `${source}#${motion.matches ? scene + "-still" : scene}`;
  });
  replay.addEventListener("click", play);
  motion.addEventListener("change", play);
  if (motion.matches || !("IntersectionObserver" in window)) return play();

  // Rotating after the artwork preloads can make the portrait threshold
  // unreachable. Recalculate only while this scene is waiting to play.
  function watchForEntrance() {
    observer?.disconnect();
    const threshold = Math.min(0.75, window.innerHeight / (2 * figure.offsetHeight));
    observer = new IntersectionObserver(([entry], current) => {
      if (current === observer && entry.intersectionRatio >= threshold) play();
    }, { threshold });
    observer.observe(figure);
  }
  window.addEventListener("resize", watchForEntrance);
  watchForEntrance();
}

// Defer image creation until each chapter enters the viewport.
const figures = document.querySelectorAll(".story [data-scene]");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      mountScene(target);
    }
  });
  figures.forEach(figure => observer.observe(figure));
} else {
  figures.forEach(mountScene);
}
