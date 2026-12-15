import { PALETTE as P, FONT } from '../config.js';
import { at,backdrop,box,contact,glow,grain,hatch,line,litBox,noticeBoard,oval,rr,shape,sheet,star,type,vgrad,writing } from '../props.js';

export const differences = [
  {id:'shutter-slats',label:'Window shutter',x:486,y:210,r:60},
  {id:'stamp-queen',label:'Stamp colour',x:264,y:168,r:46},
  {id:'fern-leaf',label:'Fern frond',x:84,y:360,r:46},
  {id:'scale-weight',label:'Bell weight',x:124,y:392,r:34},
  {id:'scale-needle',label:'Balance needle',x:180,y:354,r:30},
  {id:'ink-pad',label:'Ink pad lid',x:340,y:438,r:46},
  {id:'pen-nib',label:'Gold nib',x:456,y:438,r:30},
  {id:'tray-letters',label:'Letters in tray',x:548,y:424,r:48},
  {id:'frame-plaque',label:'Brass plaque',x:270,y:228,r:34},
];

function windowView(c,v) {
  litBox(c,374,27,222,313,P.oak,P.walnut,5);
  box(c,385,38,200,290,vgrad(c,38,290,'#0e193a','#264579','#cf7362'),3,P.ink,4);
  c.save(); rr(c,385,38,200,290); c.clip();
  for(let i=0;i<36;i++) oval(c,386+i*53%200,43+i*37%160,1,1,P.ivory);
  for(let i=0;i<6;i++) {
    const x=370+i*41,y=211+(i*29%42);
    shape(c,`M${x} 330V${y}l22 -24 23 24V330Z`,i%2?'#253253':'#1b2543',P.navy);
    box(c,x+6,y-22,7,18,P.navy); oval(c,x+22,y-5,4,5,i%2?P.ink:P.flame);
    for(let j=0;j<6;j++) {
      const a=x+8+j%2*17,b=y+8+Math.floor(j/2)*25;
      box(c,a,b,10,16,(j+i)%3?P.flame:P.navy,1,P.ink,2);
      line(c,`M${a} ${b+6}h10`,P.walnut,1);
    }
  }
  shape(c,'M380 307L592 276V340H380Z',P.navy);
  glow(c,478,222,85,'#ffb234be'); line(c,'M478 325V238',P.ink,8);
  shape(c,'M465 207H491L486 238H470Z',P.light,P.ink,4);
  shape(c,'M457 207L478 190 499 207Z',P.ink); oval(c,478,189,4,6,P.ink);
  line(c,'M478 208v30',P.bronze); glow(c,478,222,40,'#ffef6188');
  const end=v?9:26;
  for(let i=0;i<end;i++) {
    const y=38+i*11;
    box(c,383,y,204,11,vgrad(c,y,11,'#99a5a2','#68747b','#485460'),1,'#2b3747',1);
    box(c,408,y+2,58,1,'#ecdfba55');
    for(const x of [393,577]) oval(c,x,y+5,1.8,1.8,P.slate);
  }
  const y=38+end*11-10;
  litBox(c,382,y,206,14,'#566370',P.navy,1);
  box(c,462,y-6,43,13,P.bronze,3,P.ink); box(c,468,y-3,31,5,P.navy,2);
  box(c,385,38,200,290,vgrad(c,38,290,'#05162e66','#07162b00','#05162e44'));
  c.restore(); litBox(c,364,326,241,18,P.cedar,P.walnut);
  litBox(c,368,17,234,32,'#347478',P.navy,4);
  type(c,'NIGHT SERVICE',485,34,`bold 15px ${FONT}`,P.paper,'center',2);
  for(const x of [383,587]) star(c,x,34,7,P.gold);
}
function portrait(c,v) {
  const ink=v?'#792e59':'#184679';
  line(c,'M203 59L265 19 327 59',P.ink); oval(c,265,19,4,4,P.brass,P.ink);
  noticeBoard(c,188,51,154,166);
  box(c,203,66,124,136,'#4e302f'); box(c,216,76,98,116,P.ivory);
  for(let i=0;i<=14;i++) for(const x of [216,314]) oval(c,x,77+8*i,2.4,2.4,P.walnut);
  for(let i=0;i<=12;i++) for(const y of [76,192]) oval(c,217+8*i,y,2.4,2.4,P.walnut);
  box(c,221,81,88,106,ink); box(c,224,84,82,100,null,1,P.paper,1);
  type(c,'POSTAGE',265,93,`bold 10px ${FONT}`,P.ivory,'center',2);
  oval(c,265,135,34,35,null,P.ivory,1.3); oval(c,265,135,31,33,null,P.paper,1);
  shape(c,'M249 118L248 126L242 134L248 136L247 141L250 142Q249 150 259 148L257 154L248 159Q261 168 283 159L274 147Q291 131 279 119L267 112Z',P.ivory);
  shape(c,'M249 118L244 106L254 112L259 103L266 111L276 106L275 118Z',P.paper,ink,1);
  line(c,'M251 116Q265 112 277 119M251 126l5 1 -4 1M251 142h3M259 147l5 -3M264 120Q265 131 278 132M260 121Q261 134 272 137M256 155l14 5',ink,1.4);
  for(let i=0;i<6;i++) oval(c,274+i%3*3,122+i*3,4,4,null,ink,1);
  for(const x of [234,296]) { star(c,x,106,5); star(c,x,159,5); }
  type(c,'TWO PENCE',265,176,`bold 9px ${FONT}`,P.ivory,'center',1.2);
  if(v) {
    litBox(c,230,220,80,23,P.gold,P.brass,2);
    type(c,'1840',270,232,`bold 13px ${FONT}`,P.walnut,'center',2);
    for(const x of [237,303]) oval(c,x,231,2,2,P.walnut);
  }
}
function fern(c,v) {
  contact(c,43,430,54);
  const leaves=[[-69,104],[-37,127],[-13,110],[9,143],[39,129],[65,100],[93,68],[-82,75]];
  for(const [index,[angle,length]] of leaves.entries()) {
    if(v && index===6) continue;
    at(c,44,373,angle*Math.PI/180,()=>{
      const bend=angle<0?-1:1;
      line(c,`M0 0q${-bend*37} ${-length*.7} 0 ${-length}`,'#a5b568',2.2);
      for(let j=1;j<=9;j++) {
        const t=j/10, x=-bend*74*t*(1-t),y=-length*t;
        for(const s of [-1,1]) {
          const w=(1.2-t*.68)*s*19;
          shape(c,`M${x} ${y}q${w*.84} 4 ${w} -17Q${x+2*s} ${y-11} ${x} ${y}Z`,s>0?'#84b76c':'#52996a','#153e3d',1.3);
        }
      }
    });
  }
  shape(c,'M6 374H82L72 425Q44 435 17 425Z',vgrad(c,375,55,'#8e3d2c','#d56a3e','#783333'),P.ink,3);
  litBox(c,1,363,86,20,'#f59658','#a04933',5);
  line(c,'M17 392Q44 399 76 392M18 399Q44 406 74 399',P.paper,2);
}
function scales(c,v) {
  contact(c,180,452,84,12);
  litBox(c,120,439,120,17,P.brass,P.walnut,6);
  litBox(c,134,429,92,14,P.gold,P.bronze,6);
  shape(c,'M157 429Q173 421 175 393V319H185V393Q187 421 203 429Z',P.brass,P.ink,3);
  line(c,'M180 420V323',P.gold,3);
  for(const y of [317,389,409]) litBox(c,169,y,22,9,P.gold,P.bronze);
  oval(c,180,307,8,11,P.brass,P.ink); oval(c,178,304,3,5,P.gold);
  shape(c,'M112 345Q150 334 173 334L180 328L187 334Q210 334 248 345L248 352Q218 345 180 345Q143 345 112 352Z',P.brass,P.ink,3);
  line(c,'M116 346Q179 329 244 346',P.gold,2);
  for(const x of [120,240]) {
    oval(c,x,348,5,5,P.gold,P.walnut);
    line(c,`M${x-32} 404L${x} 350L${x+32} 404`,P.ink,3);
    line(c,`M${x-31} 404L${x} 350L${x+31} 404`,P.paper,1);
    oval(c,x,404,34,5,P.bronze,P.ink,2);
    shape(c,`M${x-34} 404q34 34 68 0Z`,vgrad(c,404,18,P.gold,P.bronze),P.ink,2.5);
  }
  const top=v?368:386;
  oval(c,120,top-5,5,6,P.brass,P.ink,2);
  shape(c,`M104 402L110 ${top}Q120 ${top-5} 130 ${top}L136 402Z`,vgrad(c,top,404-top,P.gold,P.bronze),P.ink,2.5);
  line(c,`M115 ${top+3}L112 398`,P.light,2.4);
  oval(c,180,348,24,24,P.ivory,P.ink,3); oval(c,180,348,21,21,null,P.brass,2);
  for(let i=0;i<12;i++) at(c,180,348,i*Math.PI/6,()=>line(c,'M0 -19v4',P.bronze,1.6));
  at(c,180,348,v?-.84:0,()=>shape(c,'M-12 -3H6L20 0L6 3H-12Z',P.wax,P.wine,1.4));
  oval(c,180,348,4,4,P.gold,P.ink);
}
function tools(c,v) {
  contact(c,340,455,65);
  at(c,340,439,0,()=>{
    c.scale(v?-1:1,1);
    litBox(c,-74,-22,47,37,'#a9b5b3','#576573',5);
    box(c,-69,-17,37,27,P.slate,3,P.navy); hatch(c,-68,-16,35,25);
    litBox(c,-27,-17,54,38,'#b3bdb8','#5f6572',5);
    box(c,-22,-12,44,24,'#83243e',3,P.ink,2.5); box(c,-19,-10,38,3,'#c65251',1);
    for(const y of [-12,6]) box(c,-31,y,8,7,P.brass,2,P.ink,1);
  });
  contact(c,338,404,33); litBox(c,312,391,52,15,P.cedar,P.walnut);
  litBox(c,309,386,58,12,P.gold,P.bronze);
  shape(c,'M323 385C344 362 310 357 324 333Q338 319 352 333C366 357 332 362 353 385Z',vgrad(c,329,56,'#db6d46','#913433','#4b2732'),P.ink,3);
  oval(c,332,340,5,8,'#f79759'); litBox(c,324,374,28,8,P.brass,P.bronze);
  at(c,403,456,-.27,()=>{
    box(c,3,5,112,106,P.shadow); box(c,0,0,112,106,P.paper,1,P.walnut);
    box(c,6,6,100,94,null,0,P.bronze,1); writing(c,13,16,80,11,7);
    oval(c,74,79,17,17,null,P.wine,2); star(c,74,79,11,P.wax);
  });
  at(c,446,452,.59,()=>{
    shape(c,v?'M-6 0L0 -9 6 0Z':'M-6 0L-8 -10 0 -35 8 -10 6 0Z',P.gold,P.walnut,2);
    if(!v) { line(c,'M0 -31v17',P.bronze,1.6); oval(c,0,-12,2,3,P.walnut); }
    litBox(c,-6,0,12,107,P.teal,P.navy,6);
    for(const y of [0,11,94]) litBox(c,-7,y,14,6,P.gold,P.bronze,1);
    line(c,'M-3 20v64',P.mint,1.5);
  });
}
function trays(c,v) {
  litBox(c,492,379,111,85,P.cedar,P.walnut,5);
  box(c,499,386,97,74,P.walnut);
  for(let i=0;i<5;i++) {
    if(v && i<2) continue;
    sheet(c,501+i*3,389+i*14,81,45,i%2?-.07:.045,i===1?'#9cc9bb':P.ivory);
  }
  litBox(c,488,458,119,35,P.cedar,P.walnut); grain(c,489,460,116,31,399);
  box(c,514,464,67,21,P.brass,2,P.ink); type(c,'OUT',548,476,`bold 12px ${FONT}`,P.ink,'center',2);
  for(let j=0;j<2;j++) at(c,24+j*180,481+j*7,j?-.04:.04,()=>{
    box(c,5,8,164,92,P.shadow,4); litBox(c,0,0,164,92,P.cedar,P.walnut,4); box(c,7,7,150,72,P.walnut,2,P.ink);
    for(let i=0;i<10;i++) {
      const x=12+i%5*29,y=10+Math.floor(i/5)*33;
      box(c,x,y,27,31,P.ivory); box(c,x+2,y+2,23,27,j?'#267476':'#ba4440');
      oval(c,x+14,y+16,8,11,null,P.paper,1); star(c,x+14,y+16,8,P.paper);
      for(let a=1;a<6;a++) oval(c,x+a*4.5,y,1,1,P.walnut);
    }
    litBox(c,1,76,162,16,P.cedar,P.walnut); box(c,57,74,50,16,P.paper,1,P.bronze);
    type(c,j?'5 d':'2 d',82,83,`bold 13px ${FONT}`,P.walnut);
  });
}
export function draw(c,v) {
  backdrop(c,166,196);
  for(let x=6;x<610;x+=87) {
    box(c,x,11,76,355,null,3,'#15243888',4); box(c,x+3,14,71,349,null,1,'#ffce7544',2);
  }
  litBox(c,0,254,613,13,'#936446',P.walnut);
  windowView(c,v); portrait(c,v);
  noticeBoard(c,25,55,130,133);
  type(c,'MAIL',90,89,`bold 23px ${FONT}`,P.wine,'center',3);
  type(c,'TARIFFS',90,112,`bold 13px ${FONT}`,P.walnut,'center',2);
  line(c,'M45 124H135',P.walnut,1.3); writing(c,47,136,82,5,7);
  glow(c,153,286,267,'#ffac5544');
  litBox(c,-4,377,619,211,'#bb6941','#733632'); grain(c,0,381,610,204,44);
  for(const y of [429,509,578]) line(c,`M0 ${y}h610`,'#421d2b88',2);
  litBox(c,-4,585,620,28,P.cedar,P.walnut); glow(c,182,405,270,'#ffab4544');
  fern(c,v); scales(c,v); tools(c,v); trays(c,v);
}
export const scene = {id:'stamp-counter',name:'Stamp Counter at Closing',subtitle:'the shutter comes down',differences,draw};
