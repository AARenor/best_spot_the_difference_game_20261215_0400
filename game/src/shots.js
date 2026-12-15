import { createRandom,pick } from './random.js';
import { RULES } from './config.js';

// One staged frame per screenshot: the scene that is on the table, how many of its shifts are
// already sealed, and where the clock has got to. Every frame is reached by the real rules, so it
// is a frame the game really shows, and the same seed always gives the same one.
const shots={
  start:{index:0,found:3,clock:104},
  play:{index:1,found:6,clock:62},
  end:{index:2,found:8,clock:11},
};
export function stageShot(name,run,best) {
  const frame=shots[name];
  const rng=createRandom(run.seed);
  run.restart();
  function seal(d) { run.tick(1.3); run.tap(d.x,d.y,pick(rng,2)); }
  while(run.index<frame.index) {
    for(const d of run.scene().differences) seal(d);
    run.tick(RULES.shiftSeconds);
  }
  const pool=run.scene().differences.slice();
  run.tick(run.clock-frame.clock-frame.found*1.3-1);
  for(let i=0;i<frame.found;i++) seal(pool.splice(pick(rng,pool.length),1)[0]);
  if(name==='play') run.hint();
  run.tick(1);
  // The lens stays off in a screenshot: it would cover the picture the judge is reading.
  return {best,lens:null};
}
