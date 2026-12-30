// Two journeys and two toy-scale machines, built from the same faces as the desk.
import {
  g, part, at, side, front, top, box, cylinder, path, line, rect, disc, repeat, n,
  paper, shell, silver, trim, alloy, steel, slate, graphite, ink, black,
  yellow, orange, blue, cyan, ivory, dark,
} from "./story-iso.mjs";


const metal = [silver, alloy, steel];
const white = [paper, paper, shell];
const place = (x,y,art,s=1) => g(`translate(${x} ${y}) scale(${s})`,art);
const glass = (w,h) => rect(0,0,w,h,.7,graphite) +
  path(`M.6 ${n(.4*h)}L${n(.48*w)} ${n(h-.55)}H${n(.8*w)}L.6 ${n(.1*h)}Z`,slate,"none");
const letter = (w,h) => rect(0,0,w,h,1,paper) +
  line(`M1 1L${w/2} ${h*.62}L${w-1} 1M1 ${h-1}L${w*.37} ${h*.49}M${w-1} ${h-1}L${w*.63} ${h*.49}`);
const tree = (x,y,r) => at(x,y,2,
  cylinder(0,0,0,1.45,r*1.4,dark) + place(0,-r*2.2,
    path(`M0 ${r}C${-1.8*r} ${r} ${-r*.9} ${-r*1.92} 0 ${-r*1.92}S${1.8*r} ${r} 0 ${r}Z`,silver)+
    path(`M0 ${-r*1.92}C${r*.9} ${-r*1.92} ${1.8*r} ${r} 0 ${r}Q${r*.8} 0 0 ${-r*1.92}`,trim,"none")+
    line(`M0 ${r*1.55}V${-r*.25}M0 ${r*.4}L${r*.38} 0`,graphite,.85)));
const stripe = (x,y,w,d) => top(x,y,0,rect(0,0,w,d,0,paper,"none"));
function vehicle(van) {
  const length = van ? 90 : 43, width = van ? 35 : 19, r = van ? 8 : 4.5;
    const wheel = x => part(x < length/2 ? "rear-wheel" : "front-wheel",side(x,0,r,
    disc(0,0,r,ink)+disc(0,0,r*.72,slate)+disc(0,0,r*.54,silver)+disc(0,0,r*.2,ink)));
  const body = van ?
    box(0,0,7,90,35,13,white,3) +
    box(0,0,19,58,35,25,white,3) +
    box(58,0,20,24,35,20,ivory,3) +
    side(61,0,23,glass(17,14)+line("M0 -1H5",ink,1.4)+line("M-2 -11H20V-1"))+
    front(82,3,22,glass(29,15)+line("M2 1H14M16 1H28"))+
    side(1,0,10,rect(0,0,87,4,.5,blue,ink,.45)+
      rect(4,8,47,22,2,shell,steel,.5)+line("M6 27H49",paper,1.25)+
      disc(27.5,19,9,blue)+g("translate(21 23) scale(1 -1)",letter(13,8)))+
    box(81,0,17,9,35,4,white,2)+
    box(76,-2,23,4,3,6,dark,1) :
    box(0,0,4,43,19,8,[yellow,yellow,orange],2.2) +
    box(4,1,12,30,17,9,[paper,shell,trim],2) +
    side(6,1,13,glass(11,6)+place(13,0,glass(13,6)))+
    front(34,3,13,glass(13,6))+
    side(11,0,9,line("M0 0H2M10 0H12"))+
    box(31,-1,13,2,2,2,dark,.5);
  return part(van ? "mail-van" : "commuter",
    box(2,1,r-2,length-4,width-2,4,dark,2)+body+
    front(length,2,r+1,rect(0,0,width-4,r*.82,1,graphite)+
      rect(.9,.7,r*.76,r*.6,.6,paper)+rect(width-5-r*.76,.7,r*.76,r*.6,.6,paper))+
    box(length-1,1,r-2,2,width-2,2,dark,.6)+wheel(r*2)+wheel(length-r*2));
}

