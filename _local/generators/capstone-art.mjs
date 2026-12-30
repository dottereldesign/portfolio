// Class of 2025. The phone slides in with the School events button on the glass.
import {
  g, part, at, side, front, top, box, path, line, rect, disc, repeat, project,
  paper, shell, silver, trim, alloy, steel, slate, graphite, ink, black, blue, cyan, yellow, orange, ivory, slideScene, slideDuration
} from "./story-iso.mjs";

// On-screen coordinates are measured down from the upper left of the glass.
const flat = (x,y,z,art) => top(x,y,z,g("scale(1 -1)",art));
const upright = (x,y,z,art) => side(x,y,z,g("scale(1 -1)",art));
const move = (x,y,art) => g(`translate(${x} ${y})`,art);
const dotted = d => `<path d="${d}" stroke="${steel}" stroke-dasharray="2 3"/>`;

function label(x, y, text, size, fill) {
  const value = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  return `<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" font-weight="700" fill="${fill}" stroke="none">${value}</text>`;
}

// A machined chassis with a separate bezel, cut-outs and buttons.
function handset() {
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

// HatchLink's Home, Feed, Notices and Switch controls.
function nav() {
  const icons = [
    "M-5 0 0-4.5 5 0M-3.5-1v5h2.5V1h2v3h2.5v-5",
    "M-4-4h8v8h-8ZM-2-1.5h4M-2 .5h4M-2 2.5h2",
    "M-5-1h2L4-4v7l-7-2h-2ZM-3 1l1 3h2l-1-2.5",
    "M-5-2H4L2-4M5 2H-4L-2 4",
  ];
  return flat(20.5,21,8,icons.map((d,i) => move(i*23,0,
    (i === 0 ? disc(0,0,8,blue) : "") + line(d,i === 0 ? paper : ink,1.25))).join(""))
    + top(10,33,8,line("M0 0h90",silver));
}
const bell = path("M-4 3L-3 1V-1A3 3 0 0 1 3-1V1L4 3Z",paper) + disc(0,4,1,ink)
  + disc(3,-3,2.2,orange);
const calendar = rect(-6,-5,12,11,1.5,paper) + rect(-6,-5,12,3,1,orange)
  + line("M-3-6V-4M3-6V-4M-3 1h1m3 0h1m-5 2h1m3 0h1",ink,1.1);
const newspaper = rect(-8,-6,16,12,1.2,paper) + rect(-6,-4,5,5,.5,blue)
  + line("M1-4h5M1-1.5h5M-6 3.4H6",ink,1.2);
const toolbar = flat(12,188,8,line("M0-2h8M0 1h8M0 4h8",ink,1.3)+move(83,1,bell));

function schoolhouse() {
  const windows = (n) => repeat(n, i => move(i * 11,0,rect(0,0,7,13,.6,paper)
    +rect(1,1,5,10,.4,cyan)+line("M1 6H6M3.5 1V11",ink,.55)));
  const wing = box(11,125,20,88,29,29,ivory,1)
    + upright(15,125,40,windows(7)) + front(99,151,40,g("scale(-1 -1)",windows(2)))
    + box(9,123,49,92,33,3,[blue,graphite,ink],1);
  const portico = box(36,114,20,37,12,30,ivory,1)
    + upright(36,114,60,
      rect(11,17,15,23,.6,blue)+line("M18.5 17V40M15.5 29v2M21 29v2",paper,1)
      +repeat(2,i=>move(3+i*27,13,rect(0,0,4,26,.4,paper)+rect(-1,-1,6,3,.3,silver)))
      +rect(-1,10,39,3,.4,shell)
      +path("M-2 10L18.5-5 39 10Z",paper)
      +disc(18.5,5,4.2,yellow)+line("M18.5 2.5V5L21 6",black,1))
    + front(73,116,40,g("scale(1 -1)",windows(1)))
    + atopRoof()
    + box(40,109,20,29,5,2,ivory,1)+box(43,106,20,23,3,1,ivory,1);
  return part("school-building",wing+portico);
}

function atopRoof() {
  const ridge = `M${project(54.5,114,67)}L${project(54.5,137,67)}L${project(76,137,51)}L${project(76,114,51)}Z`;
  return path(ridge,blue) + front(76,114,48,rect(0,0,23,3,0,graphite))
    + upright(36,114,60,path("M-3 9L18.5-7 40 9V12L18.5-4-3 12Z",blue));
}

// Keep the slots and their short dotted guides on the glass. The school and
// newsletter each drop as a unit, outside the angled projection of the screen.
function slot(y, depth, z) {
  const guides = [12, 98].flatMap(x => [y+4, y+depth-4].map(row =>
    at(x,row,8,dotted(`M0 0V-${((z-8)*1.155).toFixed(1)}`))));
  return top(8,y,8,rect(0,0,94,depth,5,shell,trim)) + guides.join("");
}

const events = flat(8,67,8,rect(0,0,94,27,4,blue)
  +move(14,13,calendar)+label(26,16,"School events",8.5,paper));
const newsletters = box(8,75,15,94,24,3,ivory,5)
  +flat(8,99,18,move(14,12,newspaper)+label(29,15.5,"Newsletters",10,black));
const school = box(8,105,17,94,56,3,[shell,shell,trim],5) + schoolhouse();

// Crop only the far corner of the handset. Keep the whole roof inside the
// extended viewBox even at the highest point of the drop.
export const capstone = slideScene({
  id: "capstone",
  title: "A miniature school above a phone showing Newsletters and School events",
  base: "phone",
  drop: "drop",
  from: 344,
  fall: 54,
  art: `<g transform="translate(1 176) scale(1.16)">
${handset()}${nav()}${toolbar}${events}
${slot(105,56,20)}${slot(75,24,18)}
<g class="school drop" style="--delay:${slideDuration + 220}ms">${school}</g>
<g class="newsletters drop" style="--delay:${slideDuration}ms">${newsletters}</g>
</g>`,
});
