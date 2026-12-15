import { PALETTE as P, FONT } from '../config.js';
import { createRandom,between } from '../random.js';
import { at,backdrop,box,contact,glow,grain,hatch,lantern,line,litBox,oval,rr,shape,star,type,vgrad,writing } from '../props.js';

export const differences = [
  {id:'moon-phase',label:'Phase of the moon',x:126,y:96,r:34},
  {id:'star-pair',label:'Twin stars',x:306,y:84,r:34},
  {id:'lighthouse-beam',label:'Lighthouse beam',x:500,y:240,r:66},
  {id:'sail-patch',label:'Sail patch',x:422,y:286,r:40},
  {id:'buoy-bell',label:'Buoy bell',x:288,y:356,r:34},
  {id:'gull-count',label:'Second gull',x:198,y:342,r:36},
  {id:'rope-coil',label:'Loose rope',x:120,y:480,r:52},
  {id:'telescope-ring',label:'Telescope ring',x:492,y:420,r:34},
  {id:'chart-route',label:'Plotted route',x:292,y:486,r:34},
  {id:'lantern-glass',label:'Frosted glass',x:552,y:486,r:34},
];
function sky(c,v,rng) {
  box(c,0,0,610,310,vgrad(c,30,249,'#101735','#233971','#54669a','#e19486'));
  for(let i=0;i<137;i++) {
    const x=between(rng,40,570),y=between(rng,41,227);
    if(Math.hypot(x-126,y-96)<36 || Math.hypot(x-306,y-84)<36) continue;
    if(i%9) oval(c,x,y,1,1,'#ffffe9d9'); else star(c,x,y,between(rng,3,7));
  }
  glow(c,126,96,98,'#ffec9988');
  for(const r of [40,51,66]) oval(c,126,96,r,r,null,'#ffeb9338',1.4);
  if(v) shape(c,'M139 69A30 30 0 1 0 155 104A26 26 0 0 1 139 69Z',P.light);
  else {
    oval(c,126,96,30,30,P.light);
    for(const [x,y,r] of [[109,90,6],[133,106,9],[144,88,3],[117,112,4]]) oval(c,x,y,r,r,'#e5ad634c');
  }
  for(const x of [306-(v?7:24),306+(v?7:24)]) { glow(c,x,84,20,'#fff6bb70'); star(c,x,84,12,P.ivory); }
  for(const [x,y,s] of [[30,170,1.3],[190,204,.76],[348,139,.8],[458,170,1.1],[100,143,.5]]) {
    at(c,x,y,0,()=>{
      c.scale(s,s);
      shape(c,'M0 0Q15 -11 29 -6Q49 -29 74 -14Q95 -17 104 -5L146 0Z','#f4bdba42');
      line(c,'M9 5h64m13 0h41M45 10h39','#ffd19377',1.6);
    });
  }
  shape(c,'M35 220L105 235 151 221 239 248 278 232 317 245 375 229 487 254 571 215V280H35Z','#514a70');
  shape(c,'M35 232L99 241 143 239 196 257 288 267 330 253 407 255 476 246 583 218V282H35Z','#303856');
  for(let i=0;i<14;i++) {
    const x=38+17*i,y=230+i*2+Math.floor(rng()*12);
    shape(c,`M${x} 281V${y}l9 -9 9 9V281Z`,i%2?P.navy:'#252343');
    box(c,x+3,y,4,6,i%4?P.gold:P.slate); box(c,x+10,y,4,6,P.brass);
  }
  shape(c,'M420 280L470 263 489 247 512 251 534 237 573 225V280Z',P.navy);
  shape(c,'M522 251L534 203H549L560 250Z',P.paper,P.navy,2.4);
  shape(c,'M530 220L553 214L556 226L527 233Z',P.wax);
  box(c,529,187,25,19,P.light,2,P.ink,3); box(c,523,203,36,6,P.ink,2);
  line(c,'M541 186v17M541 170v12',P.ink,2);
  shape(c,'M524 186L541 174 558 186Z',P.wax,P.navy,2);
  if(!v) shape(c,'M541 192L374 212 454 273 541 201Z',vgrad(c,193,78,'#fff9b7ac','#ffed9766','#ffe78714'));
  glow(c,541,197,58,'#ffd44aaf'); star(c,541,197,10,P.ivory);
}
function water(c,v,rng) {
  box(c,32,275,546,109,vgrad(c,275,105,'#54869a','#295c78','#103955'));
  for(let i=0;i<149;i++) {
    const x=between(rng,35,570), y=between(rng,276,371);
    line(c,`M${x} ${y}q8 2 ${between(rng,9,38)} 0`,i%3?'#101b4466':'#c3dcd777',1.4);
  }
  for(let j=0;j<20;j++) {
    const w=between(rng,7,48);
    line(c,`M${132-w/2+between(rng,-14,14)} ${277+3*j}h${w}`,'#ffdd8f98',2);
  }
  line(c,'M390 218V333',P.ink,5); line(c,'M391 221V332',P.brass,1.6);
  line(c,'M316 328L390 226 481 330',P.ink,1.4);
  shape(c,'M390 220Q380 212 356 224L372 230 363 238 390 232Z',P.wax,P.wine);
  shape(c,'M383 241Q364 284 331 314L383 310Z',P.paper,P.navy,2.4);
  shape(c,'M396 229Q456 266 461 319Q430 306 396 315Z',vgrad(c,229,90,P.ivory,'#e6b278'),P.navy,2.5);
  line(c,'M399 245Q432 281 436 310M402 265Q416 289 417 310','#b78053',1.3);
  if(v) { shape(c,'M411 278L430 275 434 294 414 298Z',P.wax,P.wine,1.4); line(c,'M416 281L429 291M418 293L428 280',P.paper,1); }
  litBox(c,341,317,39,19,P.cedar,P.walnut,1);
  for(const x of [345,357,369]) box(c,x,320,7,7,P.light);
  shape(c,'M307 326Q406 338 482 324L457 350Q413 359 333 349Z',P.wine,P.ink,3);
  line(c,'M313 330Q394 340 476 328',P.paper,3);
  type(c,'POST',439,342,`bold 10px ${FONT}`,P.ivory,'center',1.4);
  for(const x of [346,359,372]) oval(c,x,342,3,3,P.gold,P.ink,1.4);
  line(c,'M314 350q15 5 31 1t30 2t40 1t37 -3t28 -2',P.foam,2);
  line(c,'M263 359V306H289V330',P.ink,4);
  shape(c,'M245 358L253 340H271L280 358Z',P.wax,P.ink,2.4);
  box(c,246,355,33,5,P.scarlet,2); oval(c,263,309,5,5,P.wax,P.ink);
  if(!v) {
    oval(c,289,351,4,5,P.gold,P.ink);
    shape(c,'M276 349Q281 343 281 337Q289 322 297 337Q297 343 302 349Z',P.gold,P.ink,2.5);
    line(c,'M283 345h12',P.brass,2);
  }
  line(c,'M236 362q14 -4 23 0t27 -1',P.foam,2);
}
function gull(c,x,y,s) {
  at(c,x,y,0,()=>{
    c.scale(s,Math.abs(s)); contact(c,0,27,32,4);
    line(c,'M-4 11V26h7M6 11V26h6',P.ginger,3);
    shape(c,'M-34 -2L-15 -1Q6 6 6 -13C6 -33 32 -28 28 -12Q24 -7 20 -3C19 16 -2 23 -16 10Z',P.ivory,P.navy,2.6);
    shape(c,'M-31 -2Q-8 -8 11 3Q-6 15 -31 -2Z','#86a7bb',P.navy,1.5);
    shape(c,'M-32 -2L-15 -3 -20 4Z',P.navy);
    shape(c,'M27 -17L40 -10 26 -9Z',P.flame,P.navy,1.6); oval(c,20,-18,2,2,P.navy);
  });
}
function chart(c,v) {
  contact(c,236,568,170,17);
  shape(c,'M109 423Q233 417 373 430L399 566Q252 581 107 564Z',vgrad(c,421,150,P.ivory,P.vellum),P.walnut,3);
  for(let i=0;i<14;i++) line(c,`M${116+i*19} 429l${i*1.6} 134`,'#91564342',1);
  for(let i=0;i<8;i++) line(c,`M117 ${430+i*18}h259`,'#91564342',1);
  shape(c,'M126 429L206 427 199 452 234 463 224 487 250 496 219 519 230 564 116 555Z','#86ada0',P.sea,2);
  shape(c,'M379 497L340 511 322 534 296 541 279 568 391 561Z','#89aca0',P.sea,2);
  writing(c,149,541,53,3,5); writing(c,235,436,71,2,5);
  for(const x of [109,371]) at(c,x,421,x===109?.015:-.13,()=>{
    litBox(c,-10,0,20,147,P.paper,'#bd884f',6,P.bronze); line(c,'M-4 4v138',P.ivory,3);
    oval(c,0,147,10,5,P.paper,P.walnut,1.5); oval(c,0,147,5,2,P.bronze);
  });
  c.save(); c.setLineDash([2,6]); line(c,v?'M242 516L272 476 304 504 338 460':'M242 516L284 461 338 460',P.wine,3.8); c.restore();
  oval(c,242,516,5,5,P.wax,P.wine); line(c,'M331 453l14 14m0 -14l-14 14',P.wax,3.5);
  at(c,254,545,0,()=>{
    oval(c,0,0,16,16,null,P.bronze,1.6);
    for(let i=0;i<8;i++) at(c,0,0,i*Math.PI/4,()=>shape(c,i%2?'M-3 0L0 -14 3 0Z':'M-4 0L0 -22 4 0Z',i%2?P.brass:P.navy));
    oval(c,0,0,4,4,P.ivory,P.ink); type(c,'N',0,-27,`bold 9px ${FONT}`,P.ink);
  });
}
function rope(c,v) {
  contact(c,86,533,74,16);
  for(let i=0;i<4;i++) {
    const y=514-i*12;
    oval(c,90,y,60,24,null,P.walnut,16); oval(c,90,y,60,24,null,'#ce914a',12);
    oval(c,90,y-3,60,24,null,'#ffcf78',3);
    for(let j=0;j<30;j++) {
      const a=j*Math.PI/15;
      at(c,90+60*Math.cos(a),y+24*Math.sin(a),Math.atan2(60*Math.sin(a),24*Math.cos(a)),()=>line(c,'M-6 3L6 -3',P.bronze,1.7));
    }
  }
  at(c,98,474,0,()=>{
    c.scale(v?-1:1,1);
    const d='M0 0C53 -33 48 26 91 19';
    line(c,d,P.walnut,15); line(c,d,P.gold,10);
    c.save(); c.setLineDash([2,8]); line(c,d,P.bronze,9); c.restore();
    line(c,'M92 19l11 6M92 19l12 -3M92 19l9 1',P.gold,2.6);
  });
}
function scope(c,v) {
  contact(c,449,568,76,11);
  for(const [x,y] of [[393,560],[510,553],[454,585]]) {
    const d=`M449 453L${x} ${y}`;
    line(c,d,P.ink,12); line(c,d,P.cedar,7); line(c,d,P.gold,1.5); oval(c,x,y,7,4,P.ink);
  }
  litBox(c,428,450,42,13,P.gold,P.bronze); litBox(c,441,429,16,24,P.brass,P.walnut);
  at(c,450,437,-.42,()=>{
    litBox(c,-96,-9,100,18,P.gold,P.bronze); litBox(c,-103,-13,15,26,P.slate,P.navy);
    litBox(c,-59,-13,70,26,P.brass,P.bronze);
    litBox(c,-25,-17,103,34,'#386570',P.navy);
    box(c,-20,-11,94,4,'#64929a',2);
    for(const x of v?[12,39,66]:[12,66]) litBox(c,x,-20,9,40,P.gold,P.bronze);
    litBox(c,78,-22,14,44,P.brass,P.bronze); oval(c,92,0,6,21,P.navy,P.ink,3);
    oval(c,92,-5,2,10,P.mint);
  });
}
export function draw(c,v) {
  backdrop(c,545,450); const rng=createRandom(77);
  for(let j=0;j<10;j++) for(let i=-1;i<6;i++) box(c,i*123+j%2*61,j*47,120,44,'#4e5860',6,P.navy);
  litBox(c,21,10,568,384,P.cedar,P.walnut,9);
  box(c,32,21,546,360,P.walnut,4,P.brass,3);
  c.save(); rr(c,41,30,528,346,3); c.clip(); sky(c,v,rng); water(c,v,rng); c.restore();
  box(c,40,29,530,348,null,3,P.ink,6);
  litBox(c,9,371,592,29,P.cedar,P.walnut); grain(c,12,374,588,23,74);
  gull(c,122,341,1.1); if(!v) gull(c,198,347,-.88);
  litBox(c,-3,404,616,181,'#b3633c','#713337'); grain(c,0,408,610,176,3);
  for(const y of [453,520,576]) line(c,`M0 ${y}h610`,P.walnut,2);
  litBox(c,-3,582,616,34,P.cedar,P.walnut); hatch(c,0,596,610,14);
  glow(c,540,475,238,'#fc9e4599'); chart(c,v); rope(c,v); scope(c,v); lantern(c,552,486,1.25,v);
}
export const scene = {id:'harbour-window',name:'Harbour Window Before Dawn',subtitle:'the last boat in',differences,draw};
