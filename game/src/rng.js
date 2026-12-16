// A small deterministic generator, so ?seed=N gives a different arrangement of the same stall on every
// machine and the same frames for the same seed: nothing here reaches for Math.random, and nothing
// reads a clock.

import { PANEL } from './layout.js';

// xorshift32, seeded from any number, returning a function to 0..1. The seed is folded down through a
// multiply so neighbouring seeds do not start with suspiciously similar states, forced away from zero
// (the one state xorshift cannot leave), and stirred a few rounds before the first value is handed out.
export function makeRandom(seed) {
  let state = (Math.imul(Math.floor(Number(seed) || 0) | 0, 0x9e3779b1) ^ 0x5f3759df) >>> 0;
  if (state === 0) state = 0x2545f491;
  const step = () => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state;
  };
  for (let warm = 0; warm < 4; warm += 1) step();
  // The whole 32-bit state is turned into a float by one exact division, so the same seed yields the
  // same value on every machine.
  return function next() {
    return step() / 0x100000000;
  };
}

// A whole number in -amount..amount, drawn without bias from the generator.
export function nudge(random, amount) {
  const span = Math.round(Math.abs(amount) || 0);
  if (span <= 0) return 0;
  return Math.round(random() * 2 * span) - span;
}

// Kinds whose position carries the whole print: the wall fills it, the awning spans it and the counter
// runs along its bottom edge. Moving one of those by two pixels only makes a mess of the sheet.
const ANCHORED = new Set(['wall', 'awning', 'counter']);

// Room kept between a nudged shape and the print's rim, so jitter can never push a mark out to where a
// ring measured around it would be cut off.
const KEEP_INSIDE = 6;

// A rough footprint for the kinds that carry no width or height of their own (a lantern's width, a
// chilli string's swing), so they are still kept clear of the rim.
const LOOSE_FOOTPRINT = 18;

// Deep enough a copy that a caller may edit the result without touching the plan it came from: items
// are flat, apart from the slate's lines and the awning's highlight, which are copied as well.
function copyOf(plan) {
  return plan.map((item) => ({
    ...item,
    ...(Array.isArray(item.lines) ? { lines: item.lines.map((line) => ({ ...line })) } : null),
    ...(item.highlight ? { highlight: { ...item.highlight } } : null),
  }));
}

// A shape of this size may move only as far as the print's rim allows, and the move is never larger than
// the nudge it came from: an edge that has no room mirrors the nudge, and drops it if neither way fits.
function nudged(value, delta, size, span) {
  const low = KEEP_INSIDE;
  const high = span - KEEP_INSIDE - size;
  if (high <= low) return value;
  const forward = value + delta;
  if (forward >= low && forward <= high) return forward;
  const mirrored = value - delta;
  if (mirrored >= low && mirrored <= high) return mirrored;
  return value;
}

// A copy of the plan with each loose item nudged a couple of pixels, so a seed varies the stall without
// moving anything the player must read the difference against. The nudge is never more than `amount`,
// and the wall, awning and counter stay exactly where they are.
export function jitter(plan, random, amount = 3) {
  const moved = copyOf(plan);
  for (const item of moved) {
    if (ANCHORED.has(item.kind)) continue;
    if (Number.isFinite(item.x)) {
      const width = Number.isFinite(item.w) ? item.w : LOOSE_FOOTPRINT;
      item.x = Math.round(nudged(item.x, nudge(random, amount), width, PANEL.w));
    }
    if (Number.isFinite(item.y)) {
      const tall = Number.isFinite(item.h) ? item.h : LOOSE_FOOTPRINT;
      item.y = Math.round(nudged(item.y, nudge(random, amount), tall, PANEL.h));
    }
  }
  return moved;
}
