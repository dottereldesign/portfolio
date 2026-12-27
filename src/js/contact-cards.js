export function animateGrid(grid) {
  const ease = "cubic-bezier(.2,.78,.22,1)";
  const line = "inset(calc(50% - 1px) 0 calc(50% - 1px) 0)";
  const duration = 640;
  const draw = 0.25;
  const effects = [];

  // Each tile starts drawing as the previous tile's line reaches its right edge.
  [...grid.children].forEach((card, index) => {
    const delay = index * duration * draw;
    effects.push(card.animate([
      { clipPath: "inset(calc(50% - 1px) 100% calc(50% - 1px) 0)" },
      { clipPath: line, offset: draw },
      { clipPath: line, offset: 0.4, easing: ease },
      { clipPath: "inset(0)" },
    ], { duration, delay, fill: "backwards" }));
    effects.push(card.querySelector("span").animate({
      opacity: [0, 1], transform: ["translateY(12px)", "none"],
    }, { duration: 350, delay: delay + 315, easing: ease, fill: "backwards" }));
    effects.push(card.querySelector(".contact-card__arrow").animate({
      opacity: [0, 1], transform: ["scale(.3)", "none"],
    }, { duration: 360, delay: delay + 415, easing: "cubic-bezier(.22,1.35,.36,1)", fill: "backwards" }));
  });
  return effects;
}
