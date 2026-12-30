// The moving parts are grouped, but these story studies are deliberately still.
import {
  g, part, at, side, front, top, box, cylinder, path, line, rect, disc, repeat, n, project,
  paper, shell, silver, trim, alloy, steel, slate, graphite, ink, black,
  yellow, orange, blue, cyan, ivory, dark,
} from "./story-iso.mjs";

const light = [paper, paper, shell];
const metal = [silver, alloy, steel];
const join = (...items) => items.join("\n");
const label = (x, z, size, text, fill = paper) =>
  `<text transform="translate(${x} ${z}) scale(1 -1)" font-family="Arial,sans-serif" font-size="${size}" font-weight="700" fill="${fill}" stroke="none">${text}</text>`;
const dial = (r, hour, minute) => g(`scale(${n(r / 15)})`,
  disc(0,0,15,graphite) + disc(0,0,13.5,paper) +
  repeat(12, i => g(`rotate(${i*30})`, line(`M0 11.6V${i%3 ? 10.5 : 9}`, ink, i%3 ? .8 : 1.4))) +
  part("hour",line(`M0 0L${hour}`, ink, 1.85)) + part("minute",line(`M0 0L${minute}`, ink, 1.15)) +
  disc(0,0,1.6,orange));

function railcar() {
  const doors = repeat(2, i => g(`translate(${i*9.8} 0)`,
    rect(0,0,9.8,27,1,yellow) + rect(1.9,11,6,13,1.7,graphite) + line("M2 2H8",paper,.65)));
  const glass = rect(0,0,17,13,1.7,graphite) + path("M1 1L8 12H12L5 1Z",slate,"none") +
    line("M8 1L15 12",steel,1.2);
  return part("train", join(
    // Each bogie rests on the rail crowns, with a spring joining the two axles.
    ...[13,105].map(x => box(x,19,12,32,35,7,dark,1.4) +
      side(x,18,14,[6,26].map(dx => disc(dx,0,5.7,ink)+disc(dx,0,3.2,slate)).join("")+
        rect(4,-1.5,24,3,1.5,alloy)+disc(6,0,1.6,silver)+disc(26,0,1.6,silver))),
    box(10,16,17,136,41,4,dark,2),
    box(7,13,21,142,47,31,light,6),
    side(7,13,21,
      rect(5,3,132,4,.5,yellow,"none")+rect(5,7,132,1,.2,orange,"none")+
      rect(5,11,132,17,1.6,ink)+repeat(4,i=>g(`translate(${32+i*19} 13)`,glass))+
      rect(128,13,7,12,1,graphite,slate)+rect(6,13,5,12,1,graphite,slate)+
      part("doors",g("translate(11 0)",doors)+g("translate(108 0)",doors))+
      line("M32 1H107",silver,1.15)),
    // Deliberately separate the windscreen and the lamps from the body shell.
    front(149,13,21,rect(4,8,39,20,3,ink)+rect(6,10,35,16,2.2,graphite)+
      path("M8 11L18 25H27L17 11Z",slate,"none")+line("M21 11L31 25",steel,1.6)+
      line("M12 10H29",ink,1.3)+rect(5,1,37,6,2,yellow)+
      part("headlights",disc(9,4,2,paper)+disc(38,4,2,paper))+
      rect(18,-2,11,4,1,graphite)+line("M21 0H26",silver)),
    box(7,13,52,142,47,2,[paper,silver,trim],6),
    ...[20,96].map(x => box(x,25,54,37,23,4,ivory,3)+
      top(x,25,58,rect(3,3,31,17,2,slate)+repeat(9,i=>line(`M${6+3*i} 5v13`,silver)))),
    box(66,28,54,20,17,2,metal,2), box(70,32,56,12,9,2,ivory,1)
  ));
}

