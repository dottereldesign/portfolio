// Shared chassis, projection and floating panels for the school app studies.
import {
  g, part, at, side, front, top, box, path, line, rect, disc, repeat,
  paper, shell, silver, trim, alloy, steel, slate, graphite, ink, black, blue
} from "./story-iso.mjs";

// On-screen coordinates are measured down from the upper left of the glass.
export const flat = (x,y,z,art) => top(x,y,z,g("scale(1 -1)",art));
export const upright = (x,y,z,art) => side(x,y,z,g("scale(1 -1)",art));
export const move = (x,y,art) => g(`translate(${x} ${y})`,art);
const dotted = d => `<path d="${d}" stroke="${steel}" stroke-dasharray="2 3"/>`;

export function label(x, y, text, size = 8, fill = ink, anchor = "start") {
  const value = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  return `<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" font-weight="700" text-anchor="${anchor}" fill="${fill}" stroke="none">${value}</text>`;
}

// A machined chassis with a separate bezel, cut-outs and buttons.
export function handset() {
  return part("handset",
    box(0,0,0,110,206,6,[silver,silver,alloy],17)
    + box(0,0,6,110,206,2,[ink,shell,trim],17)
    + side(0,0,0,rect(48,1.6,14,3,1.5,ink)+line("M51 3H59",steel,.7)
      + repeat(6,i=>disc(25+i*3,3,.72,graphite)+disc(70+i*3,3,.72,graphite)))
    + front(110,0,0,rect(106,2,28,2.5,1.1,shell)+line("M33 0V6M172 0V6",silver,1.2))
    + top(0,0,8,rect(3,3,104,200,14,paper)
      + rect(42,195,26,6,3,black)+disc(63,198,1.4,graphite,slate)
      + line("M39 7H71",ink,1.8)));
}

// Coordinates start at the handset's USB port end. Leave the guides on the
// screen, so each raised panel can close back down to its matching recess.
export function panel(name,x,y,w,d,z,art,colour=paper) {
  const anchors=[[x+4,y+4],[x+w-4,y+4],[x+w-4,y+d-4],[x+4,y+d-4]];
  return part(`${name}-guides`,anchors
    .map(([i,j])=>at(i,j,8,dotted(`M0 0V-${((z-8)*1.155).toFixed(1)}`))).join(""))
    + part(name,box(x,y,z-3,w,d,3,[colour,shell,trim],5)+flat(x,y+d,z,art));
}
export const recess = (y,h) => top(8,y,8,rect(0,0,94,h,5,shell,trim));

// HatchLink's Home, Feed, Notices and Switch controls.
export function nav(active = 0) {
  const icons = [
    "M-5 0 0-4.5 5 0M-3.5-1v5h2.5V1h2v3h2.5v-5",
    "M-4-4h8v8h-8ZM-2-1.5h4M-2 .5h4M-2 2.5h2",
    "M-5-1h2L4-4v7l-7-2h-2ZM-3 1l1 3h2l-1-2.5",
    "M-5-2H4L2-4M5 2H-4L-2 4",
  ];
  return flat(20.5,21,8,icons.map((d,i) => move(i*23,0,
    (i === active ? disc(0,0,8,blue) : "") + line(d,i === active ? paper : ink,1.25))).join(""))
    + top(10,33,8,line("M0 0h90",silver));
}
