// The rules of a run, and nothing about how it looks: three passes of one stall, a clock that starts
// each pass at a full field's worth and is fed by finds and drained by misses and hints, and the
// streak that rewards a clean hunt. Every function takes the run and returns what happened, so the
// same object drives the board, the sound and the caption. A staged screenshot plays these same
// functions forward, so a frozen frame can never show a state the rules could not reach.

// The numbers the game is tuned with: a pass is 42 seconds, a find buys 5, a miss costs 4, a hint
// costs 9 and a pass gives 2 hints.
export const RULES = {
  secondsPerPass: 42,
  findBonus: 5,
  missCost: 4,
  hintCost: 9,
  hintsPerPass: 2,
};

// Every field that belongs to one pass rather than to the whole run, back to how a pass begins.
// passDoneAt null is what tells the board the pass is still being hunted: it is a moment, not a flag.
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

// A fresh run sitting on the first pass with a full clock and both hints. startedAt stays 0 until the
// player's first search, which is how the board knows to show the "click to begin" banner.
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

// The pass being played right now.
export const passOf = (run) => run.passes[run.index];

// The id a find is stored under: one find belongs to one change of one pass.
export const keyOf = (run, change) => `${run.index}:${change.id}`;

// The changes of the current pass, in the order they are numbered.
export const changesOf = (run) => passOf(run).changes;

// Whether a change of the current pass has already been found.
export const isFound = (run, change) => run.found.has(keyOf(run, change));

// How many changes of the current pass have been found.
export function foundCount(run) {
  let count = 0;
  for (const change of changesOf(run)) if (run.found.has(keyOf(run, change))) count += 1;
  return count;
}

// How many changes of the current pass are still to find.
export const remaining = (run) => changesOf(run).length - foundCount(run);

// Every change of every pass, so the board can say "N of M found".
export const totalChanges = (run) => run.passes.reduce((sum, pass) => sum + pass.changes.length, 0);

// The run's finds across all three passes.
export const totalFound = (run) => run.found.size;

// Credit a find: a ring on the board, a little time back, one more in the streak. A hint that was
// pointing at this change stops pointing. The first find that clears the pass stamps the moment the
// pass-clear seal should appear, and that moment is also when the clock stops draining.
//
// One find is worth one ring, so a change already found pays nothing: two frames of a single press, or
// a probe left standing on a solved mark, cannot farm the clock by clicking the same difference twice.
export function recordFind(run, change, seconds) {
  const key = keyOf(run, change);
  if (run.found.has(key)) return { remaining: remaining(run), done: remaining(run) === 0 };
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
  const done = left === 0;
  if (done && run.passDoneAt === null) run.passDoneAt = seconds;
  return { remaining: left, done };
}

// Charge a miss: the clock loses the miss cost, the streak drops to nothing and the miss is counted
// for the line under the chips. A clock that reaches zero is reported by `tick`, which owns the loss,
// so a miss and a drained clock always end a run the same way — and a miss thrown at a run that is
// already over changes nothing at all.
export function recordMiss(run, seconds) {
  if (run.won || run.lost) return run.timeLeft;
  run.timeLeft = Math.max(0, run.timeLeft - RULES.missCost);
  run.streak = 0;
  run.misses += 1;
  run.lastMissAt = seconds;
  return run.timeLeft;
}

// Find the next change a hint should ring: the first one of this pass still unfound.
export const nextUnfound = (run) => changesOf(run).find((change) => !run.found.has(keyOf(run, change))) ?? null;

// Spend a hint: the clock pays for it, one hint leaves the pass, and the next unfound change is rung
// for a few seconds. Gives back the change it points at, or null when there is nothing left to point
// at or no hint to spend.
export function spendHint(run, seconds) {
  if (run.hintsLeft <= 0) return null;
  const change = nextUnfound(run);
  if (!change) return null;
  run.timeLeft = Math.max(0, run.timeLeft - RULES.hintCost);
  run.hintsLeft -= 1;
  run.hintsUsed += 1;
  run.hintAt = change;
  run.hintUntil = seconds + 3.6;
  return change;
}

// Let the clock run. It only drains while the pass still has changes to find, so the moment after the
// last find is free. Running dry loses the run.
export function tick(run, dt) {
  if (run.won) return 'won';
  if (run.lost) return 'lost';
  if (run.passDoneAt === null) {
    run.timeLeft = Math.max(0, run.timeLeft - Math.max(0, dt));
    if (run.timeLeft === 0) {
      run.lost = true;
      return 'lost';
    }
  }
  return 'play';
}

// Carry the run to the next pass with a fresh clock and both hints, or win the run when the last pass
// is the one just cleared. Called while a pass still has changes left it only reports that the run is
// still being played. `seconds` is the moment the old pass was cleared.
export function settlePass(run, seconds) {
  if (run.won) return 'won';
  if (run.lost || remaining(run) !== 0) return 'play';
  if (run.index === run.passes.length - 1) {
    run.won = true;
    return 'won';
  }
  run.index += 1;
  resetPass(run);
  return 'advanced';
}

// The changes the hint is still ringing, or none once its moment has passed.
export const activeHint = (run, seconds) => (run.hintAt && seconds <= run.hintUntil ? run.hintAt : null);

// Put the run on a chosen pass with a chosen set of its changes already found, the passes before it
// counted as found too, and the streak standing at the staged finds. This is how a staged frame gets
// a board in the middle of a run without inventing state the rules could not reach.
export function stage(run, index, foundIds = []) {
  const target = Math.max(0, Math.min(run.passes.length - 1, index | 0));
  run.index = target;
  run.found.clear();
  run.hintsUsed = 0;
  run.misses = 0;
  run.streak = 0;
  run.bestStreak = 0;
  run.won = false;
  run.lost = false;
  resetPass(run);
  for (let earlier = 0; earlier < target; earlier += 1) {
    for (const change of run.passes[earlier].changes) run.found.add(`${earlier}:${change.id}`);
  }
  const wanted = new Set(foundIds);
  for (const change of changesOf(run)) {
    if (!wanted.has(change.id)) continue;
    run.found.add(keyOf(run, change));
    run.lastFind = change;
    run.streak += 1;
  }
  run.bestStreak = run.streak;
  return run;
}
