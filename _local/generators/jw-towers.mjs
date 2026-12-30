// Draw controls in each panel's own plane. The near, bottom-left corner
// of each case is the origin on the J. Dimensions are projected SVG units.
const k = 1 / Math.sqrt(3);
const n = x => +x.toFixed(2);
const group = (transform, svg) => `<g transform="${transform}">${svg}</g>`;
const at = (x, y, svg) => group(`translate(${x} ${y})`, svg);
const path = (d, fill, stroke = "inherit", weight = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`;
const line = (d, colour, weight) => path(d, "none", colour, weight);
const dot = (x, y, r, fill, stroke) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;

// Project a rounded footprint, splitting its visible corner at the tangent
// so that the side shade follows the curve of the lid and base precisely.
function enclosure(w, d, h, r, [front, side, lid], fascia = "", wall = "") {
  const mid = n(w * k), near = n((w - r) * k), corner = n((w - r / 2) * k);
  const far = n((w - d) * k), edge = w + d - r / 2;
  const right = `M${w} ${corner}Q${w + r / 2} ${corner} ${w + r} ${near}L${w + d - r} ${n((w - d + r) * k)}Q${edge} ${n((w - d + r / 2) * k)} ${edge} ${far}v-${h}L${w} ${-h}Z`;
  const left = `M${r / 2} 0Q${r / 2} ${n(r * k / 2)} ${r} ${n(r * k)}L${w - r} ${near}Q${w - r / 2} ${corner} ${w} ${corner}V${-h}H${r / 2}Z`;
  const cap = `M0 ${r}Q0 0 ${r} 0H${w - r}Q${w} 0 ${w} ${r}V${d - r}Q${w} ${d} ${w - r} ${d}H${r}Q0 ${d} 0 ${d - r}Z`;
  return path(right, side) + path(left, front) +
    group(`matrix(1 .57735 -1 .57735 ${d} ${n(-h - d * k)})`, path(cap, lid)) +
    group(`matrix(1 .57735 0 1 0 ${-h})`, fascia) +
    group(`matrix(1 -.57735 0 1 ${w} ${n(mid - h)})`, wall);
}

// A recessed foot and the vents share the body's projection.
export function tower(p) {
  // Undo the fascia's shear so the halo spreads evenly around the LED.
  const led = dot(25, 38, 1.5, p.ink, p.dark)
    + `<radialGradient id="power-halo">
        <stop stop-color="${p.yellow}"/>
        <stop offset=".4" stop-color="${p.yellow}" stop-opacity=".6"/>
        <stop offset="1" stop-color="${p.yellow}" stop-opacity="0"/>
      </radialGradient>
      <circle data-hint="power" transform="matrix(1 -.57735 0 1 25 38)" r="11" fill="url(#power-halo)" stroke="none" opacity="0"/>
      <g data-part="power-light" opacity="0" stroke="none">
        <circle cx="25" cy="38" r="3.1" fill="${p.yellow}" opacity=".35"/>
        <circle cx="25" cy="38" r="1.5" fill="${p.yellow}"/>
      </g>`;
  return at(4, 0, enclosure(29, 33, 5, 9, [p.dark, p.ink, p.dark])) +
    at(0, -4, enclosure(33, 37, 49, 11, [p.shell, p.side, p.paper],
      line("M10 38h4m3 0h4", p.dark, 1.8) + led,
      line("M12 34H25M12 37H25M12 40H25", p.accent, 1.3)));
}