function platform() {
  return join(
    box(0,0,0,198,67,4,[trim,alloy,steel],1),
    repeat(17,i=>box(2+i*11.7,9,4,6,52,2.6,[silver,alloy,steel],.9)),
    ...[18,49].map(y=>box(0,y,6.6,198,4,2.25,metal,.4)),
    box(49,67,0,149,51,19,ivory,2),
    top(49,67,19,repeat(6,i=>line(`M${13+i*23} 0v51`,trim,.58))+
      rect(2,3,145,3,.4,yellow,"none")+
      repeat(23,i=>disc(6+i*6.2,9,.9,alloy,"none"))),
    ...[110,188].map(x=>box(x,108,19,3,4,40,metal,1)),
    box(104,106,50,91,7,35,dark,2.4),
    side(104,106,50,rect(2.4,2.2,86,30.6,1.5,ink)+line("M4 17.5H87",slate)+
      part("departures",label(7,22,8.6,"08:00",yellow)+label(37,22,8.6,"CLASS")+
        label(7,7,8.6,"17:30",orange)+label(37,7,8.6,"SHIFT")+
        line("M75 25h8l-3 3M83 25l-3 -3M75 10h8l-3 3M83 10l-3 -3",paper,1.1))),
    box(76,103,19,4,4,54,metal,.8), box(72,99,19,12,12,4,dark,1.6),
    side(78,103,67,dial(15,"-5 4","7 6")),
    ...[126,165].map(x=>box(x,85,19,4,14,7,dark,1)),
    box(121,84,26,53,16,2.6,[paper,trim,silver],1.2),
    box(121,98,27,53,2.4,10,[paper,silver,trim],1.2),
    side(121,98,27,line("M2 5H51",alloy)),
    railcar(),
    box(174,3,4,11,9,3,dark,1), box(178,6,7,3,3,21,metal),
    box(176,2,24,8,9,18,dark,2),
    front(184,2,24,disc(4.5,12.8,2.9,orange)+disc(4.5,5,2.9,slate))
  );
}

// A paper punch card can travel through either slot and receive its last stamp.
function punchCard(colour, title) {
  return join(
    path("M0 0H46V54L40 60H0Z",paper),
    path("M0 46H46V54L40 60H0Z",colour),
    label(4,50,7.4,title,black),
    repeat(6,i=>line(`M4 ${4+6*i}H42`,trim,.5)),
    repeat(5,i=>line(`M${4+9.5*i} 4V34`,trim,.5)),
    repeat(4,i=>rect(5+9.5*i,37,7.5,3,.7,silver,"none")),
    ...[0,3,6,5,9,10,11,14,16,17,19].map(i=>disc(8.75+i%4*9.5,31-Math.floor(i/4)*6,1.55,ink,"none"))
  );
}

function punchClock() {
  return join(
    box(33,38,0,138,65,6,dark,8),
    box(31,36,6,142,69,88,ivory,10),
    box(31,36,94,142,69,3,metal,10),
    box(31,36,97,142,69,5,light,10),
    // Vented motor casing, pivot and spring-loaded handle.
    front(173,36,6,rect(10,11,49,63,5,trim)+
      repeat(6,i=>line(`M20 ${18+i*3.6}H49`,slate,1.5))+
      [15,54].map(x=>disc(x,16,1.25,steel)+disc(x,69,1.25,steel)).join("")+
      disc(34,55,12,graphite)+disc(34,55,9,silver)),
    part("lever",front(173,70,61,
      line("M0 0L24 31",ink,6)+line("M0 0L24 31",steel,4.5)+
      line("M1 4L20 28",paper,.8)+disc(0,0,5,slate)+disc(0,0,2,trim))+
      at(173,94,92,disc(0,0,10,orange)+path("M-6 -3Q-5 -6 -1 -7", "none",paper,2))),
    top(31,36,102,rect(8,20,60,12,3,silver)+rect(74,20,60,12,3,silver)+
      rect(12,23,52,5,2,ink)+rect(78,23,52,5,2,ink)),
    part("class-card",side(46,61.5,102,punchCard(yellow,"CLASS"))),
    part("shift-card",side(112,61.5,102,g("scale(1 .82)",punchCard(orange,"SHIFT")))),
    side(31,36,6,rect(8,5,126,74,7,paper)+rect(12,9,118,66,5,shell)+
      g("translate(42 42)",dial(27,"2 -6","0 -9"))+rect(73,24,51,35,3,graphite)+
      part("counter",rect(76,34,45,20,1.5,ink)+label(79,39,12.8,"17:30")+
        line("M77 44H120",graphite,.7))+
      part("status",disc(80,29,2,yellow)+disc(88,29,2,orange))+
      line("M100 29H117",steel,1)+repeat(3,i=>line(`M77 ${16+i*2.2}H120`,trim,.7))),
    part("spares",at(176,85,0,
      box(0,0,0,53,67,10,ivory,3)+top(0,0,10,rect(3,3,47,61,1,graphite))+
      box(4,4,10,45,59,5,light,1)+top(3,4,15,punchCard(yellow,"CLASS"))+
      side(0,0,0,rect(18,5,16,5,1,graphite)))),
    // Two award rosettes pinned to the study log.
    part("study-log",box(22,-20,0,96,50,6,ivory,2)+box(20,-22,6,100,54,2,[graphite,ink,ink],2)+
      top(20,-22,8,line("M9 2V52",slate,1))),
    ...[yellow,orange].map((c,i)=>part(i?"project-award":"student-award",
      top(20,-22,8,path(`M${23+42*i} 31l-5 -21 7 4 5 -4 5 4 7 -4 -5 21Z`,c))+
      cylinder(50+42*i,10,8,13,2,[c,c,c])+
      top(50+42*i,10,10,disc(0,0,10,c)+
        path("M0 7L2 2.5 7 2 3 -1.5 4 -6 0 -4 -4 -6 -3 -1.5 -7 2 -2 2.5Z",paper,ink,.6))))
  );
}

