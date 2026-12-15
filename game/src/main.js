import { BOARD,BEST_KEY,PALETTE as P,FONT,FONT_UI,FONT_NUM,RULES } from './config.js';
import { at,box,glow,line,oval,shape,sheet,star,type,vgrad } from './props.js';
import { scenes } from './scenes/index.js';
import { createRun,EVENT } from './rules.js';
import { drawBoard } from './render.js';
import { createInput,ACTION } from './input.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const canvas=document.getElementById('board');
const c=canvas.getContext('2d',{alpha:false});
const status=document.getElementById('status');
const params=new URLSearchParams(location.search);
const shot=params.get('shot');
const staged=['start','play','end'].includes(shot);
const run=createRun(scenes,{seed:Number(params.get('seed')??1)|0});
const sound=createSound();
const input=createInput(canvas,sound.unlock);
const view=staged?stageShot(shot,run,0):{lens:null,best:loadBest()};
let screen=staged?'board':'title';
let previous=null, paints=0;
const button={x:447,y:589,w:386,h:64};

function loadBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; }
  catch { return 0; } // Private browsing can disable storage.
}
function showEnd() {
  screen='end'; view.lens=null;
  if(run.score>view.best) {
    view.best=run.score;
    try { localStorage.setItem(BEST_KEY,String(view.best)); }
    catch { /* The in-memory record still lasts this session. */ }
  }
  status.textContent=`${run.banner}. Score ${run.score}. Enter to play again.`;
}
function announceScene() {
  status.textContent=`${run.scene().name}. ${run.remaining()} shifts left.`;
}
function feedback(events) {
  if(events&EVENT.OVER) {
    sound.play(events&EVENT.WIN?'win':'lose'); showEnd();
  } else if(events&EVENT.SCENE) {
    sound.play('scene'); status.textContent=run.banner;
  } else if(events&EVENT.FIND) {
    sound.play(run.combo>1?'combo':'find');
    status.textContent=`${run.burst.d.label}. ${run.remaining()} left. Score ${run.score}.`;
  } else if(events&EVENT.MISS) {
    sound.play('miss'); status.textContent=`Miss. ${Math.ceil(run.clock)} seconds left.`;
  } else if(events&EVENT.HINT) {
    sound.play('hint'); status.textContent=`Hint: ${run.highlight.label}. ${run.hints} hints left.`;
  }
}
function update(dt) {
  const flags=input.take();
  const target=flags&ACTION.TAP?input.target():null;
  const point=target?.board;
  if(flags&ACTION.EXIT) {
    input.reset(); run.restart(); screen='title'; view.lens=null;
    status.textContent='Night Post. Press Enter to begin.'; return;
  }
  const onButton=point && point.x>=button.x && point.x<=button.x+button.w && point.y>=button.y && point.y<=button.y+button.h;
  if(flags&ACTION.RESTART || (screen!=='board' && (flags&ACTION.MARK || onButton))) {
    input.reset(); run.restart(); screen='board'; view.lens=null;
    sound.play('find'); announceScene(); return;
  }
  if(screen!=='board') return;
  const index=run.index;
  feedback(run.tick(dt));
  if(screen!=='board') return;
  if(index!==run.index) { input.reset(); view.lens=null; announceScene(); return; }
  input.stepLens(dt); view.lens=input.lens();
  if(flags&ACTION.HINT || (point && point.x>=338 && point.x<=500 && point.y>=756 && point.y<=811)) feedback(run.hint());
  const mark=flags&ACTION.MARK?view.lens:target?.picture;
  if(mark) feedback(run.tap(mark.x,mark.y,mark.panel));
}
function wingedMail(y) {
  at(c,640,y,0,()=>{
    glow(c,0,0,98,'#ffc25144');
    oval(c,0,0,45,45,null,'#e1b46777',1.5);
    shape(c,'M13 -36A31 31 0 1 0 31 5A27 27 0 0 1 13 -36Z',P.gold);
    for(const s of [-1,1]) {
      c.save(); c.scale(s,1);
      for(let i=0;i<3;i++) {
        const x=94-i*13, y=-13+i*13;
        shape(c,`M30 ${y+7}Q60 ${y+9} ${x} ${y}Q${x-6} ${y+18} 30 ${y+17}Z`,P.gold,P.navy,2);
      }
      star(c,57,-22,7,P.ivory); star(c,116,2,6,P.gold); star(c,99,-18,3,P.paper);
      line(c,'M136 2h64','#e6ac6277',1.4); c.restore();
    }
    star(c,20,-21,8); sheet(c,-35,-6,70,43,-.04);
  });
}
function card() {
  const title=screen==='title';
  box(c,0,0,1280,820,'#05102299');
  c.save(); c.shadowColor='#03081bf0'; c.shadowBlur=42; c.shadowOffsetY=12;
  box(c,361,91,558,630,vgrad(c,91,630,'#224654','#112a3e','#0f2031'),18,P.gold,3); c.restore();
  box(c,371,101,538,610,null,12,'#cf985b',1.4);
  for(const x of [386,894]) for(const y of [117,695]) star(c,x,y,9,P.gold);
  wingedMail(160);
  type(c,title?'Night Post':run.banner,640,251,`italic bold ${title?78:run.status==='won'?49:67}px ${FONT}`,P.ivory);
  type(c,title?'SPOT THE DIFFERENCE':run.status==='won'?'THE HARBOUR IS QUIET':'THE OFFICE IS CLOSED',640,307,`bold 15px ${FONT_UI}`,P.gold,'center',3.3);
  line(c,'M419 332H624M656 332H861','#c69659',1.3); star(c,640,332,7,P.gold);
  if(title) {
    type(c,'Find the shifts in either picture before time runs out.',640,360,`19px ${FONT}`,P.ivory);
    // Names and their grade labels sit in two columns; a name that would run into the column's
    // right edge is set a size smaller rather than allowed to collide with the label.
    const fitted=(str,x,y,size,maxWidth)=>{
      c.font=`bold ${size}px ${FONT}`;
      const width=c.measureText(str).width;
      const shown=width>maxWidth?Math.floor(size*maxWidth/width):size;
      type(c,str,x,y,`bold ${shown}px ${FONT}`,P.ivory,'left');
    };
    scenes.forEach((s,i)=>{
      const y=408+i*48;
      oval(c,431,y,14,14,'#183142',P.brass,1.4);
      type(c,i+1,431,y+1,`bold 16px ${FONT}`,P.gold);
      fitted(s.name,461,y,20,236);
      type(c,`${s.grade}  ·  ${s.differences.length} shifts`,857,y,`bold 15px ${FONT_UI}`,P.mint,'right');
      if(i<2) line(c,`M420 ${y+24}h440`,'#9ccac038',1);
    });
    type(c,`${RULES.clock/60} MINUTES    /    +${RULES.sceneBonus}s PER SCENE    /    −${RULES.wrongCost}s PER MISS`,640,554,`bold 14px ${FONT_UI}`,P.paper,'center',1);
  } else {
    type(c,'SCORE',517,365,`bold 15px ${FONT_UI}`,P.mint,'center',2);
    type(c,'BEST',763,365,`bold 15px ${FONT_UI}`,P.mint,'center',2);
    type(c,run.score,517,403,`bold 44px ${FONT_NUM}`,P.ivory);
    type(c,view.best,763,403,`bold 44px ${FONT_NUM}`,P.ivory);
    const total=scenes.reduce((n,s)=>n+s.differences.length,0);
    [['Shifts caught',`${run.total()} / ${total}`],['Longest streak',run.longest],['Wrong clicks',run.wrong]].forEach(([key,value],i)=>{
      const y=461+i*40;
      type(c,key,446,y,`bold 21px ${FONT}`,P.paper,'left');
      type(c,value,834,y,`bold 21px ${FONT_NUM}`,P.ivory,'right');
    });
  }
  const {x,y,w,h}=button;
  box(c,x,y+5,w,h,'#701e30',11,P.ink);
  box(c,x,y,w,h,vgrad(c,y,h,'#dc5741','#b92e31'),11,'#ffb478',2);
  box(c,x+5,y+5,w-10,h-10,null,7,'#ffc28b88',1);
  type(c,title?'Begin night shift':'Play again',627,y+32,`bold 28px ${FONT}`,P.ivory);
  line(c,'M757 621h25l-9 -9m9 9l-9 9',P.ivory,2.7);
  type(c,title?'CLICK OR PRESS ENTER':'ENTER TO REPLAY    /    ESC FOR TITLE',640,682,`bold 13px ${FONT_UI}`,P.paper,'center',2);
}
function paint() {
  const ratio=window.devicePixelRatio || 1;
  const w=Math.round(innerWidth*ratio), h=Math.round(innerHeight*ratio);
  if(canvas.width!==w || canvas.height!==h) { canvas.width=w; canvas.height=h; }
  c.setTransform(1,0,0,1,0,0); box(c,0,0,w,h,P.void);
  const scale=Math.min(w/BOARD.width,h/BOARD.height);
  c.setTransform(scale,0,0,scale,(w-BOARD.width*scale)/2,(h-BOARD.height*scale)/2);
  c.save(); c.beginPath(); c.rect(0,0,BOARD.width,BOARD.height); c.clip();
  c.lineCap=c.lineJoin='round';
  drawBoard(c,run,view);
  if(screen!=='board') card();
  c.restore();
}
function loop(now) {
  const dt=previous===null?0:(now-previous)/1000;
  previous=now;
  if(!staged) update(dt);
  paint();
  if(staged && ++paints===2) {
    window.__shotReady=true;
    window.addEventListener('resize',paint);
    return;
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
