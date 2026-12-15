// The catalogue of shifts a room can hide and the rule that lays them out: every shift names one prop
// and one way of altering it, and the shifts chosen for a room are spread so no two land on the same
// spot and no two sit so close that one click could mean either.
import { MIN_GAP } from './config.js';

/**
 * The ways a prop can be altered. Each returns the fields to lay over the prop for the changed
 * printing; `weight` says how hard that kind is to see, so a hard room can prefer the quiet ones.
 * The tone list a room swaps in lives here too, so a recolour is always a colour the room owns.
 */
export const CHANGES = {
  gone: { weight: 1, fields: () => ({ hidden: true }) },
  tint: { weight: 2, fields: (item, tones) => ({ tint: tones[(tones.indexOf(item.tint) + 2) % tones.length] }) },
  flip: { weight: 3, fields: () => ({ flip: true }) },
  slide: { weight: 3, fields: (item) => ({ dx: Math.max(20, Math.round(item.w * 0.2)) }) },
  rise: { weight: 3, fields: () => ({ dy: -20 }) },
  grow: { weight: 4, fields: () => ({ scale: 1.14 }) },
  shrink: { weight: 4, fields: () => ({ scale: 0.86 }) },
  spare: { weight: 2, fields: (item) => ({ count: (item.count ?? 4) + 2 }) },
  bare: { weight: 2, fields: (item) => ({ count: Math.max(2, (item.count ?? 4) - 2) }) },
  swap: { weight: 4, fields: (item, tones) => ({ tones: tones.slice().reverse(), tint: tones[0] }) },
  unlit: { weight: 3, fields: () => ({ tail: false }) },
  open: { weight: 3, fields: () => ({ open: 1.9 }) },
  spill: { weight: 4, fields: () => ({ level: 0.28 }) },
  shut: { weight: 3, fields: () => ({ level: 0.88 }) },
  blank: { weight: 4, fields: () => ({ word: 'SAILS' }) },
  low: { weight: 3, fields: () => ({ sunY: 0.66 }) },
  lean: { weight: 4, fields: () => ({ spin: -0.055 }) },
  pour: { weight: 3, fields: () => ({ tail: true, bows: 5 }) },
};

/** Which changes suit which kind of prop: a jar cannot hold brushes, and a bench never vanishes
 *  because the tools on it would be left standing in mid-air. */
export const SUITS = {
  kite: ['gone', 'tint', 'flip', 'slide', 'grow', 'swap', 'unlit', 'lean'],
  spool: ['gone', 'tint', 'slide', 'grow', 'shrink'],
  jar: ['gone', 'tint', 'spill', 'shut', 'slide', 'shrink'],
  scissors: ['gone', 'open', 'slide', 'grow'],
  bench: ['tint'],
  stool: ['gone', 'slide', 'tint', 'shrink'],
  shelf: ['tint'],
  ladder: ['gone', 'slide', 'tint', 'lean'],
  plant: ['gone', 'slide', 'grow', 'tint', 'shrink'],
  lantern: ['gone', 'tint', 'slide', 'rise'],
  window: ['low', 'slide', 'rise'],
  bunting: ['spare', 'bare', 'rise', 'slide'],
  brushes: ['gone', 'spare', 'bare', 'slide', 'tint'],
  crate: ['gone', 'slide', 'tint', 'grow'],
  coil: ['gone', 'slide', 'grow'],
  sketch: ['gone', 'rise', 'tint'],
  mug: ['gone', 'tint', 'slide', 'rise'],
  signboard: ['blank', 'tint', 'slide', 'rise'],
  offcuts: ['gone', 'tint', 'spare', 'bare', 'slide'],
  tangle: ['gone', 'tint', 'slide', 'rise'],
  cloth: ['gone', 'tint', 'slide', 'grow'],
  pattern: ['gone', 'rise', 'tint', 'slide'],
  litter: ['gone', 'spare', 'bare', 'slide'],
};

/** One prop of a room, altered: the changed printing is the room with this field overlay in place. */
export function applyShift(room, itemId, fields) {
  return {
    ...room,
    items: room.items.map((item) => (item.id === itemId ? { ...item, ...fields } : item)),
  };
}

/** Lays every chosen shift over a room in one go, each shift landing on its own prop. */
export function roomWith(room, shifts) {
  const patched = room.items.map((item) => {
    const own = shifts.filter((shift) => shift.item === item.id);
    if (own.length === 0) return item;
    return own.reduce((held, shift) => ({ ...held, ...shift.fields }), item);
  });
  return { ...room, items: patched };
}

/** Far enough apart that a click on one is not a click on the other. */
function clearOf(spot, taken) {
  return taken.every((other) => {
    const dx = spot.cx - other.cx;
    const dy = spot.cy - other.cy;
    return Math.sqrt(dx * dx + dy * dy) >= MIN_GAP;
  });
}

/**
 * Choose the shifts for a room from the spots the measuring pass found: the first `want` that keep
 * their distance from each other, with the harder rooms preferring the quieter alterations.
 */
export function chooseShifts(room, candidates, want) {
  const order = room.difficulty === 'QUIET' ? 1 : -1;
  const ordered = candidates.slice().sort((a, b) => {
    const weightA = CHANGES[a.change]?.weight ?? 3;
    const weightB = CHANGES[b.change]?.weight ?? 3;
    return (weightA - weightB) * order;
  });
  const chosen = [];
  for (const candidate of ordered) {
    if (chosen.length >= want) break;
    if (!clearOf(candidate.spot, chosen.map((held) => held.spot))) continue;
    chosen.push(candidate);
  }
  return chosen;
}
