// Poses deterministic, untimed views of the opening, hunt and game endings.
import { die } from './die.js';
import { LAYOUT } from './theme.js';

const distance = (a, b) => (a.x + a.w / 2 - b.x - b.w / 2) ** 2 + (a.y + a.h / 2 - b.y - b.h / 2) ** 2;

export function pose(run, shot, seed) {
  switch (shot) {
    case 'start': return true;
    case 'play': {
      run.enter(1);
      const pool = die(`${seed}:still`).shuffle(run.plate.shifts);
      const third = (shift) => Math.floor((shift.y + shift.h / 2) / (LAYOUT.scene / 3));
      const chosen = [0, 1, 2].map((row) => pool.find((shift) => third(shift) === row));
      if (chosen.some((shift) => !shift)) throw new Error('No change in one of the staging shelf thirds');
      let best = -1;
      let fourth;
      for (const shift of pool) {
        if (chosen.includes(shift)) continue;
        const nearest = Math.min(...chosen.map((seen) => distance(shift, seen)));
        if (nearest > best) { best = nearest; fourth = shift; }
      }
      run.found = new Set([...chosen, fourth]);
      run.clock = 86;
      run.score = 940;
      run.misses = 1;
      return true;
    }
    case 'end':
      run.enter(2);
      run.found = new Set(run.plate.shifts);
      run.clock = 41;
      run.score = 3480;
      run.scene = 'won';
      return true;
    case 'lost':
      run.spend(run.clock);
      return true;
    default: return false;
  }
}
