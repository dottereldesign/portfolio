// Inter is laid out by the browser first. Sample the real character positions
// once so the grid respects kerning, tracking and the space in "AI Engineer".
function sampleText(row, canvas, cell) {
  const mask = document.createElement("canvas");
  const scale = 3 / cell;
  const baseline = document.createElement("span");
  baseline.style.display = "inline-block";
  row.append(baseline);
  const box = canvas.getBoundingClientRect();
  const y = baseline.getBoundingClientRect().top - box.top;
  baseline.remove();
  mask.width = 3 * Math.ceil(box.width / cell);
  mask.height = 3 * Math.ceil(box.height / cell);
  if (!mask.width || !mask.height) return [];
  const pen = mask.getContext("2d");
  const style = getComputedStyle(row);
  pen.scale(scale, scale);
  pen.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
  const range = document.createRange();
  const text = row.firstChild;
  for (let i = 0; i < text.length; i++) {
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    pen.fillText(text.data[i], range.getBoundingClientRect().left - box.left, y);
  }

  const { width, height } = mask;
  const data = pen.getImageData(0, 0, width, height).data;
  const points = [];
  for (let y = 0; y < height; y += 3) {
    for (let x = 0; x < width; x += 3) {
      let coverage = 0;
      for (let i = 0; i < 3; i++) {
        const start = 4 * ((y + i) * width + x) + 3;
        coverage += data[start] + data[start + 4] + data[start + 8];
      }
      if (coverage > 255 * 2) {
        points.push({
          x: (x + 1.5) / scale, y: (y + 1.5) / scale,
          edge: Math.min(1, Math.sqrt(coverage / (255 * 7))),
        });
      }
    }
  }
  return points;
}

const clamp = (v) => Math.max(0, Math.min(v, 1));
const smooth = (v) => v * v * (3 - 2 * v);
const tau = Math.PI * 2;
const warm = ["#ff8348", "#f7b526"];
const prism = ["#2975f4", "#0fbceb", "#d360c5"];

// A path returns its position at t in [0, 1]. Resolve all the randomness
// up front, so replay speed and trajectories don't depend on frame rate.
function flight(point, variant, w, h) {
  const { x, y } = point;
  const u = x / w, v = y / h;
  const a = Math.random(), b = Math.random(), c = Math.random();
  const side = a < .5 ? -1 : 1;
  const column = Math.floor(u * 45);
  switch (variant) {
    case 0: // Matter — a turbulent cloud condenses from left to right.
      return {
        delay: u * .42 + c * .18,
        duration: .32 + b * .22,
        move(t, p) {
          const r = 1 - smooth(t);
          p.x = x + ((a - u) * w * .42 + h * .32 * Math.sin(t * tau + b * tau)) * r;
          p.y = y + ((b - v) * h + h * .23 * Math.sin(t * 8 + a * tau)) * r;
        },
      };
    case 1: // Rain — narrow streams fall in offset columns.
      return {
        delay: .22 * (.5 + .5 * Math.sin(column * 73)) + (1 - v) * .5 + a * .03,
        duration: .31,
        move(t, p) {
          p.x = x;
          p.y = h * .18 + (y - h * .18) * t * t;
        },
      };
    case 2: // Orbit — twin spirals orbit a common axis and unwind.
      return {
        delay: .21 * c + .14 * Math.abs(u - .5),
        duration: .63,
        move(t, p) {
          const r = 1 - smooth(t);
          const phase = u * tau + t * 8 + side * Math.PI / 2 + .6 * b;
          p.x = x + r * ((.5 - u) * w * .6 + w * .18 * Math.cos(phase));
          p.y = y + r * ((.5 - v) * h + h * (.29 + .14 * c) * Math.sin(phase));
        },
      };
    case 3: // Sweep — a vertical front of particles exposes the letters.
      return {
        delay: u * .77 + b * .06,
        duration: .17,
        move(t, p) {
          const r = (1 - t) ** 2;
          p.x = x + r * w * (.04 + a * .12);
          p.y = y + r * h * (c - v);
        },
      };
    case 4: // Magnets — grains accelerate out of two poles, then spring back.
      return {
        delay: .27 * b + .17 * Math.abs(.5 - u),
        move(t, p) {
          const r = Math.cos(t * 2.2) * (1 - t ** 3);
          p.x = x + r * ((.5 + .38 * side - u) * w + (c - .5) * h * .31);
          p.y = y + r * (.5 + .32 * (a - .5) - v) * h + Math.sin(t * Math.PI) * side * h * .14;
        },
      };
    case 5: // Embers — warm sparks cool to ink as they rise.
      return {
        delay: .43 * c + v * .17,
        duration: .41,
        color: warm[Number(a < .5)],
        move(t, p) {
          const r = (1 - t) ** 1.5;
          p.x = x + r * h * .27 * Math.sin(9 * t + a * tau);
          p.y = y + r * h * (1 - v + b * .18);
        },
      };
    case 6: { // Prism — three coloured planes converge on the type.
      const band = Math.floor(a * 3);
      return {
        delay: .19 * u + .14 * b,
        duration: .65,
        color: prism[band],
        move(t, p) {
          const r = 1 - smooth(t);
          p.x = x + r * h * ((band - 1) * .88 + c * .24);
          p.y = y + r * h * ((band === 1 ? .34 : -.16) + .08 * Math.sin(u * 15 + t * 9));
        },
      };
    }
    case 7: // Grid — square tiles slide along one axis, then the other.
      return {
        delay: .3 * (1 - u) + .2 * ((column + Math.floor(v * 10)) % 3) / 2,
        duration: .46,
        move(t, p) {
          p.x = x + (1 - smooth(clamp(t * 2))) * h * (.5 - (column % 5) / 4);
          p.y = y + (1 - smooth(clamp(t * 2 - 1))) * h * (column % 2 ? .3 : -.3);
        },
      };
    case 8: // Ripple — a wave travels out from the middle.
      return {
        delay: Math.abs(.5 - u) * .94 + c * .12,
        duration: .46,
        move(t, p) {
          const r = 1 - t;
          p.x = x + r * h * .1 * Math.sin(t * 12 + v * 5);
          p.y = y + r * h * ((.5 - v) * r + .41 * Math.sin(12 * t + .4 * b));
        },
      };
    case 9: // Burst — a central spark expands past the targets and recoils.
      return {
        delay: .17 * a,
        move(t, p) {
          const r = (1 - t) ** 2;
          const zoom = 1 - Math.cos(t * 5.1) * r;
          p.x = w / 2 + (x - w / 2) * zoom + r * (b - .5) * h * 1.6 * Math.sin(t * 6);
          p.y = h / 2 + (y - h / 2) * zoom + r * (c - .5) * h * 2 * Math.sin(t * 6);
        },
      };
  }
}

