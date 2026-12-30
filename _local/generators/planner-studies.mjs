// Four desk studies. Each appointment is addressable independently of its ruling.
import {
  g, part, at, side, front, top, box, cylinder, path, line, rect, disc, repeat, n,
  paper, shell, silver, trim, alloy, steel, slate, graphite, ink, black,
  yellow, orange, ivory, dark,
} from "./story-iso.mjs";

const place = (x,y,art,s=1) => g(`translate(${x} ${y}) scale(${s})`, art);
const metal = [silver,trim,alloy];
const light = [paper,paper,shell];
const join = (...items) => items.join("\n");
const rod = (d,w,c) => line(d,ink,w+1.4)+line(d,c,w);
const text = (x,y,size,letters,fill=ink) =>
  `<text transform="translate(${x} ${y}) scale(1 -1)" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="${size}" fill="${fill}" stroke="none">${letters}</text>`;
const days = ["MON","TUE","WED","THU","FRI","SAT","SUN"];
const blocks = [
  [0,0,2,yellow],[0,3,3,graphite],[1,2,2,orange],[1,5,1,graphite],
  [2,1,2,graphite],[2,4,2,yellow],[3,0,3,yellow],[3,4,1,orange],
  [4,1,2,graphite],[4,4,2,orange],[5,0,2,orange],[6,3,3,graphite],
];

function entry(i,x,y,w,h,fill) {
  const c = fill===graphite ? paper : ink;
  return part(`entry-${i}`,rect(x,y,w,h,1.8,fill,ink,.5)+
    line(`M${x+3} ${y+h-3.5}h${n(w*.47)}`,c,1.15)+
    (h>13 ? line(`M${x+3} ${y+h-6.5}h${n(w*.27)}`,c,.75) : ""));
}

function ruledWeek() {
  return part("timetable",repeat(8,i=>line(`M${20*i} 0V78`,alloy,.5))+
    repeat(7,i=>line(`M0 ${13*i}H140`,alloy,.5))+
    days.map((day,i)=>text(10+20*i,82,7,day[0])).join("")+
    line("M0 90H140",steel,.72)+
    blocks.map(([day,slot,span,c],i)=>entry(i,day*20+1.5,79-(slot+span)*13,17,13*span-2,c)).join(""));
}

function clip() {
  // Return spring, bent steel wire handle, rubber jaw and two riveted brackets.
  return join(
    box(0,0,0,66,16,2,metal,3),
    top(0,0,2,disc(5,8,2,paper)+disc(61,8,2,paper)),
    part("bail",top(0,0,6,rod("M17 9L19 23Q20 28 24 28H42Q46 28 47 23L49 9",3,alloy)+
      line("M19 18L20 23Q21 27 25 27H42",paper,1))),
    ...[9,51].map(x=>box(x,3,2,6,9,6,ivory,1.5)),
    side(9,4,6,rod("M0 0H48",5.5,silver)+line("M0 1H47",paper,1)+
      repeat(7,i=>line(`M${18+2*i} -2.5v5`,ink,.85))),
    part("jaw",top(0,0,3,rod("M6 -10H60Q62 -10 61 -7L54 6M12 6L5 -7Q4 -10 6 -10",3.2,shell))+
      [6,51].map(x=>box(x,-13,0,10,7,6,dark,2)).join(""))
  );
}

function badge() {
  return part("lanyard",rod("M26 55Q-14 59 -12 80C-9 106 33 89 10 74L22 55",3,yellow)+
    rect(0,0,42,52,4,shell)+rect(2,2,38,48,3,paper)+rect(2,38,38,12,2,graphite)+
    rect(10,45,22,8,1.7,alloy)+disc(21,49,2,paper)+
    disc(21,26,9.5,orange)+path("M21 20C14 25 13 29 16 31Q19 33 21 30Q23 33 26 31C29 29 28 25 21 20Z",paper)+
    line("M9 11H33M13 7H29",graphite,1.3));
}

