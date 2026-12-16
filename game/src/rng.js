// A small deterministic generator, so ?seed=N gives a different arrangement of the same stall on every
// machine and the same frames for the same seed: nothing here reaches for Math.random.
export function makeRandom(seed) {
  let state = (Math.imul(seed | 0, 0x9e3779b1) ^ 0x5f3759df) >>> 0;
  if (state === 0) state = 0x2545f491;
  return function next() {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 0x100000000;
  };
}

/** Nudge each loose item of a plan by a couple of pixels from `random`, keeping everything on its shelf. */
export function jitter(plan, random, amount = 3) {
  const moved = structuredClone(plan);
  for (const item of moved) {
    if (item.kind === 'wall' || item.kind === 'counter' || item.kind === 'awning') continue;
    const dx = Math.round((random() - 0.5) * 2 * amount);
    const dy = Math.round((random() - 0.5) * 2 * amount);
    if (typeof item.x === 'number') item.x += dx;
    if (typeof item.y === 'number') item.y += dy;
  }
  return moved;
}
