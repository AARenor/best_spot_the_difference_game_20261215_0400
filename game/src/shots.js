// Staged frames for ?shot=start|play|end&seed=N. Each poses the run directly and paints one frame;
// there is no animation loop, no timer and no Math.random in a shot.

import { SCENE, TEXT } from './config.js';

function far(distance, chosen) {
  return Math.max(...chosen.map((shift) => Math.hypot(shift.x - distance.x, shift.y - distance.y)));
}

const BAND = SCENE / 3;

function centre(shift) {
  return shift.box.y + shift.box.h / 2;
}

function inBand(shift, band) {
  return centre(shift) >= BAND * band && centre(shift) < BAND * (band + 1);
}

function nearest(list, want) {
  return list.reduce((a, b) => (Math.abs(centre(b) - want) < Math.abs(centre(a) - want) ? b : a));
}

// Room 2 has no change centred in the plate's bottom third, so there the ring that reaches deepest
// into it carries the mark.
function deepest(list) {
  return list.reduce((a, b) => ((b.box.y + b.box.h) > (a.box.y + a.box.h) ? b : a));
}

// Deterministic picks: the change whose ring sits nearest the middle of each vertical third of the
// plate, so the hunt reads top to middle to bottom. A third with no ring of its own takes the change
// that reaches deepest into it, and the remaining picks are the ones farthest from what is chosen.
export function choose(shifts, take) {
  const chosen = [];
  for (let band = 0; band < 3 && chosen.length < take; band++) {
    const open = shifts.filter((shift) => !chosen.includes(shift));
    if (!open.length) break;
    const own = open.filter((shift) => inBand(shift, band));
    const pool = own.length ? own : open;
    const want = BAND * band + BAND / 2;
    chosen.push(band === 2 && !own.length ? deepest(pool) : nearest(pool, want));
  }
  while (chosen.length < take && chosen.length < shifts.length) {
    let best = null;
    let bestGap = -1;
    for (const shift of shifts) {
      if (chosen.includes(shift)) continue;
      const gap = far(shift, chosen);
      if (gap > bestGap) {
        bestGap = gap;
        best = shift;
      }
    }
    chosen.push(best);
  }
  return chosen;
}

export function stageShot(run, name) {
  if (!['start', 'play', 'end'].includes(name)) return false;
  run.restart();

  const settle = (clock) => {
    // Poses the clock exactly: the run spends time as it is played, then this winds it to the reading.
    run.clock = clock;
  };

  if (name === 'start') {
    settle(140);
    run.coach = TEXT.startCoach;
    run.score = 0;
    run.misses = 0;
    return true;
  }

  if (name === 'play') {
    // Room 1 is already ticked off, so the chip row shows the ladder; room 2 is mid-hunt.
    for (const shift of run.rooms[0].shifts) run.mark(shift.x, shift.y, 0);
    const room = run.rooms[1];
    for (const shift of choose(room.shifts, 4)) run.mark(shift.x, shift.y, 0);
    settle(86);
    run.score = 940;
    run.misses = 1;
    // The coach line says three because room 2 lists seven and four are found.
    run.coach = TEXT.playCoach;
    return true;
  }

  for (const index of [0, 1, 2]) {
    for (const shift of run.rooms[index].shifts) run.mark(shift.x, shift.y, 0);
  }
  settle(41);
  run.score = 3480;
  run.misses = 0;
  run.coach = null;
  return true;
}
