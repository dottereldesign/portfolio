const SVG = "http://www.w3.org/2000/svg";
const floorY = 1 / Math.sqrt(3);

function add(parent, tag, attrs = {}) {
  const node = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  parent.append(node);
  return node;
}

// Flatten the two small M/L/Q/C outlines from scripts/jw-chairs.mjs once.
// Interpolate their Bézier points directly to avoid live SVG geometry reads.
function outline(vertices) {
  const points = [];
  for (let i = 0; i < vertices.length; i++) {
    const start = vertices[i];
    const degree = start.command === "C" ? 3 : start.command === "Q" ? 2 : 1;
    if (degree > 1) {
      const curve = vertices.slice(i - 1, i + degree);
      for (let k = 1; k < 24; k++) {
        const t = k / 24;
        let row = curve;
        while (row.length > 1) row = row.slice(1).map(({ x, y }, j) => ({
          x: (1 - t) * row[j].x + t * x, y: (1 - t) * row[j].y + t * y,
        }));
        points.push(row[0]);
      }
      i += degree - 1;
    }
    points.push(vertices[i]);
  }
  return points;
}

// Join the two faces at their projected silhouette. Project the control
// points explicitly to preserve the ink width even edge-on.
function solid(parent, path, side, face) {
  const vertices = Array.from(path.getAttribute("d").matchAll(/([MLQC]?)(-?[\d.]+) (-?[\d.]+)/g),
    ([, command, x, y]) => ({ command, x: Number(x), y: Number(y) }));
  const points = outline(vertices);
  const far = add(parent, "path", { fill: side });
  const edge = add(parent, "path", { fill: side, stroke: "none" });
  const joins = add(parent, "path");
  const near = add(parent, "path", { fill: face });
  return (a, b, c, d, x, y, dx, dy, reverse = false) => {
    let contour = "";
    for (const { command, x: u, y: v } of vertices)
      contour += `${command || " "}${(a * u + c * v).toFixed(2)} ${(b * u + d * v).toFixed(2)}`;
    const front = `translate(${x} ${y})`, rear = `translate(${x + dx} ${y + dy})`;
    far.setAttribute("d", contour + "Z");
    near.setAttribute("d", contour + "Z");
    far.setAttribute("transform", reverse ? front : rear);
    near.setAttribute("transform", reverse ? rear : front);

    // The two support points are furthest apart normal to the extrusion.
    const nx = a * dy - b * dx, ny = c * dy - d * dx;
    let min = Infinity, max = -Infinity, left, right;
    for (const point of points) {
      const dot = point.x * nx + point.y * ny;
      if (dot < min) { left = point; min = dot; }
      if (dot > max) { right = point; max = dot; }
    }
    const lx = x + a * left.x + c * left.y, ly = y + b * left.x + d * left.y;
    const rx = x + a * right.x + c * right.y, ry = y + b * right.x + d * right.y;
    edge.setAttribute("d", `M${lx} ${ly}l${dx} ${dy}L${rx + dx} ${ry + dy}l${-dx} ${-dy}`);
    joins.setAttribute("d", `M${lx} ${ly}l${dx} ${dy}M${rx} ${ry}l${dx} ${dy}`);
  };
}

// Always leave the five-star base on the ground. Only the upholstery
// swivels on the gas lift, independently of the casters' rolling distance.
export function createRollingChair(original) {
  const source = original.firstElementChild.firstElementChild;
  const group = source.cloneNode(true);
  group.setAttribute("stroke", "#2c2f2f");
  group.setAttribute("stroke-linecap", "round");
  group.setAttribute("fill", "none");
  const back = group.lastElementChild;
  const cushion = back.previousElementSibling;
  const shell = cushion.previousElementSibling;
  const lift = add(group, "g");
  const rest = add(lift, "g");
  rest.append(shell, cushion, back);
  const wheels = Array.from(group.querySelectorAll("ellipse:last-child"), wheel =>
    add(wheel.parentNode, "path", {
      d: "M0 0L1.55 -1.55M0 0L-2.15 -.55M0 0L.55 2.1",
      stroke: "#fffef9", "stroke-width": "1.15",
    })
  );
  const upper = add(lift, "g");
  const seat = add(upper, "g"), support = add(upper, "g");
  const drawSeat = solid(seat, cushion, "#fffef9", "#8e8f90");
  const drawBack = solid(support, back.lastElementChild, "#e2e1de", "#fffef9");

  function swivel(turn) {
    rest.setAttribute("display", turn ? "none" : "inline");
    upper.setAttribute("display", turn ? "inline" : "none");
    if (!turn) return;
    const yaw = turn * Math.PI / 2;
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    // Unproject the cushion into its floor plane, rotate around (0,-42)
    // and project back. Its five-unit thickness stays vertical.
    drawSeat(cos, sin * floorY, -sin / floorY, cos, -42 * sin / floorY, -42 * (1 - cos), 0, 5);

    // The desk's initial pose looks 45 degrees away from the viewer.
    // Rotate the upright shell about the same post, including its rake.
    const forward = cos + sin, across = cos - sin;
    const a = across, b = forward * floorY;
    const c = forward * 0.1, d = 1 + (1 - across) * floorY * 0.1;
    const x = -29 * forward, y = -76 + 29 * floorY * (across - 1);
    const front = a * d < b * c;
    drawBack(a, b, c, d, x, y, 3.6 * forward, 3.6 * floorY * (1 - across) - 1.69, front);
    if (front !== (upper.firstElementChild === support)) upper.append(upper.firstElementChild);
  }

  let previousTurn, previousDistance, previousCompression;
  function draw(turn, distance = 0, compression = 0) {
    if (turn !== previousTurn) swivel(turn);
    if (compression !== previousCompression)
      lift.setAttribute("transform", `translate(0 ${compression})`);
    if (distance !== previousDistance) {
      const spin = distance / 3.6 * 180 / Math.PI;
      for (const wheel of wheels) {
        wheel.setAttribute("transform", `translate(-1 -3.6) scale(.89 1) rotate(${spin})`);
        if (!previousDistance || Math.abs(previousDistance) < 8 || Math.abs(distance) < 8)
          wheel.setAttribute("opacity", Math.min(1, Math.abs(distance) / 8));
      }
    }
    previousTurn = turn;
    previousDistance = distance;
    previousCompression = compression;
  }
  draw(0, 0);
  return { group, draw };
}
