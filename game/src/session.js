// The run's rules and its clock: what a find, a miss, a hint and a cleared plate do to the
// score and the time, and the staged states the frozen shots are taken from.
import { RULES } from './layout.js';
import { PLATES } from './plates/index.js';

const TOTAL = PLATES.reduce((n, p) => n + p.diffs.length, 0);

export class Session {
  constructor() {
    this.restart();
  }

  restart() {
    this.index = 0;
    this.foundByPlate = PLATES.map(() => []);
    this.clockMs = RULES.clock * 1000;
    this.score = 0;
    this.misses = 0;
    this.hintsLeft = RULES.hints;
    this.hintId = null;
    this.hintLeftMs = 0;
    this.scene = 'playing';
    this.flash = [];
    this.missMarks = [];
    this.clearedBy = [];
  }

  get plate() {
    return PLATES[this.index];
  }

  get foundTotal() {
    let n = 0;
    for (const f of this.foundByPlate) n += f.length;
    return n;
  }

  get total() {
    return TOTAL;
  }

  foundHere() {
    return this.foundByPlate[this.index];
  }

  remaining() {
    return this.plate.diffs.length - this.foundHere().length;
  }

  isFound(id) {
    return this.foundHere().includes(id);
  }

  /** The first change still hidden on this plate, the one a hint lights. */
  nextHidden() {
    return this.plate.diffs.find((d) => !this.isFound(d.id)) ?? null;
  }

  /** A click at plate coordinates on one print. Returns 'found', 'again' or 'miss'. */
  tap(x, y, now) {
    if (this.scene !== 'playing') return 'idle';
    const hit = this.plate.diffs.find((d) => x >= d.box[0] && x < d.box[0] + d.box[2] && y >= d.box[1] && y < d.box[1] + d.box[3]);
    if (!hit) return this.miss(x, y, now);
    if (this.isFound(hit.id)) return 'again';
    this.find(hit, now);
    return 'found';
  }

  find(diff, now) {
    const list = this.foundHere();
    list.push(diff.id);
    this.clockMs += RULES.findSeconds * 1000;
    this.score += RULES.findScore;
    if (this.hintId === diff.id) {
      this.hintId = null;
      this.hintLeftMs = 0;
    }
    this.flash.push({ id: diff.id, at: now });
    if (this.remaining() === 0) this.clearPlate(now);
  }

  clearPlate(now) {
    this.score += RULES.clearScore;
    this.clockMs += RULES.clearSeconds * 1000;
    this.clearedBy.push(now);
    if (this.index === PLATES.length - 1) {
      this.score += RULES.leftoverScore * Math.floor(Math.max(0, this.clockMs) / 1000);
      this.scene = 'won';
      return;
    }
    this.scene = 'interlude';
  }

  miss(x, y, now) {
    this.clockMs -= RULES.missSeconds * 1000;
    this.score -= RULES.missScore;
    this.misses += 1;
    // a miss mark is kept per print; the caller gives canvas coordinates
    this.missMarks.push({ x, y, at: now });
    if (this.missMarks.length > 6) this.missMarks.shift();
    if (this.clockMs <= 0) this.callTime();
    return 'miss';
  }

  hint() {
    if (this.scene !== 'playing' || this.hintsLeft <= 0) return false;
    const next = this.nextHidden();
    if (!next) return false;
    this.hintsLeft -= 1;
    this.clockMs -= RULES.hintSeconds * 1000;
    this.hintId = next.id;
    this.hintLeftMs = RULES.hintLight * 1000;
    if (this.clockMs <= 0) this.callTime();
    return true;
  }

  callTime() {
    this.clockMs = 0;
    this.scene = 'timeup';
  }

  nextPlate() {
    if (this.scene === 'won') return this.restart();
    if (this.scene !== 'interlude') return null;
    this.index += 1;
    this.scene = 'playing';
    this.hintId = null;
    this.hintLeftMs = 0;
    return this.plate.key;
  }

  /** Advances the clock. The run's time stops between plates and on a card. */
  advance(dtMs) {
    if (this.scene !== 'playing') return;
    this.clockMs -= dtMs;
    if (this.hintLeftMs > 0) this.hintLeftMs = Math.max(0, this.hintLeftMs - dtMs);
    if (this.clockMs <= 0) this.callTime();
  }

  secondsLeft() {
    return Math.max(0, Math.ceil(this.clockMs / 1000));
  }

  hintDiff() {
    if (this.hintLeftMs <= 0 || !this.hintId) return null;
    return this.plate.diffs.find((d) => d.id === this.hintId) ?? null;
  }

  snapshot() {
    return {
      scene: this.scene,
      plate: this.plate.key,
      accent: this.plate.palette.accent,
      remaining: this.remaining(),
      found: this.foundTotal,
      total: TOTAL,
      clock: this.secondsLeft(),
      score: this.score,
      misses: this.misses,
      hints: this.hintsLeft,
      diffs: this.plate.diffs.map((d) => ({ id: d.id, label: d.label, box: d.box, found: this.isFound(d.id) })),
      plates: PLATES.map((p) => ({ key: p.key, name: p.name, diffs: p.diffs.map((d) => ({ id: d.id, box: d.box })) })),
      panel: { w: 542, h: 460, y: 126 },
      firstBox: this.plate.diffs[0].box,
    };
  }
}

/** Plate one, untouched: the opening frame. */
export function stageStart(s) {
  s.restart();
}

/** The cover: plate three, four finds on it, twelve behind it, one hint burning. */
export function stagePlay(s) {
  s.restart();
  s.foundByPlate[0] = PLATES[0].diffs.map((d) => d.id);
  s.foundByPlate[1] = PLATES[1].diffs.map((d) => d.id);
  s.index = 2;
  s.foundByPlate[2] = ['seatswap', 'screen', 'tear', 'exit'];
  s.clockMs = 46000;
  s.score = 1585;
  s.misses = 1;
  s.hintsLeft = 1;
  s.hintId = 'tie';
  s.hintLeftMs = RULES.hintLight * 1000;
}

/** The last plate with one change left out of reach. */
export function stageEnd(s) {
  s.restart();
  s.foundByPlate[0] = PLATES[0].diffs.map((d) => d.id);
  s.index = 1;
  s.foundByPlate[1] = PLATES[1].diffs.filter((d) => d.id !== 'date').map((d) => d.id);
  s.clockMs = 7000;
  s.score = 1210;
  s.misses = 3;
  s.hintsLeft = 0;
}
