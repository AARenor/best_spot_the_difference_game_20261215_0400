import { HIT_RADIUS, RULES as R } from './config.js';

export const EVENT = { FIND:1, MISS:2, HINT:4, SCENE:8, OVER:16, WIN:32 };
const inside = (d,x,y) => (d.x-x)**2+(d.y-y)**2 <= (d.r ?? HIT_RADIUS)**2;

export function createRun(scenes, options={}) {
  const run = {
    scenes, seed:options.seed ?? 1,
    scene:()=>scenes[run.index], total:()=>run.caught,
    remaining:()=>run.scene().differences.length-run.found.length,
    startScene, differenceAt, onFoundShift, tap, hint, tick, restart,
  };
  function startScene(i) {
    Object.assign(run,{index:i,found:[],hints:R.hintsPerScene,highlight:null,hintTime:0,
      miss:null,burst:null,banner:'',delay:0,combo:0,comboTime:0,status:'playing'});
  }
  function restart() {
    Object.assign(run,{clock:R.clock,score:0,caught:0,cleared:0,wrong:0,longest:0,time:0});
    startScene(0);
  }
  function differenceAt(x,y) {
    // Where two search circles overlap, prefer the closer centre.
    let nearest=null,dist=Infinity;
    for(const d of run.scene().differences) {
      if(run.found.includes(d) || !inside(d,x,y)) continue;
      const sq=(d.x-x)**2+(d.y-y)**2;
      if(sq<dist) { nearest=d; dist=sq; }
    }
    return nearest;
  }
  function onFoundShift(x,y) { return run.found.some(d=>inside(d,x,y)); }
  function lose() {
    run.clock=0; run.status='lost'; run.banner='Time’s up';
    return EVENT.OVER;
  }
  function tap(x,y,panel=1) {
    if(run.status!=='playing') return 0;
    const d=differenceAt(x,y);
    if(!d) {
      if(onFoundShift(x,y)) return 0;
      run.wrong++; run.combo=run.comboTime=0;
      run.clock-=R.wrongCost; run.miss={x,y,panel,time:run.time};
      return EVENT.MISS | (run.clock<=0?lose():0);
    }
    run.found.push(d); run.caught++; run.combo++;
    run.longest=Math.max(run.longest,run.combo); run.comboTime=R.comboSeconds;
    const points=R.findPoints+(run.combo-1)*R.comboPoints;
    run.score+=points; run.burst={d,points,time:run.time,panel};
    if(run.highlight===d) { run.highlight=null; run.hintTime=0; }
    if(run.remaining()) return EVENT.FIND;
    run.score+=R.scenePoints; run.clock+=R.sceneBonus; run.cleared++;
    if(run.cleared===scenes.length) {
      run.status='won'; run.banner='All mail delivered';
      return EVENT.FIND|EVENT.SCENE|EVENT.WIN|EVENT.OVER;
    }
    run.status='dealing'; run.delay=R.shiftSeconds;
    run.banner=`Scene sealed   +${R.scenePoints} pts   +${R.sceneBonus}s`;
    return EVENT.FIND|EVENT.SCENE;
  }
  function hint() {
    if(run.status!=='playing' || !run.hints || run.highlight) return 0;
    run.highlight=run.scene().differences.find(d=>!run.found.includes(d));
    run.hintTime=R.hintSeconds; run.hints--; run.score-=R.hintCost;
    return EVENT.HINT;
  }
  function tick(dt) {
    if(run.status!=='playing' && run.status!=='dealing') return 0;
    run.time+=dt; run.clock-=dt;
    if(run.clock<=0) return lose();
    if(run.burst && run.time-run.burst.time>=.75) run.burst=null;
    if(run.miss && run.time-run.miss.time>=.55) run.miss=null;
    if(run.comboTime>0 && (run.comboTime-=dt)<=0) run.combo=run.comboTime=0;
    if(run.highlight && (run.hintTime-=dt)<=0) { run.highlight=null; run.hintTime=0; }
    if(run.status==='dealing' && (run.delay-=dt)<=0) startScene(run.index+1);
    return 0;
  }
  restart();
  return run;
}
