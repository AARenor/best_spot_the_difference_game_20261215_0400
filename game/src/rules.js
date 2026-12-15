// The morning's state: which room is on the counter, which shifts are circled, the clock and the
// streak. Everything a plate shows comes from here, so a screenshot is a real game state and the
// same seed always deals the same batch.
import { RULES, KEYS } from './config.js';
import { buildRoom, ROOMS } from './rooms/index.js';
import { MARK } from './config.js';

/** The palette key a room paints with, by the room's own id. */
function keyFor(id) {
  return KEYS[id === 'mix' ? 'dawn' : id === 'racks' ? 'morning' : 'open'];
}

export function createRun(seed) {
  const run = {
    seed: (Number(seed) >>> 0) || 1,
    rooms: [],
    index: 0,
    found: [],
    clock: RULES.clock,
    hints: RULES.hintsPerRoom,
    hintRing: null,
    score: 0,
    streak: 0,
    streakLeft: 0,
    burst: null,
    chips: [],
    shake: 0,
    flash: 0,
    ended: false,
    won: false,
    taps: 0,
    misses: 0,
    startedAt: 0,
    message: '',
  };

  run.restart = () => {
    run.rooms = ROOMS.map((def, i) => buildRoom(def, run.seed, i, keyFor(def.id)));
    run.index = 0;
    run.found = [];
    run.clock = RULES.clock;
    run.hints = RULES.hintsPerRoom;
    run.hintRing = null;
    run.score = 0;
    run.streak = 0;
    run.streakLeft = 0;
    run.burst = null;
    run.chips = [];
    run.shake = 0;
    run.flash = 0;
    run.ended = false;
    run.won = false;
    run.taps = 0;
    run.misses = 0;
    run.message = '';
    return run;
  };

  const room = () => run.rooms[run.index];
  run.room = room;
  run.key = () => keyFor(room().def.id);
  run.scene = () => room().def;
  run.foundHere = () => run.found.filter((f) => f.room === run.index).length;
  // How many shifts this room actually deals: a change another prop paints over is dropped, so the
  // count on screen is the count the player must find.
  run.here = () => room().diffs.length;
  run.remaining = () => room().diffs.length - run.foundHere();
  run.totalRemaining = () => run.rooms.reduce((n, r, i) => n + r.diffs.length - run.found.filter((f) => f.room === i).length, 0);
  run.totalFound = () => run.found.length;
  run.totalShifts = () => run.rooms.reduce((n, r) => n + r.diffs.length, 0);

  /** The nearest un-found shift to a point on a plate, within the mark's reach. */
  function nearest(x, y) {
    let best = null;
    let bestD = MARK.hit;
    for (const diff of room().diffs) {
      if (run.found.some((f) => f.room === run.index && f.prop === diff.prop)) continue;
      const d = Math.hypot(diff.spot[0] - x, diff.spot[1] - y);
      if (d < bestD) { best = diff; bestD = d; }
    }
    return best;
  }

  /**
   * A click or Enter on a plate at (x, y) in the plate's own pixels. `panel` is 0 for the left
   * plate and 1 for the right: both are clickable, and the ring is drawn on both.
   */
  run.tap = (x, y, panel = 1) => {
    if (run.ended || run.clock <= 0) return null;
    run.taps++;
    const diff = nearest(x, y);
    if (!diff) {
      run.clock = Math.max(0, run.clock - RULES.wrongSeconds);
      run.streak = 0;
      run.misses++;
      run.shake = 0.4;
      run.flash = 0.55;
      run.chips.push({ text: `−${RULES.wrongSeconds}s`, x, y, panel, life: 1, tone: 'bad' });
      if (run.clock <= 0) finish(false);
      return null;
    }
    run.found.push({ room: run.index, prop: diff.prop, x: diff.spot[0], y: diff.spot[1], panel, at: perfNow() });
    run.streak++;
    run.streakLeft = RULES.comboWindow;
    const points = RULES.findPoints + (run.streak - 1) * RULES.comboStep;
    run.score += points;
    run.burst = { x: diff.spot[0], y: diff.spot[1], life: 1, panel };
    run.chips.push({ text: `+${points}`, x: diff.spot[0], y: diff.spot[1], panel, life: 1, tone: 'good' });
    if (run.remaining() === 0) nextRoom();
    return diff;
  };

  run.useHint = () => {
    if (run.ended || run.clock <= 0 || run.hints <= 0) return null;
    const pool = room().diffs.filter((d) => !run.found.some((f) => f.room === run.index && f.prop === d.prop));
    if (pool.length === 0) return null;
    run.hints--;
    run.clock = Math.max(0, run.clock - RULES.hintSeconds);
    const d = pool[0];
    run.hintRing = { x: d.spot[0], y: d.spot[1], life: RULES.hintReveal };
    if (run.clock <= 0) finish(false);
    return d;
  };

  function nextRoom() {
    run.score += RULES.roomBonus;
    if (run.index >= run.rooms.length - 1) {
      finish(true);
      return;
    }
    run.message = `${run.scene().name} · batch done`;
    run.index++;
    run.hints = RULES.hintsPerRoom;
    run.clock = Math.min(RULES.clock, run.clock + RULES.secondBonus);
    run.hintRing = null;
  }

  function finish(won) {
    run.ended = true;
    run.won = won;
  }

  run.tick = (dt) => {
    if (run.ended) return;
    run.clock = Math.max(0, run.clock - dt);
    run.streakLeft = Math.max(0, run.streakLeft - dt);
    if (run.streakLeft === 0) run.streak = 0;
    if (run.hintRing) { run.hintRing.life -= dt; if (run.hintRing.life <= 0) run.hintRing = null; }
    if (run.burst) { run.burst.life -= dt * 1.6; if (run.burst.life <= 0) run.burst = null; }
    run.chips = run.chips.filter((c) => (c.life -= dt * 0.85) > 0);
    run.shake = Math.max(0, run.shake - dt * 2);
    run.flash = Math.max(0, run.flash - dt * 2.2);
    if (run.clock <= 0) finish(false);
  };

  return run.restart();
}

export function perfNow() {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

export { RULES };
