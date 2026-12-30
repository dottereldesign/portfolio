// A full timetable • static arrangements, with independently addressable props.
import {
  g, part, at, side, front, top, box, cylinder, path, line, rect, disc, repeat, n,
  paper, shell, silver, trim, alloy, steel, slate, graphite, ink, black,
  yellow, orange, ivory, dark
} from "./story-iso.mjs";

const place = (x,y,art,s=1) => g(`translate(${x} ${y}) scale(${s})`, art);
const oval = (rx,ry,fill,stroke=ink) => g(`scale(1 ${n(ry/rx)})`, disc(0,0,rx,fill,stroke,.9));
const star = (r,colour,sw=.72) => path("M"+repeat(10,i=>{
  const a = i*Math.PI/5, radius = i%2 ? r*.49 : r;
  return `${n(Math.sin(a)*radius)} ${n(-Math.cos(a)*radius)} `;
})+"Z",colour,ink,sw);
const rod = (d,width,fill) => line(d,ink,width+1.35)+line(d,fill,width);

function coffee() {
  return path("M-18-43L-14 0Q0 14 14 0L18-43Z",paper)+
    path("M9-37L7 4Q12 3 14 0L18-43Z",shell,"none")+line("M14 0L18-43")+
    path("M-17-32Q0-16 17-32L15-12Q0 2-15-12Z",graphite)+
    path("M2-21L-5-14H-1L-2-8 5-16H1Z",yellow,"none")+
    path("M-20-45V-40A20 11.5 0 0 0 20-40V-45Z",slate)+
    place(0,-45,oval(20,11.5,graphite))+
    path("M-17-48V-45A17 9.8 0 0 0 17-45V-48Z",steel)+
    place(0,-48,oval(17,9.8,slate)+oval(12,6.9,graphite)+line("M-12 1Q-10 4-8 4",black,2.1));
}

function pencil() {
  return path("M0 0L11-4H85V4H11Z",yellow)+
    path("M11 1H85V4H11Z",orange,"none")+
    line("M12-2H76",paper,.9)+
    path("M0 0L11-4Q15-2 11 0Q15 2 11 4Z",paper)+path("M0 0L4-1.5V1.5Z",ink)+
    rect(81,-4,10,8,2,orange)+rect(77,-4.5,7,9,1,silver)+line("M79-3V3M82-3V3",steel,.72);
}

function medal(tint) {
  return path("M-7 3L-9 27L-3 23L2 27L4 4Z",tint)+
    path("M1 4L6 25L10 20L16 22L8 3Z",graphite)+
    disc(0,1.6,13,orange)+disc(0,0,13,yellow)+disc(0,0,10,yellow)+star(8,paper);
}

const schedule = [
  [0,0,2,yellow],[0,3,2,graphite],[1,1,3,graphite],[1,5,1,orange],
  [2,0,1,orange],[2,2,3,yellow],[3,0,3,graphite],[3,4,2,yellow],
  [4,2,2,graphite],[4,5,1,orange],[5,0,2,yellow],[6,1,3,graphite],
];

function planner() {
  const grid = repeat(8,i=>line(`M${10+18*i} 19v60`,alloy,.5))+
    repeat(7,i=>line(`M10 ${19+10*i}H136`,alloy,.5))+
    repeat(7,i=>g(`translate(${19+18*i} 85) scale(1 -1)`,
      `<text font-family="Arial,sans-serif" font-size="6.5" font-weight="700" text-anchor="middle" y="2" fill="${ink}" stroke="none">${"MTWTFSS"[i]}</text>`))+
    schedule.map(([day,slot,span,fill])=>{
      const x=11.5+18*day, y=79-(slot+span)*10+1;
      return rect(x,y,15,span*10-2,1.6,fill,ink,.52)+
        line(`M${x+2} ${y+span*10-5}h8`,fill===graphite ? paper:ink,.85);
    }).join("");
  const bindings = repeat(8,i=>at(10+18*i,98,10,
    place(0,0,oval(3.1,1.8,ink))+
    rod("M0 0C-1-15 13-21 13-10V-5Q13-3 11-2",2,silver)+line("M.6-5Q3-12 7-13",paper,.8)));
  return place(27,139,
    part("coffee",at(-30,48,0,place(0,0,coffee(),1.24)))+
    part("cover",box(-2,-2,0,150,111,4,dark,4)+
      [yellow,orange,silver].map((fill,i)=>box(141,19+19*i,4,14,15,1.6,fill,2)).join("")+
      box(0,0,4,146,106,6,[paper,shell,silver],3)+
      side(0,0,5,line("M6 1H141M11 3H138",alloy,.48))+
      front(146,2,5,line("M0 1H99M8 3H93",steel,.42)))+
    part("week",top(0,0,10,grid))+part("rings",bindings)+
    part("pencil",top(25,6,13,g("rotate(3)",pencil())))+
    part("student",top(133,96,13,g("rotate(20)",medal(orange))))+
    part("project",top(161,85,0,g("rotate(-12)",medal(yellow))))
  );
}

