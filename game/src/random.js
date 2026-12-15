// A seeded generator, so a room lays out the same batch every time: ?seed=N reproduces a set of
// plates and a screenshot can be re-taken from the code alone.
export function createRandom(seed) {
  let s = (Number(seed) >>> 0) || 1;
  return function next() {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function pick(rng, list) {
  return list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
}

export function spread(rng, count, low, high) {
  const out = [];
  for (let i = 0; i < count; i++) out.push(low + rng() * (high - low));
  return out;
}