function campus() {
  const portico = box(14,-12,0,44,13,1.5)+box(15,-10,1.5,42,11,1.5)+box(16,-8,3,40,9,1.5)+
    repeat(4,i=>at(20+i*10.6,-5,4.5,box(-2,-2,0,4,4,2)+cylinder(0,0,2,1.75,24)+box(-2,-2,26,4,4,2)))+
    box(14,-9,32,44,10,4,white)+side(14,-9,36,path("M0 0L22 12L44 0Z",paper)+
      path("M7 1.5L22 9.8L37 1.5Z",shell)+disc(22,5,2.85,paper)+line("M22 7V5L23.5 4.3"));
  const wings = box(0,0,0,72,32,36,ivory)+
    side(0,0,0,repeat(2,j=>repeat(6,i=>place(3+11.5*i,6+j*15,glass(8,10))))+
      rect(28,3,16,16,0,paper)+rect(30,4,12,14,.5,graphite)+line("M36 4V18",paper))+
    front(72,0,0,repeat(2,j=>repeat(3,i=>place(3+9*i,6+j*15,glass(6,10)))))+
      side(0,0,17.5,rect(0,0,72,1.8,0,paper))+
      front(72,0,17.5,rect(0,0,32,1.8,0,silver))+
      box(-2,-2,36,76,36,2.5)+
    box(2,2,38.5,68,28,1,[silver,shell,trim])+box(50,13,39.5,12,10,3)+
    top(51,14,42.5,repeat(5,i=>line(`M0 ${i*1.7}h10`,steel)))+
    cylinder(37,23,39.5,.64,23)+side(37,23,52,path("M0 0Q4 3 9 1T18 2V12Q14 9 9 11T0 10Z",yellow));
  return part("campus",wings + portico);
}

function supportHouse() {
  return part("support",box(0,0,0,39,32,26,white)+
    side(0,0,0,rect(14,0,11,19,.7,graphite)+disc(22,9,.7,paper)+
      place(3,7,glass(8,11))+place(28,7,glass(8,11))+
      path("M0 26L19.5 41L39 26Z",paper)+
        path("M19.5 27L15.5 30C13.8 32 17 34 19.5 31C22 34 25.2 32 23.5 30Z",orange))+
      path("M17.5 -37.82L53.5 -58.6L75 -26.55L39 -5.77Z",alloy)+
      side(-2,-2,24,path("M0 0L21.5 17L43 0V2.5L21.5 19.5L0 2.5Z",graphite))+
    box(12,-4,0,15,4,2));
}

function commute() {
    return place(23,123,
    box(0,0,-8,174,122,8,[steel,shell,trim])+
    stripe(0,20,174,1.4)+stripe(0,58,174,1.4)+repeat(11,i=>stripe(16*i,39,9,1.3))+
    repeat(7,i=>stripe(95,23+i*5,13,2.7))+
    box(0,62,0,174,60,2)+box(0,0,0,174,17,2)+
    repeat(9,i=>line(`M${i*19+17} ${n((i*19-17-4)*.57735)}l-17 9.81`,silver,.52))+
    tree(9,109,8)+tree(102,104,8)+tree(163,105,8)+
    at(114,77,2,supportHouse())+tree(161,73,6)+at(13,80,2,campus())+tree(6,74,7)+
      at(22,23,0,vehicle(false))+
      part("crossing",at(100,10,2,cylinder(0,0,0,.85,21,dark)+side(0,0,21,disc(0,0,4.3,yellow))))+
    tree(14,8,7)+tree(128,10,7.6)+tree(142,10,5.5)+
    box(152,6,2,14,5,3,metal,.5)+box(152,6,5,14,5,1,white,.5));
}

