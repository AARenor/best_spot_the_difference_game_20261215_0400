// shots.js — stages the frozen frames the screenshot tool asks for (?shot=start,
// ?shot=play, ?shot=end). Each frame is built by playing the real rules forward
// through session.js, so a staged shot and a hand-played run can never disagree.

import { RULES, newRun, stage, spendHint, settlePass, keyOf, passOf } from './session.js';

/** Read a ?found value into a list of change ids on one pass: a count means the first N, a list means exactly those. */
export function idsToFound(pass, found) {
  if (!pass) return [];
  const numbers = (change, index) => (change.number != null ? change.number : index + 1);
  let wanted = [];
  if (typeof found === 'number' && Number.isFinite(found)) {
    wanted = pass.changes.slice(0, Math.max(0, Math.floor(found))).map((change) => change.id);
  } else if (Array.isArray(found)) {
    wanted = pass.changes
      .filter((change, index) => found.includes(numbers(change, index)) || found.includes(change.id))
      .map((change) => change.id);
  } else if (typeof found === 'string' && found.trim() !== '') {
    const picks = found
      .split(',')
      .map((piece) => piece.trim())
      .filter((piece) => piece !== '');
    wanted = pass.changes
      .filter((change, index) => picks.includes(String(numbers(change, index))) || picks.includes(change.id))
      .map((change) => change.id);
  }
  return wanted;
}

/** Put the newest staged find into the run's feedback fields so the streak line reads on a frozen frame. */
function stageFeedback(run, ids) {
  const pass = passOf(run);
  if (!pass || ids.length === 0) {
    run.lastFind = null;
    run.lastFindAt = 0;
    return;
  }
  const lastId = ids[ids.length - 1];
  const change = pass.changes.find((item) => item.id === lastId) || null;
  run.lastFind = change;
  run.lastFindAt = 1;
  run.streak = ids.length;
  run.bestStreak = Math.max(run.bestStreak, ids.length);
}

/** Stage the run for one of the three shots: start untouched, play mid-pass, end with the last pass cleared. */
export function poseShot(run, name, options = {}) {
  const passes = run.passes;
  const last = passes.length - 1;
  if (name === 'end') {
    const ids = passes[last].changes.map((change) => change.id);
    stage(run, last, ids);
    stageFeedback(run, ids);
    run.timeLeft = Number.isFinite(options.seconds) ? options.seconds : 18.4;
    settlePass(run, run.timeLeft);
    run.won = true;
    run.lost = false;
    return run;
  }
  if (name === 'play') {
    const requested = Number.isFinite(options.pass) ? Math.floor(options.pass) - 1 : 0;
    const index = Math.min(Math.max(0, requested), last);
    const pass = passes[index];
    const ids = idsToFound(pass, options.found);
    stage(run, index, ids);
    stageFeedback(run, ids);
    const seconds = Number.isFinite(options.seconds) ? Math.min(Math.max(0.5, options.seconds), 999) : run.timeLeft;
    run.timeLeft = seconds;
    if (options.hint) {
      // Spend the hint for real, then put the clock back where the query asked, so a staged frame
      // shows exactly the seconds it named while the ring, the spent charge and the moment are real.
      spendHint(run, run.timeLeft);
      if (run.hintAt) run.hintUntil = seconds + 3.6;
      run.timeLeft = seconds;
    }
    run.won = false;
    run.lost = false;
    return run;
  }
  // start: the first pass, untouched
  stage(run, 0, []);
  run.timeLeft = RULES.secondsPerPass;
  run.won = false;
  run.lost = false;
  run.lastFind = null;
  run.lastFindAt = 0;
  return run;
}

/** Build a fresh staged run in one call, for a caller that has the measured passes but no run yet. */
export function stagedRun(passes, name, options = {}) {
  const run = newRun(passes);
  return poseShot(run, name, options);
}

/** The numbers a caller may print to confirm a staged frame: pass index, found count, clock. */
export function shotSummary(run) {
  const pass = passOf(run);
  return {
    index: run.index,
    found: pass ? pass.changes.filter((change) => run.found.has(keyOf(run, change))).length : 0,
    total: pass ? pass.changes.length : 0,
    clock: run.timeLeft,
    won: run.won,
    lost: run.lost,
  };
}