export const shifts = [
  ["Next stop","A yellow-striped commuter train pulls up to a platform with class and shift times.",g("translate(13 125)",platform())],
  ["Clocking in","A mechanical time clock punches cards for classes and shifts beside two award rosettes.",g("translate(14 173) scale(.835)",punchClock())],
];
// Stage one: assemble a home screen. Stage two: fit the glass on the production line.
const cable = (points, w = .8, c = ink) => line("M"+points.map(p=>project(...p)).join(" "),c,w);
const strut = (points, w, c) => cable(points,w+1.3)+cable(points,w,c);
const enamel = [cyan,blue,blue];

function phone() {
  return join(
    box(0,0,0,82,152,9,[black,slate,ink],12),
    front(82,0,0,rect(85,3,19,3,1,silver)),
    side(0,0,0,rect(35,2,12,4,1.6,black)+
      repeat(4,i=>disc(16+i*4,4,1,black)+disc(54+i*4,4,1,black))),
    top(0,0,9,rect(3,3,76,146,9.5,paper)+rect(28,141,26,5,2.5,ink)+disc(50,143.5,1.3,slate)+
      rect(10,127,56,4,2,ink)+rect(10,120,34,3.5,1.5,trim,"none")+
      rect(10,31,62,46,5,shell,silver)+
      rect(10,89,21,22,4,cyan)+rect(35,104,29,4,1.8,graphite,"none")+
      line("M35 98H71M35 92H53",trim,2)+
      path("M18 94V106L26 100Z",paper)+rect(10,10,62,13,5,blue)+
      line("M37 16H46L42 20M46 16L42 12",paper,1.75))
  );
}

function tile() {
  return box(0,0,0,62,46,4,[blue,steel,graphite],4)+top(0,0,4,
    disc(45,33,6,yellow)+
    path("M0 8L18 32L26 22L33 28L62 7V4Q62 0 58 0H4Q0 0 0 4Z",shell)+
    path("M0 6L20 17L26 13L42 20L62 6V4Q62 0 58 0H4Q0 0 0 4Z",cyan)+
    path("M10 21L18 32L24 24L20 25L17 22L15 25Z",paper)
  );
}

