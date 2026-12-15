// The frame around the two prints: the board, the big cream counter card that keeps the number it is
// hiding, the field's plate, the clock that drains, the three field dots, the chip row that fills as
// finds land, the line that names the last find, and the hint button.
//
// Everything here lives outside the two prints. main.js paints the prints after this runs, and
// nothing in this module draws inside PANELS[i].

import { BOARD, COUNTER, PLATE, CLOCK as CLOCK_BOX, CHIPS, STATUS, HINT, PANELS, PANEL } from './layout.js';
import { UI, TYPE, tracked, roundRect } from './theme.js';
import { INK, CREAM, ink, mix } from './palette.js';
import { CLOCK as RULES } from './session.js';

const TURN = Math.PI * 2;
const CARD_R = 12;
const BORDER = 5;
const LOW_TIME = 12;

// The changes of a field, whether the field carries them bare or inside its measured plate set.
function changesOf(field) {
  if (!field) return [];
  if (Array.isArray(field.changes)) return field.changes;
  if (field.measured && Array.isArray(field.measured.changes)) return field.measured.changes;
  return [];
}

function fieldOf(session) {
  const index = session.index || 0;
  return (session.fields && session.fields[index]) || null;
}

// The ids of the current field's changes that have been found, taken off the run's one Set.
function foundIds(session) {
  const index = session.index || 0;
  const ids = new Set();
  if (!session.found) return ids;
  const prefix = index + ':';
  for (const key of session.found) {
    if (typeof key === 'string' && key.startsWith(prefix)) ids.add(key.slice(prefix.length));
    else if (typeof key === 'number') ids.add(key);
  }
  return ids;
}

function lastFind(session, changes) {
  const found = session.lastFind;
  if (found === null || found === undefined || found === '') return null;
  if (typeof found === 'object') return found;
  const change = changes.find((c) => c.id === found);
  return change || { id: String(found), label: String(found), number: 0 };
}

function totalChanges(session) {
  let total = 0;
  for (const field of session.fields || []) {
    if (field && field.changes) total += field.changes.length;
    else if (field && field.measured && field.measured.changes) total += field.measured.changes.length;
  }
  return total;
}

