// Additional prototype studies. Keep the deck, guides and floating objects separate.
import {
  g, part, at, side, top, box, cylinder, path, line, rect, disc, repeat,
  paper, shell, silver, trim, steel, graphite, ink, black, blue, cyan, ivory, yellow,
} from "./story-iso.mjs";
import { handset, toolbar, mountains } from "./capstone-art.mjs";

const move = (x,y,art,scale=1) => g(`translate(${x} ${y}) scale(${scale})`, art);
const face = (x,y,z,art) => top(x,y,z,g("scale(1 -1)",art));
const dots = d => `<path d="${d}" stroke="${steel}" stroke-dasharray="2.3 3"/>`;
const guides = (x,y,w,d,z) => [[x,y],[x+w,y],[x+w,y+d],[x,y+d]]
  .map(([u,v])=>at(u,v,8,dots(`M0 0v-${(z-8)*1.155}`))).join("");
const bars = (lengths,colour=steel,space=5,width=1.6) =>
  lengths.map((l,i)=>line(`M0 ${i*space}h${l}`,colour,width)).join("");
const tick = (x,y,colour=paper) => move(x,y,line("M-5 .1l3.3 3.3L5 -3.5",colour,2.4));
const azure = [blue, blue, graphite];
const layer = (x,y,z,w,h,art,colors=ivory,r=5) =>
  box(x,y,z-3,w,h,3,colors,r)+face(x,y+h,z,art);

function directions() {
  const map = rect(0,0,94,108,5,shell) +
    path("M2 37L21 26L33 39L14 51Z M61 75H92V104H61Z M47 3H75V14H47Z",silver,"none")+
    line("M2 68H92M2 75H48M20 3V32M40 3V65M55 3V105M73 18V67M2 22H92M32 80V105M66 88H93M30 46L49 26M47 67L4 25",paper,3.7)+
    path("M.5 82C18 88 19 53 44 52S69 35 93.5 43V54C68 45 66 63 46 62S19 99 .5 93Z",cyan)+
    line("M17 81V69H40V38H56V21H72",paper,5)+
    line("M17 81V69H40V38H56V21H72",blue,3.7)+
    disc(17,81,5,paper)+disc(17,81,2.6,blue,"none")+
    disc(72,21,6.2,blue)+disc(72,21,2,paper,"none")+
    rect(69,83,17,17,4,paper)+path("M73 91L82 87L78 97L77 92Z",blue);
  const pin = path("M0 0C-3 -8 -16 -21 -16 -30A16 16 0 1 1 16 -30C16 -20 4 -9 0 0Z",blue)+
    disc(0,-30,8.6,paper)+disc(0,-30,5,cyan,ink)+line("M-11 -35Q-9 -40 -4 -41",paper,1.8);
  const route = layer(8,21,21,94,33,
    rect(5,5,23,23,4,blue)+line("M13 23V14H22M18 10L22 14L18 18",paper,2.2)+
    line("M36 11H67",ink,3.4)+line("M36 20H58",steel,2)+
    disc(81,16,8,cyan)+tick(81,16,black));
    return move(13,165,handset()+
    top(0,0,8,rect(8,64,94,108,5,shell,trim)+rect(8,21,94,33,5,shell,trim))+
    part("route-card",guides(13,26,84,23,18)+route)+
    part("street-map",guides(14,70,82,96,32)+layer(8,64,35,94,108,map))+
    part("destination",at(80,151,35,pin))+
      part("zoom",cylinder(125,121,43,9,3,ivory)+top(125,121,46,line("M-4 0H4M0 -4V4",ink,1.8))+
        cylinder(125,96,43,9,3,ivory)+top(125,96,46,line("M-4 0H4",ink,1.8))));
}

const avatar = (x,y,fill) => move(x,y,disc(0,0,11,fill)+disc(0,-3,3.8,paper)+
  path("M-6 6Q-6 1 0 1Q6 1 6 6Q0 11 -6 6Z",paper));
function conversation() {
  const input = face(9,35,8,rect(0,0,92,19,9,shell)+disc(81.5,9,7.4,blue)+
    line("M81.5 12V5M78 8L81.5 5L85 8",paper,1.6)+line("M11 6V13M7 9.5H15",ink,1.5)+line("M23 10H50",trim,1.5));
  const thread = top(0,0,8,rect(11,130,83,40,6,shell,trim)+rect(28,84,70,32,6,shell,trim)+
    rect(12,44,56,28,7,shell,trim));
  const topMessage = layer(-5,129,43,114,48,
    avatar(17,16,yellow)+move(35,11,bars([61,48],ink,6,2.6))+
    move(35,24,bars([70,52,61],steel,5)),ivory,9);
  const reply = layer(51,79,32,104,39,
    move(9,11,bars([47,56,33],paper,7,2.4))+avatar(87,19,cyan),azure,9)+
    top(105,87,32,line("M0 3l3 -3l6 6M6 3l3 -3l6 6",paper,1.5));
  const typing = layer(0,44,24,58,25,
    repeat(3,i=>disc(17+i*12,12.5,3.3,blue)),ivory,11);
  return move(14,174,handset()+thread+input+
    part("brief",guides(16,137,72,24,40)+topMessage)+
    part("reply",guides(59,86,35,24,29)+reply)+
    part("typing",guides(18,50,28,14,21)+typing)+
    part("reaction",at(0,135,60,
      disc(0,0,14,paper)+path("M0 7C-2 5-11-.8-7-5Q-3-9 0-4Q3-9 7-5C11-.8 2 5 0 7Z",blue))));
}