export function createPixels(row, variant) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.className = "role-pixels";
  canvas.setAttribute("aria-hidden", "true");
  row.append(canvas);
  const { width, height } = canvas.getBoundingClientRect();
  const cell = Math.max(2, parseFloat(getComputedStyle(row).fontSize) / (variant === 7 ? 20 : 30));
  const points = sampleText(row, canvas, cell);
  if (!points.length) {
    canvas.remove();
    return;
  }

  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const particles = points.map((point) => {
    const path = flight(point, variant, width, height);
    return {
      ...path, duration: Math.min(path.duration ?? 1, 1 - path.delay),
      size: point.edge * cell * scale,
    };
  });

  const text = document.createElement("span");
  text.style.opacity = "0";
  text.append(row.firstChild);
  row.prepend(text);

  // Keep the canvas in proportion to the line even on orientation changes.
  // Once the grains land, hand off to native text and release the canvas.
  const position = { x: 0, y: 0 };
  let theme, ink, started;
  function draw(progress) {
    if (progress <= 0) return;
    if (!started) {
      performance.mark("jw:pixels:start");
      started = true;
    }
    if (theme !== document.documentElement.dataset.theme || !ink) {
      theme = document.documentElement.dataset.theme;
      ink = getComputedStyle(row).color;
    }
    const fade = smooth(clamp((progress - .8) / .16));
    canvas.style.opacity = smooth(clamp(progress * 10)) * (1 - smooth(clamp((progress - .87) / .13)));
    if (fade > 0) text.style.opacity = fade;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ink;
    let activeColor = ink;
    for (const particle of particles) {
      const t = clamp((progress / .84 - particle.delay) / particle.duration);
      if (t <= 0) continue;
      particle.move(t, position);
      // Leave room for the descender of the p in Developer.
      if (position.y < height * .16) continue;
      const color = particle.color && t < .68 ? particle.color : ink;
      if (activeColor !== color) ctx.fillStyle = activeColor = color;
      const size = Math.max(1, Math.round(particle.size * (.53 + .47 * t) * Math.min(t * 8, 1)));
      ctx.fillRect(Math.round(position.x * scale - size / 2), Math.round(position.y * scale - size / 2), size, size);
    }
  }

  function stop() {
    row.replaceChildren(text.firstChild);
    if (started) performance.mark("jw:pixels:end");
  }
  return { draw, stop };
}
