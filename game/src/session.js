// One run of the game: which print is up, how many changes are found, what the clock says, what a
// click or a hint costs, and how the run ends. No drawing here, so the clock and the economy can be
// read and tested on their own.

import { HIT_SLACK } from './layout.js';

// The run's economy, in one place: a 90-second clock, four seconds back for every change found,
// fifteen for a cleared print, and a find costs nothing while a wrong click costs four and a hint
// seven. A player who finds a change every five seconds clears the house in under two minutes.
export const RUN_SECONDS = 90;
export const COST = { miss: 4, hint: 7 };
export const AWARD = { find: 4, plate: 15 };

export class Run {
  constructor(plates) {
    this.plates = plates;
    this.index = 0;
    this.found = plates.map(() => new Set());
    this.seconds = RUN_SECONDS;
    this.score = 0;
    this.misses = 0;
    this.hints = 2;
    this.scene = 'playing';
    this.hintAt = null;
    this.hintLeft = 0;
    this.lastFind = null;
    this.missAt = null;
    this.missLeft = 0;
    this.elapsed = 0;
    this.solveTime = 0;
  }

  get plate() {
    return this.plates[Math.min(this.index, this.plates.length - 1)];
  }

  get total() {
    return this.plates.reduce((n, plate) => n + plate.diffs.length, 0);
  }

  get remainingHere() {
    return this.plate.diffs.length - this.found[this.index].size;
  }

  get remainingAll() {
    return this.total - this.foundAll;
  }

  get foundAll() {
    return this.found.reduce((n, set) => n + set.size, 0);
  }

  get clock() {
    const whole = Math.max(0, Math.ceil(this.seconds));
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
  }

  // A click on either print: the smallest change whose box (grown by a little slack) holds the
  // point, so a small change inside a larger one's box still answers for itself. A change already
  // found is not a miss: it costs nothing, so a player who clicks a ring again is not punished.
  tap(px, py) {
    if (this.scene !== 'playing') return { hit: null, spent: 0, repeat: false };
    const holds = (d) => {
      const [x, y, w, h] = d.box;
      return px >= x - HIT_SLACK && px <= x + w + HIT_SLACK && py >= y - HIT_SLACK && py <= y + h + HIT_SLACK;
    };
    const diff = this.plate.diffs.filter(holds).sort((a, b) => a.box[2] * a.box[3] - b.box[2] * b.box[3])[0];
    if (diff && this.found[this.index].has(diff.id)) return { hit: null, spent: 0, repeat: true };
    if (!diff) {
      this.misses += 1;
      this.seconds -= COST.miss;
      this.missAt = { x: px, y: py };
      this.missLeft = 0.7;
      this.score = Math.max(0, this.score - 15);
      if (this.seconds <= 0) this.scene = 'lost';
      return { hit: null, spent: COST.miss, repeat: false };
    }
    this.found[this.index].add(diff.id);
    this.seconds += AWARD.find;
    this.score += 100;
    this.lastFind = { id: diff.id, box: diff.box, at: this.elapsed };
    if (this.remainingHere === 0) {
      this.score += 250;
      this.hintAt = null;
      this.hintLeft = 0;
      if (this.index + 1 < this.plates.length) {
        this.index += 1;
        this.seconds += AWARD.plate;
        this.scene = 'interlude';      } else {
        this.scene = 'won';
        this.score += Math.round(Math.max(0, this.seconds) * 12);
        this.solveTime = this.elapsed;
      }
    }
    return { hit: diff.id, spent: 0, repeat: false };
  }

  nextPlate() {
    if (this.scene === 'interlude') this.scene = 'playing';
  }

  // A hint lights the next unfound change for a few seconds, and costs clock.
  hint() {
    if (this.scene !== 'playing' || this.hints <= 0) return false;
    const next = this.plate.diffs.find((d) => !this.found[this.index].has(d.id));
    if (!next) return false;
    this.hints -= 1;
    this.seconds -= COST.hint;
    this.hintAt = { id: next.id, box: next.box };
    this.hintLeft = 4;
    if (this.seconds <= 0) this.scene = 'lost';
    return true;
  }

  tick(dt) {
    if (this.scene !== 'playing') return;
    this.elapsed += dt;
    this.seconds -= dt;
    if (this.hintLeft > 0) {
      this.hintLeft = Math.max(0, this.hintLeft - dt);
      if (this.hintLeft === 0) this.hintAt = null;
    }
    if (this.missLeft > 0) {
      this.missLeft = Math.max(0, this.missLeft - dt);
      if (this.missLeft === 0) this.missAt = null;
    }
    if (this.seconds <= 0) {
      this.seconds = 0;
      this.scene = 'lost';
    }
  }

  reset() {
    this.index = 0;
    this.found = this.plates.map(() => new Set());
    this.seconds = RUN_SECONDS;
    this.score = 0;
    this.misses = 0;
    this.hints = 2;
    this.scene = 'playing';
    this.hintAt = null;
    this.hintLeft = 0;
    this.lastFind = null;
    this.missAt = null;
    this.missLeft = 0;
    this.elapsed = 0;
    this.solveTime = 0;
  }
}
