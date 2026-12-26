const step = 360;
const ease = "cubic-bezier(.2,.78,.22,1)";
const spring = "cubic-bezier(.26,1.5,.46,1)";
const arrive = from => [
  { opacity: 0, transform: from },
  { opacity: 1, transform: "none" },
];

export function setupMilestones(study) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const grid = study.querySelector(".hero__study-grid");
  if (motion.matches || !grid.animate || !("IntersectionObserver" in window)) return;

  const onLoad = window.scrollY < 10 && grid.getBoundingClientRect().top < innerHeight;
  grid.style.visibility = "hidden";
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    grid.style.visibility = "";
    trace(grid, onLoad && window.scrollY < 10 ? 520 : 0);
  }, { threshold: 0.15 });
  observer.observe(grid);

  motion.addEventListener("change", () => {
    observer.disconnect();
    grid.style.visibility = "";
    for (const animation of grid.getAnimations({ subtree: true })) animation.cancel();
  }, { once: true });
}

function trace(grid, wait) {
  const items = grid.querySelectorAll(".hero__study-item");
  const vertical = items[0].offsetTop !== items[1].offsetTop;
  const axis = vertical ? "Y" : "X";
  const across = vertical ? "X" : "Y";

  function animate(target, frames, duration, delay, easing = ease) {
    target.animate(frames, { duration, delay: wait + delay, easing, fill: "backwards" });
  }

  items.forEach((item, i) => {
    // Each pin appears when the line reaches its centre. The stacked line
    // starts at the first pin and ends at the last, leaving two half segments.
    const at = (vertical ? i : i + 0.5) * step;
    const start = Math.max(0, at - step / 2);
    const end = vertical && i === items.length - 1 ? at : at + step / 2;
    animate(item.querySelector(".study-line"), {
      transform: [`scale${axis}(0)`, "none"],
    }, end - start, start, "linear");
    animate(item.querySelector(".study-node"), arrive("scale(.05)"), 400, at, spring);
    animate(item.querySelector("time"), arrive(`translate${across}(8px)`), 420, at);
    animate(item.querySelector(".study-copy"), arrive(`translate${across}(14px)`), 520, at + 70);
  });
}
