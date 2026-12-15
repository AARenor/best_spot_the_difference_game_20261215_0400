// The frame around the two prints: the board, the counter card that keeps the number it is hiding,
// the field plate, the clock that drains, the chip row that fills as finds land, the line that names
// the last find, and the hint button. Everything here lives outside the two prints — the prints are
// painted by main.js after this runs, and nothing in this module reaches inside them.

import { BOARD, COUNTER, PLATE, CLOCK as CLOCK_BOX, CHIPS, STATUS, HINT, PANELS, PANEL } from './layout.js';
import { UI, TYPE, tracked, roundRect } from './theme.js';
import { INK, CREAM, PAPER, ink } from './palette.js';
import {
  CLOCK as RULES,
  remaining,
  foundCount,
  totalChanges,
  totalFound,
  fieldOf,
} from './session.js';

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

function isFound(session, change) {
  return session.found.has(session.index + ':' + change.id);
}

// Paints the whole frame: background, header (counter, plate, clock), footer (chips or ribbon, the
// status line, the hint button) and the cream border outside each print.
export function drawHud(ctx, session, view, seconds) {
  ctx.save();
  ctx.fillStyle = UI.board;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  drawFloor(ctx);

  const field = fieldOf(session);
  drawCounter(ctx, session);
  drawPlate(ctx, field);
  drawClock(ctx, session, seconds);

  const playing = !session.won && !session.lost && session.startedAt !== 0;
  if (playing) {
    drawChips(ctx, session, field);
    drawFieldDots(ctx, session, field);
    drawStatus(ctx, session);
    drawHintButton(ctx, session, seconds);
  } else {
    drawRibbon(ctx, session, field, seconds);
  }

  for (let print = 0; print < PANELS.length; print++) drawPrintBorder(ctx, print, view);
  ctx.restore();
}

// A quiet wash under the header so the cream cards lift off the board.
function drawFloor(ctx) {
  const glow = ctx.createLinearGradient(0, 0, 0, 84);
  glow.addColorStop(0, 'rgba(253, 246, 230, 0.05)');
  glow.addColorStop(1, 'rgba(253, 246, 230, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, BOARD.w, 84);
}

// The counter: the number of changes still hidden, at the largest size on the board, on a cream card
// that turns green the moment nothing is left.
function drawCounter(ctx, session) {
  const left = remaining(session);
  const found = foundCount(session);
  const total = changesOf(fieldOf(session)).length;
  const clear = left === 0;

  cardBox(ctx, COUNTER.x, COUNTER.y, COUNTER.w, COUNTER.h, { fill: clear ? UI.green : CREAM });

  ctx.save();
  ctx.fillStyle = INK;
  ctx.font = '700 42px ' + TYPE.display;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const digits = String(left);
  const numberW = ctx.measureText(digits).width;
  ctx.fillText(digits, COUNTER.x + 16, COUNTER.y + COUNTER.h / 2 + 2);

  const labelX = COUNTER.x + 16 + Math.max(numberW, 34) + 14;
  tracked(ctx, 'CHANGES LEFT', labelX, COUNTER.y + 21, {
    size: 13,
    spacing: 1.5,
    colour: INK,
  });
  tracked(ctx, found + ' OF ' + total + ' FOUND', labelX, COUNTER.y + 42, {
    size: 13,
    spacing: 1.1,
    colour: clear ? INK : UI.coral,
  });
  ctx.restore();
}

// Which field of the run this is: its title big, its kicker in gold under it.
function drawPlate(ctx, field) {
  const mid = PLATE.x + PLATE.w / 2;
  ctx.save();
  roundRect(ctx, PLATE.x, PLATE.y, PLATE.w, PLATE.h, CARD_R);
  ctx.fillStyle = 'rgba(253, 246, 230, 0.07)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(253, 246, 230, 0.14)';
  ctx.stroke();

  ctx.fillStyle = PAPER;
  ctx.font = '700 26px ' + TYPE.display;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(field ? field.title : '', mid, PLATE.y + 25);
  tracked(ctx, field ? field.kicker : '', mid, PLATE.y + 49, {
    size: 10.5,
    spacing: 1.8,
    colour: UI.gold,
    align: 'center',
  });
  ctx.restore();
}

// The clock: a ring that drains as the seconds go, the whole seconds inside it, and the two rules
// that move it, spelled out beside the ring.
function drawClock(ctx, session, seconds) {
  const cx = CLOCK_BOX.x + 34;
  const cy = CLOCK_BOX.y + CLOCK_BOX.h / 2;
  const r = 24;
  const share = Math.max(0, Math.min(1, session.timeLeft / RULES.perField));
  const low = session.timeLeft <= LOW_TIME && !session.won && !session.lost;
  const pulse = low ? 0.5 + 0.5 * Math.sin(seconds * 9) : 0;

  cardBox(ctx, CLOCK_BOX.x, CLOCK_BOX.y, CLOCK_BOX.w, CLOCK_BOX.h, { fill: 'rgba(253, 246, 230, 0.07)' });

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(253, 246, 230, 0.16)';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TURN);
  ctx.stroke();

  if (share > 0) {
    ctx.strokeStyle = low ? UI.coral : UI.gold;
    ctx.globalAlpha = low ? 0.72 + 0.28 * pulse : 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TURN * share);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  ctx.fillStyle = low ? UI.coral : PAPER;
  ctx.font = '700 19px ' + TYPE.display;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(Math.ceil(session.timeLeft)), cx, cy + 1);
  ctx.restore();

  const tx = CLOCK_BOX.x + 72;
  tracked(ctx, low ? 'TIME IS SHORT' : 'TIME IN THE FIELD', tx, CLOCK_BOX.y + 18, {
    size: 10,
    spacing: 1.5,
    colour: low ? UI.coral : 'rgba(253, 246, 230, 0.6)',
  });

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PAPER;
  ctx.font = '700 13px ' + TYPE.display;
  ctx.fillText('+' + RULES.findBonus + 's a find', tx, CLOCK_BOX.y + 35);
  ctx.fillStyle = 'rgba(253, 246, 230, 0.62)';
  ctx.font = '700 12px ' + TYPE.display;
  ctx.fillText('-' + RULES.missCost + 's a miss', tx, CLOCK_BOX.y + 51);
  ctx.restore();
}

