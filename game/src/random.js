// mulberry32, seeded from a string or number, plus the three helpers the rooms need.

export function makeRng(seed) {
  let h = 0x811c9dc5;
  for (const character of String(seed)) {
    h = Math.imul(h ^ character.codePointAt(0), 0x01000193);
  }
  let a = h >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, lo, hi) {
  return lo + (hi - lo) * rng();
}
