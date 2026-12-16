// The staged frames behind ?shot=start|play|end. A frame is the real board put into the state a player
// would reach a little way into a real run, by playing the game's own rules forward - finds recorded
// through recordFind, the clock left at the seconds a hunt that pace would leave, the hint spent through
// spendHint - so nothing in a screenshot is a drawing the game cannot show.
import * as session from './session.js';

const STAGE_SECONDS = 2.5;

/**
 * The changes a frame should show as found: a number means the first that many, a list of numbers means
 * exactly those, and an empty list means none yet.
 */
export function idsToFound(pass, found) {
  if (Array.isArray(found)) {
    const wanted = new Set(found);
    return pass.changes.filter((change) => wanted.has(change.number)).map(({ id }) => id);
  }
  return pass.changes.slice(0, Math.max(0, Math.min(pass.changes.length, found))).map(({ id }) => id);
}

/**
 * Put `run` into the named frame and return the seconds the board should draw at.
 * start: the first pass, before the first click, the banner up.
 * play:  a pass part-solved, with the chosen changes ringed, an optional hint ring and lens.
 * end:   the last pass cleared and the run won.
 */
export function poseShot(run, name, options) {
  const { index, found, hint, seconds, missAt } = options;
  if (name === 'end') {
    const last = run.passes.length - 1;
    // The last pass solved, which is the frame that shows the run finished and every mark earned.
    session.stage(run, last, run.passes[last].changes.map(({ id }) => id));
    run.startedAt = 1;
    run.timeLeft = 17.4;
    session.settlePass(run, STAGE_SECONDS);
    return STAGE_SECONDS;
  }
  if (name === 'play') {
    const pass = run.passes[index];
    const ids = idsToFound(pass, found);
    session.stage(run, index, ids);
    run.startedAt = 1;
    // The hint is spent first, then the clock is set, so the frame reads exactly the seconds the
    // query named while the spent charge and the moment the ring started are both real.
    if (hint) session.spendHint(run, STAGE_SECONDS);
    run.timeLeft = seconds;
    run.streak = ids.length;
    run.bestStreak = ids.length;
    if (hint && run.hintAt) run.hintUntil = seconds + 3.6;
    if (missAt) {
      run.misses = 1;
      run.lastMissAt = STAGE_SECONDS;
      run.streak = 0;
    }
    return STAGE_SECONDS;
  }
  session.stage(run, 0, []);
  run.timeLeft = session.RULES.secondsPerPass;
  return STAGE_SECONDS;
}
