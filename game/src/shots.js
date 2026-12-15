// The three staged frames: one per screenshot, each a real state the game reaches and each visibly
// different from the other two — a room just opened with marks and a hint open, a room nearly
// cleared with the clock low, and the last room's batch half found. The same seed gives the same
// frame, so a shot can always be re-taken from the code.
import { RULES } from './config.js';
import { createRandom, pick } from './random.js';

const frames = {
  // The cover: room one, five of six circled, a hint ringing the last one, the clock healthy.
  start: { room: 0, found: 5, clock: 92, hint: true, chips: 1 },
  // Mid-morning: room two, seven of nine circled, the clock down to a minute and a streak running.
  play: { room: 1, found: 7, clock: 61, hint: false, chips: 2 },
  // Opening time: room three, the batch half found, the clock nearly out — the pressure in frame.
  end: { room: 2, found: 6, clock: 24, hint: true, chips: 2 },
};

/**
 * Walk the run to a staged frame with the game's own rules: clear each earlier room properly, then
 * circle the frame's finds (leaving one for the hint to ring), aim the clock, and leave the newest
 * find's chip and ring still on screen.
 */
export function stageShot(name, run) {
  const frame = frames[name];
  if (!frame) return false;
  const rng = createRandom(run.seed * 31 + 7);
  run.restart();

  const circle = (diff, panel) => run.tap(diff.spot[0], diff.spot[1], panel);

  for (let room = 0; room < frame.room; room++) {
    for (const diff of run.room().diffs.slice()) {
      if (run.remaining() === 0) break;
      circle(diff, pick(rng, 2));
      run.tick(1.1);
    }
  }
  // In the room the frame shows, mark the frame's finds, one at a time, the newest last.
  const diffs = run.room().diffs.slice();
  const shown = Math.min(frame.found, diffs.length);
  const order = diffs.slice(0, shown);
  // Leave the hint's shift unmarked, so the frame shows both the marks and one still to find.
  const toMark = frame.hint ? order.slice(0, Math.max(0, shown - 1)) : order;
  for (const diff of toMark) {
    if (run.remaining() === 0) break;
    circle(diff, pick(rng, 2));
    run.tick(0.9);
  }
  if (frame.hint) {
    run.hints = Math.max(1, run.hints);
    run.useHint();
  }
  // Aim the clock: the frames each say where the clock is, and the stage must land there exactly.
  // A staged frame is a real state of the game, so the clock is set to the frame's own reading
  // rather than ticked to it, which a hint's six seconds would otherwise throw off.
  run.clock = frame.clock;
  // The newest find throws chips for a moment; tick just enough to keep them on the frame.
  run.chips.forEach((c, i) => { c.life = 1 - i * 0.22; });
  if (run.burst) run.burst.life = 0.82;
  if (run.hintRing) run.hintRing.life = RULES.hintReveal * 0.8;
  run.streak = frame.chips + 1;
  run.streakLeft = 4;
  return true;
}

export function frameNames() {
  return Object.keys(frames);
}