export const originalPlanner = ["Weekly planner", "A ring-bound week of shifts and classes, a pencil, a takeaway coffee and two medals.", planner()];

function pass() {
  return rect(0,0,51,34,3,paper)+
    path("M0 9H51V3Q51 0 48 0H3Q0 0 0 3Z",yellow)+
    rect(20,2,11,3,1.5,ink)+
    rect(4,13,15,17,2,shell,alloy)+disc(11.5,19,3.6,slate,slate)+
    path("M5 30C5 21 18 21 18 30Z",slate,"none")+
    line("M24 16H42M24 20H36M24 26H46",slate,1.2)+
    line("M24 29H41",alloy,.7);
}



// Each page uses the same example week. All dimensions below are in page space,
// with day headings on the upper edge and time progressing down the sheet.
function week({ start=0, count=7, w=20, h=12, blocks=true, band=false }={}) {
  const days=repeat(count,i=>g(`translate(${(i+.5)*w} 7) scale(1 -1)`,
    `<text font-family="Arial,sans-serif" font-size="8" font-weight="700" text-anchor="middle" y="2.6" fill="${band?paper:ink}" stroke="none">${"MTWTFSS"[i+start]}</text>`));
  const lines=repeat(count+1,i=>line(`M${i*w} 0v${-6*h}`,alloy,.55))+
    repeat(7,i=>line(`M0 ${-h*i}h${count*w}`,alloy,.55));
  const slots=schedule.map(([day,slot,span,fill],i)=>{
    if(!blocks || day<start || day>=start+count) return "";
    const x=(day-start)*w+1.5, y=-(slot+span)*h+1.5;
    return part("slot-"+i,rect(x,y,w-3,span*h-3,1.8,fill,ink,.55)+
      line(`M${x+2.5} ${y+span*h-6.5}h${w*.45}`,fill===graphite?paper:ink,1.05));
  }).join("");
  return lines+(band?rect(0,1,count*w,12,1.8,graphite):"")+days+slots;
}

function spine(x,y,z,count,pitch) {
  return part("binding",repeat(count,i=>at(x+pitch*i,y,z,
    oval(3.5,1.9,graphite)+rod("M0 0C-2-16 14-23 14-10V-4L11-2",2.6,silver)+
    line("M.3-5Q3-12 8-14",paper,1))));
}

function newWeek() {
  const pages=box(-3,-3,0,179,130,4,[orange,yellow,orange],5)+
    box(0,0,4,173,124,11,ivory,3)+
    side(0,0,4,line("M5 4H135M14 8H163",alloy,.55))+
    front(173,0,4,line("M3 4H113M7 8H105",steel,.5))+
    top(0,0,15,rect(4,3,165,119,2,shell,trim)+
      line("M123 8H164V46M137 13H164M155 17H164",trim,.6))+
    top(0,0,15.5,path("M2 0H108L173 22V121Q173 124 170 124H3Q0 124 0 121V3Q0 0 2 0Z",paper));
  // A lifted corner reveals next week's page and its ribbon underneath.
  const fold=top(149,5,15,path("M0 7V-17L6-12 12-17V7Z",yellow))+
    at(108,0,15.5,path("M0 0Q47 3 87 24.8L0 0Z",trim,ink,.5)+
      path("M0 0Q28 1 59-19Q59 6 87 24.8Q52 4 0 0Z",shell)+
      path("M8 0Q28 2 58-18Q38-5 39 3Z",paper,"none"));
  return place(24,136,
    part("cup",at(-37,54,0,place(0,0,coffee(),1.25)))+
    part("paper",pages)+part("week",top(13,95,15.5,week({w:21,h:11,band:true})))+
    spine(10,117,15.5,11,15)+part("page-curl",fold)+
    part("highlighter",top(20,13,16,g("rotate(2)",pencil())))+
    part("award",top(198,67,0,g("rotate(6)",medal(orange))))
  );
}

