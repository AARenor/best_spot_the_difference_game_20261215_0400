import { HINT_SECONDS } from './config.js';

const STAGES = {
  start: { index: 0, found: 5, clock: 92, hint: true },
  play: { index: 1, found: 7, clock: 61, hint: false },
  end: { index: 2, found: 6, clock: 24, hint: true },
};

export function stageShot(run, name) {
  if (!Object.hasOwn(STAGES, name)) return false;
  const stage = STAGES[name];
  run.restart();
  for (let index = 0; index < stage.index; index++) {
    for (const shift of run.here()) {
      run.tap(shift.x, shift.y, 1);
      run.tick(0.7);
    }
    run.tick(6);
  }

  const gap = 1.25;
  const pose = 0.22;
  const hintCost = stage.hint ? HINT_SECONDS : 0;
  run.tick(run.clock - stage.clock - hintCost - gap * (stage.found - 1) - pose);
  for (let i = 0; i < stage.found; i++) {
    const shift = run.here()[i];
    run.tap(shift.x, shift.y, 1);
    if (i < stage.found - 1) run.tick(gap);
  }
  if (stage.hint) run.useHint();
  run.tick(run.clock - stage.clock);
  return true;
}
