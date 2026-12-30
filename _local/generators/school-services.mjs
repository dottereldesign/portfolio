// School forms and classroom resources, drawn on the shared HatchLink phone.
import {
  g, part, at, side, front, box, path, line, rect, disc, repeat,
  paper, shell, silver, trim, alloy, steel, graphite, ink, blue, cyan, yellow, orange, pink
} from "./story-iso.mjs";
import { handset, nav, flat, move, panel, recess, label } from "./capstone-art.mjs";

function pencil() {
  // Local origin at the point so a future signature stroke can carry the pencil.
  return path("M0 0L23-10H121V10H23Z", yellow)
    + path("M23-10H121V-4H23Z", orange, "none")
    + line("M24-4H120M24 5H120", ink, .55)
    + line("M32 7H112", paper, 1.6)
    + path("M0 0L23-10Q28-7 23-4Q28 0 23 5Q28 8 23 10Z", paper)
    + path("M0 0L9-4Q12 0 9 4Z", ink)
    + path("M124-10H136C144-10 144 10 136 10H124Z", pink)
    + line("M131 7H136Q139 7 139 4", paper, 1.4)
    + rect(117,-10.5,12,21,1.5,silver)
    + path("M118-5V-10H128V-5Z", alloy, "none")
    + line("M118 6H128",paper,2) + line("M120-10V10M126-10V10");
}

function forms() {
  const sheet = rect(5,4,84,92,3,shell) + rect(5,2,84,92,3,paper)
    + label(47,22,"School trip",11,ink,"middle") + line("M12 28H82",silver)
    + repeat(3, i => move(14,34+12*i,
      rect(0,0,8,8,1.5,i===2?paper:blue)
      + (i===2 ? "" : line("M1.8 4l1.6 1.7L6.3 2.3",paper,1.3))
      + line("M14 2h"+[45,37,48][i],graphite,1.9)
      + line("M14 6h"+[31,44,27][i],alloy,1.3)))
    + line("M14 86H79",steel)
    + line("M18 82C26 78 38 68 32 73S20 88 31 81Q41 74 35 81Q38 83 42 78Q47 74 44 80T54 78Q57 81 64 75",blue,1.65)
    + rect(30,-2,34,12,3,graphite)
    + path("M30 8V-1Q30-4 33-4H39C40-13 54-13 55-4H61Q64-4 64-1V8Z",silver)
    + disc(47,-5,2.2,paper) + line("M35 5H59",ink,1.5) + line("M34-1H42",paper,1.4);
  const board = panel("trip-form",8,80,94,100,35,sheet,blue);
  const entry = panel("forms-menu",8,40,94,30,18,
    rect(7,5,17,20,2,blue) + line("M11 10h9M11 14h9M11 18h6",paper,1.4)
    + label(31,19,"Forms",11) + line("M81 11l4 4-4 4",ink,1.8));
  return move(12,178,handset() + nav() + recess(40,30) + recess(80,100) + board + entry
    + part("pencil",at(72,105,35,g("rotate(-9)",pencil())))
    + part("approval",move(113,-126,
      disc(2,3,20,graphite) + disc(0,0,20,blue)
      + line("M-9 0l6 6L10-7",paper,4)
      + line("M-28-2l-8-1M-21-19l-6-6M-4-27l-1-8",ink,1.4))));
}

// A bound spine on the right, with visible page edges between the covers.
function book(x,y,z,colour) {
  const fabric = [colour,colour,colour];
  return box(x,y,z,73,77,2,fabric,2)
    + box(x+1,y+1,z+2,69,75,10,[paper,paper,shell],1)
    + side(x+1,y+1,z+2,line("M1 3H48M16 6H62M7 8H40",trim,.5))
    + box(x+68,y,z+1,5,77,12,fabric,1.5)
    + box(x,y,z+12,73,77,2,fabric,2)
    + front(x+73,y,z,line("M8 2V12M12 2V12M65 2V12M69 2V12",paper,1.1));
}

function folder() {
  const back = path("M0 0V-53Q0-56 3-56H25L32-48H66Q69-48 69-45V0Z",orange)
    + rect(5,-44,59,40,2,shell)
    + rect(10,-50,54,44,2,paper)
    + line("M16-44H40M16-39H56",steel,1.4);
  const pocket = path("M0 0L-10-34Q-11-38-7-38H54Q58-38 59-34L69 0Z",yellow)
    + path("M3-30H27L30-21H6Z",paper) + line("M8-26H23",graphite,1.4);
  return front(9,64,14,g("scale(1 -1)",back+path("M69 0V-34H58Z",orange)+pocket));
}

function resources() {
  const shelf = panel("bookshelf",8,87,94,97,16,"",shell);
  const books = part("bottom-book",book(19,97,16,blue))
    + part("middle-book",book(14,105,30,yellow)
      + side(33,105,40,path("M0 0V-18L6-13L12-18V0Z",orange)))
    + part("reader",book(23,100,44,blue)
      + flat(23,177,58,rect(5,5,56,67,2,blue,paper)
      + label(33,40,"Aa",30,paper,"middle")
      + line("M16 51H50M23 58H43",paper,2.5)
      + line("M66 1V76",ink)));
  const files = panel("resource-menu",8,40,94,34,18,
    label(7,21,"Resources",10)
    + disc(77,17,10,cyan) + line("M77 11v9m-4-4 4 4 4-4M72 23h10",ink,1.7));
  return move(12,178,handset()+nav()+recess(40,34)+recess(87,97)+shelf+books
    +part("school-folder",folder())+files);
}

export const schoolServices = [
  ["School forms", "A pencil signs a school trip permission form lifted out of the school app.", forms()],
  ["Resources", "A folder and a stack of schoolbooks rise above the app’s Resources button.", resources()],
];
