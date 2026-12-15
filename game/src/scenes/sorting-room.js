import { PALETTE as P, FONT } from '../config.js';
import { at,backdrop,box,contact,glow,grain,hatch,lantern,lightCone,line,litBox,noticeBoard,numberTag,oval,rr,shape,sheet,star,type,vgrad,writing } from '../props.js';

export const differences = [
  {id:'clock-hands',label:'Minute hand',x:486,y:88,r:34},
  {id:'slot-letter',label:'Missing letter',x:222,y:180,r:46},
  {id:'parcel-label',label:'Parcel label',x:96,y:396,r:36},
  {id:'cat-tail',label:'Cat’s tail',x:180,y:338,r:40},
  {id:'mug-handle',label:'Mug handle',x:254,y:444,r:32},
  {id:'broom-tie',label:'Broom tie',x:594,y:552,r:30},
];

function shelf(c,v) {
  box(c,15,68,337,237,P.shadow,6);
  litBox(c,24,61,321,221,'#ce8347','#743834'); grain(c,24,64,319,213,5);
  for(let i=0;i<12;i++) {
    const x=33+i%4*77,y=73+Math.floor(i/4)*68;
    box(c,x,y,69,55,vgrad(c,y,55,'#1c1424','#563030'),2,'#43212a',3);
    line(c,`M${x} ${y+55}h69v-55`,'#f3a75c',1.8);
    hatch(c,x,y,69,22,'#1b11284d');
    c.save(); rr(c,x,y,69,55); c.clip();
    if(i!==3 && i!==9 && !(v && i===6)) {
      if(i%3!==0) sheet(c,x+3,y+13,52,40,-.13,P.vellum);
      if(i%3===1) sheet(c,x+14,y+6,53,50,.08,'#96b9ae');
      sheet(c,x+7,y+16+(i*7%12),57,37,(i%3-1)*.12,i===4?'#efaa78':P.ivory);
    }
    c.restore(); numberTag(c,x+34,y+61,i+1);
  }
  for(const y of [55,275]) litBox(c,16,y,336,13,'#d98142','#743731');
  for(const x of [38,320]) shape(c,`M${x} 288h20l-20 27Z`,P.walnut,P.ink);
  line(c,'M28 52H342',P.brass,3);
  // Numbered mail bins above the cornice.
  for(let i=0;i<3;i++) {
    const x=39+i*81;
    litBox(c,x,20-i*3,74,34+i*3,['#527771','#a04a37','#b07842'][i],P.walnut);
    box(c,x+17,28-i,40,15,P.paper,1,P.bronze); writing(c,x+22,34-i,29,2,4);
    litBox(c,x-2,16-i*3,78,7,P.cedar,P.bronze);
  }
}
function clock(c,v) {
  at(c,486,88,0,()=>{
    oval(c,6,8,59,59,P.shadow);
    for(const [r,color] of [[59,P.ink],[56,P.brass],[51,P.walnut],[47,P.paper],[43,P.ivory]]) oval(c,0,0,r,r,color);
    oval(c,0,0,54,54,null,P.gold,1.8);
    for(let i=0;i<60;i++) at(c,0,0,i*Math.PI/30,()=>line(c,i%5?'M0 -46v2':'M0 -46v5',P.bronze,i%5?1:2.5));
    for(let i=1;i<=12;i++) {
      const a=i*Math.PI/6;
      type(c,i,34*Math.sin(a),-34*Math.cos(a)+1,`bold 12px ${FONT}`,P.ink);
    }
    oval(c,0,0,24,24,null,P.vellum,1);
    line(c,'M0 0L-18 -14',P.ink,5);
    at(c,0,0,v?Math.PI/2:0,()=>shape(c,'M0 -32L3 -21L1 6H-1L-3 -21Z',P.wine,P.ink,1.5));
    oval(c,0,0,4,4,P.brass,P.ink);
  });
}
function lamp(c) {
  line(c,'M377 0V50',P.ink,6); line(c,'M375 0V40',P.brass,1);
  glow(c,377,88,150,'#ffd26777'); lightCone(c,377,88,392,54,203);
  litBox(c,364,31,26,34,P.brass,P.walnut,6);
  for(const y of [38,43,48]) box(c,362,y,30,3,P.ink,1);
  shape(c,'M316 88Q321 81 341 69Q349 51 366 51H388Q407 53 413 69Q432 80 438 88Z',vgrad(c,51,37,'#8ec7b2','#2c7070','#173a48'),P.ink,3);
  shape(c,'M334 80L349 69Q356 53 370 55L359 70Z','#d7e7a9aa');
  oval(c,377,88,61,9,P.gold,P.ink,3); oval(c,377,90,52,5,P.light);
  oval(c,377,91,16,14,'#fffbd7'); glow(c,377,99,60,'#fff68688');
}
function poster(c) {
  at(c,431,173,-.045,()=>{
    line(c,'M9 0L58 -20 106 0',P.ink); oval(c,58,-20,3,3,P.gold,P.ink);
    noticeBoard(c,0,0,115,142);
    box(c,15,15,85,91,vgrad(c,15,91,P.navy,'#438e8d'));
    oval(c,63,51,24,24,P.gold); oval(c,72,44,21,21,'#244957');
    for(const [x,y] of [[31,30],[87,58],[67,29],[27,64],[49,22]]) star(c,x,y,5);
    shape(c,'M15 82L36 66 53 80 74 57 86 69V52H91V76L100 82V106H15Z',P.ink);
    for(const [x,y] of [[32,80],[40,80],[70,72],[78,72],[70,84],[86,88]]) box(c,x,y,4,7,P.gold);
    type(c,'NIGHT POST',58,120,`bold 13px ${FONT}`,P.ink);
  });
}
function parcel(c,x,y,w,h,color) {
  contact(c,x+w/2,y+h,w*.6,10);
  shape(c,`M${x} ${y}l14 -11h${w-23}l9 11Z`,P.vellum,P.ink);
  litBox(c,x,y,w,h,color,P.bronze,4);
  hatch(c,x+3,y+h-9,w-6,7); box(c,x+w-14,y+2,11,h-4,'#42203144');
  at(c,x,y,0,()=>{
    for(const [d,t] of [[`M0 ${h*.48}h${w}`,4],[`M${w*.69} -10l-6 10v${h}`,4]]) {
      line(c,d,P.walnut,t+2); line(c,d,'#e0b56d',t);
    }
    at(c,w*.69-6,h*.48,0,()=>{
      line(c,'M0 0C-30 -23 -25 6 0 0C23 5 26 -18 0 0L12 12M0 0L-10 14','#f4c977',2.4);
      oval(c,0,0,3,3,P.brass,P.walnut,1);
    });
  });
}
function cat(c,v) {
  contact(c,107,323,70,7);
  shape(c,'M62 314Q72 267 122 267C163 266 185 306 152 320Q108 331 62 314Z',vgrad(c,268,58,'#ffb74b','#d8642d'),P.ink,3);
  shape(c,'M107 270Q107 286 119 290L117 269M128 269Q127 284 140 289L138 272M146 275Q144 284 158 295L155 281','#ad4629');
  shape(c,'M105 318Q109 285 138 296Q152 301 145 314Q130 327 105 318','#fda444','#953b2a');
  const tail=v?'M149 311C191 311 153 353 187 363':'M149 311C179 356 210 323 188 306';
  line(c,tail,P.ink,20); line(c,tail,'#e88131',14);
  line(c,v?'M181 361l6 2':'M191 311l-3 -5',P.paper,14);
  line(c,v?'M168 327l-1 6M167 345l2 5':'M166 328l5 2M186 329l4 -3','#a44528',13);
  at(c,71,297,-.13,()=>{
    shape(c,'M-27 -8L-26 -34L-7 -22Q0 -25 10 -21L29 -30L26 -4C37 31 -33 32 -27 -8Z','#fb9a39',P.ink,3);
    shape(c,'M-22 -13L-22 -26L-12 -19M15 -17L24 -23L22 -11','#b74533');
    shape(c,'M-11 -21L-4 -9 -6 -22M-1 -22L4 -7 6 -21','#ac452b');
    oval(c,-1,12,22,10,'#ffe0a2');
    line(c,'M-20 0q5 7 11 0M6 0q5 7 11 0M-2 10q-2 5 -6 3M-2 10q2 5 6 3',P.ink,2.4);
    shape(c,'M-6 6h9l-5 5Z',P.wine);
    line(c,'M-16 9l-22 -4M-16 13l-21 4M15 9l20 -3M15 13l21 6',P.ink,1.3);
  });
  for(const x of [68,91]) {
    oval(c,x,320,13,7,'#ffd38e',P.ink,2); line(c,`M${x-4} 322v4m5 0v-4`,P.bronze,1.3);
  }
}
function table(c,v) {
  for(const x of [28,450]) {
    contact(c,x+20,583,39); litBox(c,x,471,41,113,P.oak,P.walnut);
    box(c,x+6,500,5,75,'#cd77454d'); litBox(c,x-3,567,47,17,P.bronze,P.walnut);
  }
  box(c,42,486,437,23,P.walnut,4,P.ink,3);
  shape(c,'M-8 393H491L527 467H-8Z',vgrad(c,394,75,'#dc9654','#a25436'),P.ink,3);
  grain(c,0,395,489,71,8); litBox(c,-8,466,537,27,P.cedar,P.walnut); grain(c,0,470,527,22,7);
  line(c,'M0 466H524','#ffbc66',3);
  glow(c,346,413,180,'#ffb2395c');
  parcel(c,16,370,191,70,'#da9a58'); parcel(c,36,325,138,48,'#d58444');
  at(c,67,385,-.082,()=>{
    box(c,0,0,58,31,v?P.ivory:'#419e95',2,P.walnut); box(c,3,3,52,25,null,1,P.paper,1);
    oval(c,8,15,2,2,P.walnut); writing(c,15,10,34,3,6,P.ink);
  });
  cat(c,v); lantern(c,366,363,1.12);
  for(let i=0;i<5;i++) sheet(c,205+i,372-i*4,87,41,-.09,i===4?P.ivory:P.paper);
  line(c,'M244 355l9 35v19M210 371l85 -7',P.wine,4);
  line(c,'M244 355l9 35v19M210 371l85 -7',P.scarlet,1.5);
  contact(c,254,462,35);
  at(c,254,441,0,()=>{
    c.scale(v?-1:1,1);
    for(const [width,color] of [[10,P.ink],[5,'#79b9ad']]) line(c,'M17 -9C42 -18 40 14 18 11',color,width);
    litBox(c,-21,-17,42,38,'#b5dfc6','#428581',7);
    oval(c,0,-16,21,6,P.foam,P.ink,2.5); oval(c,0,-15,17,3.8,P.walnut);
    line(c,'M-14 -8v17',P.foam,3); star(c,2,4,8,P.light);
  });
  line(c,'M248 414c10 -11 -10 -10 0 -25M260 412c10 -13 -10 -18 4 -29','#fffadac0',2.6);
  at(c,408,437,.045,()=>{
    shape(c,'M-77 -20H72L95 20V25H-95V19Z',P.wine,P.ink,3);
    for(const dir of [-1,1]) {
      c.save(); c.scale(dir,1);
      shape(c,'M0 -21Q26 -33 70 -25L89 16Q32 10 0 21Z',vgrad(c,-25,46,P.ivory,P.paper),P.bronze);
      for(let i=0;i<6;i++) writing(c,9,-18+i*5,50+i*3,1);
      line(c,'M46 -24L54 11','#ae555488',1); c.restore();
    }
    line(c,'M25 14L71 -19',P.ink,6); line(c,'M28 11L67 -17',P.teal,2);
    shape(c,'M23 11l-9 10 14 -5Z',P.gold,P.walnut,1);
  });
}
function floor(c,v) {
  litBox(c,-2,487,614,36,P.bronze,P.walnut); box(c,0,519,610,91,'#774234'); grain(c,0,520,610,90,61);
  for(let i=0;i<=7;i++) {
    const x=38+82*i; line(c,`M${x} 520l${(x-310)*.17} 96`,P.walnut,3);
    oval(c,x+8,527,2,1.5,P.ink);
  }
  for(const y of [549,591]) line(c,`M0 ${y}h610`,P.walnut,2);
  line(c,'M544 302L589 545',P.ink,11); line(c,'M544 302L589 545','#bd7542',6);
  line(c,'M544 303L589 545',P.gold,1.5);
  shape(c,'M575 538Q585 527 598 534L624 584Q600 597 562 588Z',P.brass,P.ink,3);
  for(let i=0;i<10;i++) line(c,`M${576+i*2} 540l${i*4-12} 47`,i%2?P.bronze:P.gold,2);
  if(!v) shape(c,'M572 547L603 544L606 554L569 558Z',P.wax,P.wine);
  contact(c,410,581,76,13);
  shape(c,'M390 502L370 476Q391 469 405 478L430 470L444 479L423 507C465 525 481 588 436 584H366C334 575 358 520 390 502Z',vgrad(c,474,112,'#c89b5d','#967043','#654137'),P.ink,3);
  line(c,'M391 501L402 485M394 505Q368 520 373 540M419 508Q441 526 440 550M379 563L367 572',P.walnut,3);
  line(c,'M385 498L425 501M386 504L424 506',P.ink,4);
  hatch(c,376,568,60,12); oval(c,405,546,28,21,null,P.walnut,2);
  type(c,'MAIL',405,547,`bold 15px ${FONT}`,P.walnut);
  sheet(c,280,552,74,43,.13,P.paper);
}
export function draw(c,v) {
  backdrop(c,350,195); floor(c,v); shelf(c,v); clock(c,v); poster(c); lamp(c); table(c,v);
}
export const scene = {id:'sorting-room',name:'Sorting Room at Midnight',subtitle:'the night shift begins',differences,draw};
