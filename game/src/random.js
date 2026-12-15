// A small seeded generator, so a scene's tiny jitters (wood grain, star placement, stamp speckle)
// come out the same for the same ?seed=N and a screenshot is reproducible.

/** mulberry32: 32 bits of state, a good enough spread for speckle and jitter. */
export function createRandom(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number in [low, high) from a generator made by createRandom. */
export function between(rng, low, high) {
  return low + rng() * (high - low);
}

/** An integer in [0, count). */
export function pick(rng, count) {
  return Math.min(count - 1, Math.floor(rng() * count));
}
