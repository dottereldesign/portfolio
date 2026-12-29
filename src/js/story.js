const illustrations = {
  pass: [
    "An excavator lifting its bucket beside a new kerb on Lewis Pass",
    "A tip truck unloading rock on a mountain road",
    "A roller compacting the road beside a concrete kerb",
  ],
  reefton: [
    "An open computer tower, screwdriver and flashcards",
    "A motel room set up for studying",
    "An exploded view of a processor, its pins and the socket on a motherboard",
  ],
  diploma: [
    "Two trophies for best project and highest grades",
    "A clock, shift calendar and support worker’s lanyard",
    "Two award ribbons beside a laptop",
  ],
  degree: [
    "A graduation cap, books and a rolled degree",
    "A mobile prototype taking shape",
    "A team pass and a letter from Hail",
  ],
  web: [
    "A school website on a desktop monitor",
    "A support headset and a laptop running a code editor",
    "A school coming to life inside a browser",
  ],
  studio: [
    "A digital audio workstation with a piano keyboard and speakers",
    "A CRM board with contacts moving between columns",
    "Brand sketches, a swatch fan and a pencil",
  ],
};

const template = document.querySelector("#story-illustration");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const figures = document.querySelectorAll(".story figure[data-scene]");

function mountRoad(figure) {
  const rollers = [
    { name: "Single drum", view: "road" },
    { name: "Enclosed cab", view: "road-cab" },
    { name: "Tandem", view: "road-tandem" },
  ];
  const road = figure.querySelector(".story__road");
  const replay = figure.querySelector(".story__road-replay");
  const image = template.content.querySelector("img").cloneNode();
  const { scene, illustration } = figure.dataset;
  const src = `assets/story/${scene}-${illustration}.svg`;
  image.alt = illustrations[scene][illustration - 1];
  replay.append(image);

  const picker = template.content.querySelector("figcaption").cloneNode(true);
  const [previous, next] = picker.querySelectorAll("button");
  const label = picker.querySelector("span");
  previous.setAttribute("aria-label", "Previous roller");
  next.setAttribute("aria-label", "Next roller");

  let index = 0;
  let observer;
  function show(step = 0) {
    observer?.disconnect();
    replay.hidden = false;
    replay.disabled = motion.matches;
    index = (index + step + rollers.length) % rollers.length;
    const { name, view } = rollers[index];
    if (step || !label.textContent) label.textContent = `0${index + 1} / ${name}`;
    if (!picker.isConnected) figure.append(picker);
    // Give each pose a distinct cache key. Chromium can resume the first SVG's
    // animation when only the fragment changes, even on a still preview.
    const pose = view + (step || motion.matches ? "-still" : "");
    image.src = `${src}?v=rollers-${pose}#${pose}`;
  }

  const play = () => show();
  previous.addEventListener("click", () => show(-1));
  next.addEventListener("click", () => show(1));
  replay.addEventListener("click", play);
  motion.addEventListener("change", play);
  if (motion.matches || !("IntersectionObserver" in window)) return play();

  // Wait until enough of the platform is in view to see the entrance.
  const threshold = Math.min(0.4, window.innerHeight / (2 * road.offsetHeight));
  observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= threshold) play();
  }, { threshold });
  observer.observe(road);
}

function mountIllustration(figure) {
  if (figure.dataset.illustration) return mountRoad(figure);
  const scene = figure.dataset.scene;
  const options = illustrations[scene];
  let index = 0;
  figure.append(template.content.cloneNode(true));
  const image = figure.querySelector("img");
  const count = figure.querySelector("span");

  function show(step = 0) {
    index = (index + step + options.length) % options.length;
    image.alt = options[index];
    // Some browsers don't pass the page's motion preference to SVG images.
    image.src = `assets/story/${scene}-${index + 1}.svg${motion.matches ? "#still" : ""}`;
    if (count) count.textContent = `0${index + 1} / 0${options.length}`;
  }

  show();
  motion.addEventListener("change", () => show());

  const chapter = figure.closest("li").querySelector("h3").textContent;
  figure.setAttribute("aria-label", chapter);
  const [previous, next] = figure.querySelectorAll("button");
  for (const button of [previous, next]) {
    button.setAttribute("aria-label", button.getAttribute("aria-label") + " for " + chapter);
  }
  previous.addEventListener("click", () => show(-1));
  next.addEventListener("click", () => show(1));

  let start;
  image.addEventListener("pointerdown", event => {
    if (event.isPrimary && event.button === 0) {
      start = event.clientX;
      image.setPointerCapture(event.pointerId);
    }
  });
  image.addEventListener("pointercancel", () => { start = undefined; });
  image.addEventListener("pointerup", event => {
    if (start === undefined || !event.isPrimary) return;
    const distance = event.clientX - start;
    if (Math.abs(distance) > 40) show(distance < 0 ? 1 : -1);
    start = undefined;
  });
}

// Start each short animation when the reader reaches it. Other versions
// are only requested when they choose one.
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      mountIllustration(entry.target);
    }
  });
  figures.forEach(figure => observer.observe(figure));
} else {
  figures.forEach(mountIllustration);
}
