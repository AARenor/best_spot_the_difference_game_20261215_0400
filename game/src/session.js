// One run: three plates, a clock that a find adds to and a miss takes from, and the counters the
// header reads. The session holds no drawing: it is the rules, so the shot staging can play them
// forward exactly as a person would.
export const CLOCK = { perPlate: 46, findBonus: 5, missCost: 5, hintCost: 12, hintsPerPlate: 2 };

function resetPlate(run) {
  run.timeLeft = CLOCK.perPlate;
  run.hintsLeft = CLOCK.hintsPerPlate;
  run.hintAt = null;
  run.hintUntil = 0;
  run.lastFind = null;
  run.lastFindAt = 0;
  run.lastMiss = null;
  run.lastMissAt = 0;
  run.plateDoneAt = null;
}

export function newSession(plates) {
  const run = {
    index: 0, plates, found: new Set(), hintsUsed: 0, misses: 0,
    streak: 0, bestStreak: 0, won: false, lost: false, startedAt: 0,
  };
  resetPlate(run);
  return run;
}

export function plateOf(run) {
  return run.plates[run.index];
}

export function keyOf(run, change) {
  return `${run.index}:${change.id}`;
}

export function foundCount(run) {
  let count = 0;
  for (const change of plateOf(run).changes) {
    if (run.found.has(keyOf(run, change))) count++;
  }
  return count;
}

export function remaining(run) {
  return plateOf(run).changes.length - foundCount(run);
}

export function totalChanges(run) {
  return run.plates.reduce((sum, plate) => sum + plate.changes.length, 0);
}

export function totalFound(run) {
  return run.found.size;
}

export function recordFind(run, change, seconds) {
  const key = keyOf(run, change);
  if (run.won || run.lost || run.timeLeft <= 0 || run.found.has(key)) return;
  run.found.add(key);
  run.timeLeft = Math.min(CLOCK.perPlate, run.timeLeft + CLOCK.findBonus);
  run.streak++;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  run.lastFind = change;
  run.lastFindAt = seconds;
  if (run.hintAt?.id === change.id) {
    run.hintAt = null;
    run.hintUntil = 0;
  }
  if (remaining(run) === 0) run.plateDoneAt = seconds;
}

export function recordMiss(run, seconds) {
  if (run.won || run.lost || run.plateDoneAt !== null || run.timeLeft <= 0) return run.timeLeft;
  run.timeLeft = Math.max(0, run.timeLeft - CLOCK.missCost);
  run.streak = 0;
  run.lastMiss = ++run.misses;
  run.lastMissAt = seconds;
  return run.timeLeft;
}

export function spendHint(run, seconds) {
  if (run.won || run.lost || run.hintsLeft === 0 || run.timeLeft <= 0) return null;
  const change = plateOf(run).changes.find(({ id }) => !run.found.has(`${run.index}:${id}`));
  if (!change) return null;
  run.timeLeft = Math.max(0, run.timeLeft - CLOCK.hintCost);
  run.hintsLeft--;
  run.hintsUsed++;
  run.hintAt = change;
  run.hintUntil = seconds + 3.6;
  return change;
}

export function tick(run, dt) {
  if (run.won) return 'won';
  if (run.lost) return 'lost';
  if (run.plateDoneAt === null) run.timeLeft = Math.max(0, run.timeLeft - Math.max(0, dt));
  if (run.timeLeft === 0) {
    run.lost = true;
    return 'lost';
  }
  return 'play';
}

export function settlePlate(run, seconds) {
  if (run.won) return 'won';
  if (run.lost || remaining(run) !== 0) return 'play';
  if (run.index === run.plates.length - 1) {
    run.plateDoneAt ??= seconds;
    run.won = true;
    return 'won';
  }
  run.index++;
  resetPlate(run);
  return 'advanced';
}

/** Put the run on a plate with a chosen set of finds already recorded, for a staged frame. */
export function stage(run, plateIndex, foundIds) {
  run.index = plateIndex;
  run.found.clear();
  run.hintsUsed = run.misses = run.streak = run.bestStreak = 0;
  run.won = run.lost = false;
  resetPlate(run);
  for (let index = 0; index < plateIndex; index++) {
    for (const { id } of run.plates[index].changes) run.found.add(`${index}:${id}`);
  }
  const ids = new Set(foundIds);
  for (const change of plateOf(run).changes) {
    if (!ids.has(change.id)) continue;
    run.found.add(`${plateIndex}:${change.id}`);
    run.lastFind = change;
    run.streak++;
  }
  run.bestStreak = run.streak;
}
