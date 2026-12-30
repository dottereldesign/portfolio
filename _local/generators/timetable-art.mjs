// A full timetable • static arrangements, with independently addressable props.
import {
  g, part, at, side, front, top, box, cylinder, path, line, rect, disc, repeat, n,
  paper, shell, silver, trim, alloy, steel, slate, graphite, ink, black,
  yellow, orange, cyan, ivory, dark
} from "./story-iso.mjs";

const place = (x,y,art,s=1) => g(`translate(${x} ${y}) scale(${s})`, art);
const oval = (rx,ry,fill,stroke=ink) => g(`scale(1 ${n(ry/rx)})`, disc(0,0,rx,fill,stroke,.9));
const star = (r,colour,sw=.72) => path("M"+repeat(10,i=>{
  const a = i*Math.PI/5, radius = i%2 ? r*.49 : r;
  return `${n(Math.sin(a)*radius)} ${n(-Math.cos(a)*radius)} `;
})+"Z",colour,ink,sw);
const rod = (d,width,fill) => line(d,ink,width+1.35)+line(d,fill,width);

function book(x,y,z,w,d,h,cover,tab=false) {
  return at(x,y,z,
    box(0,0,0,w,d,1.8,cover,1.5)+
    box(1,1,1.8,w-2,d-2,h-3.6,[paper,paper,shell],.5)+
    front(w-1,1,1.8,line(`M1 1.5H${d-5}M7 ${h-5}H${d-4}`,trim,.46))+
    (tab ? front(w,d*.65,h/2,path("M-5 0V-12L0-9 5-12V0Z",orange)) : "")+
    side(0,0,0,rect(0,0,w,h,1.5,cover)+
      line(`M4 1V${h-1}M7 1V${h-1}M${w-5} 1V${h-1}`,shell,.85)+
      rect(12,h/2-1.4,w*.39,2.8,.55,shell,"none"))+
    box(0,0,h-1.8,w,d,1.8,cover,1.5)+
    top(0,0,h,line(`M3 3H${w-3}`,ink,.48))
  );
}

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

