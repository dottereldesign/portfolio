// Shared projection and materials for the About illustrations. As on the road,
// x runs down-right, y runs up-right and z is height above the ground.
export const [paper, shell, silver, trim, alloy, steel, slate, graphite, ink, black] =
  ["#fffef9", "#e2e1de", "#c5c5c3", "#aaa9aa", "#8e8f90", "#727677", "#595d60", "#424548", "#2c2f2f", "#191a17"];
export const yellow = "#f7b526", orange = "#ff8348", pink = "#d360c5", blue = "#2975f4", cyan = "#0fbceb";
export const ivory = [paper, shell, trim], dark = [slate, graphite, ink];
export const k = 1 / Math.sqrt(3);
export const n = v => +v.toFixed(2);
export const repeat = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join("");
export const project = (x, y, z = 0) => `${n(x+y)} ${n((x-y-2*z)*k)}`;
export const g = (transform, art) => `<g transform="${transform}">${art}</g>`;
export const part = (name, art) => `<g data-part="${name}">${art}</g>\n`;
export const at = (x,y,z,art) => g(`translate(${project(x,y,z)})`, art);
export const side = (x,y,z,art) => g(`matrix(1 .57735 0 -1.1547 ${project(x,y,z)})`, art);
export const front = (x,y,z,art) => g(`matrix(1 -.57735 0 -1.1547 ${project(x,y,z)})`, art);
export const top = (x,y,z,art) => g(`matrix(1 .57735 1 -.57735 ${project(x,y,z)})`, art);
export const path = (d, fill = "none", stroke = ink, sw = .72) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
export const line = (d, stroke = ink, sw = .72) => path(d, "none", stroke, sw);
export const rect = (x,y,w,h,r,fill,stroke = ink,sw = .65) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
export const disc = (x,y,r,fill,stroke = ink,sw = .65) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;

const faces = colors => typeof colors === "string" ? [colors, colors, colors] : colors;

// Draw both walls in one piece to keep a clean seam under the top face.
export function box(x,y,z,w,d,h,colors = ivory,r = 0) {
  const [lid, near, far] = faces(colors);
  r = Math.min(w/2, d/2, r);
  const a = r*(1-Math.SQRT1_2);
  const height = n(2*h*k);
  const left = n(2*a), right = n(w+d-2*a), corner = n((w-2*a)*k);
  const end = n((w-d)*k), radius = n(r*Math.SQRT2);
  const arc = r ? `A${radius} ${n(radius*k)} 0 0 0 ` : "L";
  const nearEdge = r ? `${arc}${n(r)} ${n(r*k)}L${n(w-r)} ${n((w-r)*k)}${arc}${n(w)} ${corner}` : `L${n(w)} ${corner}`;
  const farEdge = r ? `${arc}${n(w+r)} ${n((w-r)*k)}L${n(w+d-r)} ${n((w-d+r)*k)}${arc}${right} ${end}` : `L${right} ${end}`;
  const outline = `M${left} 0${nearEdge}${farEdge}v-${height}L${n(w)} ${n(corner-height)}L${left} -${height}Z`;
  const walls = path(outline, far, "none") +
    path(`M${left} 0${nearEdge}v-${height}L${left} -${height}Z`, near, "none") +
    line(`M${left} -${height}V0${nearEdge}${farEdge}v-${height}`) +
    (r ? "" : line(`M${n(w)} ${corner}v-${height}`));
  return at(x,y,z, (h ? walls : "") + top(0,0,h, rect(0,0,w,d,r,lid,ink,.72)));
}

// The planner and school app enter from opposite edges. The taller viewBox
// gives their falling pieces headroom without changing the page layout.
export const slideDuration = 740;
export function slideScene({ id, title, base, drop, from, fall, art }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -58 342 308" fill="none" stroke="${ink}" stroke-width=".78" stroke-linejoin="round" stroke-linecap="round">
<title>${title}</title>
<view id="${id}" viewBox="0 -58 342 308"/>
<view id="${id}-still" viewBox="0 -58 342 308"/>
<style>
@media (prefers-reduced-motion:no-preference) {
  #${id}:target ~ .${base} { animation: slide ${slideDuration}ms cubic-bezier(.29,.46,.24,1) both }
  #${id}:target ~ .${base} .${drop} { animation: land 480ms var(--delay) both }
  @keyframes slide {
    from { transform: translateX(${from}px) }
    to { transform: translateX(0) }
  }
  @keyframes land {
    0% { opacity: 0; transform: translateY(var(--drop-start, -${fall}px)); animation-timing-function: ease-in }
    25% { opacity: 1 }
    60% { transform: translateY(0); animation-timing-function: ease-out }
    76% { transform: translateY(-7px); animation-timing-function: ease-in }
    91% { transform: translateY(0); animation-timing-function: ease-out }
    96% { transform: translateY(-1px) }
    100% { transform: translateY(0) }
  }
}
</style>
<g class="${base}">
${art}
</g>
</svg>
`;
}
