// The three rooms in the order the morning runs them, and the seeded pick of which shifts a room
// shows. Each shift is one prop painted a second way, so a plate is a redraw of the same room and
// never a second scene: the player compares two printings of one picture.
import { createRandom } from '../random.js';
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
 * A room's shifts for this seed: `count` of its pool, none so close to another that the two rings
 * would touch (46 px apart at the least, which is a comfortable click apart at plate size).
 */
export function dealShifts(roomDef, seed, roomIndex) {
  const rng = createRandom((seed >>> 0) * 7919 + roomIndex * 104729 + 13);
  const pool = roomDef.pool ?? roomDef.shifts;
  const taken = [];
  for (const shift of shuffle(pool, rng)) {
    if (taken.length >= roomDef.count) break;
    const spot = roomDef.props[shift.prop].spot;
    if (!spot) continue;
    if (taken.some((t) => Math.hypot(t.spot[0] - spot[0], t.spot[1] - spot[1]) < 46)) continue;
    taken.push({ ...shift, spot });
  }
  // A pool too tight for the spacing rule would deal short: top it up ignoring the spacing.
  for (const shift of shuffle(pool, rng)) {
    if (taken.length >= roomDef.count) break;
    if (taken.some((t) => t.prop === shift.prop)) continue;
    const spot = roomDef.props[shift.prop].spot;
    if (spot) taken.push({ ...shift, spot });
  }
  return taken.sort((a, b) => a.prop - b.prop);
}

/** The room as this run sees it: its plate props, its shifts and the variant to paint each with. */
export function buildRoom(roomDef, seed, roomIndex) {
  const diffs = dealShifts(roomDef, seed, roomIndex);
  const variantOf = new Map(diffs.map((d, i) => [d.prop, { variant: d.variant, index: i }]));
  return { def: roomDef, diffs, variantOf, index: roomIndex };
}
