import { HINT_SECONDS } from './config.js';

// Three frames a player really reaches: a first room with two of its six shifts circled and four
// still hidden, a second room well underway with four of nine, and the last room's batch half found.
// Every frame leaves several shifts unfound, so the sheet shows a hunt in progress on all three
// printings rather than a finished plate.
const STAGES = {
  start: { index: 0, found: 2, clock: 92, hint: true },
  play: { index: 1, found: 4, clock: 61, hint: false },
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
  // The frames are posed after the burst and the score chips have faded: a screenshot should show the
  // hunt, not a popup from the last second of it. The clock is then wound to the stage's own reading.
  run.tick(1.5);
  if (run.clock > stage.clock) run.tick(run.clock - stage.clock);
  return true;
}
