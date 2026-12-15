import { createRandom,pick } from './random.js';
import { RULES } from './config.js';

const shots={
  start:{index:0,found:2,clock:102},
  play:{index:1,found:5,clock:61},
  end:{index:2,found:7,clock:9},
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
  return {best,lens:null};
}