function card(ctx, box, fill, radius, stroke) {
  roundRect(ctx, box.x, box.y, box.w, box.h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}

function label(ctx, text, x, y, size, colour, align, spacing) {
  ctx.textBaseline = 'middle';
  return tracked(ctx, text, x, y, {
    size: size === undefined ? 10.5 : size,
    spacing: spacing === undefined ? 1.7 : spacing,
    weight: 700,
    colour,
    align: align || 'left',
  });
}

// The big cream card: the number still hidden at 42 px, "CHANGES LEFT", "N OF M FOUND" in coral.
// It turns green with ink text the moment nothing is left.
function drawCounter(ctx, session) {
  const changes = changesOf(fieldOf(session));
  const found = foundIds(session);
  const left = Math.max(0, changes.length - found.size);
  const clear = left === 0 && changes.length > 0;

  card(ctx, COUNTER, clear ? UI.green : CREAM, CARD_R, clear ? ink(0.22) : ink(0.16));

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 42px ' + TYPE.display;
  ctx.fillStyle = clear ? INK : UI.coral;
  ctx.fillText(String(left), COUNTER.x + 40, COUNTER.y + COUNTER.h / 2 + 1);
  ctx.restore();

  label(ctx, 'CHANGES LEFT', COUNTER.x + 78, COUNTER.y + 21, 11, clear ? INK : ink(0.62), 'left', 1.9);
  label(
    ctx,
    found.size + ' OF ' + changes.length + ' FOUND',
    COUNTER.x + 78,
    COUNTER.y + 40,
    11,
    clear ? INK : UI.coral,
    'left',
    1.9,
  );
}

// The field's title at 26 px and its kicker in gold.
function drawPlate(ctx, session, view) {
  const field = fieldOf(session);
  const title = (view && view.title) || (field && field.title) || 'BALLOON RALLY';
  const kicker = (view && view.kicker) || (field && field.kicker) || 'THREE FIELDS PRINTED TWICE';

  card(ctx, PLATE, CREAM, CARD_R, ink(0.16));
  label(ctx, title, PLATE.x + PLATE.w / 2, PLATE.y + 25, 26, INK, 'center', 1.2);
  label(ctx, kicker, PLATE.x + PLATE.w / 2, PLATE.y + 46, 10.5, mix(UI.gold, INK, 0.3), 'center', 2.1);
}

// The clock: a ring that drains as the field's seconds go, coral and pulsing under twelve, the whole
// seconds inside it, and the two rules that move the clock underneath.
function drawClock(ctx, session, seconds) {
  const perField = RULES.perField;
  const timeLeft = Math.max(
    0,
    Math.min(perField, typeof session.timeLeft === 'number' ? session.timeLeft : perField),
  );
  const whole = Math.max(0, Math.ceil(timeLeft - 1e-6));
  const critical = timeLeft <= LOW_TIME;
  const pulse = critical ? 0.5 + 0.5 * Math.sin(seconds * 6.2) : 0;

  card(ctx, CLOCK_BOX, CREAM, CARD_R, ink(0.16));

  const r = 21;
  const cx = CLOCK_BOX.x + 34;
  const cy = CLOCK_BOX.y + CLOCK_BOX.h / 2;
  ctx.save();
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.strokeStyle = ink(0.12);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TURN);
  ctx.stroke();

  const sweep = (timeLeft / perField) * TURN;
  if (sweep > 0.001) {
    ctx.strokeStyle = critical ? mix(UI.coral, UI.gold, 0.28 + 0.32 * pulse) : UI.gold;
    ctx.globalAlpha = critical ? 0.7 + 0.3 * pulse : 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + sweep);
    ctx.stroke();
    if (critical) {
      ctx.globalAlpha = 0.25 + 0.25 * pulse;
      ctx.lineWidth = 2;
      ctx.strokeStyle = UI.coral;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 8, 0, TURN);
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = critical ? UI.coral : INK;
  ctx.font = '700 18px ' + TYPE.display;
  ctx.fillText(String(whole), cx, cy + 1);
  ctx.restore();

  const tx = CLOCK_BOX.x + 68;
  label(ctx, 'TIME IN THE FIELD', tx, CLOCK_BOX.y + 22, 10.5, ink(0.55), 'left', 1.7);
  label(
    ctx,
    '+' + RULES.findBonus + 's a find · -' + RULES.missCost + 's a miss',
    tx,
    CLOCK_BOX.y + 44,
    9.5,
    ink(0.45),
    'left',
    1.2,
  );
}

// Three field dots, one per field of the run, in the strip between the header plate and the two
// prints, clear of both prints and of the two caption pills.
function drawFieldDots(ctx, session, view) {
  const fields = session.fields || [];
  const count = fields.length || 3;
  const y = 78.5;
  const gap = 12;
  const centre = (PANELS[0].x + PANEL.w + PANELS[1].x) / 2;
  const startX = centre - ((count - 1) * gap) / 2;
  const index = session.index || 0;
  const clock = (view && view.seconds) || 0;

  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = startX + i * gap;
    const done = i < index || (session.won && i === index);
    const live = i === index && !session.won && !session.lost;
    const pulse = live ? 0.5 + 0.5 * Math.sin(clock * 4) : 0;

    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(x, y, live ? 3.1 + 0.5 * pulse : done ? 2.6 : 2.3, 0, TURN);
    if (live) ctx.fillStyle = UI.gold;
    else if (done) ctx.fillStyle = UI.green;
    else ctx.fillStyle = ink(0.24);
    ctx.fill();
  }
  ctx.restore();
}

