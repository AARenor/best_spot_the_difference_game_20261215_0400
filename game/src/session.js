// The rules of Spice Row: the clock, the finds, the misses, the hints and the walk through three
// passes. Nothing here knows how anything looks; it is arithmetic over the run object the board
// keeps.

export const RULES = {
  secondsPerPass: 42,
  findBonus: 5,
  missCost: 4,
  hintCost: 9,
  hintsPerPass: 2,
};

/** A fresh run over the three measured passes, on the first pass with a full clock. */
export function newRun(passes) {
  return {
    index: 0,
    passes,
    found: new Set(),
    hintsUsed: 0,
    misses: 0,
    streak: 0,
    bestStreak: 0,
    won: false,
    lost: false,
    startedAt: 0,
    timeLeft: RULES.secondsPerPass,
    hintsLeft: RULES.hintsPerPass,
    hintAt: null,
    hintUntil: 0,
    lastFind: null,
    lastFindAt: -999,
    lastMissAt: -999,
    passDoneAt: -1,
  };
}

/** The pass the run is standing on. */
export function passOf(run) {
  return run.passes[run.index];
}

/** The key a find is stored under, so a change id only has to be unique within its pass. */
export function keyOf(run, change) {
  return `${run.index}:${change.id}`;
}

/** How many changes of the current pass have been found. */
export function foundCount(run) {
  return passOf(run).changes.filter((change) => run.found.has(keyOf(run, change))).length;
}

/** How many changes of the current pass are still to find. */
export function remaining(run) {
  return passOf(run).changes.length - foundCount(run);
}

/** Every change in every pass, for the totals on the nameplate. */
export function totalChanges(run) {
  return run.passes.reduce((sum, pass) => sum + pass.changes.length, 0);
}

/** Every change found so far, across all passes. */
export function totalFound(run) {
  return run.found.size;
}

/**
 * Record a find: bank the change, pay the time bonus (capped at a full clock), raise the streak,
 * drop a hint that pointed here and note when the pass was completed.
 */
export function recordFind(run, change, seconds) {
  const key = keyOf(run, change);
  if (!run.found.has(key)) {
    run.found.add(key);
    run.timeLeft = Math.min(RULES.secondsPerPass, run.timeLeft + RULES.findBonus);
    run.streak += 1;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    run.lastFind = change;
    run.lastFindAt = seconds;
  }
  if (run.hintAt === change) {
    run.hintAt = null;
    run.hintUntil = 0;
  }
  const left = remaining(run);
  if (left === 0 && run.passDoneAt < 0) run.passDoneAt = seconds;
  return { remaining: left, done: left === 0 };
}

/** Record a miss: the clock loses the miss cost, the streak drops and the count rises. */
export function recordMiss(run, seconds) {
  run.timeLeft = Math.max(0, run.timeLeft - RULES.missCost);
  run.streak = 0;
  run.misses += 1;
  run.lastMissAt = seconds;
}

/**
 * Spend a hint: take the time, use one of the pass's hints and point the hint at the next unfound
 * change for a few seconds. Returns that change, or null when there is nothing to spend it on.
 */
export function spendHint(run, seconds) {
  if (run.hintsLeft <= 0) return null;
  const next = passOf(run).changes.find((change) => !run.found.has(keyOf(run, change)));
  if (!next) return null;
  run.timeLeft = Math.max(0, run.timeLeft - RULES.hintCost);
  run.hintsLeft -= 1;
  run.hintsUsed += 1;
  run.hintAt = next;
  run.hintUntil = seconds + 3.6;
  return next;
}

/** Drain the clock while the pass is unfinished; a clock that reaches zero loses the run. */
export function tick(run, dt) {
  if (run.won) return 'won';
  if (run.lost) return 'lost';
  if (run.passDoneAt >= 0) return 'play';
  run.timeLeft = Math.max(0, run.timeLeft - Math.max(0, dt));
  if (run.timeLeft <= 0) {
    run.lost = true;
    return 'lost';
  }
  return 'play';
}

/**
 * Move off a cleared pass: reset the clock and hints and step to the next pass, or win if that was
 * the last one.
 */
export function settlePass(run, seconds) {
  if (remaining(run) > 0) return 'play';
  if (run.index >= run.passes.length - 1) {
    run.won = true;
    return 'won';
  }
  run.index += 1;
  run.timeLeft = RULES.secondsPerPass;
  run.hintsLeft = RULES.hintsPerPass;
  run.hintAt = null;
  run.hintUntil = 0;
  run.lastFind = null;
  run.lastFindAt = seconds;
  run.passDoneAt = -1;
  return 'advanced';
}

/**
 * Put a run straight onto a pass with some changes already found (every earlier pass counted as
 * found), as a staged screenshot needs it.
 */
export function stage(run, index, foundIds) {
  const at = Math.max(0, Math.min(run.passes.length - 1, Math.round(index)));
  run.index = at;
  run.found = new Set();
  for (let earlier = 0; earlier < at; earlier += 1) {
    for (const change of run.passes[earlier].changes) run.found.add(`${earlier}:${change.id}`);
  }
  let last = null;
  let staged = 0;
  for (const id of foundIds || []) {
    const change = run.passes[at].changes.find((candidate) => candidate.id === id);
    if (!change) continue;
    run.found.add(`${at}:${change.id}`);
    staged += 1;
    last = change;
  }
  run.streak = staged;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  run.hintsUsed = 0;
  run.hintsLeft = RULES.hintsPerPass;
  run.misses = 0;
  run.won = false;
  run.lost = false;
  run.timeLeft = RULES.secondsPerPass;
  run.hintAt = null;
  run.hintUntil = 0;
  run.lastFind = last;
  run.lastFindAt = -1;
  run.lastMissAt = -999;
  run.passDoneAt = remaining(run) === 0 ? 0 : -1;
  return run;
}
