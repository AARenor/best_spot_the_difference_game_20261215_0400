// The run's state and its rules: which field is up, which changes are found, what the clock holds,
// what a find pays and a miss costs, and what the hint spends. No drawing here, so the clock and the
// scoring can be read in one place.
export const CLOCK = {
  perField: 38,
  start: 38,
  findBonus: 5,
  missCost: 4,
  hintCost: 9,
  hintsPerField: 2,
};

export function newSession(fields) {
  return {
    index: 0,
    fields,
    found: new Set(),
    timeLeft: CLOCK.perField,
    hintsLeft: CLOCK.hintsPerField,
    hintsUsed: 0,
    misses: 0,
    streak: 0,
    bestStreak: 0,
    hintAt: null,
    hintUntil: 0,
    lastFind: null,
    lastFindAt: 0,
    lastMiss: null,
    lastMissAt: 0,
    spent: 0,
    won: false,
    lost: false,
    startedAt: 0,
    fieldDoneAt: 0,
  };
}

export function fieldOf(session) {
  return session.fields[session.index];
}

export function remaining(session) {
  const field = fieldOf(session);
  return field.measured.changes.filter((change) => !session.found.has(key(session, change.id))).length;
}

export function key(session, id) {
  return `${session.index}:${id}`;
}

export function foundCount(session) {
  return fieldOf(session).measured.changes.filter((change) => session.found.has(key(session, change.id))).length;
}

export function totalChanges(session) {
  return session.fields.reduce((sum, field) => sum + field.measured.changes.length, 0);
}

export function totalFound(session) {
  let n = 0;
  for (const field of session.fields) {
    for (const change of field.measured.changes) if (session.found.has(`${session.fields.indexOf(field)}:${change.id}`)) n += 1;
  }
  return n;
}

/** Marks a change found: pays the clock bonus and returns what the frame should celebrate. */
export function recordFind(session, change, seconds) {
  session.found.add(key(session, change.id));
  session.timeLeft = Math.min(CLOCK.perField, session.timeLeft + CLOCK.findBonus);
  session.streak += 1;
  session.bestStreak = Math.max(session.bestStreak, session.streak);
  session.lastFind = change;
  session.lastFindAt = seconds;
  return { remaining: remaining(session), done: remaining(session) === 0 };
}

export function recordMiss(session, seconds) {
  session.misses += 1;
  session.streak = 0;
  session.timeLeft = Math.max(0, session.timeLeft - CLOCK.missCost);
  session.lastMiss = { at: seconds };
  session.lastMissAt = seconds;
  return session.timeLeft;
}

/** Spends a hint on the change the player is furthest from, if a hint is left and time allows. */
export function spendHint(session, seconds) {
  if (session.hintsLeft <= 0) return null;
  const field = fieldOf(session);
  const open = field.measured.changes.filter((change) => !session.found.has(key(session, change.id)));
  if (open.length === 0) return null;
  session.hintsLeft -= 1;
  session.hintsUsed += 1;
  session.timeLeft = Math.max(0, session.timeLeft - CLOCK.hintCost);
  session.hintAt = open[0];
  session.hintUntil = seconds + 3.6;
  return open[0];
}

/** Steps the clock; reports whether the field ran out or the run was won. */
export function tick(session, dt) {
  if (session.won) return 'won';
  session.timeLeft = Math.max(0, session.timeLeft - dt);
  if (session.timeLeft > 0) return 'play';
  session.lost = true;
  return 'lost';
}

/** Whether the field is clear: the run moves to the next field or ends in a win. */
export function settleField(session, seconds) {
  if (remaining(session) > 0) return 'play';
  if (session.index < session.fields.length - 1) {
    session.fieldDoneAt = seconds;
    session.index += 1;
    session.timeLeft = CLOCK.perField;
    session.hintsLeft = CLOCK.hintsPerField;
    session.lastFind = null;
    session.lastMiss = null;
    session.hintAt = null;
    session.hintUntil = 0;
    return 'advanced';
  }
  session.won = true;
  session.fieldDoneAt = seconds;
  return 'won';
}

/** Puts the session on a field with some changes already found, for a staged frame. */
export function stage(session, fieldIndex, foundIds) {
  session.index = fieldIndex;
  session.found = new Set(foundIds.map((id) => `${fieldIndex}:${id}`));
  session.timeLeft = CLOCK.perField;
  session.hintsLeft = CLOCK.hintsPerField;
}