const star = (x,y,r,fill) => path("M"+repeat(10,i=>{
  const a=i*Math.PI/5, l=i%2?r*.49:r;
  return `${n(x+l*Math.sin(a))} ${n(y+l*Math.cos(a))} `;
})+"Z",fill);
function trophy(x,y,z,size) {
  const cup=path("M-9 -24C-18 -28-19 -14-6 -14M9 -24C18 -28 19 -14 6 -14", "none",ink,3)+
    line("M-9 -24C-18 -28-19 -14-6 -14M9 -24C18 -28 19 -14 6 -14",yellow,1.6)+
    rect(-1.8,-13,3.6,9,.5,yellow)+
    path("M-11 -28Q-10 -11 0 -11Q10 -11 11 -28Z",yellow)+
    path("M8 -27Q6 -13 -2 -11Q10 -11 11 -27Z",orange,"none")+
    line("M-7 -24Q-6.5 -20 -5 -19",paper,1.4)+
    `<ellipse cy="-27" rx="11" ry="3.5" fill="${orange}"/>`+star(0,-19,4.4,paper);
  return at(x,y,z,g(`scale(${size})`,cylinder(0,0,0,6,3,dark)+
    cylinder(0,0,3,4,1.5,[yellow,yellow,orange])+cup));
}
function claw() {
  const rear = box(0,0,0,148,69,6,dark,4)+box(-1,-1,6,150,71,29,ivory,5)+
    box(0,0,35,148,69,2,[silver,paper,shell],3)+
    box(0,0,37,4,69,63,ivory)+box(4,65,37,144,4,63,[paper,slate,alloy])+
    side(12,65,40,
      repeat(6,i=>star(8+i*20,18+21*(i%2),i%2?6:3.7,i%3?paper:yellow))+
      line("M0 2H127M0 6H127",silver,1.3))+
    front(4,0,37,line("M8 2V58M11 2V58",silver,1.2))+
    box(144,65,37,4,4,63,ivory);
    const grab = part("trolley",box(65,7,97,7,58,3,dark)+box(61,9,94,15,15,5,ivory,2)+
      part("cable",at(68.5,16.5,94,line("M0 0V15",ink,2.2)))+
      at(68.5,16.5,81,cylinder(0,0,-5,5.5,5,dark)+
      part("pincers",path("M-5 5L-19 13L-20 21L-14 26L-16 18L-5 9Z",shell)+
         path("M5 5L19 13L20 21L14 26L16 18L5 9Z",shell)+disc(-16,16,1.5,alloy)+disc(16,16,1.5,alloy))));
  const frontRail = box(0,0,37,4,4,63)+box(144,0,37,4,4,63)+
    side(4,0,37,path("M0 28L30 60H38L0 19ZM5 14L45 60H48L5 10Z",paper,"none").replace("<path ", '<path opacity=".4" '))+
    box(-2,-2,100,152,73,16,[paper,yellow,orange],4)+
    side(4,-2,108,repeat(9,i=>star(i*16+6,0,5.1,i===4?orange:paper)))+
    box(0,0,116,148,69,2,ivory,3)+
    top(10,10,118,rect(0,0,128,49,4,shell,silver)+repeat(8,i=>line(`M${100+i*2.5} 27v15`,steel,1.1)))+
    front(150,5,108,repeat(5,i=>disc(i*12+5,0,2.7,paper)))+
    front(149,4,8,rect(0,0,60,25,2,silver)+rect(2,2,56,21,2,paper)+
       repeat(6,i=>line(`M${6+i*2.6} 5v14`,slate,1))+rect(33,6,20,12,1,graphite)+line("M37 11H49",silver,1.4));
  const deck = box(2,-24,24,66,27,10,ivory,3)+box(2,-24,34,66,27,2,[yellow,orange,orange],3)+
    cylinder(18,-11,36,6,2,dark)+cylinder(18,-11,38,1.4,10,metal)+
    part("joystick",at(18,-11,48,disc(0,0,5.8,orange)+disc(-1.6,-2.1,1.4,paper,"none")))+
    cylinder(50,-10,36,6,1,dark)+cylinder(50,-10,37,4.5,2.4,white)+
    side(78,-1,9,rect(0,0,48,22,3,graphite)+rect(3,3,42,16,1,shell)+line("M4 16H44",trim,1.8)+
      rect(53,0,11,21,1,slate)+rect(55,14,7,4,.6,orange)+line("M58.5 3V10",black,1.6));
    const coins = repeat(4,i=>cylinder(121,-27,2*i,8,2,[yellow,yellow,orange]))+
      top(121,-27,8,star(0,0,5.4,paper))+
      cylinder(135,-30,0,8,2,[yellow,yellow,orange])+top(135,-30,2,star(0,0,5.4,paper));
    const tickets = part("tickets",side(15,-24,25,rect(0,0,37,8,1.5,slate)+rect(4,3,29,2,1,ink))+
      path("M-3 -5L21 9C7 17 30 36 12 47L-12 33C6 22-17 3-3-5Z",paper)+
      top(22.5,-34.5,0,rect(0,-30,24,30,0,yellow)+star(12,-15,7,paper))+
      line("M-6 13L15 25",trim));
    return place(89,157,rear+part("awards",trophy(104,18,37,1.26)+trophy(68.5,16.5,43,1.08))+
      grab+frontRail+deck+tickets+part("credits",coins),.86);
}

