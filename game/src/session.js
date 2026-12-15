// Runs the shared clock, finds, hints, scoring and room transitions.
import { contains } from './probe.js';
import { RUN } from './theme.js';

const counts = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];

export class Session {
  constructor(rooms) {
    this.rooms = rooms;
    this.muted = false;
    this.restart();
  }

  restart() {
    this.clock = RUN.clock;
    this.score = 0;
    this.misses = 0;
    this.elapsed = 0;
    this.lastFind = -Infinity;
    this.scene = 'playing';
    this.enter(0);
  }

  enter(index) {
    this.index = index;
    this.found = new Set();
    this.hints = RUN.hints;
    this.hintShift = null;
    this.hintUntil = 0;
    this.aim = { x: 308, y: 246, plate: 0, shown: false };
  }

  get plate() { return this.rooms[this.index]; }
  get hidden() { return this.plate.shifts.length - this.found.size; }
  get seconds() { return Math.ceil(this.clock); }
  get coach() {
    if (this.scene !== 'playing') return '';
    if (!this.found.size) return `FIND ${this.hidden} CHANGES`;
    return `${counts[this.hidden]} MORE IN THIS ROOM`;
  }

  advance(seconds) {
    if (this.scene !== 'playing') return;
    this.elapsed += seconds;
    this.spend(seconds);
    if (this.elapsed >= this.hintUntil) this.hintShift = null;
  }

  spend(seconds) {
    this.clock = Math.max(0, this.clock - seconds);
    if (this.clock === 0) {
      this.scene = 'lost';
      this.hintShift = null;
    }
  }

  hint() {
    if (this.scene !== 'playing' || !this.hints) return;
    const candidates = this.plate.shifts.filter((shift) => !this.found.has(shift));
    this.hintShift = candidates.find((shift) => shift !== this.hintShift) ?? candidates[0];
    this.hints--;
    this.hintUntil = this.elapsed + RUN.hintLife;
    this.spend(RUN.hintTime);
  }

  mark(x, y) {
    if (this.scene !== 'playing') return;
    const { shifts } = this.plate;
    const hit = shifts.find((shift) => contains(shift, x, y)) ??
      shifts.find((shift) => !this.found.has(shift) && contains(shift, x, y, RUN.hitSlop));
    if (!hit) {
      this.misses++;
      this.spend(RUN.missTime);
      return 'miss';
    }
    if (this.found.has(hit)) return;
    this.found.add(hit);
    this.score += RUN.find;
    if (this.elapsed - this.lastFind <= RUN.quickTime) this.score += RUN.quick;
    this.lastFind = this.elapsed;
    if (this.hintShift === hit) this.hintShift = null;
    if (this.hidden) return 'find';
    this.clock += RUN.clearTime;
    this.score += RUN.clear;
    if (this.index === this.rooms.length - 1) {
      this.scene = 'won';
      return 'win';
    }
    this.enter(this.index + 1);
    return 'clear';
  }

  hud() {
    return {
      scene: this.scene, room: this.index + 1, hidden: this.hidden, found: this.found.size,
      clock: this.seconds, score: this.score, marks: this.found.size,
    };
  }
}
