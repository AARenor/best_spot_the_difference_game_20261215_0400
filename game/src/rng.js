// Seeded numbers: one generator, and the per-seed nudge for the loose props.

// A mulberry32-style generator returning numbers in [0,1).
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(seed) {
  const s = String(seed);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

// A NEW plan where each 'cloud' and 'bird' is nudged by up to +/-7 px in x and
// +/-4 px in y, chosen by the seed. Everything else is passed through as-is.
export function seedJitter(plan, seed) {
  const rng = makeRng(hashSeed(seed));
  const out = new Array(plan.length);
  for (let i = 0; i < plan.length; i++) {
    const item = plan[i];
    if (item && (item.kind === 'cloud' || item.kind === 'bird')) {
      const dx = Math.round((rng() * 2 - 1) * 7);
      const dy = Math.round((rng() * 2 - 1) * 4);
      out[i] = Object.assign({}, item, { x: item.x + dx, y: item.y + dy });
    } else {
      out[i] = item;
    }
  }
  return out;
}