function launch() {
  const phone = box(0,0,0,162,87,9,[paper,silver,alloy],11)+
    side(23,0,0,rect(0,3,18,3,1,shell)+rect(23,3,8,3,1,shell))+
    front(162,0,4,rect(36,-1.7,15,3.4,1.7,ink)+repeat(5,i=>
      disc(20+i*3,0,.74,ink,"none")+disc(56+i*3,0,.74,ink,"none")))+
    top(0,0,9,rect(1.8,1.8,158.4,83.4,10,black)+
      rect(4.3,4.3,153.4,78.4,8,graphite,"none")+
      rect(6.4,30,5.5,27,2.6,black)+disc(9,35,1.45,steel)+
      line("M153 27V60",paper,1.65)+
      repeat(5,i=>line(`M${40+i*21} 6V80`,slate,.58))+
      repeat(3,i=>line(`M24 ${25+18*i}H142`,slate,.58))+
      repeat(3,i=>rect(18,11+i*23,15,15,3,i===1?cyan:blue))+
      line("M23 15l-2 2 2 2m4 0 2-2-2-2M25 15v5M22 38h7m-7 3h4M22 62h7V59h-7z",paper,1.1))+
    cylinder(88,43.5,9,33,4,metal)+cylinder(88,43.5,13,30,4,dark)+
    top(88,43.5,17,disc(0,0,26,graphite,silver,1.4)+repeat(12,i=>g(`rotate(${i*30})`,line("M0 22v3",yellow,1.4))));
  const fin = path("M17 -36C33 -30 34 -21 35 2L27 -5L18 -8Z",blue)+
    path("M31 -17L35 2L30 -2Z",cyan,"none");
  const rocket = part("exhaust",path("M-11 -1Q-16 9 0 40Q15 15 11 -1Z",yellow)+
    path("M-6 1Q-6 13 0 25Q8 10 6 0Z",paper,"none"))+
    part("nozzle",path("M-11 -17L-16 -2C-12 5 11 6 16 -2L10 -17Z",graphite)+
      line("M-10 -8L-11 -2M-5 -7L-5.5 0",alloy,1.2))+
    part("fins",fin+g("scale(-1 1)",fin))+
    part("fuselage",path("M0 -112C-24 -92-30 -48-17 -12Q-1 -2 17 -12C30 -48 24 -92 0 -112Z",paper)+
      path("M0 -111Q17 -74 6 -9L16.6 -12C30 -49 24 -92 0 -111Z",shell,"none")+
      path("M0 -112Q-11 -102 -17 -83Q0 -74 17 -83Q11 -103 0 -112Z",blue)+
        line("M-10 -91L-6 -99",paper,1.15)+
      path("M-20 -22Q0 -12 20 -22L18 -15Q0 -5 -18 -15Z",blue)+
      disc(-3,-56,13,slate)+disc(-3,-56,10,cyan)+disc(-3,-56,8,blue,"none")+
      line("M-9 -57L-4 -62M-8 -54L-6 -56",paper,1.5)+
      path("M-5 -35Q-12 -27 -10 5L-5 3Q0 -18 -5 -35Z",blue));
  const cloud = path("M-45 9C-59 15-72 7-64-3Q-61-9-54-8C-55-18-41-21-36-15C-31-23-17-20-16-12Q-2-12-4-1C-7 10-15 11-24 9Q-36 19-45 9Z",paper)+
    line("M-60 -2Q-56 -6 -51 -4M-37 -15Q-35 -13-35-10",silver,1.2);
  const spark = path("M0-8Q.6-.7 6 0Q.6 .7 0 8Q-.6 .7-6 0Q-.6-.7 0-8Z",yellow);
    return place(42,149,part("launchpad",phone)+
    part("vapour",at(88,43,19,cloud+g("scale(-.88 .92)",cloud)))+
    at(88,43,44,part("lift-off",rocket))+
    part("cloud",at(113,21,17,place(18,0,cloud,.54)))+
    part("sparks",place(71,-92,spark,.95)+place(183,-65,spark,.86)+place(218,-91,spark,1.3)+
        place(57,-114,spark,.55)+disc(198,-101,2.5,paper)+disc(72,-115,1.7,cyan)+disc(219,-63,2.2,paper)),1.03);
}

