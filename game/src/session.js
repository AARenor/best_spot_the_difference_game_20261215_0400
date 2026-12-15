export const CLOCK = { perField: 38, findBonus: 5, missCost: 4, hintCost: 9, hintsPerField: 2 };

function resetField(run) {
  run.timeLeft = CLOCK.perField;
  run.hintsLeft = CLOCK.hintsPerField;
  run.hintAt = null;
  run.hintUntil = 0;
  run.lastFind = null;
  run.lastFindAt = 0;
  run.lastMiss = null;
  run.lastMissAt = 0;
  run.fieldDoneAt = null;
}

export function newSession(fields) {
  const run = {
    index: 0, fields, found: new Set(), hintsUsed: 0, misses: 0,
    streak: 0, bestStreak: 0, won: false, lost: false, startedAt: 0,
  };
  resetField(run);
  return run;
}

export function fieldOf(run) {
  return run.fields[run.index];
}

export function foundCount(run) {
  let count = 0;
  for (const change of fieldOf(run).changes) {
    if (run.found.has(`${run.index}:${change.id}`)) count++;
  }
  return count;
}

export function remaining(run) {
  return fieldOf(run).changes.length - foundCount(run);
}

export function totalChanges(run) {
  return run.fields.reduce((sum, field) => sum + field.changes.length, 0);
}

export function totalFound(run) {
  return run.found.size;
}

export function recordFind(run, change, seconds) {
  const key = `${run.index}:${change.id}`;
  if (!run.won && !run.lost && run.timeLeft > 0 && !run.found.has(key)) {
    run.found.add(key);
    run.timeLeft = Math.min(CLOCK.perField, run.timeLeft + CLOCK.findBonus);
    run.streak++;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    run.lastFind = change;
    run.lastFindAt = seconds;
    if (run.hintAt?.id === change.id) {
      run.hintAt = null;
      run.hintUntil = 0;
    }
    const left = remaining(run);
    if (left === 0) run.fieldDoneAt = seconds;
    return { remaining: left, done: left === 0 };
  }
  const left = remaining(run);
  return { remaining: left, done: left === 0 };
}

export function recordMiss(run, seconds) {
  if (run.won || run.lost || run.fieldDoneAt !== null || run.timeLeft <= 0) return run.timeLeft;
  run.timeLeft = Math.max(0, run.timeLeft - CLOCK.missCost);
  run.streak = 0;
  run.lastMiss = ++run.misses;
  run.lastMissAt = seconds;
  return run.timeLeft;
}

export function spendHint(run, seconds) {
  if (run.won || run.lost || run.hintsLeft === 0 || run.timeLeft <= 0) return null;
  const change = fieldOf(run).changes.find(({ id }) => !run.found.has(`${run.index}:${id}`));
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
  if (run.fieldDoneAt === null) run.timeLeft = Math.max(0, run.timeLeft - Math.max(0, dt));
  if (run.timeLeft === 0) {
    run.lost = true;
    return 'lost';
  }
  return 'play';
}

export function settleField(run, seconds) {
  if (run.won) return 'won';
  if (run.lost || remaining(run) !== 0) return 'play';
  if (run.index === run.fields.length - 1) {
    run.fieldDoneAt ??= seconds;
    run.won = true;
    return 'won';
  }
  run.index++;
  resetField(run);
  return 'advanced';
}

export function stage(run, fieldIndex, foundIds) {
  run.index = fieldIndex;
  run.found.clear();
  run.hintsUsed = run.misses = run.streak = run.bestStreak = 0;
  run.won = run.lost = false;
  resetField(run);
  for (let index = 0; index < fieldIndex; index++) {
    for (const { id } of run.fields[index].changes) run.found.add(`${index}:${id}`);
  }
  const ids = new Set(foundIds);
  for (const change of fieldOf(run).changes) {
    if (!ids.has(change.id)) continue;
    run.found.add(`${fieldIndex}:${change.id}`);
    run.lastFind = change;
    run.streak++;
  }
  run.bestStreak = run.streak;
}
