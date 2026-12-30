// HatchLink home, school switcher and onboarding, based on the prototype screens.
import {
  part, g, at, box, front, project, path, line, rect, disc, repeat,
  paper, shell, silver, trim, graphite, ink, black, blue, cyan, orange, yellow, pink, ivory
} from "./story-iso.mjs";
import { handset, nav, flat, upright, move, panel, recess, label } from "./capstone-art.mjs";

const centre = (x, y, text, size, colour) => label(x, y, text, size, colour, "middle");
const scale = (amount, art) => g(`scale(${amount})`, art);
const tick = (colour = paper) => line("M-4 0l3 3 5-6", colour, 2);
const star = path("M0-12 3-4 12-4 5 2 8 11 0 6-8 11-5 2-12-4-3-4Z", blue)
  + disc(0,0,5.6,cyan) + path("M-5 0Q2 3 5-2Q3 8-5 0Z",paper,"none") + disc(1,-2,1.6,paper,"none");
const shield = path("M-9-9L0-11 9-9V0Q9 7 0 12Q-9 7-9 0Z",graphite)
  + path("M-7-6L0-3 7-6V3L0 6-7 3Z",paper) + line("M0-3v9") + disc(0,-6,2,yellow);
const bell = path("M-4 3L-3 1V-1A3 3 0 0 1 3-1V1L4 3Z",paper) + disc(0,4,1,ink)
  + disc(3,-3,2.2,orange);
const calendar = rect(-6,-5,12,11,1.5,paper) + rect(-6,-5,12,3,1,orange)
  + line("M-3-6V-4M3-6V-4M-3 1h1m3 0h1m-5 2h1m3 0h1",ink,1.1);
const news = rect(-6,-5,12,10,1,paper) + rect(-4,-3,4,4,.4,blue)
  + line("M2-3h2M2-.8h2M-4 3H4",ink,1);
const people = disc(-4,0,2.3,silver) + disc(4,0,2.3,silver) + path("M-7 5V4Q-5-1 0 4Q5-1 7 4V5Z",silver)
  + disc(0,-3,3,paper) + path("M-4 6Q-4-2 0 1Q4-2 4 6Z",cyan);

const tiles = [
  ["Newsletters", news], ["Events", calendar],
  ["Payments", disc(0,0,6,yellow) + centre(0,3,"$",8,ink)],
  ["Resources", path("M-6-5H-1L1-3H6V5H-6Z",paper)+path("M-6 5L-5-2H7L6 5Z",yellow)],
  ["Absence", disc(-2,-3,2.7,silver)+path("M-7 5Q-7-2-2 0Q2-1 2 5Z",paper)+line("M3-4L7 0M7-4L3 0",ink,1.3)],
  ["Forms", rect(-6,-5,9,11,1,paper)+path("M-2 3L-1 0 5-6 7-4 1 2Z",orange)],
  ["Information", disc(0,0,6,blue)+centre(0,3.5,"i",10,paper)],
  ["Volunteer", path("M0 6L-6 0C-10-6-2-9 0-4C3-9 10-6 6 0Z",pink)],
  ["Our People", people],
];

// Tile coordinates stay fixed between the home screen and the exploded view.
function grid(count, raised) {
  return repeat(count, i => {
    const x = 8 + (i % 3) * 32;
    const y = 37 + Math.floor((count - 1 - i) / 3) * 24;
    const [name, icon] = tiles[i];
    const art = move(15,8,icon) + centre(15,19,name,4.55,black);
    if (!raised) return flat(x,y+22,8,rect(0,0,30,22,2,paper,trim,.55)+art);
    const height = 16 + Math.floor((count - i - 1) / 3) * 6;
    return part(name.toLowerCase(),box(x,y,height-3,30,22,3,ivory,2)+flat(x,y+22,height,art));
  });
}

const toolbar = flat(12,188,8,line("M0-2h8M0 1h8M0 4h8",ink,1.3)+move(83,1,bell));
const schoolName = move(13,12,scale(.87,star)) + label(26,12,"Merrin School",9.3,black)
  + label(26,20,"HatchLink",6,graphite);

// The weather banner displaces the lower two rows of school shortcuts.
export function dashboardContent(raised, rows) {
  const bannerY = 39 + rows * 24;
  const card = (name, y, h, z, fill, art) => raised
    ? panel(name,8,y,94,h,z,art,fill)
    : flat(8,y+h,8,rect(0,0,94,h,3,fill,trim,.5)+art);
  return (raised ? recess(37,rows*24-2)+recess(bannerY,45)+recess(bannerY+48,24) : "")
    + card("school",bannerY+48,24,53,paper,schoolName)
    + card("upcoming",bannerY+24,20,43,cyan,move(11,10,calendar) + label(21,13,"Upcoming Events",8.1,black))
    + card("newsletter",bannerY,20,36,blue,move(11,10,news) + label(21,13,"Latest Newsletter",8.05,paper))
    + grid(rows*3,raised);
}

const home = raised => move(12,178,handset()+nav()+toolbar+dashboardContent(raised,3));