function mail() {
  const fence = repeat(2,j=>box(1,3,9+j*10,2,139,3,ivory))+
    repeat(20,i=>front(3,3+i*7,2,path("M0 0V23L2.8 27L5.6 23V0Z",paper)+disc(2.8,17,.55,trim,"none")));
  const mailbox = box(9,34,2,11,13,3,metal,1.5)+box(12,38,5,5,5,24)+box(6,31,29,17,21,2)+
    box(5,30,31,19,25,17,[cyan,blue,blue],2.6)+
    side(5,30,31,rect(1,1,17,15,1.5,ink))+
    front(24,36,35,part("flag",rect(0,0,1.8,18,.7,shell)+path("M1 12V18H10L8 15L10 12Z",yellow)+disc(1,0,1.8,steel)))+
    top(6,29,32,rect(0,-14,17,14,2,blue))+
      part("offer",side(3,23,34,g("rotate(12)",letter(20,13)+line("M2 4h3M2 6h4",blue,1))));
  const road = box(0,0,-7,114,177,7,[steel,shell,trim])+
    stripe(107,0,1.2,177)+stripe(38,0,1.2,177)+repeat(9,i=>stripe(56,i*20,1.6,10))+
    box(0,0,0,34,177,2)+repeat(7,i=>line(`M${i*25} -${n((i*25+4)*.57735)}l34 19.63`,trim,.46))+
    box(30,0,2,4,177,1.4,silver);
  const post = part("sign",box(21,157,2,7,7,2)+cylinder(24,160,4,1,36,metal)+
    front(24,148,32,rect(0,0,26,14,2,blue)+line("M6 7H21M11 11L6 7L11 3",paper,2)));
  return place(23,161,road+part("fence",fence)+tree(11,169,13)+post+tree(14,111,8)+
    tree(18,91,12)+tree(14,71,8)+mailbox+tree(15,12,5)+
      g("translate(248 -31.18) scale(-1 1)",vehicle(true)));
}

export const lastShifts = [
  ["Between shifts", "A yellow car passes the campus and a house marked with a heart.", commute()],
  ["Double win", "A miniature claw machine with two gold trophies and a joystick.", claw()],
];
export const lastPrototypes = [
  ["Lift-off", "A rocket lifting off from a launchpad on a smartphone.", launch()],
  ["Good news", "A post van pulls up beside an open mailbox with a letter inside.", mail()],
];
