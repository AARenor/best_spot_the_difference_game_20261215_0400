// Seeded numbers: one seed per run, so a field's clouds and birds sit in the same places every time
// it is opened with the same ?seed= in the address, and a new seed lays the same field out a little
// differently without moving a single change.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LOOSE = new Set(['cloud', 'bird']);

/** Nudges the loose things in a plan — clouds and birds — by the seed, leaving every prop alone. */
export function seedJitter(plan, seed) {
  const next = makeRng(seed * 7919 + 13);
  return plan.map((item) => {
    if (!LOOSE.has(item.kind)) return item;
    const spread = item.kind === 'cloud' ? 14 : 20;
    return {
      ...item,
      x: item.x + Math.round((next() - 0.5) * spread),
      y: item.y + Math.round((next() - 0.5) * spread * 0.6),
    };
  });
}
