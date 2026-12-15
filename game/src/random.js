// Mulberry32: local streams keep the paper grain and shot choices reproducible
// for ?seed=N, independent of how many frames the browser has drawn.
export function createRandom(seed) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ state >>> 15, 1 | state);
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
export const between = (rng, low, high) => low + (high - low) * rng();
export const pick = (rng, count) => Math.floor(rng() * count);