// One 40x30 chip per change of the field, numbered, filled coral once that change is found.
function drawChips(ctx, session, field) {
  const changes = changesOf(field);
  const chipW = 40;
  const gap = 6;
  let x = CHIPS.x;

  for (let i = 0; i < changes.length; i++) {
    const change = changes[i];
    const hit = isFound(session, change);
    ctx.save();
    roundRect(ctx, x, CHIPS.y, chipW, 30, 8);
    ctx.fillStyle = hit ? UI.coral : 'rgba(253, 246, 230, 0.09)';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = hit ? UI.coral : 'rgba(253, 246, 230, 0.26)';
    ctx.stroke();
    ctx.fillStyle = hit ? CREAM : 'rgba(253, 246, 230, 0.55)';
    ctx.font = '700 15px ' + TYPE.display;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const number = change.number === undefined ? i + 1 : change.number;
    ctx.fillText(String(number), x + chipW / 2, CHIPS.y + 16);
    ctx.restore();
    x += chipW + gap;
  }
}

// Three progress dots for the three fields, with the run's running total, all kept inside the chip
// strip's right end so nothing reaches under the prints.
function drawFieldDots(ctx, session, field) {
  const count = session.fields.length;
  const dotW = 16;
  const gap = 8;
  const changes = changesOf(field);
  const chipsEnd = CHIPS.x + changes.length * 46 - (changes.length > 0 ? 6 : 0);
  const startX = Math.max(chipsEnd + 34, CHIPS.x + 452);
  const y = CHIPS.y + 12;
  const run = totalFound(session) + ' OF ' + totalChanges(session) + ' FOUND';
  const which = 'FIELD ' + (session.index + 1) + '/' + count;

  ctx.save();
  for (let i = 0; i < count; i++) {
    const done = session.won || i < session.index;
    const on = i === session.index;
    roundRect(ctx, startX + i * (dotW + gap), y, dotW, 7, 3.5);
    ctx.fillStyle = done ? UI.green : on ? UI.coral : 'rgba(253, 246, 230, 0.22)';
    ctx.fill();
  }

  const textX = startX + count * (dotW + gap) + 6;
  const whichW = tracked(ctx, which, textX, y + 4, {
    size: 10.5,
    spacing: 1.5,
    colour: 'rgba(253, 246, 230, 0.5)',
  });
  tracked(ctx, run, textX + whichW + 12, y + 4, {
    size: 10.5,
    spacing: 1.5,
    colour: 'rgba(253, 246, 230, 0.34)',
  });
  ctx.restore();
}