// One 40x30 chip per change of the field, numbered, filled coral once that change is found.
function drawChips(ctx, session) {
  const changes = changesOf(fieldOf(session));
  const found = foundIds(session);
  const w = 40;
  const h = 30;
  const gap = 8;

  ctx.save();
  for (let i = 0; i < changes.length; i++) {
    const change = changes[i];
    const isFound = found.has(change.id);
    const x = CHIPS.x + i * (w + gap);
    const y = CHIPS.y;
    if (x + w > CHIPS.x + CHIPS.w) break;

    roundRect(ctx, x, y, w, h, 8);
    ctx.fillStyle = isFound ? UI.coral : CREAM;
    ctx.fill();
    ctx.strokeStyle = isFound ? mix(UI.coral, INK, 0.22) : ink(0.2);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 15px ' + TYPE.display;
    ctx.fillStyle = isFound ? CREAM : ink(0.72);
    ctx.fillText(String(change.number || i + 1), x + w / 2, y + h / 2 + 0.5);
  }
  ctx.restore();
}

const PLAIN_LINE = 'TWO PRINTS OF ONE FIELD · CLICK A CHANGE ON EITHER PRINT';

// The status line: the last find as "3. A LANTERN WENT OUT · +5s · STREAK 3", else the misses, else
// the standing instruction, which names the print the pointer is on when it is on one.
function statusText(session, view) {
  const changes = changesOf(fieldOf(session));
  const found = lastFind(session, changes);
  const findAt = typeof session.lastFindAt === 'number' ? session.lastFindAt : -1;
  const missAt = typeof session.lastMissAt === 'number' ? session.lastMissAt : -1;

  if (found && findAt >= missAt) {
    const parts = [];
    parts.push((found.number ? found.number + '. ' : '') + String(found.label || '').toUpperCase());
    parts.push('+' + RULES.findBonus + 's');
    const streak = session.streak || 0;
    if (streak > 1) parts.push('STREAK ' + streak);
    return parts.join(' · ');
  }
  const misses = session.misses || 0;
  if (misses > 0) {
    return 'MISS ' + misses + ' · -' + RULES.missCost + 's · NO CHANGE THERE, LOOK AGAIN';
  }
  if (view && view.pointing && view.pointing.print >= 0) {
    return 'PRINT ' + (view.pointing.print === 0 ? 'ONE' : 'TWO') + ' · ' + PLAIN_LINE;
  }
  return PLAIN_LINE;
}

function drawStatus(ctx, session, view) {
  ctx.save();
  roundRect(ctx, STATUS.x, STATUS.y, STATUS.w, STATUS.h, 10);
  ctx.fillStyle = 'rgba(253,246,230,0.06)';
  ctx.fill();
  ctx.strokeStyle = ink(0.16);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
  label(ctx, statusText(session, view), STATUS.x + 14, STATUS.y + STATUS.h / 2, 11, '#efe4cf', 'left', 1.6);
}

// The hint button: gold while a hint is there to spend, its key and count, what it costs, and the
// three other keys that matter.
function drawHintButton(ctx, session, view, seconds) {
  const hintsLeft = typeof session.hintsLeft === 'number' ? session.hintsLeft : 0;
  const changes = changesOf(fieldOf(session));
  const left = changes.length - foundIds(session).size;
  const armed = hintsLeft > 0 && left > 0 && !session.won && !session.lost && session.startedAt !== 0;
  const glow = armed ? 0.5 + 0.5 * Math.sin(seconds * 3.4) : 0;

  ctx.save();
  roundRect(ctx, HINT.x, HINT.y, HINT.w, HINT.h, CARD_R);
  ctx.fillStyle = armed ? UI.gold : 'rgba(253,246,230,0.08)';
  ctx.fill();
  ctx.strokeStyle = armed ? mix(UI.gold, INK, 0.2) : ink(0.2);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (armed) {
    ctx.globalAlpha = 0.3 + 0.3 * glow;
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 2;
    roundRect(ctx, HINT.x + 3.5, HINT.y + 3.5, HINT.w - 7, HINT.h - 7, 10);
    ctx.stroke();
  }
  ctx.restore();

  const strong = armed ? INK : '#efe4cf';
  const soft = armed ? ink(0.6) : ink(0.62);

  label(ctx, 'HINT', HINT.x + 16, HINT.y + 25, 17, strong, 'left', 2.2);
  label(ctx, '[H] ' + hintsLeft, HINT.x + HINT.w - 16, HINT.y + 25, 14, armed ? UI.coral : '#efe4cf', 'right', 1.8);
  label(
    ctx,
    'costs ' + RULES.hintCost + 's · shows one change',
    HINT.x + 16,
    HINT.y + 47,
    10,
    soft,
    'left',
    1.3,
  );
  const keys = view && view.muted ? 'M unmutes · R restarts · arrows walk' : 'M mutes · R restarts · arrows walk';
  label(ctx, keys, HINT.x + 16, HINT.y + 66, 8.5, armed ? ink(0.5) : ink(0.55), 'left', 0.6);
}