function planner() {
  const schedule = [
    [0,0,2,yellow],[0,3,2,graphite],[1,1,3,graphite],[1,5,1,orange],
    [2,0,1,orange],[2,2,3,yellow],[3,0,3,graphite],[3,4,2,yellow],
    [4,2,2,graphite],[4,5,1,orange],[5,0,2,yellow],[6,1,3,graphite],
  ];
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

function awards() {
  // Metallic surfaces use broad, flat bands of the same colours as the roller drum.
  const handle = rod("M30-99Q64-123 50-86Q48-78 24-68",5,yellow);
  const cup = handle+g("scale(-1 1)",handle)+
    cylinder(0,0,0,17,4,dark)+cylinder(0,0,4,14,4,yellow)+
    path("M-16-7C-16-14-5-9-5-31V-39H5V-31C5-9 16-14 16-7Q0 5-16-7Z",yellow)+
    path("M-3-35V-23Q-3-11-10-8L-6-6Q-1-12-1-27V-35Z",paper,"none")+
    cylinder(0,0,28,8,5,[yellow,yellow,orange])+
    path("M-36-106C-36-47-16-35 0-35C16-35 36-47 36-106Z",yellow)+
    path("M-34-94Q-32-53-11-40C-23-56-25-69-25-85Z",paper,"none")+
    path("M10-38Q33-59 29-92L35-97Q33-51 10-38Z",orange,"none")+
    place(0,-62,star(14,paper))+
    path("M-39-110V-105A39 22 0 0 0 39-105V-110Z",orange)+
    place(0,-110,oval(39,22,yellow)+oval(34,18.5,orange)+
      path("M-31 7Q0-12 31 7C23 23-23 23-31 7Z",yellow,"none"));
  const prize = (name,icon) => part(name,
    box(-24,-20,0,48,40,14,dark,2)+
    side(-15,-20,3,rect(0,0,30,8,.8,yellow)+line("M4 5H26M8 3H22",ink,.89))+
    cylinder(0,0,14,15,4,[yellow,orange,orange])+
    at(0,0,18,icon));
  const code = place(0,-43,path("M0-38H6L17-15 42-12 24 6 28.4 30.8H22.4L0 19-16 30.8H-22.4Z",orange))+
    place(0,-43,star(38,yellow)+star(27,paper)+line("M-7-5L-12 0-7 5M7-5L12 0 7 5M3-9L-3 9",graphite,2.65));
  return place(0,0,
    place(100,188,
      part("student-books",book(-40,-30,0,80,60,11,slate)+book(-36,-32,11,76,56,12,paper,true))+
      at(0,0,23,prize("student-cup",place(0,0,cup,.85))))+
    place(240,170,
      part("project-books",book(-39,-30,0,78,60,14,yellow)+book(-40,-27,14,76,55,11,graphite,true))+
      at(0,0,25,prize("project-star",cylinder(0,0,0,8,21,dark)+code)))
  );
}

function lateShift() {
  const windowArt = front(0,10,27,rect(0,0,71,53,1,slate)+
    rect(3,3,65,47,.5,ink)+
    repeat(11,i=>disc(6+(i*17)%59,19+(i*11)%27,.75,paper,"none"))+
    path("M44 43C49 32 56 33 60 35C56 22 36 30 44 43Z",yellow,"none")+
    repeat(8,i=>{
      const h=6+(i*7)%14;
      return rect(3+i*8,3,8,h,0,graphite)+
        repeat(i%3,j=>rect(5+i*8,5+j*4,2,2,0,i%2?shell:yellow,"none"));
    })+rect(29,2,3,49,0,silver)+rect(1,19,69,2,0,silver));
  const laptop = box(49,53,41,50,33,2,dark,1.6)+
    top(49,53,43,rect(17,1,16,9,1,steel)+
      repeat(5,i=>repeat(12,j=>rect(3+3.7*j,11+i*4,3.2,3,.45,graphite,silver,.3)))+
      rect(14,11,18,3,.45,graphite,silver,.3))+
    side(49,86,43,rect(0,0,50,33,1.6,silver)+rect(2,2,46,29,1,ink)+
      repeat(7,i=>line(`M${6+(i%3)*3} ${26-i*3.2}h${[15,18,9,22,15,5,17][i]}`,[yellow,cyan,shell][i%3],1.4)));
  const lamp = cylinder(27,67,41,9,2,dark)+
    side(27,67,43,rod("M0 0L-6 18L12 37",2.5,slate)+disc(-6,18,3,silver)+disc(12,37,3,slate))+
    at(39,67,80,g("rotate(-24)",rect(-4,-4,8,9,2,graphite)+
      path("M-5 0L-12 14Q0 24 12 14L5 0Z",yellow)+place(0,14,oval(12,5,paper))));
  const chair = repeat(4,i=>box(69+i%2*15,9+Math.floor(i/2)*15,0,2.6,2.6,24,ivory,1))+
    box(65,4,24,25,25,5,[yellow,orange,orange],6)+
    box(66,3,28,23,3,20,ivory,1.5);
  return place(62,157,
    part("room",box(-5,-3,-5,154,113,5,ivory,2)+
      box(-4,0,0,4,109,89,ivory)+box(0,105,0,149,4,89,ivory))+
    part("moonlight",windowArt+box(0,7,25,6,77,2,ivory))+
    part("pinboard",side(23,105,59,rect(0,0,35,24,1,silver)+
      [yellow,paper,orange].map((t,i)=>g(`translate(${i*9+4} ${i%2*4+5}) rotate(${i%2?-8:8})`,rect(0,0,8,11,0,t)+disc(4,9,1,ink))).join("")))+
    part("desk",box(12,49,0,5,49,38,ivory)+box(109,49,0,25,49,38,ivory,1)+
      side(110,49,0,repeat(3,i=>rect(0,1+12*i,23,11,1,paper)+rect(8,8+12*i,7,1.5,.5,graphite)))+
      box(9,46,38,129,56,3,ivory,1.5))+
    part("books",book(106,73,41,24,17,6,slate)+book(107,72,47,21,15,6,yellow))+
    part("lamp",lamp)+part("laptop",laptop)+part("mug",at(118,57,41,place(0,0,coffee(),.4)))+
    part("seat",chair),.88);
}


function pass() {
  return rect(0,0,51,34,3,paper)+
    path("M0 9H51V3Q51 0 48 0H3Q0 0 0 3Z",yellow)+
    rect(20,2,11,3,1.5,ink)+
    rect(4,13,15,17,2,shell,alloy)+disc(11.5,19,3.6,slate,slate)+
    path("M5 30C5 21 18 21 18 30Z",slate,"none")+
    line("M24 16H42M24 20H36M24 26H46",slate,1.2)+
    line("M24 29H41",alloy,.7);
}

function earlyStart() {
  // Clock face, depth and mechanism share the wheel plane used for the roller.
  const bell = rod("M0 4V-15",4,silver)+
    path("M-19 0C-19-25 19-25 19 0Z",yellow)+
    path("M9-16Q17-6 11 0H19Q19-11 9-16Z",orange,"none")+
    line("M-14-7Q-11-13-6-14",paper,2)+rect(-21,-1.5,42,4,2,graphite)+
    rect(-4,-22,8,4,1,silver);
  const clock = g("matrix(1 .57735 0 1.1547 99 124)",
    part("feet",rod("M-23 35L-36 62M22 35L36 62",7,slate))+
    part("hammer",rod("M9-53V-69",3,steel)+rect(0,-72,18,7,2,silver))+
    part("bells",rod("M-18-53Q8-104 41-63",3,graphite)+
      rod("M-16-35L-27-57M32-43L39-58",5,steel)+
      g("translate(-27 -55) rotate(-32)",bell)+g("translate(42 -64) rotate(30)",bell))+
    g("rotate(-45)",path("M0-52H26A52 52 0 0 1 26 52H0Z",silver)+
      path("M0-52H26Q52-52 67-31H15Z",shell,"none")+
      line("M16-52H26A52 52 0 0 1 26 52H14")+
      line("M19-51A51 51 0 0 1 19 51",trim,1.4))+
    disc(0,0,52,shell)+disc(0,0,48,slate)+disc(0,0,45,paper)+
    repeat(60,i=>g(`rotate(${6*i})`,i%5===0 ? rect(-1.5,-42,3,7,.7,graphite,"none"):line("M0-42V-40",steel,.65)))+
    part("ticks",line("M0 0L-13-18M0 0L27-17",ink,4)+
      line("M-9-9L23 24",orange,1.65)+disc(0,0,4.2,yellow)+disc(0,0,1.5,ink)));
  const notebooks = place(245,147,
    at(3,48,0,coffee())+
    book(-39,-28,0,78,56,14,graphite)+book(-43,-24,14,78,52,12,paper,true)+
    book(-37,-26,26,75,55,10,yellow)+
    top(-6,-3,36,g("scale(1 -1)",line("M-7-7L-14 0-7 7M7-7L14 0 7 7M4-11L-4 11",ink,2.8))));
  return part("reading",notebooks)+clock+
    part("staff-pass",place(192,213,
      rod("M-23-9C14-25 78-29 83-13C88 4 72 11 54 7L17-4",5.4,graphite)+
      g("matrix(1 -.57735 1 .57735 -46 6)",pass()+rect(22,-5,7,9,1.1,steel)+line("M24-3H27",paper))));
}

function packed() {
  const notebook = side(32,29,86,g("rotate(-11)",
    rect(0,0,54,49,2,yellow)+rect(3,1,49,47,1,yellow)+
    line("M18 24L11 30 18 36M34 24L41 30 34 36M23 22L29 38",ink,2)+
    repeat(5,i=>rod(`M0 ${10+8*i}h5`,1.3,silver))));
  const bottle = cylinder(115,19,6,13,24,dark)+cylinder(115,19,30,12,31,ivory)+cylinder(115,19,61,12,6,dark)+
    cylinder(115,19,67,6,5,[yellow,yellow,orange])+
    at(115,19,30,line("M-10 2V-22",paper,2)+line("M-17 11Q0 23 17 11",steel,1.1));
  const bag = box(0,0,0,103,47,90,[shell,shell,trim],13)+
    top(0,0,90,rect(3,3,97,41,11,graphite)+rect(6,6,91,35,9,ink))+
    side(8,0,0,line("M6 3H81M5 86H84",graphite,.75))+
    front(103,15,0,line("M0 4V80M18 4V80",slate,.6));
  const rearHandle = side(0,44,90,rod("M30 0V22C30 52 72 52 72 22V0",7,slate));
  const handle = side(0,0,90,rod("M28 0V20C28 48 73 48 73 20V0",6,graphite));
  const devices = box(10,26,87,81,6,26,ivory,2)+
    side(46,26,103,disc(3,0,5,trim))+
    notebook+
    at(12,15,87,g("rotate(-103) scale(.65) translate(-19 0)",pencil()))+
    at(23,15,86,g("rotate(-93) scale(.58) translate(-19 0)",pencil()))+
    top(0,0,90,path("M16 4H86V8H40V11H16Z",ink,"none")+path("M16 3H86V5H16Z",graphite,"none")+
      line("M16 3H86M16 6H86"));
  const pocket = box(9,-16,7,85,17,43,[slate,graphite,ink],7)+
    side(9,-16,7,line("M7 37H78",steel,2.2)+line("M7 37H78",ink,.55)+
      rect(30,10,25,17,3,paper)+path("M42 13L35 20 42 25 49 20Z",yellow)+
      line("M40 18V21M44 18V21",ink,1.2))+
    side(78,-16,44,rect(-1.6,-4,3.2,5,1.5,silver))+
    at(78,-16,44,rod("M0 2L-4 13",1.5,yellow)+
      g("translate(-4 18) rotate(-15)",star(8,yellow)));
  return place(123,177,
    part("straps",side(-11,38,81,
      rod("M93-75Q135-36 97 13M39-68Q-27-4 32 9",12,slate)))+
    part("rucksack",bag+rearHandle)+part("supplies",devices)+part("handle",handle)+
    part("seams",side(0,0,0,
      rect(24,65,8,27,1,graphite)+rect(69,65,8,27,1,graphite)+
      rect(23,70,10,7,1.5,silver)+rect(68,70,10,7,1.5,silver)+line("M26 73H30M71 73H75",ink,1.3)))+
    part("zip-pocket",pocket)+
    part("bottle",bottle)+
    part("textbooks",book(-33,-31,0,47,34,10,yellow)+book(-32,-33,10,45,33,8,ivory[2])+
      top(-7,-17,18,g("rotate(5) scale(.65 -.65) translate(-26 -17)",pass())))
  );
}


function balance() {
  const pivot = part("pedestal",place(171,202,
    box(-30,-30,0,60,60,9,dark,6)+box(-26,-26,9,52,52,5,ivory,5)+
    cylinder(0,0,14,18,7,[yellow,yellow,orange])+cylinder(0,0,21,14,7,dark)+
    cylinder(0,0,28,10,9,dark)+
    path("M-13-43L-6-155H6L13-43Q0-25-13-43Z",shell)+
    path("M2-36V-155H6L12-43Q9-37 2-36Z",trim,"none")+
    cylinder(0,0,127,9,4,[yellow,yellow,orange])+
    cylinder(0,0,131,6,7,dark)+disc(0,-165,6.5,yellow)+disc(-2,-167,1.6,paper,"none")));
  const beam = part("arm",g("translate(171 47) rotate(5)",
    path("M-103 0Q-79-21-26-9L0-6 26-9Q79-21 103 0L101 4Q70-9 27 1L0 9-27 1Q-70-9-101 4Z",slate)+
    line("M-93-2Q-66-16-12-2M93-2Q66-16 12-2",silver,1.2)+
    disc(-102,1,5,yellow)+disc(102,1,5,yellow)+disc(0,0,14,graphite)+disc(0,0,10,yellow)+star(7,paper)));
  const pan = art => rod("M0-105V-25",1.2,steel)+
    path("M-50 0C-48 48 48 48 50 0Z",yellow)+
    place(0,-2,oval(50,29,shell)+oval(46,26,paper))+
    art+rod("M-47 7L0-105 47 7",1.15,slate)+
    disc(-47,7,2,silver)+disc(47,7,2,silver);
  const study = book(-21,-15,2,42,31,9,slate)+book(-22,-15,11,44,29,7,paper,true)+
    book(-20,-16,18,40,30,7,yellow)+top(0,0,25,g("scale(.38) translate(-44 0)",pencil()));
  const work = box(-23,-9,2,46,18,34,dark,3)+box(-24,-10,29,48,20,7,ivory,4)+
    side(-11,0,36,rod("M0 0V8Q0 12 4 12H18Q22 12 22 8V0",3,slate))+
    side(-23,-9,2,rect(4,25,5,6,1,yellow)+rect(37,25,5,6,1,yellow)+
      path("M23 5C21 8 11 13 15 19Q19 23 23 18Q27 23 31 19C35 13 25 8 23 5Z",orange));
  return pivot+beam+part("classes",place(69.5,144.1,pan(study)))+part("shifts",place(272.5,161.9,pan(work)));
}

export const timetable = [
  ["Weekly planner", "A ring-bound week of shifts and classes, a pencil, a takeaway coffee and two medals.", planner()],
  ["Double honours", "A trophy cup and a star-shaped coding award on stacks of textbooks.", awards()],
  ["After hours", "A desk lamp and laptop beside a night-time window in a study nook.", lateShift()],
  ["Early start", "A twin-bell alarm clock beside a staff pass, coffee and coding textbooks.", earlyStart()],
  ["Packed day", "An open backpack with a laptop, code notebook, pencils and water bottle.", packed()],
  ["In balance", "A brass balance weighs textbooks against a support worker’s bag.", balance()],
];
