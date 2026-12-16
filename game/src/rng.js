// A tiny deterministic generator, so `?seed=N` gives the same small variation of the stall on every
// machine and every reload. Nothing here is random in the cryptographic sense; it only has to look
// hand-placed rather than machine-placed.

/** A xorshift generator seeded from a number, returning a function to 0..1. */
export function makeRandom(seed) {
  let state = (Math.round(seed) >>> 0) || 0x9e3779b9;
  return function random() {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

// The three pieces that must stay exactly where they are: they frame the print, so nudging them
// would move the sheet's edges rather than the stall's goods.
const FIXED = new Set(['wall', 'counter', 'awning']);

/**
 * A copy of the plan with each loose item nudged a couple of pixels off its plan position, so the
 * stall looks hand-set. The wall, counter and awning are never moved.
 */
export function jitter(plan, random, amount = 2.4) {
  return plan.map((item) => {
    const copy = JSON.parse(JSON.stringify(item));
    if (FIXED.has(copy.kind)) return copy;
    const dx = (random() * 2 - 1) * amount;
    const dy = (random() * 2 - 1) * amount;
    if (typeof copy.x === 'number') copy.x = Math.round((copy.x + dx) * 10) / 10;
    if (typeof copy.y === 'number') copy.y = Math.round((copy.y + dy) * 10) / 10;
    return copy;
  });
}
