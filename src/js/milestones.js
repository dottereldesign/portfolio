import { setupStudyPicker } from "./study-picker.js?v=milestones-1";

const ease = "cubic-bezier(.2,.78,.22,1)";
const spring = "cubic-bezier(.26,1.5,.46,1)";
const arrive = (from, to = "none") => [
  { opacity: 0, transform: from },
  { opacity: 1, transform: to },
];

export function setupMilestones(study) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const grid = study.querySelector(".hero__study-grid");
  const items = [...grid.querySelectorAll("article")].map(item => ({
    line: item.querySelector(".study-line"),
    halo: item.querySelector(".study-halo"),
    node: item.querySelector(".study-node"),
    year: item.querySelector("time"),
    copy: item.querySelector(".study-copy"),
  }));
  const signal = grid.querySelector(".study-signal");
  let observer;
  let run = [];

  function finish() {
    observer?.disconnect();
    grid.style.visibility = "";
    run.forEach(animation => animation.cancel());
    run = [];
  }

  function play(wait = 0) {
    finish();
    if (motion.matches || !grid.animate) return;

    // Measure once before the first frame. Vertical distances follow wrapped text.
    const bounds = grid.getBoundingClientRect();
    const points = items.map(({ node }) => {
      const box = node.getBoundingClientRect();
      return { x: box.left - bounds.left + box.width / 2, y: box.top - bounds.top + box.height / 2 };
    });
    const vertical = points[1].y > points[0].y + 1;
    const axis = vertical ? "Y" : "X";
    const across = vertical ? "X" : "Y";
    const style = study.dataset.study;

    function animate(target, frames, duration, delay, easing = ease) {
      run.push(target.animate(frames, { duration, delay: wait + delay, easing, fill: "backwards" }));
    }

    if (style === "3") {
      // Two parabolic hops. The dot meets the next marker at the instant it lands.
      const frames = [];
      for (let n = 0; n <= 40; n++) {
        const i = n < 20 ? 0 : 1;
        const t = n / 20 - i;
        const a = points[i], b = points[i + 1];
        const arc = 4 * t * (1 - t);
        const x = a.x + (b.x - a.x) * t + (vertical ? -arc * 13 : 0);
        const y = a.y + (b.y - a.y) * t + (vertical ? 0 : -arc * 40);
        frames.push({ transform: `translate(${x}px, ${y}px)`, opacity: Math.min(n, 40 - n, 1) });
      }
      animate(signal, frames, 1080, 180, "linear");
    }

    items.forEach(({ line, node, halo, year, copy }, i) => {
      // Mobile stops at the first and last marker. Desktop reaches both frame edges.
      const start = vertical ? [0, 0.5, 1.5][i] : i;
      const length = vertical && i !== 1 ? 0.5 : 1;
      const centre = vertical ? i : i + 0.5;
      const draw = (step, offset = 0) => animate(line, [
        { transformOrigin: "0 0", transform: `scale${axis}(0)` },
        { transformOrigin: "0 0", transform: "none" },
      ], step * length, offset + start * step, "linear");
      const pop = at => animate(node, arrive("scale(.05)"), 400, at, spring);
      const ripple = at => animate(halo, [
        { opacity: 0, transform: "scale(.5)" },
        { opacity: 1, transform: "scale(1.15)", offset: 0.26 },
        { opacity: 0, transform: "scale(2.5)" },
      ], 620, at);
      const label = at => {
        animate(year, arrive(`translate${across}(8px)`), 420, at);
        animate(copy, arrive(`translate${across}(14px)`), 520, at + 70);
      };

      switch (style) {
        case "1": { // Trace
          const at = 360 * centre;
          draw(360);
          pop(at);
          label(at);
          break;
        }
        case "2": { // Echo
          const at = i * 255;
          animate(line, { opacity: [0, 1] }, 520, 0);
          pop(at);
          animate(halo, arrive("scale(.25)", "scale(1.85)").concat({ opacity: 1, transform: "none" }), 690, at + 50);
          label(at + 95);
          break;
        }
        case "3": { // Hop
          const at = 180 + i * 540;
          animate(line, { opacity: [0, 1] }, 400, 0);
          animate(node, [
            { opacity: 0, transform: "scale(.3)" },
            { opacity: 1, transform: `scale${axis}(1.3) scale${across}(.67)`, offset: .3 },
            { opacity: 1, transform: "none" },
          ], 420, at - 80, spring);
          ripple(at);
          label(at);
          break;
        }
        case "4": { // Converge
          const at = Math.abs(i - 1) * 280;
          const distance = (1 - i) * (vertical ? 36 : 80);
          animate(line, { transform: [`scale${axis}(0)`, "none"] }, 540, at);
          for (const part of [node, halo, year, copy]) {
            animate(part, arrive(`translate${axis}(${distance}px) scale(.85)`), 610, at + (part === copy ? 70 : 0));
          }
          break;
        }
        case "5": { // Origami
          const at = i * 190;
          animate(line, { transform: [`scale${axis}(0)`, "none"] }, 640, at + 210);
          animate(node, arrive("rotate(-135deg) scale(0)"), 620, at, spring);
          animate(year, arrive("perspective(320px) rotateX(-85deg)"), 520, at + 160);
          animate(copy, arrive("perspective(320px) rotateX(80deg)"), 640, at + 240);
          break;
        }
        case "6": { // Orbit
          const at = 150 * i;
          animate(line, { opacity: [0, 1] }, 600, 200);
          animate(halo, arrive("scale(.2) rotate(-420deg)"), 1150, at);
          pop(at + 230);
          animate(year, arrive("translateX(-12px)"), 540, at + 230);
          animate(copy, arrive("translateX(12px)"), 540, at + 320);
          break;
        }
        case "7": { // Ruler
          const at = centre * 370;
          const hidden = vertical ? "inset(0 0 100% 0)" : "inset(0 100% 0 0)";
          animate(line, { clipPath: [hidden, "inset(0)"] }, length * 370, start * 370, "linear");
          animate(node, arrive(`scale${across}(0)`), 380, at, spring);
          animate(year, arrive("translateY(65%)"), 400, at);
          animate(copy, { clipPath: ["inset(0 0 100% 0)", "inset(0)"] }, 550, at + 70);
          break;
        }
        case "8": { // Bloom
          const at = 210 * i;
          animate(line, { opacity: [0, 1] }, 440, at);
          animate(node, arrive("rotate(-150deg) scale(0)"), 800, at, spring);
          ripple(at + 50);
          animate(year, arrive("scale(.7)"), 540, at + 100, spring);
          animate(copy, arrive("translateY(10px) scale(.94)"), 600, at + 175);
          break;
        }
        case "9": { // Checkpoints
          const at = centre * 440;
          draw(440);
          pop(at);
          animate(node.querySelector("path"), { strokeDashoffset: [1, 0] }, 290, at + 165);
          label(at + 100);
          break;
        }
        case "10": { // Drop pins
          const at = i * 240;
          animate(line, { transform: [`scale${axis}(0)`, "none"] }, 490, at);
          animate(year, [
            { opacity: 0, transform: `translate${across}(-32px)` },
            { opacity: 1, transform: `translate${across}(5px)`, offset: .5 },
            { opacity: 1, transform: `translate${across}(-2px)`, offset: .77 },
            { opacity: 1, transform: "none" },
          ], 630, at);
          pop(at + 140);
          ripple(at + 195);
          animate(copy, arrive(`translate${across}(15px)`), 520, at + 240);
          break;
        }
      }
    });
  }

  setupStudyPicker(study, () => play());
  motion.addEventListener("change", finish);
  if (motion.matches || !grid.animate || !("IntersectionObserver" in window)) return;

  // Play once as the qualifications enter view. Replays are always explicit.
  const onLoad = window.scrollY < 10 && grid.getBoundingClientRect().top < innerHeight;
  grid.style.visibility = "hidden";
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) play(onLoad && window.scrollY < 10 ? 520 : 0);
  }, { threshold: 0.15 });
  observer.observe(grid);
}
