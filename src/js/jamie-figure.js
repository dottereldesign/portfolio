// Local units match the swivel chair. The floor sits just below the origin,
// the cushion is at -42 and the front of the seat points down and right.
const mix = (a, b, t) => a + (b - a) * t;
const radians = Math.PI / 180;

function group(parent, markup = "") {
  const el = document.createElementNS("http://www.w3.org/2000/svg", "g");
  el.innerHTML = markup;
  parent?.append(el);
  return el;
}

function position(el, x, y, angle = 0, width = 1, height = 1) {
  el.setAttribute("transform", `translate(${x} ${y}) rotate(${angle}) scale(${width} ${height})`);
}

// An outer contour, fabric and a fine seam all follow the same two bones.
function limb(parent, colour, size, stroke, angular) {
  const part = group(parent, `
    <path stroke-width="${size + 2 * stroke}"/>
    <path stroke="${colour}" stroke-width="${size}"/>
    <path stroke-width="${size * .24}" opacity=".18"/>`);
  if (angular) {
    part.setAttribute("stroke-linecap", "square");
    part.setAttribute("stroke-linejoin", "bevel");
  }
  const [edge, fill, seam] = part.children;
  seam.setAttribute("transform", `translate(${-size * .29} 0)`);
  return (a, bend, b) => {
    const d = `M${a}L${bend}L${b}`;
    edge.setAttribute("d", d);
    fill.setAttribute("d", d);
    seam.setAttribute("d", d);
  };
}

function leg(parent, style, side, stroke, angular) {
  const { pants, shoe, accent, legWidth } = style;
  const trouser = limb(parent, pants, legWidth, stroke, angular);
  const trainer = group(parent, angular ? `
    <path fill="${shoe}" d="M-7-4H5V0H13V3H17V9H-7Z"/>
    <path fill="${accent}" d="M-7 5H17V9H-7Z"/>` : `
    <path fill="${shoe}" d="M-7-4Q-1-1 5-5L12 0Q19 2 18 7Q14 11-7 8Q-9 6-7-4Z"/>
    <path fill="#fffef9" d="M-8 5Q11 7 18 4V8Q10 11-7 9Z"/>
    <path d="M-5 1L0 3L7 0" stroke="${accent}" stroke-width="2.5"/>
    <path d="M7-2L4 0M10 0L8 2" stroke-width="1"/>`);
  return ({ hip, cycle, swing, pivot, sit, bounce }) => {
    // A planted foot travels backwards at the exact speed of the hips.
    // On the next step it passes the other foot in a low arc.
    const phase = (cycle + (side === 1 ? 1 : 0)) % 2;
    const t = Math.max(0, phase - 1);
    const step = 28 * (phase < 1 ? .5 - phase : t - .5 - Math.sin(t * 2 * Math.PI) / Math.PI);
    const rise = Math.sin(t * Math.PI) ** 2;
    const x = mix(side * (5 + 6 * pivot) + step * swing, 27 + side * 9, sit);
    const y = mix(4 - 4 * side - 12 * rise * swing, 9 - 5 * side - bounce, sit);
    const start = [side * 8, hip - side * 2];
    // Intersection of two equal-length leg segments projected into the step plane.
    const dx = x - start[0], dy = y - start[1];
    const length = Math.hypot(dx, dy);
    const bend = Math.sqrt(Math.max(0, 37 ** 2 - length ** 2 / 4)) * .78 / length;
    const knee = [
      mix(start[0] + dx / 2 + bend * dy, 27 + side * 10, sit),
      mix(start[1] + dy / 2 - bend * dx, hip + 17 - side * 5, sit),
    ];
    trouser(start, knee, [x, y - 3]);
    position(trainer, x, y, swing * (rise * 19 - step * .48) + 6 * sit - bounce * 1.6);
  };
}

