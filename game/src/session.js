// The run's rules and nothing else: which field we are on, what has been
// found, how the clock moves, when a hint is allowed. No drawing lives here.

export const CLOCK = {
  perField: 38,
  findBonus: 5,
  missCost: 4,
  hintCost: 9,
  hintsPerField: 2,
};

const HINT_HOLD = 3.6; // seconds a hint keeps ringing

function changesOf(session) {
  const field = fieldOf(session);
  if (!field) return [];
  // The measured list is the same changes with their boxes, centroids and numbers attached, which is
  // what a ring, a pop or a hint needs to draw; the raw list is only a fallback for a bare field.
  if (field.measured && Array.isArray(field.measured.changes)) return field.measured.changes;
  if (Array.isArray(field.changes)) return field.changes;
  return [];
}

function keyOf(session, id) {
  return session.index + ':' + id;
}

function isFound(session, change) {
  return session.found.has(keyOf(session, change.id));
}

function idOf(entry) {
  if (entry === null || entry === undefined) return null;
  if (typeof entry === 'object') return entry.id === undefined ? null : entry.id;
  return entry;
}

// Ids, 1-based change numbers, or whole change objects are all accepted.
function resolveKey(session, entry) {
  const list = changesOf(session);
  if (typeof entry === 'number') {
    const change = list[entry - 1];
    return change ? keyOf(session, change.id) : null;
  }
  const id = idOf(entry);
  if (id === null) return null;
  return keyOf(session, id);
}

function countFound(session, index) {
  const prefix = index + ':';
  let count = 0;
  session.found.forEach((key) => {
    if (key.indexOf(prefix) === 0) count += 1;
  });
  return count;
}

export function newSession(fields) {
  const list = Array.isArray(fields) ? fields : [];
  return {
    index: 0,
    fields: list,
    found: new Set(),
    timeLeft: CLOCK.perField,
    hintsLeft: CLOCK.hintsPerField,
    hintsUsed: 0,
    misses: 0,
    streak: 0,
    bestStreak: 0,
    hintAt: 0,
    hintUntil: 0,
    lastFind: null,
    lastFindAt: 0,
    lastMiss: null,
    lastMissAt: 0,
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
  return Math.max(0, changesOf(session).length - countFound(session, session.index));
}

export function foundCount(session) {
  return countFound(session, session.index);
}

export function totalChanges(session) {
  let total = 0;
  for (let i = 0; i < session.fields.length; i++) {
    const field = session.fields[i];
    if (Array.isArray(field.changes)) total += field.changes.length;
    else if (field.measured && Array.isArray(field.measured.changes)) total += field.measured.changes.length;
  }
  return total;
}

export function totalFound(session) {
  return session.found.size;
}

export function recordFind(session, change, seconds) {
  if (!change || change.id === undefined) return { remaining: remaining(session), done: false };
  const key = keyOf(session, change.id);
  if (session.found.has(key)) return { remaining: remaining(session), done: false };
  session.found.add(key);
  session.timeLeft = Math.min(CLOCK.perField, session.timeLeft + CLOCK.findBonus);
  session.streak += 1;
  if (session.streak > session.bestStreak) session.bestStreak = session.streak;
  session.lastFind = change;
  session.lastFindAt = seconds;
  const left = remaining(session);
  return { remaining: left, done: left === 0 };
}

export function recordMiss(session, seconds) {
  session.timeLeft = Math.max(0, session.timeLeft - CLOCK.missCost);
  session.misses += 1;
  session.streak = 0;
  // The point itself is the caller's (it knows where the click landed); the session records when,
  // and keeps the record so the frame can tell a fresh miss from a stale one.
  session.lastMiss = { index: session.index, at: seconds };
  session.lastMissAt = seconds;
  return session.timeLeft;
}

export function spendHint(session, seconds) {
  if (session.hintsLeft <= 0) return null;
  const list = changesOf(session);
  const target = list.find((change) => !isFound(session, change));
  if (!target) return null;
  session.hintsLeft -= 1;
  session.hintsUsed += 1;
  session.timeLeft = Math.max(0, session.timeLeft - CLOCK.hintCost);
  session.hintAt = target; // the change now ringing on both prints
  session.hintUntil = seconds + HINT_HOLD;
  return target;
}

export function tick(session, dt) {
  if (session.won) return 'won';
  if (session.lost) return 'lost';
  if (!session.startedAt) return 'play';
  session.timeLeft -= dt;
  if (session.timeLeft <= 0) {
    session.timeLeft = 0;
    session.lost = true;
    return 'lost';
  }
  return 'play';
}

export function settleField(session, seconds) {
  if (session.won) return 'won';
  if (remaining(session) > 0) return 'play';
  session.fieldDoneAt = seconds;
  if (session.index >= session.fields.length - 1) {
    session.won = true;
    return 'won';
  }
  session.index += 1;
  session.timeLeft = CLOCK.perField;
  session.hintsLeft = CLOCK.hintsPerField;
  session.hintsUsed = 0;
  session.hintAt = 0;
  session.hintUntil = 0;
  session.fieldDoneAt = 0;
  session.lastFind = null;
  session.lastMiss = null;
  return 'advanced';
}

export function stage(session, fieldIndex, foundIds) {
  const count = session.fields.length;
  const index = Math.max(0, Math.min(count - 1, Math.floor(fieldIndex) || 0));
  session.index = index;
  session.found = new Set();
  session.timeLeft = CLOCK.perField;
  session.hintsLeft = CLOCK.hintsPerField;
  session.hintsUsed = 0;
  session.misses = 0;
  session.streak = 0;
  session.bestStreak = 0;
  session.hintAt = 0;
  session.hintUntil = 0;
  session.lastFind = null;
  session.lastFindAt = 0;
  session.lastMiss = null;
  session.lastMissAt = 0;
  session.won = false;
  session.lost = false;
  session.fieldDoneAt = 0;
  const wanted = Array.isArray(foundIds) ? foundIds : [];
  for (let i = 0; i < wanted.length; i++) {
    const key = resolveKey(session, wanted[i]);
    if (key !== null) session.found.add(key);
  }
  return session;
}
