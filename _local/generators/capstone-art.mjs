// Static illustration studies for the mobile capstone at Hail.
// Regenerate through the story builder. Each moving piece has its own local plane.
import {
  g, part, at, side, front, top, box, cylinder, path, line, rect, disc, repeat,
  n, paper, shell, silver, trim, alloy, steel, slate, graphite, ink, black, yellow,
  blue, cyan, ivory, dark
} from "./story-iso.mjs";


// On-screen coordinates are measured down from the upper left of the glass.
const flat = (x,y,z,art) => top(x,y,z,g("scale(1 -1)",art));
const upright = (x,y,z,art) => side(x,y,z,g("scale(1 -1)",art));
const move = (x,y,art) => g(`translate(${x} ${y})`,art);
const dotted = d => `<path d="${d}" stroke="${steel}" stroke-dasharray="2 3"/>`;
const check = (colour=paper,w=2.4) => line("M-4 0l3 3 6-6",colour,w);
const lines = (lengths,spacing=4,c=alloy,w=1.7) =>
  lengths.map((length,i)=>line(`M0 ${i*spacing}h${length}`,c,w)).join("");
const blueEdge = [blue,blue,graphite];

function mountains() {
  // A small view back to Lewis Pass.
  return rect(0,0,94,50,4,shell)
    + disc(70,13,6,yellow)
    + path("M0 35L18 17L24 23L41 7L58 26L64 20L94 43V46Q94 50 90 50H4Q0 50 0 46Z",silver)
    + path("M30 17.35L41 7L53 20.4L43 16L42 19L38 15Z",paper)
    + path("M0 39L14 31L26 36L41 27L58 35L76 22L94 36V46Q94 50 90 50H4Q0 50 0 46Z",cyan)
    + path("M0 43L14 39L32 44L55 36L70 40L86 33L94 36V46Q94 50 90 50H4Q0 50 0 46Z",blue)
    + line("M8 11H18M12 8H23M76 7H84",paper,2);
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

function toolbar() {
  return disc(0,0,8,blue)+line("M-4 0L0 -4L4 0M-3 -1V3H3V-1",paper,1.3)
    + move(22,0,rect(-4,-4,8,8,1,shell)+line("M-4 -1H4M-2 -5V-3M2 -5V-3"))
    + move(44,0,rect(-4,-4,9,7,1,shell)+line("M-4 -3L.5 0L5 -3"))
    + move(66,0,disc(0,-2,2.35,shell)+path("M-4 4C-4 0 4 0 4 4Z",shell));
}

function layers() {
  const guides = (x,y,w,d,h) => [ [x,y],[x+w,y],[x+w,y+d],[x,y+d] ]
    .map(([a,b])=>at(a,b,8,dotted(`M0 0V-${h*1.155}`))).join("");
  return move(12,177,handset()
    + top(0,0,8,rect(8,126,94,50,4,shell,trim)+rect(8,69,94,45,4,shell,trim)
      + line("M11 53H64",graphite,3)+line("M11 47H90M11 42H78",trim,2)
      + line("M10 33H100",silver))
    + flat(22,21,8,toolbar())
    + part("notice",guides(13,72,84,39,20)
      + box(8,69,27,94,45,3,ivory,4)
      + flat(8,114,30,
        rect(5,6,27,33,3,blue)+line("M14 14V30M23 14V30M14 22H23",paper,3)
        + line("M39 11H72",ink,3.5)+move(39,19,lines([44,49,30],4.8))
        + g("translate(83 11)",disc(0,0,4.4,cyan)+g("scale(.55)",check(ink,2.3)))))
    + part("landscape",guides(13,129,84,44,40)
      + box(8,126,46,94,50,3,ivory,4)+flat(8,176,49,mountains()))
    + part("message",upright(75,190,81,
      move(3,-2,path("M0 6Q0 0 6 0H42Q48 0 48 6V24Q48 30 42 30H18L9 39V30H6Q0 30 0 24Z",graphite))
      + path("M0 6Q0 0 6 0H42Q48 0 48 6V24Q48 30 42 30H18L9 39V30H6Q0 30 0 24Z",blue)
      + repeat(3,i=>disc(14+i*10,15,2.25,paper,"none")))));
}

function plant(x,y,z) {
  return part("plant",at(x,y,z,
    path("M-8 -13L-6 -1Q0 4 6 -1L8 -13Z",paper)
    + path("M3 -10L2 0L6 -1L8 -13Z",silver,"none")
    + `<ellipse cy="-13" rx="8" ry="4.6" fill="${silver}"/>`
    + `<ellipse cy="-13" rx="6.8" ry="3.5" fill="${slate}"/>`
    + path("M0 -12Q-9 -29 -4 -38Q3 -33 0 -12Z",shell)
    + path("M0 -12Q2 -32 13 -30Q11 -22 0 -12Z",silver)
    + path("M0 -12Q-4 -26 -15 -24Q-14 -16 0 -12Z",trim)
    + path("M0 -12Q-3 -32 5 -35Q10 -27 0 -12Z",paper)
    + line("M0 -12L4 -28M0 -12L-10 -21M0 -12L9 -26",slate,.5)
    + path("M-8 -13L-8 -10Q0 -2 8 -10V-13Q0 -5 -8 -13Z",shell)));
}

function keyboard(x,y,z,w=44,d=16) {
  const key=(a,b,c)=>rect(a,b,c,2.2,.55,graphite,"none");
  return box(x,y,z,w,d,1.4,ivory,2)
    + top(x,y,z+1.4,g(`scale(${n(w/44)} ${n(d/16)})`,
      repeat(4,j=>repeat(13,i=>j===0&&i>2&&i<10?"":key(1.4+i*3.2,1.8+j*3.2,2.75)))+key(11,1.8,21.9)));
}

function code() {
  return [[24,blue],[17,cyan],[37,shell],[28,trim],[18,cyan],[30,paper],[12,blue]]
    .map(([len,c],i)=>line(`M${[0,3,7,10,7,3,0][i]} ${i*4.6}h${len}`,c,1.65)).join("");
}

function office() {
  const windowView=part("window",box(7,178,8,96,2,67,ivory,2)
    + upright(7,178,75,rect(1,1,94,65,2,shell)
      + g("translate(3 4) scale(.96 1.15)",mountains())
      + rect(45,3,3,59,0,paper)+rect(2,30,92,2.8,0,paper))
    + box(6,172,8,98,9,3,ivory,1));
  const desk = part("worktop",box(74,92,8,21,36,30,ivory,1.5)
    + side(74,92,8,repeat(3,i=>rect(1.6,1.2+i*9.5,17.8,8,1,paper)+line(`M7 ${6.5+i*9.5}h7`,alloy,1.25)))
    + box(14,93,8,3,34,30,dark,1)+box(10,89,38,89,45,3,ivory,3));
  const computer = part("workstation",cylinder(52,124,41,9,1.4)
    + box(49,122,42,6,3,15,ivory,1)
    + box(22,117,52,60,2,33,dark,1)
    + upright(22,117,85,rect(0,0,60,33,2,ink)+rect(2,2,56,28,1,black)
      + g("translate(6 5) scale(.81 .72)",code())+disc(30,31.5,.4,trim,"none"))
    + keyboard(28,94,41,37,13)
    + top(68,95,41,rect(0,0,13,12,2,trim)+rect(4,2,5,8,2.4,paper)+line("M6.5 7v2"))
    + cylinder(88,119,41,4.7,9,blueEdge)+top(88,119,50,disc(0,0,3.7,ink)));
  const chair = part("swivel",at(49,65,11,
    repeat(5,i=>{
      const a=i*Math.PI*.4;
      const x=n(17*Math.cos(a)),y=n(10*Math.sin(a));
      return line(`M0 -2L${x} ${y}`,graphite,2.4)+disc(x,y+1,2.3,graphite);
    })) + cylinder(49,65,12,2.5,16,dark)+box(35,50,28,28,26,4,[slate,silver,trim],7)
    + upright(34,50,52,path("M2 0C-4 -1 3 11 2 19Q11 26 26 22L29 20Q28 10 31 3Q27 -4 2 0Z",trim)
      + path("M2 0C-4 -1 3 11 2 19Q11 23 26 22Q24 12 29 3Q22 -2 2 0Z",paper)));
  return move(25,183,g("scale(.925)",handset()+windowView+desk+computer+at(0,7,0,chair)+plant(88,31,8)));
}

function laptop() {
  const editor = upright(0,80,80,
    rect(0,0,130,76,3,graphite)
    + rect(3,3,124,69,1,black,ink)
    + rect(3,3,124,7,1,slate)
    + repeat(3,i=>disc(7+5*i,6.5,1.2,i===0?cyan:paper,"none"))
    + line("M54 6.5H76",trim,1.1)
    + rect(3,10,27,62,0,graphite)
    + rect(6,23,21,5,1,slate,"none")
    + repeat(10,i=>move(7+i%4*1.5,15+i*5.3,
      disc(0,0,.9,i===2?cyan:trim,"none")+line(`M3 0h${[10,7,13,8][i%4]}`,i===2?paper:trim,1.3)))
    + repeat(13,i=>line(`M34 ${16+i*4}h2`,steel,1))
    + move(41,16,code())
    + move(45,48,lines([21,13],4,blue,1.8))
    + move(49,56,lines([32,27,15],4,shell,1.8))
    + line("M67 62V66",cyan,1.5)
    + part("run",rect(94,16,27,27,5,blue)
      + line("M102 25l-4 4 4 4M113 25l4 4-4 4M110 23l-5 13",paper,1.9)));
  const deck = box(0,0,0,130,83,4,[shell,silver,alloy],4)
    + top(0,0,4,rect(42,4,46,24,1.5,silver,alloy)
      + repeat(3,i=>line(`M${5+i*2} 35v33M${121+i*2} 35v33`,alloy,.72)))
    + keyboard(14,33,4,102,37)+side(0,0,0,line("M53 3H77",alloy,1.8))
    + front(130,0,0,rect(51,1.3,6,1.7,.85,graphite)+rect(62,1.3,12,1.7,.5,graphite));
  const tether = at(130,53,2,tube("M0 0C38 19 3 33 26 47C49 61 53 43 70 34",paper,2.8)
    + path("M-2 1L2 -1L11 4V7L7 9L-2 4Z",silver)+path("M-2 1L2 -1L11 4L7 6Z",paper)+path("M68 32L78 26L82 28V31L72 37L68 35Z",silver)+path("M68 32L78 26L82 28L72 34Z",paper));
  const dock = box(161,64,0,63,31,7,ivory,5)
    + box(169,76,7,47,4,90,dark,1)
    + upright(169,76,97,rect(0,0,47,90,5,ink)
      + rect(2,2,43,86,4,paper)
      + rect(17,4,13,2.7,1.3,ink)
      + line("M6 11H18",ink,2.5)
      + g("translate(5 16) scale(.394 .43)",mountains())
      + line("M6 42H29",ink,2.4)
      + move(6,47,lines([31,34,26],3.4,trim,1.1))
      + disc(23,69,9,blue)
      + move(23,69,check())
      + line("M18 85H29",ink,1.4))
    + box(167,72,7,51,4,6,ivory,1.4);
  return g("translate(17 147) scale(.95)",
    part("laptop",deck+box(0,80,4,130,3,76,ivory,1)+editor)
    + part("dock",dock)+part("cable",tether));
}

function tube(d,c,w) {
  return line(d,ink,w+1.4)+line(d,c,w);
}

function offer() {
  const back = upright(0,3,81,
    path("M0 0L54 -41Q66 -53 78 -41L132 0V81H0Z",silver)
    + rect(0,0,132,81,2,shell));
  const letter = upright(7,1,120,
    path("M0 0H103L118 15V111H0Z",paper)
    + path("M103 0L118 15H103Z",silver)
    + disc(19,19,10,blue)+move(19,19,line('M-4 -2L-6 0L-4 2M4 -2L6 0L4 2M2 -5L-2 5',paper,1.65))
    + line("M37 15H75",ink,3.6)+line("M37 22H65",alloy,2.2)
    + move(10,37,lines([89,96,88,74],5.7,alloy,1.9))
    + line("M52 66Q66 48 60 60T55 64T69 62Q65 66 78 62",blue,1.4));
  const sleeve = upright(0,0,81,
    path("M0 0L64 40L132 0V81H0Z",shell)
    + path("M0 81L57 36Q66 26 75 36L132 81Z",paper)
    + repeat(5,i=>path(`M${15+i*8} 75l2 -4h3l-2 4Z`,i%2?cyan:blue,"none")));
  const seal = upright(66,0,39,part("seal",
    path("M-12 4L-18 28L-10 24L-5 30L0 8L5 30L11 24L18 28L12 4Z",blue)
    + disc(1,-1,15,graphite)+disc(0,0,15,blue)+disc(0,0,12,blue,paper)
    + g("scale(1.6)",check())));
  const strap = "M295 163C270 152 187 104 218 61C249 16 362 74 303 126Q286 141 295 163";
  const lanyard = tube(strap,blue,8)+line(strap,cyan,1.1);
  const badge = at(-27,10,0,box(146,16,0,62,94,1.8,ivory,6)
    + flat(146,110,1.8,rect(0,0,62,94,6,paper)
      + rect(5,5,52,14,3,blue)+rect(23,8,16,4,2,shell)
      + disc(31,39,14,shell,alloy)
      + disc(31,35,5.6,slate)+path("M21 47Q31 35 41 47Q31 57 21 47Z",slate)
      + line("M12 62H50",ink,3.2)+line("M17 68H45",alloy,1.7)
      + repeat(19,i=>line(`M${11+i*2.2} 77v8`,graphite,[1.8,1,1.4][i%3])))
    + flat(169,121,2,rect(1,0,14,14,2,trim)
      + rect(3,3,10,8,1,paper)+rect(4,8,8,14,2,slate)+line("M8 18V12",silver,1.2)));
  return part("lanyard",lanyard)
    + move(16,154,part("flap",back)+part("letter",letter)+part("envelope",sleeve)+seal+part("badge",badge));
}

function book(x,y,z,j) {
  const w=112,d=96,h=13;
  const bindings = [graphite,paper,blue,shell,paper];
  const cover = bindings[j], detail = cover===graphite||cover===blue?paper:slate;
  const ribbon = j===1||j===4?part("bookmark-"+j,
    front(w,52,0,path("M-7 6H7V-13L0 -7L-7 -13Z",j===1?yellow:cyan))
    + top(w,52,6,path("M0 -7h-2v14h2Z",j===1?yellow:cyan))):"";
  return part("volume-"+j,at(x,y,z,
    box(0,0,0,w,d,1.5,[cover,cover,cover],2)
    + box(2,2,1.5,w-4,d-4,h-3,[paper,paper,shell],.9)
    + front(w-2,3,0,line("M4 4H76M19 6H88M11 9H55",trim,.5))
    + box(0,0,h-1.5,w,d,1.5,[cover,cover,cover],2)
    + side(0,0,0,rect(1,0,w-2,h,1.25,cover)
      + line("M9 0V13M12 0V13M100 0V13M103 0V13",detail,.75)
      + line(`M20 6.5h${[25,45,35,19,40][j]}`,detail,2.5)
      + repeat(j+1,i=>line(`M${94-i*4} 5v3`,detail,1.65)))
    + top(0,0,h,rect(4,4,w-8,d-8,1,"none",detail,.5)
      + line("M48 9L56 15L64 9",detail,1.55))
    + ribbon));
}

function steps() {
  const books = repeat(5,i=>book(i%2===0?0:3,i*23,i*13,i));
  const mast = part("mast",cylinder(51,138,65,11,2,dark)+cylinder(51,138,67,8,2,ivory)
    + cylinder(51,138,69,1.7,53,ivory)+at(51,138,122,disc(0,0,2.7,yellow)));
  const cloth = upright(53,138,119,
    path("M0 0Q12 -6 25 -1T53 -1L45 12L53 25Q38 32 25 25T0 26Z",blue)
    + path("M25 -1Q38 4 53 -1L45 12L53 25Q38 32 25 25Z",cyan,"none")
    + line("M25 -1Q38 4 53 -1L45 12L53 25Q38 32 25 25",ink)
    + line("M16 6L10 11L16 17M32 8L38 15L32 19M27 5L21 20",paper,2.7));
  return g("translate(35 183) scale(.905)",books+mast+part("flag",cloth));
}

function pen() {
  const barrel = flat(134,131,8,
    path("M6 0L10 6V101L3 117L0 120L6 98Z",slate)
    +
    path("M-6 0H6V98L0 120L-6 98Z",blue)
    + path("M-6 98L0 120L6 98L3 95L0 98L-3 95Z",paper)
    + path("M-2 113L0 120L2 113Z",ink)
    + path("M-6 0L-3 -3H3L6 0L3 3H-3Z",silver)
    + path("M3 3L6 0V98L3 95Z",graphite)
    + path("M-6 0L-3 3V95L-6 98Z",cyan)
    + rect(-6,10,12,6,0,shell)
    + line("M-3 10V16M3 10V16",slate,.6));
  return part("pencil",barrel);
}

function wireframe() {
  const pad = box(0,0,0,113,170,2,dark,4)
    + box(1,1,2,111,168,6,ivory,3)
    + box(0,0,8,113,170,1,ivory,4)
    + front(112,5,0,line("M0 4H125M80 6H158",trim,.5))
    + repeat(10,i=>at(11+i*10.2,164,9,
      disc(0,0,1.4,ink)+tube("M0 0C-3 -11 14 -13 10 0",silver,1.7)));
  const layout=flat(17,147,9,
    rect(0,0,68,114,8,paper)+rect(3,3,62,108,6,shell)
    + line("M26 7H42",ink,2)+line("M8 16H32",graphite,3.6)
    + line("M53 14H60M53 17H60M53 20H60",graphite,1.1)
    + rect(8,25,52,30,0,paper,blue,1.2)
    + line("M8 25L60 55M8 55L60 25",blue)
    + [8,60].map(x=>rect(x-2,23,4,4,0,paper,blue)+rect(x-2,53,4,4,0,paper,blue)).join("")
    + line("M9 65H47",ink,3.4)+move(9,71,lines([43,49,26],4))
    + rect(8,87,20,11,3,cyan)+line("M14 92H22",paper,2.2)
    + line("M25 106H43",ink,1.75));
  const marks=flat(0,170,9,
    line("M8 45H12V120H8M10 48V116M21 149V153H81V149",steel)
    + line("M80 62H94M90 58L94 62L90 66",blue,1.2)
    + line("M93 104l3 3 7 -8",blue,1.8)
    + line("M92 114H104M92 119H102M92 124H97",slate,1.1));
  const flight = dotted("M103 135C62 163 19 126 30 91C39 57 86 18 128 23C164 27 162 48 148 48C124 48 139 6 205 34L260 62");
  const plane=g("translate(231 8) scale(.82)",
    path("M0 30L119 0L56 69L42 47L31 71L27 39Z",paper)
    + path("M27 39L119 0L42 47L31 71Z",silver)
    + path("M31 71L42 47L51 61Z",graphite)
    + line("M42 47L119 0",ink,1.1)
    + path("M6 28.5L0 30L27 39L35 36Z",blue)
    + path("M45 45L42 47L56 69L62 62Z",blue));
  return move(0,8,move(13,157,part("notebook",pad)+part("wireframe",layout+marks)+pen())
    + part("trajectory",flight)+part("plane",plane));
}


export const capstone = [
  ["App layers", "A phone with an alpine news feed and message bubble lifted above its screen.", layers()],
  ["Pocket office", "A tiny workstation and mountain window stand on a phone screen.", office()],
  ["Live preview", "A laptop showing code connects by cable to a working app prototype.", laptop()],
  ["The offer", "A signed job offer in an open envelope beside a work pass and blue lanyard.", offer()],
  ["Step by step", "Five books form a staircase up to a blue flag bearing a code symbol.", steps()],
  ["First flight", "A paper plane takes off from a hand-drawn mobile app design.", wireframe()],
];
