// The puzzle builder: it tries each alteration a room's props allow, paints the room twice, measures
// the difference, and keeps the alterations the measuring pass can see as one clean spot. What comes
// out is a room, its hidden shifts with the exact spot each one left on the plate, and the changed
// printing the player compares against.
import { MIN_GAP } from './config.js';
import { PALETTES, ROOM_SHIFTS, SCENE } from './config.js';
import { ROOMS } from './rooms.js';
import { measureChanges } from './measure.js';
import { CHANGES, SUITS, applyShift, chooseShifts, roomWith } from './variants.js';

/** A change that leaves fewer pixels than this is no change a player could be asked to find. */
const LEAST_OBVIOUS = 90;
/** A change too near the edge of the plate cannot carry a ring: the ring would be cut off. */
const EDGE = 52;
/** Two changes closer than this on the plate would be one click apart: only one of them is kept. */
const APART = 62;

/** Every way one prop of a room could be altered, in the order the room's own difficulty prefers. */
function optionsFor(room, item) {
  const kinds = SUITS[item.kind] ?? [];
  return kinds
    .filter((kind) => CHANGES[kind])
    .map((kind) => ({ item: item.id, change: kind, fields: CHANGES[kind].fields(item, room.tones) }));
}

/**
 * Build one room: the printing, its changes, and the spots they left. Each candidate is measured on
 * its own before it is kept, so a change the plates cannot tell apart is dropped rather than handed
 * to the player as an unfindable difference.
 */
export function buildRoom(roomDef, index, random) {
  const room = { ...roomDef, index, tones: PALETTES[roomDef.palette].tones };
  const wanted = ROOM_SHIFTS[index] ?? 5;
  const props = random.shuffle(room.items.filter((item) => SUITS[item.kind]));
  const accepted = [];
  for (const item of props) {
    for (const option of random.shuffle(optionsFor(room, item))) {
      if (accepted.length >= wanted + 2) break;
      if (accepted.some((held) => held.item === option.item)) continue;
      const changed = applyShift(room, option.item, option.fields);
      const spots = measureChanges(room, changed);
      if (spots.length !== 1) continue;
      const spot = spots[0];
      if (spot.pixels < LEAST_OBVIOUS) continue;
      // The ring around a change must fit inside the plate, or it would run over the printing's frame.
      const room4 = Math.max(30, spot.reach) + 10;
      if (spot.cx - room4 < 2 || spot.cy - room4 < 2) continue;
      if (spot.cx + room4 > SCENE.width - 2 || spot.cy + room4 > SCENE.height - 2) continue;
      // Two changes whose rings would touch cannot both go on one plate: one ring would cut the other.
      const clear = accepted.every((held) => {
        const dx = spot.cx - held.spot.cx;
        const dy = spot.cy - held.spot.cy;
        return Math.sqrt(dx * dx + dy * dy) >= MIN_GAP;
      });
      if (!clear) continue;
      accepted.push({ ...option, spot });
    }
    if (accepted.length >= wanted + 2) break;
  }
  const shifts = chooseShifts(room, accepted, wanted);
  return {
    index,
    room,
    changed: roomWith(room, shifts),
    shifts,
    spots: shifts.map((shift) => shift.spot),
  };
}

/** All three rooms of one seed, in the order they are played. */
export function buildLoft(seedRandom) {
  return ROOMS.map((roomDef, index) => buildRoom(roomDef, index, seedRandom));
}
