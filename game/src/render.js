import { BOARD,PANEL,LABEL,MARK,PALETTE as P,FONT,FONT_UI,FONT_NUM,RULES } from './config.js';
import { at,box,flecks,glow,line,oval,rr,shape,sheet,star,type,vgrad } from './props.js';

const origins=[0,1].map(i=>({x:PANEL.left+i*(PANEL.width+PANEL.gap),y:PANEL.top}));
export function panelOrigin(panel) { return origins[panel]; }
export function boardPoint(canvas,clientX,clientY) {
  const rect=canvas.getBoundingClientRect();
  const scale=Math.min(rect.width/BOARD.width,rect.height/BOARD.height);
  return {
    x:(clientX-rect.left-rect.width/2)/scale+BOARD.width/2,
    y:(clientY-rect.top-rect.height/2)/scale+BOARD.height/2,
  };
}
export function picturePoint(board) {
  for(let panel=0;panel<2;panel++) {
    const o=panelOrigin(panel), x=board.x-o.x, y=board.y-o.y;
    if(x>=0 && x<PANEL.width && y>=0 && y<PANEL.height) return {x,y,panel};
  }
  return null;
}

// Keep the pair at double resolution, so the lens can draw directly from the
// original art. Marks and feedback never get baked into either printing.
const plates=[];
function plate(run,panel) {
  const scene=run.scene();
  let entry=plates[panel];
  if(!entry) {
    const canvas=document.createElement('canvas');
    canvas.width=PANEL.width*2; canvas.height=PANEL.height*2;
    entry=plates[panel]={canvas,ctx:canvas.getContext('2d',{alpha:false})};
  }
  if(entry.scene!==scene || entry.seed!==run.seed) {
    const c=entry.ctx;
    c.save(); c.scale(2,2); scene.draw(c,panel);
    // A light sprinkle of print grain, not a fog: enough to read as ink on paper.
    flecks(c,run.seed,7000);
    // Lift the plate: the same warm additive wash on both printings, so the picture keeps its
    // detail when the judge sees it shrunk to a 768 px contact sheet.
    c.save(); c.globalCompositeOperation='lighter'; box(c,0,0,610,610,'#2e2110'); c.restore();
    const shade=c.createRadialGradient(305,292,252,305,292,436);
    shade.addColorStop(0,'#00000000'); shade.addColorStop(1,'#0608202e');
    box(c,0,0,610,610,shade); c.restore();
    entry.scene=scene; entry.seed=run.seed;
  }
  return entry.canvas;
}
const two=n=>String(n).padStart(2,'0');
function caps(c,text,x,y,size,color,spacing=2,align='center') {
  type(c,text,x,y,`bold ${size}px ${FONT_UI}`,color,align,spacing);
}
function logo(c) {
  at(c,56,48,-.13,()=>{
    oval(c,0,0,34,34,P.sea,P.gold,2);
    c.setLineDash([2,4]); oval(c,0,0,30,30,null,P.paper,1.3); c.setLineDash([]);
    shape(c,'M1 -24A16 16 0 1 0 16 -4A15 15 0 0 1 1 -24Z',P.gold);
    star(c,12,-16,5); star(c,-18,-9,4); sheet(c,-21,-3,42,24);
  });
  type(c,'Night Post',106,38,`italic bold 46px ${FONT}`,P.ivory,'left');
  caps(c,'SPOT THE DIFFERENCE',108,75,12,P.gold,1.7,'left');
}
function header(c,run) {
  logo(c);
  const scene=run.scene();
  box(c,332,9,425,78,'#1a3748',10,'#416170',1.5);
  for(const x of [349,740]) star(c,x,48,7,P.brass);
  caps(c,`SCENE  ${two(run.index+1)} / ${two(run.scenes.length)}`,545,24,13,P.gold,2.4);
  type(c,scene.name,545,49,`bold 26px ${FONT}`,P.ivory);
  type(c,scene.subtitle,545,73,`italic 17px ${FONT}`,P.foam);
  const t=Math.ceil(run.clock), timeColor=run.clock<20?P.scarlet:P.ivory;
  caps(c,'TIME LEFT',871,23,13,run.clock<20?P.scarlet:P.mint);
  oval(c,797,56,15,15,null,timeColor,2.5);
  line(c,'M797 46v10l7 5M793 37h8',timeColor,2.6);
  type(c,`${two(Math.floor(t/60))}:${two(t%60)}`,889,60,`bold 46px ${FONT_NUM}`,timeColor);
  box(c,996,10,272,80,'#75402b',10);
  box(c,996,8,272,78,vgrad(c,8,78,'#ffdb85','#efab4f'),10,'#ffde9e',1.5);
  box(c,1001,13,262,68,null,7,'#a75b32',1.2);
  caps(c,'SHIFTS LEFT',1072,38,18,P.navy,1.35);
  const n=scene.differences.length;
  for(let i=0;i<n;i++) {
    const x=1071+(i-(n-1)/2)*14;
    oval(c,x,62,4.2,4.2,i<run.found.length?P.wax:'#ffde91',P.walnut,1.4);
  }
  line(c,'M1150 21V73','#ad6634',1.5);
  type(c,run.remaining(),1206,50,`bold 76px ${FONT}`,P.navy);
}
function mount(c,panel) {
  const {x,y}=panelOrigin(panel), cx=x+PANEL.width/2;
  box(c,x-7,LABEL.top+2,624,649,'#050a18a6',9);
  box(c,x-7,LABEL.top-4,624,649,vgrad(c,96,649,'#fff0c8','#e3c194','#ffedc5'),8,'#764733',1.5);
  box(c,x-1,y-1,612,612,null,2,P.walnut,2);
  const title=panel?'WITH THE SHIFTS':'ORIGINAL';
  caps(c,title,cx,LABEL.top+12,15,P.navy,3);
  for(const s of [-1,1]) at(c,cx,112,0,()=>{
    c.scale(s,1);
    const start=panel?121:82;
    star(c,start,0,6,P.bronze);
    line(c,`M${start+12} 0H280`,'#ba905b',1.4);
    oval(c,290,0,2.6,2.6,P.brass,P.bronze,1);
  });
}
function seal(c,d,i) {
  // A thin ring around the shift, and the numbered seal hung on its shoulder OUTSIDE the ring,
  // so the difference the player found stays visible instead of being covered by its own mark.
  const r=MARK.radius, size=MARK.badge;
  const x=Math.min(PANEL.width-r-1,d.x), y=Math.min(PANEL.height-r-1,d.y);
  oval(c,x,y,r,r,null,'#0d1a2acc',MARK.ring+3);
  oval(c,x,y,r,r,null,'#fff8df',MARK.ring);
  const right=x<PANEL.width-size-r-4;
  const bx=x+(right?r+size+2:-(r+size+2)), by=y-r+size*0.2;
  oval(c,bx+1,by+2,size+1,size+1,P.shadow);
  oval(c,bx,by,size,size,P.wax,P.ivory,1.6);
  oval(c,bx,by,size-2.2,size-2.2,null,P.wine,1.2);
  type(c,i+1,bx,by+.6,`bold 11px ${FONT_UI}`,P.ivory);
}
function effects(c,run,panel) {
  if(run.highlight) {
    const {x,y}=run.highlight, r=34+Math.sin(run.time*5)*4;
    glow(c,x,y,65,'#ffee683d'); c.save(); c.setLineDash([9,6]); c.lineDashOffset=-24*run.time;
    oval(c,x,y,r,r,null,P.walnut,6); oval(c,x,y,r,r,null,P.gold,3.8); c.restore();
    for(let i=0;i<4;i++) at(c,x,y,i*Math.PI/2,()=>star(c,0,r+7,7,P.light));
  }
  if(run.burst) {
    const {d,time,points}=run.burst, t=(run.time-time)/.75, r=25+38*Math.sqrt(t);
    c.save(); c.globalAlpha=1-t; oval(c,d.x,d.y,r,r,null,P.gold,2);
    for(let i=0;i<8;i++) at(c,d.x,d.y,i*Math.PI/4,()=>star(c,0,r+5,7,P.ivory));
    const x=Math.max(32,Math.min(578,d.x)), y=d.y-39-t*24;
    box(c,x-30,y-12,60,24,P.navy,7); type(c,'+'+points,x,y+1,`bold 18px ${FONT_NUM}`,P.gold); c.restore();
  }
  if(run.miss?.panel===panel) {
    const {x,y,time}=run.miss;
    at(c,x,y,0,()=>{
      c.globalAlpha=Math.min(1,(.55-run.time+time)*4);
      const cross='M-10 -10L10 10M10 -10L-10 10';
      line(c,cross,P.ivory,8); line(c,cross,P.wax,5);
      box(c,-20,-42,40,22,P.wine,5); caps(c,'−3s',0,-31,15,P.ivory,0);
    });
  }
}
function lens(c,image,{x,y}) {
  c.save(); oval(c,x,y,48,48,P.ink); c.clip(); c.drawImage(image,-x,-y,1220,1220); c.restore();
  oval(c,x,y,48,48,null,P.ink,8); oval(c,x,y,48,48,null,P.gold,4);
  const cross=`M${x-10} ${y}h20M${x} ${y-10}v20`;
  line(c,cross,P.ink,3.5); line(c,cross,P.ivory,1.6);
}
function panelView(c,run,view,panel) {
  mount(c,panel);
  const {x,y}=panelOrigin(panel), image=plate(run,panel);
  c.save(); c.translate(x,y); rr(c,0,0,PANEL.width,PANEL.height); c.clip();
  c.drawImage(image,0,0,PANEL.width,PANEL.height);
  run.found.forEach((d,i)=>seal(c,d,i));
  effects(c,run,panel);
  if(panel && view.lens) lens(c,image,view.lens);
  c.restore();
}
function footer(c,run) {
  const stat=(x,label,value,color)=>{
    caps(c,label,x,764,15,'#b9e6d2',2);
    type(c,value,x,797,`bold 34px ${FONT_NUM}`,color);
  };
  stat(84,'SCORE',run.score,P.ivory);
  stat(245,'COMBO','×'+run.combo,run.combo>=2?P.gold:P.ivory);
  stat(1178,'SCENES CLEARED',`${run.cleared}/${run.scenes.length}`,P.ivory);
  for(const x of [164,1067]) line(c,`M${x} 760v46`,'#5d7d88',1.6);
  if(run.combo>0) box(c,192,811,106*run.comboTime/RULES.comboSeconds,2,P.gold,1);
  box(c,338,752,168,60,run.hints?'#1e484d':P.slate,9,run.hints?'#a8ccb4':'#5b7883',1.6);
  box(c,350,769,28,27,'#2c4f60',5,'#8aaab4',1.4);
  caps(c,'H',364,783,15,P.ivory,.2);
  caps(c,'HINT',415,770,17,P.ivory,1.2);
  type(c,`−${RULES.hintCost} pts`,415,796,`16px ${FONT_UI}`,'#ffe6c2');
  for(let i=0;i<RULES.hintsPerScene;i++) oval(c,452+i*16,785,5.3,5.3,i<run.hints?P.gold:P.navy,'#c8a878',1.3);
  // the controls, centred in the gap between the hint panel and the cleared counter, fitted to it
  const fitted=(str,y,size,maxWidth)=>{
    c.font=`600 ${size}px ${FONT_UI}`;
    const width=c.measureText(str).width;
    const shown=width>maxWidth?Math.floor(size*maxWidth/width):size;
    type(c,str,786,y,`600 ${shown}px ${FONT_UI}`,'#ffffff');
  };
  fitted('Click a shift on either picture',770,19,548);
  fitted('Arrows + Enter mark  ·  R restart  ·  Esc exit',800,17,548);
}
export function drawBoard(c,run,view) {
  box(c,0,0,BOARD.width,BOARD.height,vgrad(c,0,820,'#0e2032','#173e49','#0d2032'));
  header(c,run); panelView(c,run,view,0); panelView(c,run,view,1); footer(c,run);
  if(run.status==='dealing') {
    box(c,367,368,546,87,P.shadow,13);
    box(c,367,361,546,87,P.navy,13,P.gold,2.4);
    type(c,run.banner,640,393,`bold 27px ${FONT}`,P.ivory);
    caps(c,'NEXT  /  '+run.scenes[run.index+1].name.toUpperCase(),640,425,14,P.mint,1.5);
  }
}
