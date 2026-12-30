// App layer sketches for the Hail capstone.
// Regenerate through the story builder. Each moving piece has its own local plane.
import {
  g, part, at, side, front, top, box, path, line, rect, disc, repeat,
  paper, shell, silver, trim, alloy, steel, slate, graphite, ink, black, yellow,
  blue, cyan, ivory
} from "./story-iso.mjs";

// On-screen coordinates are measured down from the upper left of the glass.
const flat = (x,y,z,art) => top(x,y,z,g("scale(1 -1)",art));
const upright = (x,y,z,art) => side(x,y,z,g("scale(1 -1)",art));
const move = (x,y,art) => g(`translate(${x} ${y})`,art);
const dotted = d => `<path d="${d}" stroke="${steel}" stroke-dasharray="2 3"/>`;
const check = (colour=paper,w=2.4) => line("M-4 0l3 3 6-6",colour,w);
const lines = (lengths,spacing=4,c=alloy,w=1.7) =>
  lengths.map((length,i)=>line(`M0 ${i*spacing}h${length}`,c,w)).join("");

export function mountains() {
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

export function toolbar() {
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


export const originalApp = ["App layers", "A phone with an alpine news feed and message bubble lifted above its screen.", layers()];

// Coordinates start at the handset's USB port end. Leave the guides on the
// screen, so each raised panel can close back down to its matching recess.
function panel(name,x,y,w,d,z,art,colour=paper) {
  const anchors=[[x+4,y+4],[x+w-4,y+4],[x+w-4,y+d-4],[x+4,y+d-4]];
  return part(`${name}-guides`,anchors
    .map(([i,j])=>at(i,j,8,dotted(`M0 0V-${((z-8)*1.155).toFixed(1)}`))).join(""))
    + part(name,box(x,y,z-3,w,d,3,[colour,shell,trim],5)+flat(x,y+d,z,art));
}
const recess = (y,h) => top(8,y,8,rect(0,0,94,h,5,shell,trim));
const nav = () => flat(22,21,8,toolbar())+top(10,33,8,line("M0 0h90",silver));
const badge = () => rect(0,0,24,24,4,blue)
  + line("M7 5V19M17 5V19M7 12H17",paper,2.8);
const cloud = () => path("M-12 0A6 6 0 1 1 -10 -12A9 9 0 0 1 7 -14A7 7 0 1 1 11 0Z",paper);
const sun = () => disc(0,0,12,yellow)
  + repeat(12,i=>g(`rotate(${i*30})`,line("M0 -16V-20",ink,1.4)));
const pine = (x,y) => upright(x,y,49,
  path("M0 0L-7 13H-4L-10 23H10L4 13H7Z",paper)
  + path("M0 0L0 23H10L4 13H7Z",silver)
  + line("M0 23v4",graphite,2));

function panorama() {
  const back = part("sun",upright(72,183,64,sun()))
    + part("clouds",upright(-8,164,44,g("scale(.75)",cloud()))
      + upright(86,182,54,g("scale(.6)",cloud())));
  const peaks = part("peaks",upright(8,155,68,
    path("M0 46L17 12L27 22L44 -9L67 26L78 13L94 46Z",silver)
    + path("M28 20L44 -9L60 15L50 12L43 16L38 12Z",paper)
    + path("M8 30L17 12L27 22L20 21L16 25L13 23Z",paper)
    + path("M68 25L78 13L87 31L77 25L74 30Z",paper)
    + line("M17 26L14 46M44 18L49 46M78 26L83 46",alloy)));
  const lake = part("lake",box(8,94,20,94,62,2,ivory,4)
    + top(8,94,22,rect(0,0,94,62,4,cyan)
      + path("M0 45L18 43L41 32L66 30L94 19V4Q94 0 90 0H4Q0 0 0 4Z",blue,"none")
      + line("M30 28h12M34 44h17M44 39h12M47 13h11M54 17h10",paper,1.5)
      + path("M0 4Q0 0 4 0H31L24 8L16 11L18 16L11 28L0 37Z",silver)
      + path("M94 40V4Q94 0 90 0H61L70 10L64 12L78 27L75 31Z",shell)));
  const edges = part("shore",upright(8,135,49,
    path("M0 27V4L14 15L30 19L46 27Z",trim)+path("M51 27L80 18L94 6V27Z",shell))
    + pine(14,107)+pine(91,121)+pine(84,101));
  const headline = panel("headline",8,44,94,35,17,
    move(6,5,badge())+line("M37 9H81",ink,3)+move(37,17,lines([49,39,24],4)));
  return move(12,180,handset()+nav()+recess(44,35)+recess(94,62)
    + back+peaks+lake+edges+headline);
}

function stages() {
  const skeleton = panel("layout",8,40,94,38,20,
    rect(6,6,30,26,2,shell,alloy)+line("M6 6l30 26M6 32L36 6",alloy)
    + move(43,9,lines([33,41,35],6,trim,2))
    + rect(43,26,20,5,2,silver,"none"));
  const code = panel("source",8,86,94,44,37,
    repeat(3,i=>disc(8+i*5,6,1.2,i===0?cyan:trim,"none"))
    + line("M5 10H89",slate)
    + move(8,15,lines([19,29,22,12],6,cyan,2))
    + move(33,15,lines([16],6,silver))+move(42,21,lines([13],6,paper))
    + move(36,27,lines([18],6,blue,2))
    + line("M68 19L63 24L68 29M80 19L85 24L80 29M77 15L71 33",paper,2.3),ink);
  const photo = panel("result",8,140,94,50,52,mountains());
  return move(12,177,handset()+nav()+recess(40,38)+recess(86,44)+recess(140,50)
    + photo+code+skeleton);
}

function forecast() {
  const evening = panel("forecast",8,130,94,52,25,
    repeat(6,i=>disc([9,26,39,59,76,83][i],[6,11,4,7,5,23][i],1,paper,"none"))
    + path("M0 32L14 19L22 27L29 21L53 37L72 19L94 29V47Q94 52 89 52H5Q0 52 0 47Z",slate)
    + path("M0 40L19 31L47 41L77 30L94 35V47Q94 52 89 52H5Q0 52 0 47Z",blue)
    + line("M40 46H51M20 40H33M66 39H74",cyan,1.6),ink);
  const night = part("moon",upright(69,172,65,
    path("M2 -18A18 18 0 1 0 18 9Q-8 14 2 -18Z",paper)
    + path("M19 -14l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z",cyan)
    + line("M-28 0h9M-23 -4v8",steel,1.2)));
  const day = panel("today",8,72,94,44,17,
    line("M9 13H44",ink,3.3)+move(9,22,lines([43,30],6,alloy,2.2))
    + move(68,22,disc(0,0,12,cyan)+line("M0 7V-7M-6 0L0 -7L6 0",paper,2)));
  const sunburst = part("sun",upright(23,97,63,sun()))
    + part("cloud",upright(30,85,50,g("scale(1.25)",cloud())))
    + part("rain",upright(30,85,46,line("M-10 0l-2 6M0 0l-2 6M10 0l-2 6",blue,2.5)));
  return move(12,181,handset()+nav()+recess(130,52)+recess(72,44)
    + flat(14,55,8,repeat(5,i=>move(i*17,0,disc(5,0,5,i===0?yellow:shell)
      + line("M1 9h8",alloy,1.6))))
    + evening+night+day+sunburst);
}
function events() {
  const page = panel("event",8,47,94,36,20,move(6,6,badge())
    + line("M37 9H71",ink,3.4)+move(37,16,lines([49,39,32],5)));
  const calendar = part("calendar",box(8,119,22,94,5,63,[paper,paper,trim],1.5)
    + upright(8,119,85,rect(0,0,94,63,3,paper)
      + path("M0 3Q0 0 3 0H91Q94 0 94 3V17H0Z",blue)
      + repeat(3,i=>move(14+33*i,6,disc(0,0,2.5,ink)
        + path("M-1.6 0V-8C-1.6-15 7-15 7-9V-7L4-5V-9C4-11 1.6-11 1.6-8V0Q0 2-1.6 0Z",silver)))
      + path("M11 34Q11 26 20 26Q29 26 29 34C29 42 11 46 11 55H30M55 26H39L37 40C54 33 63 54 47 55Q41 56 37 50","none",ink,4.8)
      + repeat(4,j=>repeat(3,i=>rect(65+i*8,25+j*8,5,5,1,(i===1&&j===2)?blue:silver,"none")))));
  const platform = panel("reminder",8,104,94,53,22,rect(7,40,80,5,2.5,silver,trim));
  const bell = part("bell",at(98,165,73,
    disc(0,-15,3.1,silver)+disc(0,12,5,graphite)
    + path("M-18 10Q-12 7-12-2A12 12 0 0 1 12-2Q12 7 18 10Q18 13 0 13Q-18 13-18 10Z",yellow)
    + line("M-7 -3Q-7 -7 -3 -9",paper,2.4)
    + path("M-17 11Q-3 8 17 11Q19 13 0 13Q-19 13-17 11Z",silver)
    + line("M-18 -9l-6 -4M-20 -1h-6M18 -9l6 -4M20 -1h6",ink,1.5)));
  return move(12,182,handset()+nav()+recess(47,36)+recess(104,53)
    + flat(10,184,8,lines([63,86],6,alloy,2.1))
    + platform+calendar+bell+page);
}

function news() {
  const icons=[
    path("M0 0H74V42H0Z",cyan)+path("M9 28L36 7L64 28Z",paper)
      + rect(15,28,43,14,0,silver)+repeat(4,i=>rect(17+i*12,28,3,14,0,paper))
      + disc(36,20,4,paper)+line("M36 20v-3M36 20l2 2"),
    rect(0,0,74,42,0,blue)+path("M28 20Q10 8 29 8M46 20Q64 8 45 8","none",paper,1.7)
      + path("M25 5H49Q50 19 39 23V31H45V35H29V31H35V23Q24 19 25 5Z",yellow)
      + line("M28 9l1 5",paper,1.7),
    g("scale(.787 .84)",mountains())
  ];
  const card = (x,y,angle,i) => part("post-"+i,move(x,y,
    g("matrix(1 .57735 -1 .57735 0 0) rotate("+angle+") translate(-43 -60)",
      rect(1,2,86,112,6,silver)
      + rect(0,0,86,112,6,paper)
      + move(6,7,icons[i])+line("M9 58H63",ink,3.5)
      + move(9,67,lines([68,62,40],5.1,alloy,2))
      + line("M7 88H79",silver)
      + path("M65 94H75V105L70 102L65 105Z",i===2?blue:shell)
      + g("translate(7 93) scale(.5)",badge())
      + line("M25 99H40",graphite,2))));
  return move(12,177,handset()+nav()+recess(57,118)
    + flat(10,48,8,line("M0 0H63M0 6H83",alloy,1.9)))
    + part("post-guides",dotted("M113 159V126M184 185V145M271 136V88"))
    + card(224,66,17,1)+card(90,82,-38,0)+card(168,110,-10,2);
}

function cinema() {
  const frame=part("handset",box(0,0,0,206,110,6,[silver,silver,alloy],17)
    + box(0,0,6,206,110,2,[ink,shell,trim],17)
    + side(0,0,0,rect(55,2,28,2.5,1.1,shell)+line("M35 0V6M176 0V6",silver,1.1))
    + front(206,0,0,rect(48,1.8,14,3,1.5,ink)+line("M51 3H59",steel,.7)
      + repeat(6,i=>disc(25+i*3,3,.72,graphite)+disc(70+i*3,3,.72,graphite)))
    + top(0,0,8,rect(3,3,200,104,14,paper)
      + rect(6,42,6,26,3,black)+disc(9,63,1.4,graphite,slate)
      + line("M87 7H119",ink,1.8)
      + rect(18,34,170,64,4,shell,trim)+rect(18,13,170,14,3,shell,trim)));
  const video=panel("movie",18,34,170,64,46,
    g("scale(1.807 1.28)",mountains()));
  const play=part("play",flat(102,66,89,
    disc(2,2,23,graphite)+disc(0,0,23,blue)+path("M-6 -11L13 0L-6 11Z",paper)));
  const strip=panel("controls",18,13,170,14,26,
    path("M6 3L13 7L6 11Z",paper,"none")+line("M19 7H142",steel,2.2)+line("M19 7H74",cyan,2.2)
    + disc(74,7,3,paper,"none")+line("M150 5v4M154 3v8M158 4v6M162 6v2",paper,1.8),ink);
  return move(13,120,frame+video+play+strip);
}

export const capstone = [
  ["Alpine pop-up", "A miniature alpine lake, peaks and pines rise out of a phone’s news feed.", panorama()],
  ["From code", "A wireframe, source code and finished alpine photograph float over a phone.", stages()],
  ["Day and night", "The app’s forecast lifts into a daytime shower and moonlit mountains.", forecast()],
  ["On the 25th", "A calendar opens above a phone with a gold alert bell and an event notice.", events()],
  ["News feed", "Three illustrated news stories fan out above a phone screen.", news()],
  ["Press play", "A video, play button and playback controls separate above a phone in landscape mode.", cinema()],
];
