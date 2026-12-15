// Makes repeatable Mulberry32 choices from a string seed.
export function die(seed) {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i++) state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
  function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const range = (min, max) => min + Math.floor(next() * (max - min + 1));
  const pick = (items) => items[range(0, items.length - 1)];
  function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = range(0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  return { range, pick, shuffle };
}
