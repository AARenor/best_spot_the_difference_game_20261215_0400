// The rules of a shift, with no drawing and no sound: one run holds the clock, the score, the
// combo, the hints, which scene is on the table and which differences have been found on it.
// A tap is resolved here and answered with events the shell plays out (a find, a miss, a hint,
// a scene cleared, the clock run out).
import { HIT_RADIUS, RULES } from './config.js';

export const EVENT_FIND = 1;
export const EVENT_MISS = 2;
export const EVENT_HINT = 4;
export const EVENT_SCENE = 8;
export const EVENT_OVER = 16;
export const EVENT_WIN = 32;

/** How a run ends: still playing, all scenes cleared, or the clock gone. */
export const STATUS_PLAY = 'play';
export const STATUS_WON = 'won';
export const STATUS_LOST = 'lost';

/**
 * A run over `scenes` (each with its own `differences`), starting at `sceneIndex`. `clock` and
 * `score` let the screenshot scenes stage a run part way through, exactly as play would leave it.
 */
export function createRun(scenes, options = {}) {
  const state = {
    scenes,
    index: Math.min(scenes.length - 1, Math.max(0, options.sceneIndex ?? 0)),
    found: [],
    clock: options.clock ?? RULES.clock,
    score: options.score ?? 0,
    combo: 0,
    comboTimer: 0,
    streakBest: 0,
    hints: RULES.hintsPerScene - (options.hintsUsed ?? 0),
    hintOn: -1,
    hintTimer: 0,
    misses: 0,
    status: STATUS_PLAY,
    banner: 0,
    bannerText: '',
    flash: 0,
    flashAt: { x: 0, y: 0, panel: 0 },
    foundAt: 0,
    clears: options.clears ?? 0,
  };

  const scene = () => state.scenes[state.index];
  const total = () => scene().differences.length;
  const remaining = () => total() - state.found.length;

  function startScene(index) {
    state.index = index;
    state.found = [];
    state.hints = RULES.hintsPerScene;
    state.hintOn = -1;
    state.hintTimer = 0;
    state.banner = RULES.clearBanner;
    state.bannerText = `${scene().name} — ${total()} shifts to catch`;
  }

  /** The difference at (x, y) in picture pixels, or -1 when the tap lands on nothing already found or
   * on nothing at all. A shift may carry its own `r` (a wide beam needs a wider target); the default
   * is HIT_RADIUS. A sealed shift is skipped, so a wide target near a narrow one never swallows the
   * narrow one's tap. */
  function differenceAt(x, y) {
    const list = scene().differences;
    let best = -1;
    let bestGap = Infinity;
    for (let index = 0; index < list.length; index += 1) {
      const dx = list[index].x - x;
      const dy = list[index].y - y;
      const gap = dx * dx + dy * dy;
      const reach = list[index].r ?? HIT_RADIUS;
      if (gap <= reach * reach && gap < bestGap) {
        bestGap = gap;
        best = index;
      }
    }
    // a tap that lands only on shifts already sealed is a repeat, not a miss
    if (best !== -1 && state.found.includes(best)) return -1;
    return best;
  }

  /** True when (x, y) is on a shift that is already sealed: a repeat tap, silent and free. */
  function onFoundShift(x, y) {
    for (let index = 0; index < state.found.length; index += 1) {
      const diff = scene().differences[state.found[index]];
      const reach = diff.r ?? HIT_RADIUS;
      if ((diff.x - x) ** 2 + (diff.y - y) ** 2 <= reach * reach) return true;
    }
    return false;
  }

  /**
   * A tap at picture pixel (x, y) on `panel` (0 = the original frame, 1 = the shifted one).
   * Returns the events it caused.
   */
  function tap(x, y, panel) {
    if (state.status !== STATUS_PLAY || remaining() === 0) return 0;
    const index = differenceAt(x, y);
    if (index === -1) {
      if (onFoundShift(x, y)) return 0;
      state.misses += 1;
      state.combo = 0;
      state.comboTimer = 0;
      state.clock = Math.max(0, state.clock - RULES.wrongCost);
      state.flash = 0.5;
      state.flashAt = { x, y, panel };
      if (state.clock <= 0) return finishLost();
      return EVENT_MISS;
    }
    if (state.found.includes(index)) {
      // an already sealed shift is simply sealed again: no penalty, no sound
      return 0;
    }
    state.found.push(index);
    state.foundAt = 0.6;
    state.combo += 1;
    state.comboTimer = RULES.comboSeconds;
    state.streakBest = Math.max(state.streakBest, state.combo);
    state.score += RULES.findPoints + (state.combo > 1 ? RULES.comboPoints * (state.combo - 1) : 0);
    state.hintOn = -1;
    let events = EVENT_FIND;
    if (remaining() === 0) {
      state.clears += 1;
      state.score += RULES.scenePoints;
      state.clock = Math.min(RULES.clock, state.clock + RULES.sceneBonus);
      events |= EVENT_SCENE;
      if (state.index === state.scenes.length - 1) {
        state.status = STATUS_WON;
        state.banner = 0;
        return events | EVENT_WIN;
      }
      state.banner = RULES.shiftSeconds;
      state.bannerText = `${scene().name} — all shifts caught`;
    }
    return events;
  }

  /** Spend a hint to light the next unfound difference for a few seconds. */
  function hint() {
    if (state.status !== STATUS_PLAY || remaining() === 0) return 0;
    if (state.hints <= 0) return 0;
    const spare = scene().differences.map((_, index) => index).filter((index) => !state.found.includes(index));
    if (spare.length === 0) return 0;
    state.hints -= 1;
    state.hintOn = spare[0];
    state.hintTimer = RULES.hintSeconds;
    state.score = Math.max(0, state.score - RULES.hintCost);
    return EVENT_HINT;
  }

  function finishLost() {
    state.status = STATUS_LOST;
    state.clock = 0;
    return EVENT_OVER;
  }

  /** Advance the clock and the timers by `dt` seconds once the shell has counted a frame. */
  function tick(dt) {
    if (state.status !== STATUS_PLAY) return 0;
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);
    if (state.foundAt > 0) state.foundAt = Math.max(0, state.foundAt - dt);
    if (state.comboTimer > 0) {
      state.comboTimer = Math.max(0, state.comboTimer - dt);
      if (state.comboTimer === 0) state.combo = 0;
    }
    if (state.hintTimer > 0) {
      state.hintTimer = Math.max(0, state.hintTimer - dt);
      if (state.hintTimer === 0) state.hintOn = -1;
    }
    if (state.banner > 0) {
      state.banner = Math.max(0, state.banner - dt);
      if (state.banner === 0 && remaining() === 0 && state.index < state.scenes.length - 1) startScene(state.index + 1);
      return 0;
    }
    state.clock = Math.max(0, state.clock - dt);
    if (state.clock <= 0) return finishLost();
    return 0;
  }

  /** Start a fresh run of the same scenes from the first one. */
  function restart() {
    state.index = 0;
    state.found = [];
    state.clock = RULES.clock;
    state.score = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.streakBest = 0;
    state.misses = 0;
    state.clears = 0;
    state.status = STATUS_PLAY;
    state.hintOn = -1;
    state.hintTimer = 0;
    state.flash = 0;
    startScene(0);
  }

  return { state, scene, total, remaining, tap, hint, tick, restart, startScene };
}
