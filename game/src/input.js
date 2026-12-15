import { PANEL } from './config.js';
import { boardPoint,picturePoint } from './render.js';

export const ACTION = { TAP:1, MARK:2, HINT:4, RESTART:8, EXIT:16 };
const shortcuts={Enter:ACTION.MARK,KeyH:ACTION.HINT,KeyR:ACTION.RESTART,Escape:ACTION.EXIT};
const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};

export function createInput(canvas,unlock) {
  const held=new Set();
  let flags=0, pointer=null, visible=false;
  const focus={x:PANEL.width/2,y:PANEL.height/2,panel:1};
  function reset() {
    held.clear(); flags=0; pointer=null; visible=false;
    focus.x=PANEL.width/2; focus.y=PANEL.height/2;
  }
  function move(dx,dy,amount) {
    focus.x=Math.max(0,Math.min(PANEL.width-1,focus.x+dx*amount));
    focus.y=Math.max(0,Math.min(PANEL.height-1,focus.y+dy*amount));
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    unlock(); visible=false; held.clear();
    const board=boardPoint(canvas,e.clientX,e.clientY);
    pointer={board,picture:picturePoint(board)};
    flags|=ACTION.TAP;
  });
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.metaKey || e.altKey || !(arrows[e.code] || shortcuts[e.code])) return;
    e.preventDefault();
    if(e.repeat) return;
    unlock();
    if(arrows[e.code]) {
      held.add(e.code); visible=true; move(...arrows[e.code],7);
    } else flags|=shortcuts[e.code];
  });
  window.addEventListener('keyup',e=>held.delete(e.code));
  window.addEventListener('blur',()=>held.clear());
  function stepLens(dt) {
    if(!held.size) return;
    let dx=0,dy=0;
    for(const key of held) { dx+=arrows[key][0]; dy+=arrows[key][1]; }
    move(dx,dy,Math.min(.06,dt)*225/(dx && dy?Math.SQRT2:1));
  }
  return {
    take() { const bits=flags; flags=0; return bits; },
    stepLens, lens:()=>visible?focus:null, target:()=>pointer, reset,
  };
}