function arm(parent, style, side, stroke, angular) {
  const { sleeve, armWidth, skin, accent, name } = style;
  const long = ["Noir", "Headset", "Graphite", "Newsprint"].includes(name);
  const arm = limb(parent, long ? sleeve : skin, armWidth * .76, stroke, angular);
  const upper = limb(parent, sleeve, armWidth, stroke, angular);
  const hand = group(parent, `
    <path fill="${skin}" d="${angular ? "M-5-3H5V7H-5Z" : "M-5-2Q-4-5 2-4Q6-3 6 3Q6 9-1 8Q-6 7-5-2Z"}"/>
    <path fill="${accent}" d="M-5-6H5V-2H-5Z"/>
    <path d="M2 0L3 3" stroke-width="1"/>`);
  return ({ hip, cycle, swing, pivot, sit, lean, brace }) => {
    const shoulder = [side * (14 + 3 * pivot) + 39 * Math.sin(lean), hip - 39 - side * 2];
    const stride = side * Math.cos(cycle * Math.PI) * swing;
    const elbow = [
      mix(shoulder[0] - 4 + 12 * stride + side * brace * 7, side * 20 - 2, sit),
      hip - 17 - side * 2 - 5 * Math.abs(stride) - 9 * brace,
    ];
    const wrist = [
      mix(shoulder[0] + 4 + 24 * stride + brace * (10 + side * 6), 21 + side * 11, sit),
      mix(hip + 4 - 13 * Math.max(0, stride) - 4 * stride ** 2 - 33 * brace, hip + 3 - side * 6, sit),
    ];
    const cuff = shoulder.map((v, i) => mix(v, elbow[i], long ? .92 : .52));
    const end = wrist.map((v, i) => mix(elbow[i], v, .83));
    arm(cuff, elbow, end);
    upper(shoulder, shoulder, cuff);
    position(hand, ...wrist, Math.atan2(elbow[0] - wrist[0], wrist[1] - elbow[1]) / radians);
  };
}

export function createJamie(style) {
  const { name, skin, ink, pants, torso, head } = style;
  const angular = ["Pixel", "Block", "Facets"].includes(name);
  const stroke = name === "Newsprint" ? 2 : name === "Graphite" ? 1.25 : 1.5;
  const root = group(null);
  root.setAttribute("fill", "none");
  root.setAttribute("stroke", ink);
  root.setAttribute("stroke-width", stroke);
  root.setAttribute("stroke-linecap", "round");
  root.setAttribute("stroke-linejoin", "round");
  const farLeg = leg(root, style, 1, stroke, angular);
  const hips = group(root, `<rect x="-16" y="-11" width="33" height="20" rx="8" fill="${pants}"/>`);
  const nearLeg = leg(root, style, -1, stroke, angular);
  const farArm = arm(root, style, 1, stroke, angular);
  const body = group(root, torso);
  const nearArm = arm(root, style, -1, stroke, angular);
  const neck = group(root, `<path fill="${skin}" d="M-6-56H7V-47Q3-41-6-47Z"/>`);
  const skull = group(root, head);
  const features = skull.querySelector("[data-face]");
  const headSize = { Studio: 1.05, Vinyl: 1.25, Block: 1.1, Graphite: .95, Headset: 1.15 }[name] || 1;

  function draw(walk, pivot, glance, sit, impact, nod) {
    const cycle = walk * 4;
    const swing = Math.min(1, (1 - walk) * 7);
    const hip = mix(-65 + Math.cos(cycle * Math.PI * 2) * 2.5 * swing, -51, sit) + impact;
    const brace = Math.sin(sit * Math.PI);
    const lean = (4 * swing - 6 * glance + 13 * brace - 5 * sit + 1.4 * impact) * radians;
    const pose = { hip, cycle, swing, pivot, sit, lean, brace, bounce: nod * 4 };
    farLeg(pose);
    nearLeg(pose);
    farArm(pose);
    nearArm(pose);
    position(hips, 0, hip);
    const twist = .86 + .14 * pivot - .03 * sit;
    position(body, 0, hip, lean / radians, twist);
    position(neck, 0, hip, lean / radians, twist);
    const tilt = -4 * swing - 14 * glance + 10 * brace + 9 * nod + 5 * sit;
    position(skull, 52 * Math.sin(lean) - 3 * glance + 2,
      hip - 52 * Math.cos(lean) + 2 * nod, tilt, headSize * (.94 + .06 * pivot), headSize);
    // The gaze leads the shoulder turn, checks the approaching seat, then
    // follows the name line as the body settles.
    position(features, 2 * swing - 7.5 * glance, 1.2 * glance + 1.4 * nod, 0, 1 - .2 * glance);
  }
  return { group: root, draw };
}
