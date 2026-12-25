// Reproject the original isometric caps, sharing one set of faces between plates.
const turns = new WeakMap();
const pitch = 1 / Math.sqrt(3);
const diagonal = Math.PI / 4;
let nextId = 0;

function element(parent, tag, attributes = {}) {
  const node = document.createElementNS(parent.namespaceURI, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  parent.append(node);
  return node;
}

function stroke(parent, cap, cx, cy, depth) {
  const group = element(parent, "g");
  const faces = Array.from({ length: 5 }, () =>
    element(group, "path", {
      fill: "currentColor",
      stroke: "currentColor",
      "stroke-width": 0.8,
    }),
  );
  const edge = element(group, "path", { fill: "none" });
  const top = element(group, "path", { fill: cap.getAttribute("fill") });

  // Undo the camera's foreshortening on the horizontal plane. The logo's
  // straight edges run along the axes or at 45 degrees to them.
  const points = Array.from(cap.points, (p) => ({ x: p.x - cx, y: (p.y - cy) / pitch }));
  const directions = points.map((a, i) => {
    const b = points[(i + 1) % points.length];
    const direction = Math.round(Math.atan2(b.y - a.y, b.x - a.x) / diagonal);
    return Math.max(0, Math.min(4, direction + 3));
  });

  function project(cos, sin, shades) {
    const xs = [],
      front = [],
      back = [];
    let start = 0;
    for (const { x, y } of points) {
      const u = x * cos - y * sin;
      const v = (x * sin + y * cos) * pitch;
      if (u < xs[start]) start = xs.length;
      xs.push(u);
      front.push(`${u.toFixed(2)},${v.toFixed(2)}`);
      back.push(`${u.toFixed(2)},${(v + depth).toFixed(2)}`);
    }
    top.setAttribute("d", `M${front.join(" ")}Z`);

    // Clockwise contours expose their left-to-right edges. Trace a single
    // outline around each continuous wall so the corners have no seams.
    const fills = faces.map(() => "");
    let outline = "",
      wall = [],
      base = [];
    for (let n = 0; n < points.length; n++) {
      const i = (start + n) % points.length;
      const j = (i + 1) % points.length;
      if (xs[j] > xs[i]) {
        if (!wall.length) {
          wall.push(front[i]);
          base.push(back[i]);
        }
        wall.push(front[j]);
        base.push(back[j]);
        fills[directions[i]] += `M${front[i]} ${front[j]} ${back[j]} ${back[i]}Z`;
      } else if (wall.length) {
        outline += `M${wall.join(" ")} ${base.reverse().join(" ")}Z`;
        wall = [];
        base = [];
      }
    }
    faces.forEach((face, i) => {
      face.setAttribute("d", fills[i]);
      face.setAttribute("color", shades[i]);
    });
    edge.setAttribute("d", outline);
  }
  return { group, project };
}

function prepare(svg) {
  const lower = svg.querySelector('[data-part="lower"]');
  const upper = svg.querySelector('[data-part="upper"]');
  const original = [lower, upper].map((node) => [...node.childNodes]);
  const distance = lower.querySelector("use").y.baseVal.value;
  const wall = svg.querySelector("#plate polygon").points;
  const depth = wall[wall.length - 1].y - wall[0].y;
  const box = svg.viewBox.baseVal;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const half = (distance + depth) / 2;

  lower.replaceChildren();
  upper.replaceChildren();
  const plate = element(upper, "g", { id: `jw-turn-${++nextId}` });
  const copy = element(lower, "use", { href: `#${plate.id}` });
  const caps = svg.querySelectorAll('#plate polygon:not([fill^="url"])');
  const strokes = Array.from(caps, (cap) => stroke(plate, cap, cx, cy - half, depth));

  return {
    render(angle) {
      const zoom = 1 / (1 + 0.25 * angle + 0.04 * (1 - Math.exp(-8 * angle)));
      plate.setAttribute("transform", `translate(${cx} ${cy - half * zoom}) scale(${zoom})`);
      copy.setAttribute("y", distance * zoom);
      const shades = Array.from({ length: 5 }, (_, i) => {
        const grey = Math.round(191 + 32.5 * Math.sin(angle + (i - 3) * diagonal));
        return `rgb(${grey},${grey},${grey})`;
      });
      // The nearer end of the wordmark switches when the stems face us.
      const order = angle > diagonal ? [...strokes].reverse() : strokes;
      if (plate.firstChild !== order[0].group) plate.append(...order.map((item) => item.group));
      for (const item of strokes) item.project(Math.cos(angle), Math.sin(angle), shades);
    },
    restore() {
      lower.replaceChildren(...original[0]);
      upper.replaceChildren(...original[1]);
    },
  };
}

export function orbit(svg, t) {
  if (t >= 0.86) {
    turns.get(svg)?.restore();
    turns.delete(svg);
    return;
  }
  if (!turns.has(svg)) turns.set(svg, prepare(svg));
  const progress = t / 0.86;
  turns.get(svg).render(((80 * Math.PI) / 180) * (1 - progress) ** 3 * (1 + 2 * progress));
}
