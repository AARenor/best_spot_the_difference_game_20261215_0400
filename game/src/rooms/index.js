import { measureShifts } from '../board.js';
import { createRandom, pick, shuffle } from '../random.js';
import mix from './mix.js';
import racks from './racks.js';
import windowRoom from './window.js';

export const ROOMS = [mix, racks, windowRoom];

export function dealRoom(roomDef, seed, roomIndex, palette = roomDef.palette) {
  const rng = createRandom(`${seed}:${roomIndex}`);
  const editions = Object.fromEntries(shuffle(roomDef.pool, rng).map(prop => [prop.id, pick(rng, prop.variants)]));
  const room = { ...roomDef, palette, editions };
  const shifts = measureShifts(room, palette);
  if (shifts.length !== room.count) throw new Error(`${room.name}: dealt ${shifts.length} of ${room.count} shifts`);
  room.shifts = shifts;
  room.editions = Object.fromEntries(shifts.map(shift => [shift.id, shift.variant]));
  return room;
}