function switcher() {
  const switchIcon = path("M-30-4C-30-19-13-25 9-24V-33L31-17 9-2V-11Q-13-14-30-4Z",blue)
    + path("M30 4C30 19 13 25-9 24V33L-31 17-9 2V11Q13 14 30 4Z",cyan);
  const arrows = part("switch-arrows",upright(38,157,53,scale(.78,move(3,-2,switchIcon)+switchIcon)));
  const first = panel("current",8,111,94,37,37,
    move(16,17,star)+label(32,16,"Merrin School",7.5,black)+label(32,26,"Current school",6.1,graphite));
  const second = panel("selected",8,67,94,37,24,
    move(16,18,shield)+label(31,16,"Canterbury",7.8,black)+label(31,26,"High School",7.8,black)
      +move(84,18,disc(0,0,7,orange)+tick(black)));
  const button = flat(8,60,8,rect(0,0,94,20,3,orange)+centre(47,13,"Switch",9,black));
  return move(12,179,handset()+nav(3)+toolbar+recess(67,37)+recess(111,37)+button+first+second+arrows);
}

// A school miniature grows out of the header, leaving shortcuts at the front.
function campus() {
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
  const flag = upright(54.5,124,90,line("M0 23V0",ink,1.6)+disc(0,-1,1.3,yellow)
    +path("M0 0Q6-4 11 0T22 0V11Q17 15 11 11T0 11Z",orange));
  const entrance = panel("school-entrance",8,75,94,24,18,
    move(12,12,scale(.76,star))+label(24,15,"Merrin School",9.6,black));
  return move(12,179,handset()+nav()+toolbar+recess(105,56)+recess(75,24)
    + panel("school-yard",8,105,94,56,20,"",shell)
    + part("school-building",wing+portico)+part("flag",flag)
    + entrance+flat(8,67,8,rect(0,0,94,27,4,blue)
      +move(14,13,calendar)+label(26,16,"School events",8.5,paper)));
}

function atopRoof() {
  const ridge = `M${project(54.5,114,67)}L${project(54.5,137,67)}L${project(76,137,51)}L${project(76,114,51)}Z`;
  return path(ridge,blue) + front(76,114,48,rect(0,0,23,3,0,graphite))
    + upright(36,114,60,path("M-3 9L18.5-7 40 9V12L18.5-4-3 12Z",blue));
}

function hatchling() {
  const crack = "M-34-1L-23 6-12-1-1 7 10-1 20 5 33-2";
  const bird = part("chick",
    path("M-26 5Q-38 5-37-10Q-31-12-24-5M26 5Q38 6 39-12Q30-13 23-4",yellow)
    + path("M-27 7V-8C-27-37 25-41 27-9V8Z",yellow)
    + path("M-25-11Q-1-18 25-9Q20-26-4-26Z",orange,"none")
    + disc(-12,-6,2.4,ink)+disc(10,-6,2.4,ink)
    + path("M-8-2Q-1-7 5-2L-1 3Z",orange)
    + disc(-19,-2,2.5,pink,"none")+disc(17,-2,2.5,pink,"none"))
    + part("eggshell",path(crack+"Q30 31 0 32Q-30 32-34-1Z",paper)
      + path("M30 3Q24 30-11 29Q25 39 33 0Z",shell,"none")
      + path("M-24-14C-24-34 15-43 24-14L17-11 9-16 0-10-10-16-17-11Z",paper)
      + path("M15-23Q22-20 23-14L17-12 13-15Z",shell,"none")
      + line("M-19 12Q-16 20-9 21M-6-26L-3-22-5-18",trim,1.35));
  const sparkle = path("M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6Z",yellow);
  const title = panel("hatchlink",8,102,94,28,32,centre(47,19,"HatchLink",15.5,black));
  const schools = panel("subscribe",8,63,94,32,21,
    move(13,16,scale(.8,star))+label(26,19,"Merrin School",7.3,ink)
    +move(84,16,disc(0,0,6.7,blue)+tick()));
  return move(12,179,handset()+recess(102,28)+recess(63,32)+title+schools
    +flat(8,53,8,label(1,0,"My schools",8)+rect(0,10,94,21,4,blue)+centre(47,24,"Subscribe (1)",8.6,paper))
    +part("mascot",at(57,156,55,move(1,0,bird)+move(-37,-24,sparkle)+move(35,11,sparkle))));
}

export const schoolHome = ["Home screen", "Merrin School’s HatchLink home screen with upcoming events, the latest newsletter and nine school shortcuts.", home(false)];
export const schoolDashboard = [
  ["Dashboard", "Merrin School’s event and newsletter banners and nine shortcut tiles lift off the home screen.", home(true)],
  ["Switch", "Switching schools in HatchLink, with Merrin School and Canterbury High School on separate cards.", switcher()],
];
export const schoolIdentity = [
  ["Schoolhouse", "A miniature school with a clock and a waving flag rises above Merrin School’s events.", campus()],
  ["Subscribe", "The hatching HatchLink chick above a selected school and the Subscribe button.", hatchling()],
];
