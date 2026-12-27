const ribbon = document.querySelector("#connect nav");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function thread(grid) {
  const ease = "cubic-bezier(.2,.78,.22,1)";
  const line = "inset(calc(50% - 1px) 0 calc(50% - 1px) 0)";
  const duration = 640;
  const draw = 0.25;

  // Each tile starts drawing as the previous tile's line reaches its right edge.
  [...grid.children].forEach((card, index) => {
    const delay = index * duration * draw;
    card.animate([
      { clipPath: "inset(calc(50% - 1px) 100% calc(50% - 1px) 0)" },
      { clipPath: line, offset: draw },
      { clipPath: line, offset: 0.4, easing: ease },
      { clipPath: "inset(0)" },
    ], { duration, delay, fill: "backwards" });
    card.querySelector("span").animate({
      opacity: [0, 1], transform: ["translateY(12px)", "none"],
    }, { duration: 350, delay: delay + 315, easing: ease, fill: "backwards" });
    card.querySelector(".contact-card__arrow").animate({
      opacity: [0, 1], transform: ["scale(.3)", "none"],
    }, { duration: 360, delay: delay + 415, easing: "cubic-bezier(.22,1.35,.36,1)", fill: "backwards" });
  });
}

if (ribbon?.animate && "IntersectionObserver" in window && !reduced.matches && !ribbon.matches(":focus-within")) {
  const observer = new IntersectionObserver(entries => {
    if (!ribbon.classList.contains("is-pending") || !entries.some(entry => entry.intersectionRatio >= 0.25)) return;
    observer.disconnect();
    ribbon.classList.remove("is-pending");
    thread(ribbon);
  }, { threshold: 0.25 });

  // Keep links immediately accessible when tabbing or switching to reduced motion.
  function showLinks() {
    observer.disconnect();
    ribbon.classList.remove("is-pending");
    for (const animation of ribbon.getAnimations({ subtree: true })) animation.cancel();
  }

  ribbon.classList.add("is-pending");
  ribbon.addEventListener("focusin", showLinks, { once: true });
  reduced.addEventListener("change", showLinks, { once: true });
  observer.observe(ribbon);
}