// The last find named, or the misses, or what to do on the very first frame of a hunt.
function statusOf(session) {
  if (session.lastFind) {
    const find = session.lastFind;
    return find.number + '. ' + String(find.label).toUpperCase() + ' · +' + RULES.findBonus + 's · STREAK ' +
      session.streak;
  }
  if (session.misses > 0) {
    return session.misses + (session.misses === 1 ? ' MISS' : ' MISSES') + ' · NOTHING CHANGED THERE · -' +
      RULES.missCost + 's';
  }
  return 'TWO PRINTS OF ONE FIELD · CLICK A CHANGE ON EITHER PRINT';
}

function drawStatus(ctx, session) {
  const quiet = !session.lastFind && session.misses === 0;
  tracked(ctx, statusOf(session), STATUS.x, STATUS.y + 13, {
    size: 12,
    spacing: 1.1,
    colour: quiet ? 'rgba(253, 246, 230, 0.5)' : PAPER,
  });

  if (session.misses > 0 && session.lastFind) {
    tracked(ctx, session.misses + (session.misses === 1 ? ' MISS' : ' MISSES'), STATUS.x, STATUS.y + 29, {
      size: 10,
      spacing: 1.6,
      colour: 'rgba(253, 246, 230, 0.34)',
    });
  }

  // One right-hand note, so the two never fight for the same corner: the missing hints win.
  let note = '';
  if (session.hintsLeft === 0) note = 'NO HINTS LEFT';
  else if (session.bestStreak > 1 && session.streak !== session.bestStreak) note = 'BEST STREAK ' + session.bestStreak;
  if (note) {
    tracked(ctx, note, STATUS.x + STATUS.w, STATUS.y + 13, {
      size: 10,
      spacing: 1.6,
      colour: 'rgba(253, 246, 230, 0.34)',
      align: 'right',
    });
  }
}

// The hint button: gold while a hint is left, with the key, the cost and the other keys on it.
function drawHintButton(ctx, session, seconds) {
  const armed = session.hintsLeft > 0 && session.timeLeft > 0;
  const x = HINT.x;
  const y = HINT.y;
  const w = HINT.w;
  const h = HINT.h;
  const beat = armed ? 0.5 + 0.5 * Math.sin(seconds * 2.6) : 0;
  const front = armed ? INK : 'rgba(253, 246, 230, 0.36)';

  ctx.save();
  roundRect(ctx, x, y, w, h, CARD_R);
  ctx.fillStyle = armed ? UI.gold : 'rgba(253, 246, 230, 0.07)';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = armed ? 'rgba(255, 201, 60, ' + (0.55 + 0.45 * beat) + ')' : 'rgba(253, 246, 230, 0.16)';
  ctx.stroke();

  tracked(ctx, 'HINT', x + 16, y + 24, { size: 15, spacing: 2.6, colour: front });

  ctx.font = '700 19px ' + TYPE.display;
  ctx.fillStyle = front;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText('[H] ' + session.hintsLeft, x + w - 16, y + 24);

  ctx.textAlign = 'left';
  ctx.fillStyle = armed ? ink(0.72) : 'rgba(253, 246, 230, 0.42)';
  ctx.font = '700 11.5px ' + TYPE.display;
  ctx.fillText('costs ' + RULES.hintCost + 's · shows one change', x + 16, y + 47);

  ctx.fillStyle = armed ? ink(0.58) : 'rgba(253, 246, 230, 0.3)';
  ctx.font = '700 10.5px ' + TYPE.display;
  ctx.fillText('M mutes · R restarts · arrows walk', x + 16, y + 66);
  ctx.restore();
}

