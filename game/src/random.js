// A small seeded generator, so a scene's tiny jitters (wood grain, star placement, stamp speckle)
// come out the same for the same ?seed=N and a screenshot is reproducible.

/** mulberry32: 32 bits of state. */
/** A number in [low, high) from a generator made by createRandom. */
export function between(rng, low, high) {
  return low + rng() * (high - low);
}

/** A second marker line for the probe. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return state;
}