function diary() {
  const shellArt=box(-3,-3,0,194,105,5,dark,5)+
    box(0,0,5,102,99,7,ivory,2)+box(104,0,5,84,99,7,ivory,2)+
    side(0,0,6,line("M3 2H99M4 4H96M107 2H185M108 4H182",trim,.5))+
    front(188,2,5,line("M0 2H91M5 4H80",steel,.5));
  const pages=top(9,76,12,week({count:4,w:21,h:11}))+
    top(114,76,12,week({start:4,count:3,w:21,h:11}));
  const rings=repeat(6,i=>at(97,8+i*16,12,oval(2.8,1.8,ink)+place(12,6.93,oval(2.8,1.8,ink))+
    rod("M0 0C0-14 12-6 12 7",2,silver)));
  const lanyard=rod("M14 3C54-34 104-16 83-2C67 9 57-14 16 3",6,graphite)+
    line("M18 2C47-15 78-29 90-12",silver,.9)+
    g("matrix(1 -.57735 1 .57735 -10 19)",pass()+rect(22,-4,7,8,1,silver)+line("M24-2H27",ink));
  return place(31,98,
    part("diary",shellArt)+part("week",pages)+part("rings",rings)+
    part("flags",repeat(3,i=>box(185,31+i*20,11,13,15,1,[orange,yellow,slate][i],2)))+
    part("ribbon",top(96,11,12,path("M0 0V-31L4-26 8-31V0Z",orange)))+
    part("pen",top(9,-16,1,g("rotate(-3) scale(.78)",pencil())))+
    part("staff-pass",place(57,91,lanyard,.95))
  );
}

function tent() {
  const frame=box(-2,-3,0,156,92,4,dark,4)+
    front(150,0,0,path("M0 4L41 83H47L88 4Z",slate)+path("M13 7L44 67L76 7Z",shell))+
    path("M0-4L41-118L47-114L5 0Z",graphite);
  const sheet=g("matrix(1 .57735 .47 -1.29 0 -5)",
    rect(0,0,150,88,3,graphite)+
    rect(2,3,146,84,2,silver)+rect(3,6,144,81,1.5,paper)+
    place(12,62,week({w:18,h:8.1,band:true})));
  const loops=repeat(10,i=>place(46+14*i,-108+.57735*(11+14*i),
    oval(2.7,1.7,graphite)+rod("M0 0C-1-11 8-17 10-7L8-4",2,yellow)));
  return place(38,131,
    part("tent",frame)+part("calendar",sheet)+part("loops",loops)+
    part("pen",top(30,-13,2,pencil()))+
    part("awards",top(174,38,1,g("rotate(20)",medal(orange)))+
      top(198,51,1,g("rotate(-13)",medal(yellow))))+
    part("takeaway",at(139,123,0,place(0,0,coffee(),1.1)))
  );
}



// An exploded view of the working week. The empty cells mark the landing points.
function slots() {
  const frame=box(-3,-3,0,173,117,4,dark,5)+box(0,0,4,167,111,6,ivory,4)+
    top(12,83,10,week({w:20,h:11,blocks:false}))+spine(14,103,10,8,20);
  const heights=[33,0,0,0,57,0,0,0,0,0,74,0];
  const events=schedule.map(([day,slot,span,fill],i)=>{
    const x=12+20*day+1.5, y=83-(slot+span)*11+1.5, z=heights[i];
    const sides=fill===graphite?[graphite,ink,black]:[fill,fill,fill===yellow?orange:slate];
    const guides=z ? at(x+(i===10?7:0),y,10,`<g stroke-dasharray="2 2">${line("M0 0v-"+n(z*1.15),steel,.7)}</g>`):"";
    const h=span*11-3;
    return part("shift-"+i,guides+box(x,y,10+z,17,h,4.3,sides,1.65)+
      top(x,y,14.3+z,line(`M3 ${h-3.4}h8`,fill===graphite?paper:ink,1)) );
  }).join("");
  const marks=repeat(3,i=>top(18+20*i,9,10,rect(-3,-3,6,6,1,shell)+
    line("M-2 0L0-2 4 3",ink,1.1)));
  return place(36,126,
    part("board",frame+marks)+events+
    part("spares",box(182,34,0,17,21,4.3,dark,2)+box(182,34,5,17,21,4.3,yellow,2)+
      box(182,34,10,17,21,4.3,orange,2)+top(182,34,14.3,line("M3 15H11",ink,1.3)))+
    part("pencil",top(9,-18,1,g("rotate(-4)",pencil())))+
    part("rosette",top(-20,32,0,g("rotate(12) scale(.82)",medal(yellow))))
  );
}

