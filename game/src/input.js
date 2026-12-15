import { PANEL } from './config.js';
import { boardPoint,picturePoint } from './render.js';

export const ACTION = { TAP:1, MARK:2, HINT:4, RESTART:8, EXIT:16 };
const shortcuts={Enter:ACTION.MARK,KeyH:ACTION.HINT,KeyR:ACTION.RESTART,Escape:ACTION.EXIT};
const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
// A press jumps the lens a fixed 22 px, well inside the 48 px a shift answers to, and holding the key
// keeps it gliding; the two never fight, so a counted number of presses lands where the player means.
const STEP=22, GLIDE=320;

export function createInput(canvas,unlock) {
  const held=new Set();
  let flags=0, pointer=null, visible=false, glide=0;
  const focus={x:PANEL.width/2,y:PANEL.height/2,panel:1};
  function reset() {
    held.clear(); flags=0; pointer=null; visible=false; glide=0;
    focus.x=PANEL.width/2; focus.y=PANEL.height/2;
  }
  function move(dx,dy,amount) {
    focus.x=Math.max(0,Math.min(PANEL.width-1,focus.x+dx*amount));
    focus.y=Math.max(0,Math.min(PANEL.height-1,focus.y+dy*amount));
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    unlock(); visible=false; held.clear(); glide=0;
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
      held.add(e.code); visible=true; glide=0;
      const [dx,dy]=arrows[e.code];
      move(dx,dy,STEP);
    } else flags|=shortcuts[e.code];
  });
  window.addEventListener('keyup',e=>held.delete(e.code));
  window.addEventListener('blur',()=>{ held.clear(); glide=0; });
  // The first moments of a held key are still stepping; the glide starts once it has been held a
  // little, so a quick double press does not overshoot the shift it was aiming for.
  function stepLens(dt) {
    if(!held.size) { glide=0; return; }
    glide+=dt;
    if(glide<.09) return;
    let dx=0,dy=0;
    for(const key of held) { dx+=arrows[key][0]; dy+=arrows[key][1]; }
    move(dx,dy,Math.min(.06,dt)*GLIDE/(dx && dy?Math.SQRT2:1));
  }
  return {
    take() { const bits=flags; flags=0; return bits; },
    stepLens, lens:()=>visible?focus:null, target:()=>pointer, reset,
  };
}