// The end states, and the title, take the whole footer: a ribbon where the chips would be.
function drawRibbon(ctx, session, field, seconds) {
  let title;
  let fill;
  let sub;
  let note;

  if (session.won) {
    title = 'ALL ' + totalChanges(session) + ' CHANGES FOUND';
    fill = UI.gold;
    sub = totalFound(session) + ' OF ' + totalChanges(session) + ' CHANGES · BEST STREAK ' + session.bestStreak +
      ' · ' + session.misses + (session.misses === 1 ? ' MISS' : ' MISSES');
    note = 'PRESS R OR SPACE TO RIDE AGAIN';
  } else if (session.lost) {
    title = 'THE FIELD WENT DARK';
    fill = UI.coral;
    sub = totalFound(session) + ' OF ' + totalChanges(session) + ' CHANGES BEFORE THE CLOCK RAN OUT';
    note = 'PRESS R OR SPACE TO TRY THE FIELD AGAIN';
  } else {
    title = 'BALLOON RALLY';
    fill = UI.gold;
    sub = remaining(session) + ' CHANGES HIDDEN IN ' + String(field ? field.title : '').toUpperCase() +
      ' · THREE FIELDS, TWENTY ONE CHANGES';
    note = 'CLICK EITHER PRINT OR PRESS SPACE TO BEGIN · FIND THE DIFFERENCE IN BOTH';
  }

  const dark = session.lost;
  const x = CHIPS.x;
  const y = CHIPS.y - 2;
  const w = 1104;
  const h = 80;
  const front = dark ? CREAM : INK;

  ctx.save();
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();

  ctx.fillStyle = front;
  ctx.font = '700 30px ' + TYPE.display;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x + 22, y + 25);
  tracked(ctx, sub, x + 24, y + 49, {
    size: 11,
    spacing: 1.5,
    colour: dark ? 'rgba(255, 244, 224, 0.88)' : ink(0.72),
  });
  tracked(ctx, note, x + 24, y + 67, {
    size: 10,
    spacing: 1.6,
    colour: dark ? 'rgba(255, 244, 224, 0.66)' : ink(0.55),
  });

  if (!session.won && !session.lost) {
    const beat = 0.5 + 0.5 * Math.sin(seconds * 3.2);
    ctx.globalAlpha = 0.35 + 0.65 * beat;
    roundRect(ctx, x + w - 134, y + h / 2 - 15, 112, 30, 15);
    ctx.fillStyle = ink(0.12);
    ctx.fill();
    tracked(ctx, 'SPACE', x + w - 78, y + h / 2, {
      size: 11,
      spacing: 2.4,
      colour: INK,
      align: 'center',
    });
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// The cream border that sits 5 px outside each print: four strips that stop dead at the print's
// edge, so the frame can never spill onto the field it frames.
function drawPrintBorder(ctx, print, view) {
  const p = PANELS[print];
  const hovered = !!view && view.print === print && view.pointer !== null;
  const x = p.x - BORDER;
  const y = p.y - BORDER;
  const w = PANEL.w + BORDER * 2;
  const h = PANEL.h + BORDER * 2;

  ctx.save();
  ctx.fillStyle = hovered ? '#fffaf0' : CREAM;
  ctx.fillRect(x, y, w, BORDER);
  ctx.fillRect(x, y + h - BORDER, w, BORDER);
  ctx.fillRect(x, y + BORDER, BORDER, h - BORDER * 2);
  ctx.fillRect(x + w - BORDER, y + BORDER, BORDER, h - BORDER * 2);
  if (hovered) {
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = UI.gold;
    ctx.strokeRect(x + 0.7, y + 0.7, w - 1.4, h - 1.4);
  }
  ctx.restore();
}

// A card with the one corner radius the header uses.
function cardBox(ctx, x, y, w, h, { fill = CREAM } = {}) {
  ctx.save();
  roundRect(ctx, x, y, w, h, CARD_R);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(253, 246, 230, 0.12)';
  ctx.stroke();
  ctx.restore();
}

// Whether a board point is on the hint button.
export function hitHint(x, y) {
  return x >= HINT.x && x <= HINT.x + HINT.w && y >= HINT.y && y <= HINT.y + HINT.h;
}
