// The three frames the screenshots are taken from. Each one builds the loft from the seed and plays
// the real rules forward by hand, so the frame is what a run of this seed really looks like: no frame
// is drawn from a mock state, and the same seed always gives the same three frames. The three frames
// step through the set, so the sheet shows a hunt opening, a hunt in trouble and the last room nearly
// won, each with some changes rung and some still hidden.
import { SCREEN, createRun, begin, hint, mark, tick } from './rules.js';
import { prepareRoom } from './render.js';
import { createRandom } from './random.js';

/** Ring `count` changes of the room being played, as a player working across the plate would. */
function ringSome(run, count) {
  const room = run.rooms[run.room];
  for (let index = 0; index < count && index < room.spots.length; index += 1) {
    const spot = room.spots[index];
    mark(run, spot.cx, spot.cy);
  }
}

/** Ring every change still unmarked in the room being played, which clears it. */
function ringAll(run) {
  const room = run.rooms[run.room];
  for (const spot of room.spots) mark(run, spot.cx, spot.cy);
}

/** Run the clock forward in quarter seconds until it reads `target`. */
function setClock(run, target) {
  let guard = 0;
  while (run.seconds > target && run.screen === SCREEN.PLAY && guard < 800) {
    tick(run, 0.25);
    guard += 1;
  }
}

/** Open the room after a clear, the way a player's space press would. */
function advance(run) {
  if (run.room >= run.rooms.length - 1) return run;
  run.room += 1;
  run.hints = 2;
  run.hintSpot = null;
  run.screen = SCREEN.PLAY;
  return run;
}

/** The frame, its two plates, ready to paint. */
function staged(run) {
  return { run, plates: prepareRoom(run.rooms[run.room]) };
}

/**
 * Stage one scene. The names are the bounty's: start is the quiet first room with half its changes
 * rung, play is the busy string room with a hint burning, end is the drying wall one change from
 * clear with the clock nearly out.
 */
export function stageShot(name, seed) {
  const run = createRun(createRandom(seed));
  begin(run);
  if (name === 'play') {
    ringAll(run);
    advance(run);
    ringSome(run, 2);
    setClock(run, 62);
    hint(run);
    // The hint is asked for at the moment of the shot, so its pulse is at full strength.
    run.hintLeft = 4.2;
    return staged(run);
  }
  if (name === 'end') {
    ringAll(run);
    advance(run);
    ringAll(run);
    advance(run);
    ringSome(run, run.rooms[2].spots.length - 1);
    setClock(run, 13);
    return staged(run);
  }
  ringSome(run, 2);
  setClock(run, 88);
  return staged(run);
}
