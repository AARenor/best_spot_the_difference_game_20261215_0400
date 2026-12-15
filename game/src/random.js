export function createRandom(seed) {
  const number = Number(seed);
  let state = number >>> 0;
  if (!Number.isFinite(number)) {
    state = 0x811c9dc5;
    for (const character of String(seed)) {
      state = Math.imul(state ^ character.codePointAt(0), 0x01000193);
    }
  }
  state ||= 0x9e3779b9;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function shuffle(list, rng) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const next = copy[i];
    copy[i] = copy[j];
    copy[j] = next;
  }
  return copy;
}