function jib() {
  const bottom = 97;
  const tip = 192;
  const lacing = repeat(9,i=>line(`M${i*22} 0l11 11 11 -11`,steel,2.5));
  return join(
    box(-14,43,bottom,206,24,3,metal),
    side(-9,66,100,lacing),
    box(-14,43,111,206,24,2.5,ivory),
    side(-9,43,100,lacing),
    box(-8,42,98,199,2,3,enamel),
    box(-8,42,110,199,2,3,enamel),
    box(-16,41,82,23,28,33,ivory,2),
    side(-16,41,82,line("M1 8H22M1 16H22M1 24H22",steel)),
    box(24,47,113,21,16,4,dark,1),
    strut([[26,55,117],[35,55,134],[43,55,117]],2.7,blue),
    cable([[-11,55,115],[35,55,134],[tip-18,55,114]],1.2),
    at(35,55,134,disc(0,0,2.4,yellow))
  );
}

function buildingSite() {
  const truss = line("M0 0H22M0 0L22 22",steel,2.6)+line("M0 22L22 0",alloy,2.6);
  return join(
    box(-9,5,0,80,88,5,ivory,4),
    ...[12,59].map(y=>box(1,y,5,61,21,6,metal,2)),
    box(15,35,5,40,40,6,dark,1),
    ...[11,33,55].map(z=>join(side(24,44,z,truss),front(46,44,z,truss),
      ...[44,66].flatMap(y=>[24,46].map(x=>box(x-2,y-2,z,4,4,22,enamel))),
      box(22,42,z+20,26,26,2,ivory))),
    box(10,31,76,47,47,6,ivory,2), cylinder(34,55,82,15,10,dark),
    box(13,31,92,56,47,5,ivory,1),
    // Operator's cabin, rubber seals, corner reflections and a small access hatch.
    box(38,29,70,30,25,25,ivory,2),
    side(38,29,70,rect(3,5,24,17,1.4,graphite)+path("M6 6L17 21H23L12 6Z",slate,"none")+
      line("M18 5V22",ink,1.1)+line("M3 2H26",blue,1.75)),
    front(68,29,70,rect(3,5,19,17,1.5,graphite)+line("M5 7L16 19",slate,1.1)),
    // Outrigger and hose.
    box(-22,20,6,38,13,5,dark,1),cylinder(-15,26,0,10,3,metal),
    cylinder(-15,26,3,4,16,enamel),cable([[-15,26,19],[-8,27,22],[20,40,13]]),
    part("phone",at(98,1,0,phone())),
    part("boom",jib()),
    part("hoist",[136,142].map(x=>cable([[x,55,91],[139,55,72]],1.1)).join("")+
      box(130,41,89,18,26,8,dark,1)+
      side(130,41,89,disc(4,4,3,silver)+disc(14,4,3,silver))+
      front(148,41,89,rect(4,2,17,4,1,blue))),
    part("interface",at(108,32,34,tile())+
      [111,167].flatMap(x=>[35,75].map(y=>cable([[x,y,38],[139,55,68]]))).join("")),
    at(139,55,70,disc(0,0,4.5,yellow)+disc(0,0,1.6,graphite))
  );
}

function conveyor() {
  return part("conveyor",join(
    ...[-18,86,179].map(y=>[65,138].map(x=>box(x-2,y-2,0,11,14,3,dark,1)+
      box(x,y,3,7,10,21,ivory,1)).join("")),
    box(64,-31,20,82,235,5,metal,2),
    box(65,-31,25,80,235,4,dark,2),
    top(65,-31,29,repeat(29,i=>line(`M1 ${4+8*i}h78`,steel,.85))),
    box(62,-32,18,6,237,13,ivory,2),
    box(142,-32,18,6,237,13,ivory,2),
    front(148,-32,18,repeat(12,i=>disc(8+i*20,6.5,3.6,slate)+disc(8+i*20,6.5,1.45,silver))+
      repeat(2,i=>line(`M${58+i*5} 3l-3 3 3 3`,blue,1.7))),
    side(65,-31,20,rect(5,1,70,7,3.5,slate)+line("M11 5H69",alloy,1.25))
  ));
}

