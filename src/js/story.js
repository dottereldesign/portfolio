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
    image.src = `assets/story/pass-3.svg?v=compact-${pose}#${pose}`;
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

// Defer creating the image and measuring the scene until the road comes into view.
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    mountRoad();
  });
  observer.observe(figure);
} else {
  mountRoad();
}
