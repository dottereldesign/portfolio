// Two HatchLink studies. Keep the school bell, switches and announcement separate for motion.
import {
  g, part, path, rect, line, disc, repeat, cylinder,
  paper, silver, trim, steel, graphite, ink, yellow, orange, blue, cyan
} from "./story-iso.mjs";
import { handset, nav, flat, move, panel, recess, label } from "./capstone-art.mjs";
import { dashboardContent } from "./screen-studies.mjs";

const oval = (x,y,rx,ry,colour) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${colour}"/>`;

function bell() {
  const crown = disc(0,-31,7.8,orange) + disc(0,-31,4.2,paper);
  const body = path("M-36 19Q-26 8-26-6C-26-40 26-40 26-6Q26 8 36 19Z",yellow)
    + path("M11-29Q26-23 26-6Q26 8 36 19H19Q17 10 18-4Q19-22 11-29",orange,"none")
    + line("M-19-6Q-19-16-12-21M-20 0L-21 4",paper,2.8);
  const rim = oval(0,22,37,12.5,yellow) + oval(0,24,32,9,orange)
    + oval(0,23,26,7.7,graphite) + disc(0,28,10.5,yellow)
    + path("M-8.6 33.5A10.25 10.25 0 0 0 9.75 25Q6 36-8.6 33.5Z",orange,"none")
    + line("M-5 27Q-4 24-2 24",paper,1.8);
  const chime = line("M-38-18Q-44-5-40 4M-46-23Q-54-9-49 4M38-18Q44-5 40 4M46-23Q54-9 49 4",steel,2);
  return part("school-bell",move(81,62,g("rotate(-15)",crown+body+rim+chime)));
}

function notifications() {
  const choices = [["Newsletters",blue],["Group Alerts",cyan],["Notices",silver]];
  const slots = repeat(3,i=>recess(142-34*i,26));
  const rows = choices.map(([name,colour],i)=>{
    const y=142-34*i, z=45-11*i;
    const track = rect(59,5,30,16,8,colour);
    const knob = part("switch-"+i,cylinder(i===2?75:89,y+13,z,4.65,2.6));
    return panel("alert-"+i,8,y,94,26,z,label(5,16,name,8.3)+track)+knob;
  }).join("");
  const settings = flat(8,63,8,rect(0,0,94,20,4,blue)
    + label(47,13,"Enable Notifications",7.8,paper,"middle"));
  return move(12,178,handset()+nav(2)+slots+settings+rows)+bell();
}

function megaphone() {
  const grip = path("M-24 8L-8 10L-5 24L-9 25L-3 39Q-1 43-6 45L-14 46Q-17 46-18 42Z",graphite)
    + path("M-24 12L-14 14L-12 24L-14 25L-8 40Q-7 43-11 44L-14 44Q-16 44-16.5 41Z",silver)
    + line("M-18 28L-14 40",paper,1.5)+rect(-13,15,7,7,1.3,orange);
  const driver = rect(-43,-11,23,22,7,graphite)
    + rect(-33,-15,24,30,4,blue)
    + line("M-28-6V6M-24-6V6M-20-6V6",paper,1.6);
  const horn = path("M-14-14Q10-18 31-32V32Q10 18-14 14Q-23 0-14-14Z",paper)
    + path("M-16 9Q5 11 32 21V32Q10 18-14 14Z",silver,"none")
    + line("M-14-14Q-23 0-14 14",ink,.9)
    + path("M22-27L31-32V32L22 27Q4 0 22-27Z",cyan)
    + oval(31,0,18,32,blue)+oval(32,0,14,26,paper)
    + oval(31,0,11,22,trim)+oval(30,0,9.5,19,graphite)
    + path("M21-6L30-8V8L21 6Q20 0 21-6Z",silver)+oval(30,0,4.5,8,yellow);
  const sound = line("M55-10L63-15M57 0H68M55 10L63 15",steel,2);
  return part("loudspeaker",move(78,66,g("rotate(-20)",grip+driver+horn+sound)));
}

const snowflake = repeat(6,i=>g(`rotate(${60*i})`,line("M0 0V-10M-3-8L0-5L3-8",ink,1.6)));

function schoolAlert() {
  const alert = move(14,18,snowflake)+label(27,16,"Snow warning",8.2)
    + label(27,25,"Check for updates",6.2)
    + line("M85 5l4 4m0-4l-4 4",ink,1.25);
  return move(12,178,handset()+nav()+dashboardContent(false,1)+recess(141,43)
    + panel("important-announcement",8,141,94,43,41,move(0,4,alert),orange))
    + megaphone();
}

export const schoolAlerts = [
  ["Notifications","A ringing school bell beside lifted switches for newsletters, group alerts and notices.",notifications()],
  ["School alert","A loudspeaker and a snow warning rise above the Merrin School home screen.",schoolAlert()],
];
