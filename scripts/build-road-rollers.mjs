// Run node scripts/build-road-rollers.mjs to replace just the machinery in the Lewis Pass artwork.
import { readFile, writeFile } from "node:fs/promises";
const source = new URL("../assets/story/pass-3.svg", import.meta.url);
const svg = await readFile(source, "utf8");

// Ivory desk finishes, plus the two warm accents from the footer swatches.
const [paper, shell, silver, trim, alloy, steel, slate, graphite, ink, black] =
  ["#fffef9","#e2e1de","#c5c5c3","#aaa9aa","#8e8f90","#727677","#595d60","#424548","#2c2f2f","#191a17"];
const yellow = "#f7b526", orange = "#ff8348";
const light = [silver, shell, paper], dark = [ink, graphite, slate], paint = [yellow, yellow, yellow];
const n = v => +v.toFixed(3);
const join = (...parts) => parts.filter(Boolean).join("\n");
const repeat = (count, draw) => Array.from({ length:count }, (_,i) => draw(i)).join("");
const g = (transform, art, attrs = "") => `<g transform="${transform}"${attrs}>${art}</g>`;
const path = (d, fill, colour = ink, w = .65) => `<path d="${d}" fill="${fill}" stroke="${colour}" stroke-width="${w}"/>`;
const line = (d, colour = ink, w = .65) => path(d, "none", colour, w);
const disc = (x, y, r, fill, colour = "none", w = .55) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${colour}" stroke-width="${w}"/>`;
const rect = (x, y, w, h, r, fill, colour = ink, sw = .5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${colour}" stroke-width="${sw}"/>`;

// One isometric coordinate system for every part. x runs along the road, y across it,
// z upwards. The scene mirrors this entire assembly, so x+ drives towards screen left.
const k = 1 / Math.sqrt(3);
const project = (x,y,z) => `${n(x+y)} ${n((x-y-2*z)*k)}`;
const at = (x,y,z,art) => g(`translate(${project(x,y,z)})`,art);
const side = (x,y,z,art) => g(`matrix(1 .57735 0 -1.1547 ${project(x,y,z)})`,art);
const front = (x,y,z,art) => g(`matrix(1 -.57735 0 -1.1547 ${project(x,y,z)})`,art);
const top = (x,y,z,art) => g(`matrix(1 .57735 1 -.57735 ${project(x,y,z)})`,art);
const tube = (points, width, fill) => {
  const d = "M"+points.map(p=>project(...p)).join(" ");
  return line(d,ink,width+1)+line(d,fill,width);
};

// Round the three visible corners using the same projected tangents as the JW tower.
function housing(x,y,z,w,d,h,r, [wall,face,lid]) {
  const a = r/2, b = n((w-a)*k), c = n((w-d)*k), f = w+d-a, height = n(h*2*k);
  const near = `M${a} 0Q${a} ${n(a*k)} ${r} ${n(r*k)}L${w-r} ${n((w-r)*k)}Q${w-a} ${b} ${w} ${b}`;
  const far = `Q${w+a} ${b} ${w+r} ${n((w-r)*k)}L${w+d-r} ${n((w-d+r)*k)}Q${f} ${n((w-d+a)*k)} ${f} ${c}`;
  const shade = near+`v-${height}L${a} -${height}Z`;
  const cap = `M${r} 0H${w-r}Q${w} 0 ${w} ${r}V${d-r}Q${w} ${d} ${w-r} ${d}H${r}Q0 ${d} 0 ${d-r}V${r}Q0 0 ${r} 0Z`;
  return at(x,y,z,
    path(near+far+`v-${height}L${a} -${height}Z`,face,"none")+
    path(shade,wall,"none")+
    (wall===yellow ? `<g opacity=".14">${path(shade,black,"none")}</g>`:"")+
    line(`M${a} -${height}V0`+near.slice(near.indexOf("Q"))+far+`v-${height}`)+
    top(0,0,h,path(cap,lid)+(lid===yellow ? `<g opacity=".25">${path(cap,paper,"none")}</g>`:""))
  );
}

// Project each roller as a true cylinder. The end plates are circles in the axle
// plane, and rotating the barrel coordinates by -45° makes its two tangents horizontal.
function wheel(x,y,width,r,tyre=false) {
  const length=n(width*Math.SQRT2);
  const barrel = `M0 -${r}H${length}A${r} ${r} 0 0 1 ${length} ${r}H0Z`;
  const bands = tyre ? [[-.82,slate,.7],[.79,ink,1]] :
    [[-.53,shell,1.3],[-.42,paper,.65],[.6,trim,.55]];
  const metal = `url(#drum-${r})`;
  const shellArt = g("rotate(-45)",path(barrel,tyre?graphite:metal)+
    bands.map(([v,c,w])=>line(`M0 ${n(v*r)}H${n(length+r*Math.sqrt(1-v*v)-.65)}`,c,w)).join(""));
  const centre = tyre ? yellow : shell;
  const rim = tyre ? r*.58 : r*.77;
  const face = disc(0,0,r,tyre?ink:silver,ink,.7)+
    disc(0,0,r-1.45,tyre?graphite:shell,tyre?slate:alloy,.55)+
    disc(0,0,rim,tyre?yellow:alloy,ink)+disc(0,0,rim-1.7,tyre?yellow:steel,tyre?graphite:silver,.44);
  // Bolts turn inside the projection. The yoke and fixed bearing cap stay on the axle.
  const bolts = repeat(tyre?6:8,i=>{
    const a=i*2*Math.PI/(tyre?6:8);
    return disc(Math.cos(a)*(rim-3.2),Math.sin(a)*(rim-3.2),.75,tyre?graphite:paper,ink,.32);
  });
  const rotating = `<g class="spin" style="--unit:${(180/(Math.PI*r)).toFixed(5)}deg">`+
    bolts+line(`M0 ${n(r-1.8)}v1.4`,tyre?alloy:ink,.98)+
    (tyre ? repeat(20,i=>g(`rotate(${i*18})`,line(`M-1 ${n(r-.75)}l1.7 -2`,slate,.78))):"")+"</g>";
  // Here local y points DOWN; the ground contact is (0,r) for every wheel.
  return g(`matrix(1 .57735 0 1.1547 ${project(x,y,r)})`,shellArt+face+rotating+
    disc(0,0,4.7,centre,ink)+disc(0,0,2.25,tyre?graphite:ink,ink));
}

// Steel only uses neutral swatches. Its specular band follows the axis instead of spinning.
function drumFinish(r) {
  return `<linearGradient gradientUnits="userSpaceOnUse" id="drum-${r}" x1="0" x2="0" y1="-${r}" y2="${r}">`+
    [silver,shell,paper,shell,silver,trim,trim,alloy,steel].map((colour,i)=>
      `<stop offset="${[0,.12,.31,.38,.55,.65,.82,.94,1][i]}" stop-color="${colour}"/>`
    ).join("")+"</linearGradient>";
}

const beacon = (x,y,z) => at(x,y,z,
  `<ellipse rx="3.6" ry="2.05" fill="${graphite}" stroke-width=".52"/>`+
  path("M-2.65 0V-4C-2.65-7.6 2.65-7.6 2.65-4V0C2.65 1.9-2.65 1.9-2.65 0Z",orange,ink,.55)+
  line("M1.2 -4.5V-2.3",paper,.83));
const vents = (length,count,pitch) => repeat(count,i=>rect(0,n(i*pitch),length,.88,.44,graphite,"none"));
// The tiny cut-out JW is drawn in a counter-mirrored plane.
const badge = (x,y,z) => side(x,y,z,g("scale(-.155 -.155)",
  path("M0 0H23V26L13 37H0V26H8L11 23V11H0ZM28 0H40V26L29 37H23V28L28 23ZM45 0H57V26L46 37H40V28L45 23Z",ink,"none")));

function yoke(x,y,r,reverse) {
  // A side plate runs from the frame to the fixed centre of the drum.
  const face = "M-26 6H-9Q-7 6-5 7A8.4 8.4 0 1 0 0-8.4L-26-5Z";
  const arm = path("M-26 6L-23 9H-7Q1 13 8 7L10 4 6 6 0 7H-26Z",shell)+
    path(face,yellow)+
    line("M-21 3H-12",graphite,.83)+
    disc(-22,-1.9,1,steel,ink,.38)+disc(-17,-1.9,1,steel,ink,.38)+
    disc(0,0,5.7,graphite,ink)+disc(0,0,3.6,silver,ink,.4)+disc(0,0,1.75,steel,ink,.38);
  return side(x,y,r,reverse?g("scale(-1 1)",arm):arm);
}

function scraper() {
  // The crossbar sits in front of the 18-unit drum and links both ends of the fork.
  return join(
    housing(19,-1,10,3,50,5,1,dark),
    housing(18.9,-1,15,3.2,50,1.5,.6,paint),
    front(22,1,11,rect(0,0,5,3,.6,paper)+rect(41,0,5,3,.6,paper)),
    side(0,-1,18,
      path("M-26-5V7H-6Q0 11 7 6L22-2V-8H-2Z",yellow)+
      path("M-25 7L-22 10H-4Q2 14 9 8L24 0 22-2 7 6Q0 11-6 7Z",shell)+
      rect(-22,-2,10,4,1,graphite)+line("M-20 0H-14",paper,.74)+
      disc(0,0,6.2,ink,ink)+disc(0,0,4.45,steel,ink)+disc(0,0,2.6,silver,ink)+
      disc(13,-4,.85,steel,ink)+disc(18,-4,.85,steel,ink))
  );
}

function steps(x,y,z) {
  return join(
    side(x,y+3,z,line("M1 0V-15H14V0",graphite,2.2)),
    ...[0,7,14].map(i=>housing(x,y,z-i,15,5,1.7,1.1,light)+
      top(x,y,z-i+1.72,line("M3 1.7H12M3 3.2H12",steel,.58)))
  );
}

function hood() {
  return join(
    housing(-98,5,29,44,38,3,4,dark),
    housing(-97,6,32,42,36,13,6,paint),
    side(-91,6,34,vents(12,5,1.8)),
    badge(-63,6,41),
    top(-91,14,45,rect(0,0,18,20,2,graphite)+
      repeat(6,i=>line(`M${2.5+i*2.6} 2V18`,steel,.75))),
    // Small filler cap and a sleeved exhaust.
    top(-68,34,45,disc(0,0,2.6,graphite,ink)+disc(0,0,1.2,silver)),
    housing(-69,12,45,6,6,2,2,dark),
    at(-66,15,47,path("M-1.65 0V-11H1.65V0Q0 1.5-1.65 0",graphite)+
      line("M.65 -2V-10",alloy,.58)+`<ellipse cy="-11" rx="1.65" ry=".9" fill="${black}" stroke-width=".6"/>`)
  );
}

function driverSeat(x,y,z) {
  return join(
    housing(x+2,y+2,z,11,12,4,2,dark),
    housing(x,y,z+4,16,16,3.1,4,[graphite,slate,alloy]),
    housing(x,y,z+6,3,16,12,1.5,[graphite,slate,steel]),
    front(x+3,y+2,z+7,rect(0,0,12,10,1.6,graphite,ink,.4)+line("M2 2H10M2 4H10",steel,.55)),
    tube([[x+3,y,z+5],[x+3,y,z+10],[x+12,y,z+10]],2.1,slate)
  );
}

function controls(x,y,z) {
  return join(
    housing(x-2,y-5,z,5,10,8,1,dark),
    tube([[x,y,z+6],[x-4,y,z+15]],1.75,slate),
    top(x-4,y,z+15,line("M-4 0H4M0 0V5",graphite,1.1)+
      disc(0,0,5.1,"none",ink,1.5)+disc(0,0,1.65,alloy,ink)),
    tube([[x-5,y-10,z],[x-5,y-10,z+9],[x-3,y-10,z+13]],.95,silver),
    at(x-3,y-10,z+13,disc(0,0,1.9,graphite,ink))
  );
}

function canopy() {
  return join(
    // Rear roll cage with an unobstructed view of the steering column.
    housing(-54,38,28,4,3.5,36,1,dark),
    tube([[-53,39,61],[-30,39,61],[-25,39,57],[-25,39,30]],1.65,graphite),
    tube([[-50,41,31],[-50,41,39],[-23,41,39],[-23,41,29]],1.3,yellow),
    driverSeat(-49,16,29),
    controls(-25,24,29),
    housing(-55,6,28,4.5,4,36,1,dark),
    tube([[-53,8,58],[-46,8,64]],2.6,graphite),
    tube([[-49,5,29],[-49,5,40],[-47,5,42],[-40,5,42],[-40,5,29]],1.3,yellow),
    tube([[-24,5,29],[-24,5,39],[-22,5,41],[-19,5,41],[-19,5,28]],1.35,yellow),
    // Recessed underside and yellow canopy with a small amber beacon.
    housing(-58,4,62,40,40,1.8,4,dark),
    housing(-59,3,63.7,42,42,3.3,4.6,paint),
    top(-54,8,67,rect(0,0,32,32,4,"none",paper,.64)),
    beacon(-52,13,67)
  );
}

function glassCab() {
  return join(
    housing(-57,6,28,38,36,5,3,paint),
    housing(-56,7,33,36,34,32,2,dark),
    // Two panes around a slim centre pillar, door seal, handles and wiper.
    side(-56,7,33,rect(2,1,32,30,1.6,slate,ink,.8)+
      rect(3.5,2.5,20,27,1,graphite,ink,.78)+rect(25,2.5,7.5,27,1,graphite,ink,.68)+
      path("M4 28H18L4 13Z",slate,"none")+line("M4 11L21 29",steel,.68)+
      line("M6 4V9",paper,1.05)+line("M1 4V30",alloy,.68)),
    front(-20,7,33,rect(1.6,2.2,30.8,28.3,1.25,slate,ink,.66)+
      path("M2 10L19 30H31L7 2.6H2Z",steel,"none")+
      line("M10 2.8L32 28",alloy,1.25)+
      line("M17 2L10 16M9 10L13 23",ink,.93)+disc(17,2,1.1,ink)),
    tube([[-52,4,26],[-52,4,39],[-52,7,41]],1.35,yellow),
    tube([[-23,5,28],[-23,5,41],[-23,7,43]],1.35,yellow),
    // Wing mirrors and fender lamps.
    ...[1,47].map(y=>tube([[-23,24,62],[-23,y,62],[-23,y,57]],1.1,graphite)+
      housing(-25,y-1.2,52,4,2.4,7,1,dark)),
    housing(-58,5,64,40,38,2,4,dark),
    housing(-59,4,66,42,40,3.2,4.8,paint),
    housing(-53,10,69,29,28,1,4,paint),
    ...[8,34].map(y=>front(-18,y,60,rect(0,0,5,3,1,paper,ink,.9))),
    beacon(-55,14,69.2)
  );
}

function singleDrum() {
  return join(
    wheel(-72,34,12,17,true),
    housing(-95,7,13,72,34,10,4,dark),
    housing(-95,5,19,48,38,10,3,paint),
    wheel(-72,2,12,17,true),
    housing(-96,1,34,43,9,2.1,2,dark),
    housing(-57,4,23,38,40,6,3,paint),
    // Articulated neck and the far bearing. The roller conceals the far end.
    housing(-29,11,13,12,26,10,1.5,dark),
    housing(-23,-1,13,5,50,11,1,paint),
    housing(-23,48,15,26,2,10,1,paint),
    wheel(0,0,48,18),
    '<g class="single">', yoke(0,-1,18,false), '</g>',
    '<g class="cab">', scraper(), '</g>',
    steps(-47,-1,22),
    hood(),
    '<g class="single">', canopy(), '</g>',
    '<g class="cab">', glassCab(), '</g>'
  );
}

function tandem() {
  return join(
    wheel(-60,0,40,15),
    yoke(-60,-1,15,true),
    housing(-46,3,11,32,34,11,2,dark),
    housing(-48,2,21,36,36,5,2,paint),
    housing(-76,0,29,31,40,2.2,3,dark),
    housing(-75,1,31,30,38,10,5,paint),
    side(-70,1,33,vents(10,3,2)),
    top(-69,21,41,disc(0,0,4,graphite,ink)+disc(0,0,2.4,steel)),
    wheel(0,0,40,15),
    yoke(0,-1,15,false),
    housing(-16,0,29.8,32,40,2,3,dark),
    housing(-16,1,31.8,32,38,7.4,4.5,paint),
    front(16,6,33,rect(0,0,28,4.2,1.7,graphite)+
      rect(1,1,5,2.2,.7,paper)+rect(22,1,5,2.2,.7,paper)+line("M9 2H19",alloy,.6)),
    top(-9,8,39.2,rect(0,0,19,24,3,yellow,alloy,.5)+disc(14,18,2.5,slate,ink)),
    badge(6,1,38.4),
    // Low entry and an open rollover bar distinguish the tandem silhouette.
    steps(-38,-1,19),
    tube([[-44,32,26],[-44,32,63],[-44,30,65],[-44,8,65],[-44,6,63],[-44,6,26]],3.25,graphite),
    housing(-47,4,25,6,5,16,1,dark),
    housing(-47,30,25,6,5,16,1,dark),
    housing(-46,5,62.5,4,28,4,1,dark),
    beacon(-44,10,66.5),
    tube([[-41,37,26],[-41,37,37],[-38,37,39],[-23,37,39],[-21,37,37],[-21,37,26]],1.5,yellow),
    driverSeat(-43,12,26),
    controls(-17,20,26),
    tube([[-42,3,26],[-42,3,36],[-40,3,38],[-35,3,38],[-33,3,36],[-33,3,26]],1.4,yellow),
    tube([[-19,3,26],[-19,3,36],[-17,3,38],[-14,3,38],[-14,3,32]],1.4,yellow)
  );
}

function model(name,width,art) {
  // Centre both widths on the same track. All contact points keep their lateral
  // offset from the edge of the asphalt throughout the 30-degree translation.
  const x = 178, inset = (48-width)/2;
  return g(`translate(${x+inset} ${n((x-inset)*k+88)})`, "\n"+art+"\n",` class="${name}"`);
}
const art = join(
  "<defs>"+drumFinish(18)+drumFinish(15)+"</defs>",
  '<g class="roller" stroke="#2c2f2f" stroke-width=".68">',
  model("tractor",48,singleDrum()),
  model("tandem",40,tandem()),
  "</g>"
);
const start = "<!-- Rollers: generated by scripts/build-road-rollers.mjs -->";
const end = "<!-- End rollers -->";
if (!svg.includes(start) || !svg.includes(end)) throw new Error("Missing roller illustration markers");
if (/NaN|undefined|Infinity/.test(art)) throw new Error("Invalid projection");
await writeFile(source, svg.slice(0,svg.indexOf(start)+start.length)+"\n"+art+"\n"+svg.slice(svg.indexOf(end)));
