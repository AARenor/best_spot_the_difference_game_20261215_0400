// Rules and clock: the run of three plates, its score, its hints and its ending.
import * as boxoffice from './plates/boxoffice.js';
import * as booth from './plates/booth.js';
import * as house from './plates/house.js';

export const PLATES = [boxoffice, booth, house];
export const RUN_SECONDS = 90;
export const FIND_BONUS = 4;
export const CLEAR_BONUS = 15;
export const MISS_PENALTY = 4;
export const HINT_COST = 7;
export const HINT_SECONDS = 4;
export const HINTS = 2;
export const TOTAL = PLATES.reduce((n, p) => n + p.diffs.length, 0);

export function createSession() {
  return {
    index: 0,
    found: PLATES.map(() => []),
    clock: RUN_SECONDS,
    score: 0,
    misses: 0,
    hintsLeft: HINTS,
    hint: null,
    hintUntil: 0,
    cleared: [false, false, false],
    over: false,
    won: false,
    showInterlude: false,
    anim: [],
    clockRunning: true,
  };
}

export function plateOf(session) {
  return PLATES[session.index];
}

export function isFound(session, plateIndex, id) {
  return session.found[plateIndex].includes(id);
}

export function remaining(session, plateIndex = session.index) {
  return PLATES[plateIndex].diffs.length - session.found[plateIndex].length;
}

export function foundTotal(session) {
  return session.found.reduce((n, list) => n + list.length, 0);
}

export function diffAt(plateIndex, x, y) {
  const plate = PLATES[plateIndex];
  for (const d of plate.diffs) {
    const [bx, by, bw, bh] = d.box;
    if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) return d;
  }
  return null;
}

export function clockNow(session) {
  return Math.max(0, session.clock);
}

export function applyTap(session, plateIndex, x, y, now, side = 0) {
  if (session.over || plateIndex !== session.index) return { kind: 'idle' };
  const plate = PLATES[plateIndex];
  const diff = diffAt(plateIndex, x, y);
  if (!diff) {
    session.misses += 1;
    session.score -= 15;
    session.clock -= MISS_PENALTY;
    session.anim.push({ kind: 'miss', plateIndex, side, x, y, until: now + 700 });
    return { kind: 'miss', x, y };
  }
  if (isFound(session, plateIndex, diff.id)) return { kind: 'repeat', diff };
  session.found[plateIndex].push(diff.id);
  session.score += 100;
  session.clock += FIND_BONUS;
  session.anim.push({ kind: 'find', plateIndex, diff, until: now + 550 });
  if (session.hint && session.hint.id === diff.id && session.hint.plate === plateIndex) session.hint = null;
  const done = remaining(session, plateIndex) === 0;
  if (done) {
    session.cleared[plateIndex] = true;
    session.score += 250;
    session.clock += CLEAR_BONUS;
    if (plateIndex < PLATES.length - 1) session.showInterlude = true;
    else {
      session.won = true;
      session.over = true;
      session.clockRunning = false;
      session.score += 12 * Math.max(0, Math.floor(session.clock));
    }
  }
  if (session.clock <= 0) endRun(session);
  return { kind: 'found', diff, cleared: done };
}

// A bonus may not push the clock past the ninety seconds the run is given.
function gain(session, seconds) {
  session.clock = Math.min(RUN_SECONDS, session.clock + seconds);
}

export function applyHint(session, now) {
  if (session.over || session.hintsLeft <= 0) return null;
  const next = PLATES[session.index].diffs.find((d) => !isFound(session, session.index, d.id));
  if (!next) return null;
  session.hintsLeft -= 1;
  session.clock -= HINT_COST;
  session.hint = { plate: session.index, id: next.id, label: next.label };
  session.hintUntil = now + HINT_SECONDS * 1000;
  if (session.clock <= 0) endRun(session);
  return next;
}

export function endRun(session) {
  session.over = true;
  session.showInterlude = false;
  session.hint = null;
}

export function tick(session, dt) {
  if (session.over || !session.clockRunning) return;
  session.clock -= dt;
  if (session.clock <= 0) {
    session.clock = 0;
    endRun(session);
  }
}

export function nextPlate(session) {
  if (session.index < PLATES.length - 1 && session.cleared[session.index]) {
    session.index += 1;
    session.showInterlude = false;
    return true;
  }
  return false;
}

export function resetRun(session, plateIndex = 0) {
  session.index = plateIndex;
  session.found = PLATES.map(() => []);
  session.clock = RUN_SECONDS;
  session.score = 0;
  session.misses = 0;
  session.hintsLeft = HINTS;
  session.hint = null;
  session.hintUntil = 0;
  session.cleared = [false, false, false];
  session.over = false;
  session.won = false;
  session.showInterlude = false;
  session.anim = [];
  session.clockRunning = true;
  return PLATES[plateIndex].key;
}
