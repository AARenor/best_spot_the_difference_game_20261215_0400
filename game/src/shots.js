// The staged frames the screenshots are taken from. Each pose is played forward through the real
// rules in session.js, so a still frame shows exactly the state a player could be in.

import { settlePass, spendHint, stage } from './session.js';

/** Turn `?found=` into change ids: a number takes the first N, an array of numbers takes exactly those. */
export function idsToFound(pass, found) {
  if (typeof found === 'number' && Number.isFinite(found)) {
    return pass.changes.slice(0, Math.max(0, Math.round(found))).map((change) => change.id);
  }
  if (Array.isArray(found)) {
    const wanted = new Set(found.map(Number));
    return pass.changes.filter((change) => wanted.has(change.number)).map((change) => change.id);
  }
  return [];
}

/**
 * Pose a run for `?shot=`: `start` leaves the first pass untouched, `play` stages a pass with some
 * finds and a clock from `options.seconds` (and an optional hint), `end` clears the last pass and
 * wins. Returns the same run, ready to draw one frame at `options.at` seconds.
 */
export function poseShot(run, name, options = {}) {
  const at = Number.isFinite(options.at) ? options.at : 2.5;
  const last = run.passes.length - 1;
  const seconds = Number.isFinite(options.seconds) ? options.seconds : null;

  if (name === 'end') {
    const pass = run.passes[last];
    stage(run, last, pass.changes.map((change) => change.id));
    if (seconds !== null) run.timeLeft = seconds;
    settlePass(run, at);
    return run;
  }

  if (name === 'play') {
    const index = Math.max(0, Math.min(last, Math.round(options.pass ?? 0)));
    const pass = run.passes[index];
    stage(run, index, idsToFound(pass, options.found ?? 3));
    if (options.hint) spendHint(run, at);
    // The clock is set last, so `?seconds=` is exactly what the still frame reads.
    if (seconds !== null) run.timeLeft = seconds;
    return run;
  }
  stage(run, 0, []);
  if (seconds !== null) run.timeLeft = seconds;
  return run;
}
