// The seed moves only the decoration: the dust in the light and the order of the stars. Nothing that a
// change patches is touched, so a seeded frame is a different picture of the same puzzle, and the same
// seed always gives the same frame byte for byte.
export function makeRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 0x100000000;
  };
}

function drift(rng, motes) {
  return motes.map(([x, y, size]) => [
    Math.min(0.97, Math.max(0.03, x + (rng() * 2 - 1) * 0.06)),
    Math.min(0.97, Math.max(0.03, y + (rng() * 2 - 1) * 0.05)),
    size,
  ]);
}

/** A plan with its dust and its stars re-drawn for the seed; every other item is left as authored. */
export function seedJitter(plan, seed) {
  const rng = makeRng(seed);
  return plan.map((item) => {
    if (item.kind === 'dust') return { ...item, motes: drift(rng, item.motes) };
    if (item.kind === 'stars') {
      const points = item.points.map(([x, y, size]) => [
        Math.min(0.94, Math.max(0.04, x + (rng() * 2 - 1) * 0.05)),
        Math.min(0.94, Math.max(0.04, y + (rng() * 2 - 1) * 0.05)),
        size,
      ]);
      return { ...item, points };
    }
    return item;
  });
}
