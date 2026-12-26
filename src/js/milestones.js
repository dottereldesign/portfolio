const lineStep = 360;
const pinStep = 240;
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
    // The continuous trace spans the full row, or the first to last pin when stacked.
    const centre = (vertical ? i : i + 0.5) * lineStep;
    const start = Math.max(0, centre - lineStep / 2);
    const end = vertical && i === items.length - 1 ? centre : centre + lineStep / 2;
    animate(item.querySelector(".study-line"), {
      transform: [`scale${axis}(0)`, "none"],
    }, end - start, start, "linear");

    // The pins keep their own stagger and bounce independently of the line.
    const at = i * pinStep;
    animate(item.querySelector("time"), [
      { opacity: 0, transform: `translate${across}(-32px)` },
      { opacity: 1, transform: `translate${across}(5px)`, offset: 0.5 },
      { opacity: 1, transform: `translate${across}(-2px)`, offset: 0.77 },
      { opacity: 1, transform: "none" },
    ], 630, at);
    animate(item.querySelector(".study-node"), arrive("scale(.05)"), 400, at + 140, spring);
    animate(item.querySelector(".study-halo"), [
      { opacity: 0, transform: "scale(.5)" },
      { opacity: 1, transform: "scale(1.15)", offset: 0.26 },
      { opacity: 0, transform: "scale(2.5)" },
    ], 620, at + 195);
    animate(item.querySelector(".study-copy"), arrive(`translate${across}(15px)`), 520, at + 240);
  });
}