function clipboard() {
  return join(
    box(0,0,0,172,139,5,dark,6),
    box(6,5,5,160,125,3,ivory,2),
    box(7,7,8,158,123,1,light,2),
    top(16,20,9,ruledWeek()),
    part("spring-clip",at(53,124,9,clip())),
    top(-13,6,11,g("rotate(27) scale(.92)",badge())),
    part("mechanical-pencil",top(185,10,5,g("rotate(92)",
      path("M0 0L12 -3H93V3H12Z",silver)+path("M0 0L5 -1V1Z",black)+
      rect(10,-3.7,86,7.4,1.3,graphite)+rect(40,-3.7,48,7.4,1,yellow)+
      rect(96,-2,6,4,.8,silver)+line("M15 2H37M43 2H85",paper,.75)+
      rod("M91 2L87 6H68",1.7,silver))))
  );
}

function watch() {
  return part("watch",join(
    top(0,0,0,rect(-11,-66,22,123,5,graphite)+rect(-11,44,22,9,2,alloy)+
      repeat(6,i=>disc(0,-58+6*i,1.1,silver))+line("M-8 22V42M8 22V42M-8 -22V-59M8 -22V-59",steel,.8)),
    box(18,-3,2,5,6,4,metal,1),
    cylinder(0,0,0,20,6,metal),cylinder(0,0,6,19,2,dark),
    top(0,0,8,disc(0,0,16,paper)+
      repeat(12,i=>g(`rotate(${i*30})`,line(`M0 14V${i%3 ? 12.5 : 11}`,ink,i%3 ? .9 : 1.75)))+
      part("hands",line("M-6 4L0 0L10 6",ink,1.75)+line("M0 0L-3 -11",orange,1.3)+disc(0,0,2,yellow)))
  ));
}

function portrait() {
  const dayRows = days.map((name,i)=>g(`translate(0 ${6*22-i*22})`,
    rect(0,0,116,20,2.6,paper,alloy,.6)+
    rect(0,0,21,20,2.6,i<5?shell:yellow)+text(10.5,8,6.3,name)+
    repeat(5,j=>line(`M${37+15*j} 1v18`,trim,.42))+
    blocks.map(([day,slot,span,c],j)=>day===i ? entry(j,23+slot*15,2.3,span*15-2,15.4,c) : "").join("")
  )).join("");
  return join(
    box(0,0,0,154,190,4,dark,7),
    ...[yellow,orange,silver].map((t,i)=>box(144,89+i*27,4,17,23,1.5,t,2)),
    box(4,5,4,145,180,7,ivory,5),
    front(149,7,4,line("M3 2H170M4 4H172",alloy,.55)),
    top(20,14,11,part("day-rows",dayRows)+
      line("M0 161H26M32 161H41",ink,3)+
      repeat(3,i=>disc(98+i*7.5,161,2.25,[yellow,orange,graphite][i]))),
    part("rings",repeat(10,i=>at(10,19+17*i,11,
      top(0,0,0,disc(0,0,2.7,ink))+
      rod("M0 0C0-13-17-7-17 3V11Q-17 14-13 12",2.5,silver)+
      line("M-1-3Q-3-6-8-5",paper,.85)))),
    at(190,91,0,watch())
  );
}

function book(cover,height) {
  return join(
    box(0,0,0,166,153,2,cover,2.5),
    box(2,2,2,162,149,height-4,light,1),
    front(164,3,3,line(`M0 1H142M10 ${height-7}H146`,trim,.5)),
    box(0,0,height-2,166,153,2,cover,2.5),
    side(0,0,0,rect(0,0,166,height,2,cover)+
      line(`M7 1V${height-1}M11 1V${height-1}M152 1V${height-1}M156 1V${height-1}`,silver,.9)+
      rect(25,height/2-1.5,42,3,1,cover===graphite?shell:graphite,"none"))
  );
}

function prize(name,colour,symbol) {
  // The rim is an ellipse in projection. The handles sit behind the bowl.
  const handle=rod("M9 -42C24 -47 22 -29 9 -28",2.3,colour);
  return part(name,join(
    box(-13,-12,0,26,24,7,dark,1.5),
    side(-9,-12,1,rect(0,0,18,5,.75,yellow)+line("M3 2.5H15",steel,.65)),
    cylinder(0,0,7,8,2.4,metal),
    path("M-8 -11Q-2 -14 -2 -22H2Q2 -14 8 -11Q0 -5 -8 -11Z",colour),
    cylinder(0,0,17,3,3,[paper,colour,orange]),
    handle,g("scale(-1 1)",handle),
    path("M-14 -45Q-13 -22 0 -22Q13 -22 14 -45Z",colour),
    path("M-11 -40Q-10 -29 -5 -27L-8 -39Z",paper,"none"),
    path("M5 -25Q12 -31 13 -42L9 -39Q10 -32 5 -25Z",colour===yellow?orange:trim,"none"),
    symbol,
    place(0,-45,g("scale(1 .57735)",disc(0,0,15,colour)+disc(0,0,12.5,colour===yellow?orange:alloy)+
      path("M-11 4Q0 -6 11 4Q0 20 -11 4Z",colour,"none")))
  ));
}

