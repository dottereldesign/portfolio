const section = document.querySelector("#connect");
const picker = section.querySelector(".contact-cards__picker");
const select = picker.querySelector("select");
const grid = section.querySelector("nav");
const initial = new URLSearchParams(location.search).get("cards");

if ([...select.options].some(option => option.value === initial)) {
  select.value = initial;
}
section.dataset.cards = select.value;
picker.hidden = false;

function showStyle() {
  section.dataset.cards = select.value;
  const url = new URL(location.href);
  url.searchParams.set("cards", select.value);
  history.replaceState(history.state, "", url);
}

function step(direction) {
  const count = select.options.length;
  select.selectedIndex = (select.selectedIndex + direction + count) % count;
  showStyle();
}

select.addEventListener("change", showStyle);
for (const button of picker.querySelectorAll("button")) {
  button.addEventListener("click", () => step(Number(button.dataset.step)));
}

// A deliberate horizontal swipe changes the preview. Taps still follow the links.
let start;
function horizontalDistance(touch) {
  const dx = touch.clientX - start.clientX;
  const dy = touch.clientY - start.clientY;
  return Math.abs(dx) > Math.abs(dy) * 2 ? dx : 0;
}
grid.addEventListener("touchstart", event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
grid.addEventListener("touchmove", event => {
  // A browser fling can consume the next tap, even after the card style changes.
  if (start && event.cancelable && Math.abs(horizontalDistance(event.touches[0])) > 8) {
    event.preventDefault();
  }
}, { passive: false });
grid.addEventListener("touchend", event => {
  if (!start) return;
  const dx = horizontalDistance(event.changedTouches[0]);
  start = null;
  if (Math.abs(dx) < 48) return;
  if (event.cancelable) event.preventDefault();
  step(dx < 0 ? 1 : -1);
}, { passive: false });
