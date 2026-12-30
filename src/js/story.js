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
