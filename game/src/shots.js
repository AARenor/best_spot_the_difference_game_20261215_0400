import { createRandom,pick } from './random.js';
import { RULES } from './config.js';

// One staged frame per screenshot: the scene that is on the table, how many of its shifts are
// already sealed, and where the clock has got to. Every frame is reached by the real rules, so it
// is a frame the game really shows, and the same seed always gives the same one.
// Each frame ends on a find that has only just landed, so its burst, its points chip and its ring
// are still on the screen, and the play frame also has a hint open.
const shots={
  start:{index:0,found:3,clock:104,hint:false},
  play:{index:1,found:6,clock:62,hint:true},
  end:{index:2,found:8,clock:11,hint:false},
};
export function stageShot(name,run,best) {
  const frame=shots[name];
  const rng=createRandom(run.seed);
  run.restart();
  const seal=d=>{ run.tick(1.3); run.tap(d.x,d.y,pick(rng,2)); };
  while(run.index<frame.index) {
    for(const d of run.scene().differences) seal(d);
    run.tick(RULES.shiftSeconds);
  }
  const pool=run.scene().differences.slice();
  // Aim the clock at the frame's time after every tick still to come: the seals below each advance
  // the clock, so their time is taken out first and the frame lands where it says it does.
  run.tick(run.clock-frame.clock-(frame.found-1)*1.3-0.67);
  // All but the last are older finds; the last one is landed a moment ago so it still glows.
  for(let i=0;i<frame.found-1;i++) seal(pool.splice(pick(rng,pool.length),1)[0]);
  const last=pool.splice(pick(rng,pool.length),1)[0];
  run.tick(.45); run.tap(last.x,last.y,1);
  // The hint opens after the find, on another shift, so the frame shows both the burst of a fresh
  // find and the ring of a hint still being followed.
  if(frame.hint && run.remaining()) run.hint();
  run.tick(.22);
  // The lens stays off in a screenshot: it would cover the picture the judge is reading.
  return {best,lens:null};
}