// A cream strip BORDER px outside each print; the print itself stays untouched.
function drawBorders(ctx) {
  ctx.save();
  ctx.fillStyle = CREAM;
  for (const panel of PANELS) {
    const x = panel.x - BORDER;
    const y = panel.y - BORDER;
    const w = PANEL.w + BORDER * 2;
    const h = PANEL.h + BORDER * 2;
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.rect(panel.x, panel.y, PANEL.w, PANEL.h);
    ctx.fill('evenodd');
  }
  ctx.restore();
}

// A ribbon across the two footer rows: the title card, the win, and the field gone dark.
function drawRibbon(ctx, colour, textColor, title, sub) {
  const box = { x: CHIPS.x, y: CHIPS.y, w: CHIPS.w, h: STATUS.y + STATUS.h - CHIPS.y };
  ctx.save();
  roundRect(ctx, box.x, box.y, box.w, box.h, 14);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.strokeStyle = ink(0.22);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  label(ctx, title, box.x + box.w / 2, box.y + 27, 22, textColor, 'center', 2.4);
  label(ctx, sub, box.x + box.w / 2, box.y + 52, 10.5, textColor, 'center', 1.5);
}

export function drawHud(ctx, session, view, seconds) {
  const clock = typeof seconds === 'number' ? seconds : 0;
  const shown = view && typeof view.seconds === 'number' ? view : { seconds: clock, pointing: null };

  ctx.save();
  ctx.globalAlpha = 1;
  ctx.fillStyle = UI.board;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  ctx.restore();

  drawBorders(ctx);
  drawCounter(ctx, session);
  drawPlate(ctx, session, shown);
  drawClock(ctx, session, clock);
  drawFieldDots(ctx, session, shown);

  if (session.lost) {
    drawRibbon(
      ctx,
      UI.coral,
      CREAM,
      'THE FIELD WENT DARK',
      'MISSES ' + (session.misses || 0) + ' · PRESS SPACE TO PRINT IT AGAIN',
    );
    drawHintButton(ctx, session, shown, clock);
    return;
  }

  if (session.startedAt === 0 || session.startedAt === undefined || session.startedAt === null) {
    drawRibbon(ctx, UI.gold, INK, 'BALLOON RALLY', 'THREE FIELDS · 5, 7 AND 9 CHANGES · PRESS SPACE TO START');
    drawHintButton(ctx, session, shown, clock);
    return;
  }

  if (session.won) {
    drawRibbon(
      ctx,
      UI.gold,
      INK,
      'ALL ' + totalChanges(session) + ' CHANGES FOUND',
      'BEST STREAK ' +
        (session.bestStreak || 0) +
        ' · ' +
        (session.misses || 0) +
        ' MISSES · SPACE PRINTS ANOTHER RALLY',
    );
    drawHintButton(ctx, session, shown, clock);
    return;
  }

  drawChips(ctx, session);
  drawStatus(ctx, session, shown);
  drawHintButton(ctx, session, shown, clock);
}

export function hitHint(x, y) {
  return x >= HINT.x && x <= HINT.x + HINT.w && y >= HINT.y && y <= HINT.y + HINT.h;
}
