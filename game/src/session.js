// The rules of a run, and nothing about how it looks: three passes of one stall, a clock that starts
// each pass at a full field's worth and is fed by finds and drained by misses and hints, and the
// streak that rewards a clean hunt. Every function takes the run and returns what happened, so the
// same object drives the board, the sound and the caption.
export const RULES = {
  secondsPerPass: 42,
  findBonus: 5,
  missCost: 4,
  hintCost: 9,
  hintsPerPass: 2,
};

function resetPass(run) {
  run.timeLeft = RULES.secondsPerPass;
  run.hintsLeft = RULES.hintsPerPass;
  run.hintAt = null;
  run.hintUntil = 0;
  run.lastFind = null;
  run.lastFindAt = 0;
  run.lastMissAt = 0;
  run.passDoneAt = null;
}

export function newRun(passes) {
  const run = {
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
  };
  resetPass(run);
  return run;
}

export const passOf = (run) => run.passes[run.index];

export const keyOf = (run, change) => `${run.index}:${change.id}`;

export function foundCount(run) {
  let count = 0;
  for (const change of passOf(run).changes) if (run.found.has(keyOf(run, change))) count += 1;
  return count;
}

export const remaining = (run) => passOf(run).changes.length - foundCount(run);

export const totalChanges = (run) => run.passes.reduce((sum, pass) => sum + pass.changes.length, 0);

export const totalFound = (run) => run.found.size;

export function recordFind(run, change, seconds) {
  const key = keyOf(run, change);
  if (run.won || run.lost || run.timeLeft <= 0 || run.found.has(key)) {
    return { remaining: remaining(run), done: false };
  }
  run.found.add(key);
  run.timeLeft = Math.min(RULES.secondsPerPass, run.timeLeft + RULES.findBonus);
  run.streak += 1;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  run.lastFind = change;
  run.lastFindAt = seconds;
  if (run.hintAt && run.hintAt.id === change.id) {
    run.hintAt = null;
    run.hintUntil = 0;
  }
  const left = remaining(run);
  if (left === 0) run.passDoneAt = seconds;
  return { remaining: left, done: left === 0 };
}

export function recordMiss(run, seconds) {
  if (run.won || run.lost || run.passDoneAt !== null || run.timeLeft <= 0) return run.timeLeft;
  run.timeLeft = Math.max(0, run.timeLeft - RULES.missCost);
  run.streak = 0;
  run.misses += 1;
  run.lastMissAt = seconds;
  return run.timeLeft;
}

export function spendHint(run, seconds) {
  if (run.won || run.lost || run.hintsLeft === 0 || run.timeLeft <= 0) return null;
  const change = passOf(run).changes.find((one) => !run.found.has(keyOf(run, one)));
  if (!change) return null;
  run.timeLeft = Math.max(0, run.timeLeft - RULES.hintCost);
  run.hintsLeft -= 1;
  run.hintsUsed += 1;
  run.hintAt = change;
  run.hintUntil = seconds + 3.6;
  return change;
}

export function tick(run, dt) {
  if (run.won) return 'won';
  if (run.lost) return 'lost';
  if (run.passDoneAt === null) run.timeLeft = Math.max(0, run.timeLeft - Math.max(0, dt));
  if (run.timeLeft === 0) {
    run.lost = true;
    return 'lost';
  }
  return 'play';
}

/** Close a cleared pass: on to the next stall light, or the run is won on the last one. */
export function settlePass(run, seconds) {
  if (run.won) return 'won';
  if (run.lost || remaining(run) !== 0) return 'play';
  if (run.index === run.passes.length - 1) {
    if (run.passDoneAt === null) run.passDoneAt = seconds;
    run.won = true;
    return 'won';
  }
  run.index += 1;
  resetPass(run);
  return 'advanced';
}

/** Put the run on a given pass with a given set of its changes already found, for a staged frame. */
export function stage(run, index, foundIds) {
  run.index = index;
  run.found.clear();
  run.hintsUsed = 0;
  run.misses = 0;
  run.streak = 0;
  run.bestStreak = 0;
  run.won = false;
  run.lost = false;
  resetPass(run);
  for (let earlier = 0; earlier < index; earlier += 1) {
    for (const change of run.passes[earlier].changes) run.found.add(`${earlier}:${change.id}`);
  }
  const wanted = new Set(foundIds);
  for (const change of passOf(run).changes) {
    if (!wanted.has(change.id)) continue;
    run.found.add(keyOf(run, change));
    run.lastFind = change;
    run.streak += 1;
  }
  run.bestStreak = run.streak;
}
