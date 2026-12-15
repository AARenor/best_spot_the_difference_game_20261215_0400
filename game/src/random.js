// The one source of chance in the game: a mulberry32 stream keyed by the seed in the address, so a
// room, its five hidden changes and every staged screenshot come out the same for the same number.
export function createRandom(seed) {
  let state = seed >>> 0;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    /** An integer from 0 up to `limit`, never `limit` itself. */
    int(limit) {
      return Math.floor(next() * limit) % Math.max(1, limit);
    },
    /** One of the items, by chance. */
    pick(items) {
      return items[Math.floor(next() * items.length) % items.length];
    },
    /** A copy of the list with its order drawn afresh. */
    shuffle(items) {
      const copy = items.slice();
      for (let index = copy.length - 1; index > 0; index -= 1) {
        const other = this.int(index + 1);
        const held = copy[index];
        copy[index] = copy[other];
        copy[other] = held;
      }
      return copy;
    },
  };
}
