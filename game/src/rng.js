export function makeRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 0x100000000;
  };
}

export function seedJitter(plan, seed) {
  const rng = makeRng(seed);
  return plan.map(item => {
    if (item.kind !== 'cloud' && item.kind !== 'bird') return item;
    return {
      ...item,
      x: item.x + (rng() * 2 - 1) * 7,
      y: item.y + (rng() * 2 - 1) * 4,
    };
  });
}