// Each rigid link lives in the same vertical plane as the two hubs it joins.
function robotLink(x,z,endX,endZ,width) {
  const distance = n(Math.hypot(endX-x,endZ-z));
  const angle = n(Math.atan2(endZ-z,endX-x)*180/Math.PI);
  const pivot = `rotate(${angle})`;
  const shape = (fill) => rect(0,-width/2,distance,width,width*.45,fill);
  return join(
    side(x,95,z,g(pivot,shape(silver))),
    strut([[x,95,z],[endX,95,endZ]],width*.9,silver),
    side(x,85,z,g(pivot,shape(shell)+rect(9,-width*.31,distance-18,width*.62,width*.29,paper,trim)+
      line(`M18 0H${distance-18}`,blue,2.2))),
    side(x,85,z,disc(0,0,width*.57,ink)+disc(0,0,width*.49,silver)+disc(0,0,width*.32,blue)+
      disc(0,0,width*.13,paper)+repeat(6,i=>g(`rotate(${60*i})`,disc(width*.4,0,.8,steel))))
  );
}

function assemblyLine() {
  return join(
    box(-26,47,0,63,89,7,ivory,4),
    cylinder(5,90,7,29,6,dark),cylinder(5,90,13,26,7,[paper,silver,trim]),
    cylinder(5,90,20,25,3,enamel),cylinder(5,90,23,24,15,ivory),
    box(-6,78,38,22,24,16,dark,6),
    conveyor(),
    part("infeed",box(73,146,29,64,36,4,dark,4)+
      top(73,146,33,rect(3,3,58,30,3,shell)+
        rect(8,7,29,22,2,silver)+rect(41,7,7,22,1,graphite)+disc(53,23,3,ink)+disc(53,14,3,ink))),
    part("centre-tray",box(73,72,29,64,36,4,dark,4)+
      top(73,72,33,rect(2,2,60,32,4,silver)+rect(8,4,49,28,3,shell))),
    part("outfeed",box(73,-22,29,64,36,4,dark,4)+
      top(73,-22,33,rect(1,1,62,34,4,paper)+rect(2,12,2,12,1,ink)+
        rect(7,4,5,28,2,blue)+rect(17,4,24,28,3,cyan)+
        path("M20 4L31 11L27 18L35 25L23 32Z",paper)+disc(35,10,3,yellow)+
        line("M46 6V28M52 6V17",ink,2)+line("M60 13V23",trim,1.4))),
    // The curved return hose loops over the shoulder and behind the boom.
    side(0,94,0,line("M5 41C-39 31 -58 89 -20 89",ink,5)+
      line("M5 41C-39 31 -58 89 -20 89",steel,3.2)),
    part("shoulder",robotLink(5,50,-22,89,27)),
    part("elbow",robotLink(-22,89,105,104,24)),
    part("wrist",cylinder(105,90,86,9,17,ivory)+
      side(105,85,104,disc(0,0,11,graphite)+disc(0,0,8.5,silver)+disc(0,0,4.5,blue)+
        disc(0,0,2,paper))),
    part("pickup",cylinder(105,90,63,4.5,23,metal)+
      cylinder(105,90,81,8,5,enamel)+
      box(73,72,53,64,36,1.8,[cyan,blue,blue],5)+
      top(73,72,54.8,path("M12 4H20L42 32H34Z",paper,"none")+
        line("M24 4L46 32",paper,1.75))+
      [85,125].map(x=>cylinder(x,90,55,7,2,dark)+cylinder(x,90,57,3,4,metal)).join("")+
      box(80,84,61,50,12,6,ivory,3)+side(80,84,61,line("M6 3H44",blue,2))),
    box(-20,36,0,40,19,33,ivory,2),
    top(-20,36,33,rect(3,3,16,12,1,graphite)+line("M5 6H16M5 9H12",cyan,1.1)),
    cylinder(9,46,33,6,1.5,dark),cylinder(9,46,34.5,4.5,4,yellow),
    side(-20,36,0,repeat(4,i=>line(`M6 ${7+i*3}H32`,steel)))
  );
}

export const prototypes = [
  ["Under construction","A tower crane lowers a landscape tile onto a mobile app prototype.",g("translate(35 157) scale(.81)",buildingSite())],
  ["Assembly line","A robotic arm fits screens onto phones on a miniature conveyor.",g("translate(22 165) scale(.81)",assemblyLine())],
];
