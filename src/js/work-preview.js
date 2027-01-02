import { setupCopyPicker } from "./copy-picker.js";

const page = document.documentElement;
const work = document.querySelector("#work");
const controls = work.querySelector(".work-preview");
const shelf = work.querySelector(".project-shelf");
const prints = Array.from(work.querySelectorAll("#work-prints defs > g"), g => "#" + g.id);
const artwork = Array.from(work.querySelectorAll(".project-pattern use"), use => ({
  use,
  start: prints.indexOf(use.getAttribute("href")),
}));

// If the reader is halfway through a long layout, keep the closest project in
// view when the next layout is shorter, or moves it into a horizontal reel.
function projectInView() {
  if (controls.hidden || work.getBoundingClientRect().top >= 0) return;
  const top = controls.getBoundingClientRect().bottom;
  const crop = work.querySelector(".project-grid").getBoundingClientRect();
  let closest;
  let distance = Infinity;
  for (const project of work.querySelectorAll(".featured-product, .project-card")) {
    const box = project.getBoundingClientRect();
    if (box.bottom <= top || box.top >= innerHeight || box.right <= crop.left || box.left >= crop.right) continue;
    const dx = (box.left + box.right - crop.left - crop.right) / 2;
    const dy = (box.top + box.bottom - top - innerHeight) / 2;
    const score = Math.hypot(dx, dy);
    if (score < distance) {
      distance = score;
      closest = project;
    }
  }
  return closest;
}

function setupDesignPicker(param, names, apply) {
  const picker = controls.querySelector(`[data-picker="${param}"]`);
  const label = picker.querySelector("label");
  setupCopyPicker({
    picker, param, hash: "work",
    versions: names.map((name, index) => [name, index]),
    render([name, index]) {
      const project = param === "layout" && projectInView();
      page.dataset[param] = String(index + 1);
      label.dataset.current = String(index + 1).padStart(2, "0") + " " + name;
      if (project) project.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      apply(index);
    },
  });
}

setupDesignPicker("cards", [
  "Studio", "Bleed", "Lift", "Silver", "Laptop", "Angle", "Poster", "Pair", "Float", "Window",
], index => {
  for (const { use, start } of artwork) {
    use.setAttribute("href", prints[(start + index) % prints.length]);
  }
});

// Keep all six links in the same tab order, even in the horizontal reel.
const paging = document.createElement("div");
paging.className = "project-paging";
paging.setAttribute("role", "group");
paging.setAttribute("aria-label", "Browse project reel");
const [prev, next] = [-1, 1].map(step => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = step < 0 ? "←" : "→";
  button.setAttribute("aria-label", step < 0 ? "Previous project" : "Next project");
  button.addEventListener("click", () => {
    const stride = shelf.children[1].offsetLeft - shelf.children[0].offsetLeft;
    const position = Math.round(shelf.scrollLeft / stride) + step;
    shelf.scrollTo({
      left: position * stride,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  });
  paging.append(button);
  return button;
});
shelf.before(paging);
function updateReel() {
  if (page.dataset.layout !== "8") return;
  prev.disabled = shelf.scrollLeft <= 1;
  next.disabled = shelf.scrollLeft + shelf.clientWidth >= shelf.scrollWidth - 1;
}
shelf.addEventListener("scroll", updateReel, { passive: true });
if ("ResizeObserver" in window) new ResizeObserver(updateReel).observe(shelf);

setupDesignPicker("layout", [
  "Classic", "Spread", "Offset", "Index", "Mosaic", "Sidebar", "Story", "Reel", "Steps", "Prints",
], updateReel);
controls.hidden = false;
