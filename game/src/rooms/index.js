// The three rooms in the order the morning runs them, and the seeded pick of which shifts a room
// shows. Each shift is one prop painted a second way, so a plate is a redraw of the same room and
// never a second scene: the player compares two printings of one picture.
import { createRandom } from '../random.js';
import { measureShifts } from '../board.js';
import { room as mix } from './mix.js';
import { room as racks } from './racks.js';
import { room as windowRoom } from './window.js';

export const ROOMS = [mix, racks, windowRoom];

/** Fisher-Yates over a copy, with the run's own generator, so a seed always deals the same batch. */
function shuffle(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * A room's shifts for this seed. Every prop in the pool is a candidate, dealt in a seeded order in
 * which each prop's own way of shifting is picked by the same draw; the room then measures them and
 * keeps the first `count` the player can actually see. Dealing from a wider pool than the room needs
 * is what lets a hand-written spot be wrong without costing the room a shift.
 */
export function buildRoom(roomDef, seed, roomIndex, key) {
  const rng = createRandom((seed >>> 0) * 7919 + roomIndex * 104729 + 13);
  const pool = roomDef.pool ?? roomDef.shifts;
  const byProp = new Map();
  for (const shift of shuffle(pool, rng)) {
    if (!roomDef.props[shift.prop].spot) continue;
    if (byProp.has(shift.prop)) continue;
    byProp.set(shift.prop, { ...shift });
  }
  const candidates = [...byProp.values()];

  const draft = {
    def: roomDef,
    diffs: candidates,
    variantOf: new Map(candidates.map((d, i) => [d.prop, { variant: d.variant, index: i }])),
    index: roomIndex,
  };
  if (key) measureShifts(draft, key);

  const order = candidates.filter((d) => d.visible !== false);
  // Two shifts whose rings would land on the same spot cannot both be found by one click, so the
  // larger one keeps the spot and the other is dropped: the room deals what can be played.
  const spaced = [];
  for (const diff of order) {
    if (spaced.some((d) => Math.hypot(d.spot[0] - diff.spot[0], d.spot[1] - diff.spot[1]) < 62)) continue;
    spaced.push(diff);
  }
  const kept = spaced.slice(0, roomDef.count);
  return {
    def: roomDef,
    diffs: kept.sort((a, b) => a.prop - b.prop),
    variantOf: new Map(kept.map((d, i) => [d.prop, { variant: d.variant, index: i }])),
    index: roomIndex,
    short: kept.length < roomDef.count,
  };
}