function honours() {
  return join(
    part("books",book(graphite,13)+at(5,-3,13,book(shell,14))+
      front(170,48,20,path("M-8 0V-22L0-16L8 -22V0Z",orange))),
    part("pad",box(9,0,27,158,108,3,ivory,2)+
      side(9,0,27,line("M3 1.5H155",trim,.5))+
      top(18,9,30,ruledWeek())),
    at(45,127,27,prize("student",yellow,path("M0 -36L1.6 -33L5 -32.6L2.4 -30L3 -27L0 -28.6L-3 -27L-2.4 -30L-5 -32.6L-1.6 -33Z",paper))),
    at(101,127,27,prize("project",shell,line("M-3 -34L-6 -31L-3 -28M3 -34L6 -31L3 -28M1 -35L-1 -27",graphite,1.2))),
    part("flags",[yellow,orange,graphite].map((c,i)=>box(138,128,27+3*i,20,14,3,c,1)).join(""))
  );
}

// Two complementary profiles let a shift magnet key into the next one.
function magnet(height,colour,base,cap,mark=true) {
  const notch="c-2 0 -1.5 -2 -1.5 -3.6a3.5 3.5 0 1 0 -7 0c0 1.6 .5 3.6 -1.5 3.6";
  const tab="c2 0 1.5 -2 1.5 -3.6a3.5 3.5 0 1 1 7 0c0 1.6 -.5 3.6 1.5 3.6";
  const shape=`M2 0H5${base?tab:"h10"}H18Q20 0 20 2V${height-2}q0 2 -2 2H15${cap?notch:"h-10"}H2Q0 ${height} 0 ${height-2}V2Q0 0 2 0Z`;
  return path(shape,steel)+place(-1.5,1.5,path(shape,colour)+
    (mark?line(`M4 ${height-10}h11M4 ${height-13}h6`,colour===graphite?paper:ink,1.25):""));
}

function puzzle() {
  const combinations=[
    [49,graphite,yellow],[24,yellow,orange],[67,paper,graphite],[39,orange,graphite],
    [23,graphite,paper],[51,yellow,null],[74,null,silver],
  ];
  const blocks=combinations.map(([h,lower,upper],i)=>part(`tile-${i}`,
    place(22*i+1,0,(upper?place(0,h+1,magnet(99-h,upper,true,false)):"")+
      (lower?magnet(h,lower,false,true):"")))).join("");
  return join(
    box(0,0,0,178,140,6,dark,7),box(0,0,6,178,140,3,ivory,7),
    top(0,0,9,rect(9,9,160,107,4,silver)+
      repeat(8,i=>line(`M${12+22*i} 12v100`,steel,.5))+
      repeat(5,i=>line(`M12 ${22+20*i}h154`,alloy,.55))+
      repeat(7,i=>text(23+22*i,122,7.6,days[i]))),
    top(12,12,9,blocks),
    part("spare-yellow",top(135,-34,0,g("rotate(78)",magnet(48,yellow,true,false)))),
    part("spare-orange",top(192,31,0,g("rotate(9)",magnet(74,orange,false,true))))
  );
}

export const plannerStudies = [
  ["Clipboard","A clipped weekly schedule, a support work ID badge and a mechanical pencil.",place(24,125,clipboard(),.99)],
  ["Day by day","A portrait planner with seven rows of appointments and a wristwatch.",place(17,132,portrait(),.89)],
  ["Two awards","The week's schedule on two textbooks with a gold star cup and a silver coding cup.",place(16,143,honours(),.96)],
  ["Fitting it in","A magnetic weekly planner with two interlocking time blocks waiting for their slots.",place(19,119,puzzle(),.96)],
];
