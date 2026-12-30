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

export function cylinder(x,y,z,r,h,colors = ivory) {
  const [lid, near, far] = faces(colors);
  const rx = n(r*Math.SQRT2), ry = n(rx*k), height = n(h*2*k);
  const wall = `M-${rx} -${height}V0A${rx} ${ry} 0 0 0 ${rx} 0V-${height}`;
  return at(x,y,z, (h ? path(wall,near) +
    path(`M${n(rx*.5)} ${n(ry*Math.sqrt(.75))}A${rx} ${ry} 0 0 0 ${rx} 0V-${height}H${n(rx*.5)}Z`,far,"none") +
    line(wall) : "") + `<ellipse cy="-${height}" rx="${rx}" ry="${ry}" fill="${lid}" stroke-width=".72"/>`);
}

export const wrap = (title,art) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 342 250" fill="none" stroke="#2c2f2f" stroke-width=".78" stroke-linejoin="round" stroke-linecap="round">\n<title>${title.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</title>\n${art}</svg>\n`;