function components() {
  const handle = (x,y) => rect(x-2,y-2,4,4,0,paper,blue,.9);
  const bounds = rect(-4,-4,102,58,.5,"none",blue,.9)+
    handle(-4,-4)+handle(-4,54)+handle(98,-4)+handle(98,54);
  const draft = face(8,173,8,
    rect(0,0,94,50,4,shell,trim)+line("M3 3L91 47M3 47L91 3",trim)+
    rect(0,60,94,35,5,shell,trim)+move(8,68,bars([66,50,61],trim))+
    rect(0,105,94,25,5,shell,trim)+line("M1 140H93",silver));
  const palette = layer(12,43,19,86,23,
    [paper,silver,graphite,blue,cyan].map((fill,i)=>disc(11+16*i,11.5,6.1,fill)).join(""),ivory,11);
  const code = layer(-32,78,30,100,36,
    line("M14 11L7 18L14 25M27 11L34 18L27 25M23 9L18 27",cyan,2.6)+
    line("M43 10H70M74 10H86M48 25H65",paper,1.8)+line("M48 15H74M53 20H92",cyan,1.8),
    [ink,graphite,black],4);
  const pointer = "M0 0L7 38L14 26L26 40L33 34L21 20L34 16Z";
  const slider = layer(92,83,27,59,28,
    rect(7,6,45,16,8,blue)+disc(43,14,7,paper)+tick(20,14),ivory,5);
  return move(13,176,handset()+draft+face(22,21,8,toolbar())+
    part("swatches",guides(20,48,69,12,16)+palette)+
    part("source",guides(16,85,47,20,27)+code)+
    part("switch",slider)+
    part("selection",guides(11,126,88,44,44)+layer(8,123,47,94,50,mountains()+bounds))+
    part("cursor",at(85,131,62,move(3,1,path(pointer,ink,ink,2))+path(pointer,blue,paper,1.1))));
}

function inbox() {
  const row = unread => rect(0,0,90,27,5,paper,trim)+
    disc(14,13.5,8.6,unread?blue:shell)+
    path("M9 10L14 14L19 10V17H9Z",paper,unread?paper:graphite,.85)+
    move(29,9,bars([43,52],unread?graphite:steel,7,unread?2.3:1.7))+
    (unread ? disc(83,7,2.3,blue,"none") : "");
  const base = face(10,176,8,rect(0,0,90,69,7,shell,trim)+
    move(0,75,row(true))+move(0,109,row(false))+line("M0 143H90",silver));
  const tab = layer(7,103,22,96,76,rect(4,5,88,66,4,shell,silver)+
    line("M9 67H47",trim,1.4)+line("M65 67H85",trim,1.4));
  const envelope = path("M0 0L48 -37L96 0V58H0Z",blue)+
    path("M0 0H96L48 33Z",graphite)+
    part("letter",rect(10,-31,76,80,4,paper)+rect(18,-22,14,14,3,blue)+
      line("M22 -19v8M28 -19v8M22 -15h6",paper,1.65)+
      move(39,-18,bars([32,24],ink,6,2.6))+move(18,0,bars([58,62,47,56],steel,5.5,1.6)))+
    part("folds",path("M0 0L48 34L96 0V58H0Z",cyan)+path("M0 58L37 27L48 34L59 27L96 58Z",blue))+
    part("seal",disc(48,33,11,paper)+disc(48,33,8,cyan)+tick(48,33,black));
  const spark = path("M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9Z",yellow);
    return move(35,191,handset()+base+face(22,21,8,toolbar())+
    part("inbox",guides(12,110,85,60,19)+tab)+
    part("offer",side(7,132,83,g("scale(1 -1)",envelope)))+
    part("unread",at(101,136,89,disc(0,0,12,paper)+disc(0,0,9,blue)+line("M-2 -2L1 -5V5",paper,2)))+
      part("sparkles",move(115,-102,spark)+move(108,-128,spark,.6)+move(263,-142,spark,.7)),.86);
}

export const screenStudies = [
  ["Wayfinder", "A route winds across a raised street map towards a blue pin, with a directions card below.", directions()],
  ["Team thread", "A conversation lifts off the handset in three layers with a heart and a typing indicator.", conversation()],
  ["Component kit", "A pointer selects the alpine image above a code tile, a switch and a row of colour swatches.", components()],
  ["Offer inbox", "An envelope opens above the mobile inbox, with a letter and a blue tick.", inbox()],
];
