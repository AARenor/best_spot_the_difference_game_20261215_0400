// The run's rules and nothing else: which field we are on, what has been found, how the clock moves,
// when a hint is allowed. No drawing lives here.
//
// One Set of 'index:id' keys is the whole ledger, so a field's tally and the run's tally are read off
// the same record and a change found in field two can never be counted against field one.

export const CLOCK = {
  perField: 38,
  findBonus: 5,
  missCost: 4,
  hintCost: 9,
  hintsPerField: 2,
};

// How long a hint keeps ringing on both prints.
const HINT_HOLD = 3.6;

function fieldState() {
  return {
    timeLeft: CLOCK.perField,
    hintsLeft: CLOCK.hintsPerField,
    hintsUsed: 0,
    hintAt: 0,
    hintUntil: 0,
    lastFind: null,
    lastFindAt: 0,
    lastMiss: null,
    lastMissAt: 0,
  };
}

function keyOf(index, id) {
  return index + ':' + id;
}

function changesOf(field) {
  if (!field) return [];
  if (Array.isArray(field.changes)) return field.changes;
  if (field.measured && Array.isArray(field.measured.changes)) return field.measured.changes;
  return [];
}

export function newSession(fields) {
  return {
    index: 0,
    fields: Array.isArray(fields) ? fields : [],
    found: new Set(),
    ...fieldState(),
    misses: 0,
    streak: 0,
    bestStreak: 0,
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
  if (!field) return 0;
  return Math.max(0, changesOf(field).length - foundCount(session));
}

export function foundCount(session) {
  const field = fieldOf(session);
  if (!field) return 0;
  let count = 0;
  for (const change of changesOf(field)) {
    if (session.found.has(keyOf(session.index, change.id))) count++;
  }
  return count;
}

export function totalChanges(session) {
  let total = 0;
  for (const field of session.fields) total += changesOf(field).length;
  return total;
}

export function totalFound(session) {
  return session.found.size;
}

export function recordFind(session, change, seconds) {
  if (!change || change.id === undefined) return { remaining: remaining(session), done: false };
  const key = keyOf(session.index, change.id);
  if (session.won || session.lost || session.found.has(key)) {
    return { remaining: remaining(session), done: false };
  }
  session.found.add(key);
  // A find pays, but the field's clock never runs past the clock it started with.
  session.timeLeft = Math.min(CLOCK.perField, session.timeLeft + CLOCK.findBonus);
  session.streak++;
  session.bestStreak = Math.max(session.bestStreak, session.streak);
  session.lastFind = change;
  session.lastFindAt = seconds;
  const left = remaining(session);
  return { remaining: left, done: left === 0 };
}

function charge(session, seconds) {
  session.timeLeft = Math.max(0, session.timeLeft - seconds);
  if (session.timeLeft === 0) session.lost = true;
  return session.timeLeft;
}

export function recordMiss(session, seconds) {
  if (session.won || session.lost) return session.timeLeft;
  session.misses++;
  session.streak = 0;
  // The point on the board is the caller's (it knows where the click landed); the session records
  // when it happened, which is all a frame needs to fade the cross out.
  session.lastMiss = { index: session.index, at: seconds };
  session.lastMissAt = seconds;
  return charge(session, CLOCK.missCost);
}

export function spendHint(session, seconds) {
  if (session.won || session.lost || session.hintsLeft <= 0) return null;
  const field = fieldOf(session);
  if (!field) return null;
  const target = changesOf(field).find((change) => !session.found.has(keyOf(session.index, change.id)));
  if (!target) return null;
  session.hintsLeft--;
  session.hintsUsed++;
  session.hintAt = seconds;
  session.hintUntil = seconds + HINT_HOLD;
  charge(session, CLOCK.hintCost);
  return target;
}

export function tick(session, dt) {
  if (session.won) return 'won';
  if (session.lost) return 'lost';
  if (!session.startedAt) return 'play';
  const step = dt > 0 ? dt : 0;
  if (!step) return 'play';
  if (charge(session, step) === 0) return 'lost';
  return 'play';
}

export function settleField(session, seconds) {
  if (session.won) return 'won';
  if (session.lost || remaining(session) !== 0) return 'play';
  session.fieldDoneAt = seconds;
  if (session.index >= session.fields.length - 1) {
    session.won = true;
    return 'won';
  }
  session.index++;
  // The next field starts with its own clock and its own two hints.
  Object.assign(session, fieldState());
  return 'advanced';
}

export function stage(session, fieldIndex, foundIds) {
  const last = Math.max(0, session.fields.length - 1);
  const index = Math.min(last, Math.max(0, Math.floor(fieldIndex) || 0));
  const wanted = new Set(Array.isArray(foundIds) ? foundIds : []);
  Object.assign(session, fieldState(), {
    index,
    misses: 0,
    streak: 0,
    bestStreak: 0,
    won: false,
    lost: false,
    fieldDoneAt: 0,
  });
  // Only the posed field is rewritten: whether the fields before it count as solved is the caller's
  // business, because a posed frame can show any field of the run.
  session.found.clear();
  const field = session.fields[index];
  for (const change of changesOf(field)) {
    if (wanted.has(change.id)) session.found.add(keyOf(index, change.id));
  }
  // `startedAt` stays the caller's: a posed field is usually a run under way, but the title card is a
  // stage with nothing found, and only the entry point knows which of the two it is showing.
  return session;
}
