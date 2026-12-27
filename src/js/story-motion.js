const timeline = document.querySelector(".story__timeline");
const preview = document.querySelector(".story__preview");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const stacked = matchMedia("(max-width: 800px)");
const easeOut = "cubic-bezier(.18,.78,.22,1)";

function animate(target, frames, duration, delay = 0, easing = easeOut) {
  target.animate(frames, { duration, delay, easing, fill: "backwards" });
}

function enterChapter({ copy, figure, index }, effect) {
  const enter = (element, transform, delay) => animate(element, [
    { opacity: 0, transform },
    { opacity: 1, transform: "none" },
  ], 740, delay);

  if (effect === "4") {
    // Stagger the heading and paragraphs before the illustration.
    [...copy.children, figure].forEach((item, i) => enter(item, "translateY(1.4rem)", 120 + 105 * i));
    return;
  }

  [copy, figure].forEach((element, i) => {
    const left = !stacked.matches && index % 2 !== i;
    const delay = 120 + i * 110;
    switch (effect) {
      case "1":
        enter(element, "translateY(2.75rem)", delay);
        break;
      case "2":
        enter(element, `translateX(${left ? -12 : 12}%)`, delay);
        break;
      case "3": {
        const transformOrigin = left ? "right center" : "left center";
        animate(element, [
          { opacity: 0, transformOrigin, transform: `perspective(900px) rotateY(${left ? -72 : 72}deg)` },
          { opacity: 1, transformOrigin, transform: "perspective(900px) rotateY(0deg)" },
        ], 880, delay);
        break;
      }
      case "5":
        animate(element, [
          { clipPath: left ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0 0 0)" },
        ], 850, delay, "cubic-bezier(.65,0,.2,1)");
        break;
    }
  });
}

function connect({ line, node, trace, distance }, effect) {
  const start = `translateY(-${distance}px)`;
  const draw = (colour, duration, easing = easeOut) => animate(line, [
    { transform: "scale(3, 0)", background: colour },
    { transform: "scale(3, 1)", background: colour, offset: 0.8 },
    { transform: "scale(1)", background: "var(--line)" },
  ], duration, 0, easing);
  const pop = delay => animate(node, [
    { transform: "scale(0)" },
    { transform: "scale(1.4)", offset: 0.45 },
    { transform: "scale(1)" },
  ], 420, delay, "ease-out");

  switch (effect) {
    case "1":
      draw("#fabc1c", 800, "ease-in-out");
      pop(550);
      break;
    case "2":
      animate(line, [{ opacity: 0 }, { opacity: 1 }], 360);
      animate(trace, [
        { transform: start, background: "#0dbdf6", opacity: 1 },
        { transform: "translateY(0)", background: "#0dbdf6", opacity: 1, offset: 0.58 },
        { transform: "scale(4)", background: "#0dbdf6", opacity: 0 },
      ], 1150, 0, "linear");
      pop(590);
      break;
    case "3":
      // The two ends of the line meet halfway between the nodes.
      animate(line, [
        { clipPath: "polygon(0 0,100% 0,100% 0,0 0,0 100%,100% 100%,100% 100%,0 100%)", transform: "scaleX(3)", background: "#1877f2" },
        { clipPath: "polygon(0 0,100% 0,100% 50%,0 50%,0 50%,100% 50%,100% 100%,0 100%)", transform: "scaleX(3)", background: "#1877f2", offset: 0.75 },
        { transform: "scaleX(1)", background: "var(--line)" },
      ], 900, 0, "ease-in-out");
      animate(node, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], 540);
      break;
    case "4":
      draw("#ff833e", 900, "steps(10)");
      animate(node, [
        { transform: "rotate(-135deg) scale(0)", borderRadius: "0%" },
        { transform: "rotate(-45deg) scale(1.3)", borderRadius: "0%", offset: 0.6 },
        { transform: "rotate(0) scale(1)", borderRadius: "50%" },
      ], 540, 510, "ease-in-out");
      break;
    case "5":
      animate(line, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], 510, 0, "ease-in");
      animate(node, [
        { transform: start, easing: "ease-in" },
        { transform: "translateY(0)", offset: 0.5, easing: "ease-out" },
        { transform: "translateY(-28px)", offset: 0.66, easing: "ease-in" },
        { transform: "translateY(0)", offset: 0.8, easing: "ease-out" },
        { transform: "translateY(-7px)", offset: 0.9, easing: "ease-in" },
        { transform: "translateY(0)" },
      ], 1020, 0, "linear");
      break;
  }
}

