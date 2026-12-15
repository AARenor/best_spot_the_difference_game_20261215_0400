// The three staged frames behind ?shot=start|play|end, each produced by the game's own rules rather
// than by a second drawing: a scene is the run put into a state the rules allow, so the frame is what
// a player would really see at that moment, and the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import * as session from './session.js';

const CLEAR_HOLD = 1.4;

/**
 * Build the run for the named scene. `plate` (1-3) picks the plate and `found` says how many of its
 * changes have already been given up; `hint` lights the next one. Answers the run and the screen to
 * draw over it.
 */
export function stageShot(shot, plates, { plate = 1, found = 0, hint = false, seconds = 2.6 } = {}) {
  const run = session.newSession(plates);
  if (shot === 'end') {
    const last = plates.length - 1;
    session.stage(run, last, plates[last].changes.map(({ id }) => id));
    run.startedAt = 1;
    run.bestStreak = plates[last].changes.length;
    run.timeLeft = 21;
    run.won = true;
    run.plateDoneAt = 0;
    return { run, screen: SCREEN_OVER };
  }
  if (shot === 'play') {
    const index = Math.min(plates.length - 1, Math.max(0, plate - 1));
    const changes = plates[index].changes;
    const count = Math.min(changes.length, Math.max(0, found));
    session.stage(run, index, changes.slice(0, count).map(({ id }) => id));
    run.startedAt = 1;
    run.timeLeft = index === 0 ? 33 : index === 1 ? 29 : 26;
    if (count === changes.length) run.plateDoneAt = 0;
    if (hint) {
      const next = changes[count];
      if (next) {
        run.hintAt = next;
        run.hintUntil = seconds + CLEAR_HOLD;
        run.hintsLeft = Math.max(0, run.hintsLeft - 1);
        run.timeLeft = Math.max(4, run.timeLeft - session.CLOCK.hintCost);
      }
    }
    return { run, screen: SCREEN_PLAY };
  }
  return { run, screen: SCREEN_TITLE };
}
