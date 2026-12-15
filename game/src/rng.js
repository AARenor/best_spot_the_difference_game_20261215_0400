// Mulberry32: keep its state and output in the unsigned 32-bit range.
export function makeRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(seed) {
  const text = String(seed);
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  }
  return hash >>> 0;
}

// Copy the plan and nudge only the clouds and birds.
export function seedJitter(plan, seed) {
  const rng = makeRng(hashSeed(seed));
  return plan.map((item) => {
    if (item.kind !== 'cloud' && item.kind !== 'bird') return item;
    return {
      ...item,
      x: item.x + Math.round((rng() * 2 - 1) * 7),
      y: item.y + Math.round((rng() * 2 - 1) * 4),
    };
  });
}