function setupTimeline() {
  const chapters = preview.querySelector('[name="chapters"]');
  const lineStyle = preview.querySelector('[name="line"]');
  const parts = Array.from(timeline.children, (row, index) => {
    const marker = document.createElement("span");
    marker.className = "story__marker";
    marker.setAttribute("aria-hidden", "true");
    marker.innerHTML = '<span class="story__line"></span><span class="story__trace"></span><span class="story__node"></span>';
    const [line, trace, node] = marker.children;
    const copy = row.querySelector(".story__copy");
    const figure = row.querySelector("figure");
    return { row, index, marker, line, trace, node, copy, figure };
  });
  const later = parts.slice(1);

  function measure() {
    const positions = parts.map(({ marker }) => marker.getBoundingClientRect().top);
    for (const part of later) {
      part.distance = positions[part.index] - positions[part.index - 1];
      part.line.style.height = part.distance + "px";
    }
  }

  function reveal(part, play) {
    observer.unobserve(part.row);
    part.row.classList.remove("is-pending");
    if (play) {
      enterChapter(part, chapters.value);
      connect(part, lineStyle.value);
    } else {
      part.row.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || !entry.target.classList.contains("is-pending")) continue;
      reveal(later.find(part => part.row === entry.target), true);
    }
  }, { rootMargin: "0px 0px -64px" });
  const sizes = new ResizeObserver(measure);

  function replay() {
    // At the section heading, bring chapter two into view. Further down
    // the page, preview on the chapter the reader is already looking at.
    const top = preview.offsetHeight + document.querySelector(".site-header").offsetHeight;
    const space = innerHeight - top;
    const target = top + space * (stacked.matches ? 0.3 : 0.55);
    const candidates = later.map(part => ({ part, y: part.marker.getBoundingClientRect().top }));
    const { part, y } = candidates.reduce((a, b) => Math.abs(a.y - target) <= Math.abs(b.y - target) ? a : b);
    if (Math.abs(y - target) > space * 0.15) {
      window.scrollBy({ top: y - target, behavior: "instant" });
    }
    // Finish a previous preview before starting a different combination.
    timeline.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    reveal(part, true);
  }

  preview.addEventListener("change", replay);
  preview.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.step) {
      const select = button.parentElement.querySelector("select");
      const length = select.options.length;
      select.selectedIndex = (select.selectedIndex + Number(button.dataset.step) + length) % length;
    }
    replay();
  });

  timeline.addEventListener("focusin", event => {
    const part = later.find(item => item.row.contains(event.target));
    if (part && !reducedMotion.matches) reveal(part, false);
  });

  function updateMotion() {
    const enabled = !reducedMotion.matches;
    preview.hidden = !enabled;
    timeline.classList.toggle("has-motion", enabled);
    if (!enabled) {
      observer.disconnect();
      sizes.disconnect();
      later.forEach(part => reveal(part, false));
      parts.forEach(part => part.marker.remove());
      return;
    }
    for (const { row, marker } of parts) {
      row.append(marker);
      sizes.observe(row);
    }
    // The initial ResizeObserver callback measures all rows after layout.
    for (const { row } of later) {
      row.classList.add("is-pending");
      observer.observe(row);
    }
  }
  reducedMotion.addEventListener("change", updateMotion);
  updateMotion();
}

if (timeline && preview && "IntersectionObserver" in window && "ResizeObserver" in window && Element.prototype.animate) {
  setupTimeline();
}
