// Job: pose the staged frames for ?shot=start|play|end|lost&seed=N, with no timers left running.
import { makeDie } from './die.js';

const center = (s) => ({ x: s.bounds.x0 + s.bounds.w / 2, y: s.bounds.y0 + s.bounds.h / 2 });

function farthestFrom(rest, chosen) {
  let best = rest[0];
  let bestD = -1;
  for (const s of rest) {
    const c = center(s);
    const d = Math.min(...chosen.map((o) => {
      const q = center(o);
      return Math.hypot(c.x - q.x, c.y - q.y);
    }));
    if (d > bestD) {
      bestD = d;
      best = s;
    }
  }
  return best;
}

function pickFour(shifts, seed) {
  const die = makeDie(`${seed}:play`);
  const thirds = [0, 1, 2].map((t) => shifts.filter((s) => {
    const y = center(s).y;
    return y >= (616 / 3) * t && y < (616 / 3) * (t + 1);
  }));
  const chosen = thirds.filter((list) => list.length).map((list) => die.pick(list)).slice(0, 3);
  const rest = shifts.filter((s) => !chosen.includes(s));
  if (chosen.length < 4 && rest.length) chosen.push(farthestFrom(rest, chosen));
  return chosen;
}

export function pose(run, shot) {
  if (shot === 'start') {
    run.restart();
    run.clock = 140;
    return;
  }
  if (shot === 'play') {
    run.restart();
    run.room = 1;
    // The play frame is a mid-hunt room 2: four of seven found.
    run.found[1] = new Set(pickFour(run.rooms[1].shifts, run.seed).map((s) => s.id));
    run.clock = 86;
    run.score = 940;
    run.misses = 1;
    return;
  }
  if (shot === 'end') {
    run.restart();
    run.room = 2;
    run.found[2] = new Set(run.rooms[2].shifts.map((s) => s.id));
    run.clock = 41;
    run.score = 3480;
    return;
  }
  if (shot === 'lost') {
    run.restart();
    run.room = 0;
    run.clock = 0;
    run.over = true;
    run.score = 540;
    run.misses = 3;
  }
}