function pinboard() {
  const pin=(x,y,c=orange)=>place(x,y,disc(0,0,2.2,trim)+line("M0 0L-2 2",ink)+
    disc(-2,2,2.7,c)+disc(-2.7,3,.8,paper,"none"));
  const photo=rect(-17,-15,34,30,.6,paper)+rect(-14,-10,28,22,0,silver)+
    disc(-7,7,3,yellow,"none")+path("M-14-9L-5 3 2-4 7 6 14-4V-10H-14Z",steel,ink,.6)+
    path("M-9-2L-5 3 0-2-5 0Z",paper,"none")+pin(0,13);
  const notes=rect(0,0,25,20,.6,yellow)+path("M0 0H6V6Z",paper)+
    line("M6 12H19M7 8H15",ink,.8)+pin(13,17,slate);
  return place(56,121,
    part("frame",box(-2,-25,-4,10,74,4,dark,2)+
      box(191,-25,-4,10,74,4,dark,2)+
      box(0,0,0,200,9,99,ivory,1.5)+
      side(0,0,0,rect(4,4,192,91,1,trim)+rect(6,6,188,87,.5,shell)))+
    part("calendar",side(10,0,10,rect(0,0,138,80,.6,paper)+
      place(6,61,week({h:9,w:18}))+pin(4,76)+pin(134,76)))+
    part("photo",side(171,0,66,g("rotate(-9)",photo)))+
    part("note",side(158,0,16,g("rotate(7)",notes)))+
    part("rail",box(0,-15,0,200,16,5,dark,1.2))+
    part("pencil",top(73,-10,6,pencil()))+
    part("cup",at(232,40,0,place(0,0,coffee(),1.11)))+
    part("prize",top(117,-45,0,g("rotate(8)",medal(orange)))),.91
  );
}

function lateNight() {
  const body=box(0,0,0,155,100,7,ivory,3)+
    side(0,0,0,line("M4 2H149M13 4H148",trim))+
    top(11,72,7,week({w:19,h:10,band:true}))+spine(11,92,7,8,19);
  const arm=rod("M0 0L-11-47 49-86",4,graphite)+
    rod("M5 0L-6-43 53-82",1.4,steel)+
    disc(0,0,6,slate)+disc(-9,-45,6,graphite)+disc(-9,-45,2,silver)+disc(51,-84,6,slate);
  const shade=g("translate(51 -84) rotate(-27)",
    rect(-5,-8,10,13,1,graphite)+path("M-8 0L-19 20Q0 32 19 20L8 0Z",yellow)+
    path("M8 1L18 20H8L4 1Z",orange,"none")+
    line("M-7 4L-14 16",paper,1.6)+place(0,20,oval(19,8,shell)+oval(16,6,paper)+disc(1,0,4.6,yellow)));
  return place(43,145,
    part("lamp-base",cylinder(-24,24,0,17,5,dark)+cylinder(-24,24,5,14,3,ivory)+
      cylinder(-17,20,8,2,2,orange))+
    part("planner",body)+
    part("lamp-arm",at(-24,24,8,arm))+part("shade",at(-24,24,8,shade))+
    part("coffee",at(128,128,0,place(0,0,coffee(),1.05)))+
    part("pencil",top(31,-12,1,g("rotate(2) scale(.94)",pencil())))+
    part("awards",top(170,62,0,g("rotate(12) scale(.78)",medal(orange)))+
      top(184,41,0,g("rotate(-22) scale(.75)",medal(yellow))))
  );
}

export const timetable = [
  ["Fresh page", "A spiral week with a corner curling back to reveal a ribbon bookmark.", newWeek()],
  ["On call", "A staff pass and lanyard beside a two-page diary of shifts and classes.", diary()],
  ["Flip calendar", "A desktop tent planner with gold rings, two medals and a takeaway cup.", tent()],
  ["Time blocks", "Shifts and class blocks suspended above the empty spaces of a week.", slots()],
  ["Pinboard", "A seven-day roster pinned up beside an alpine photograph and a yellow note.", pinboard()],
  ["Late night", "An adjustable yellow study lamp reaching over the week’s timetable.", lateNight()],
];
