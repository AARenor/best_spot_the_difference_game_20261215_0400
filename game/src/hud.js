import { BOARD, PANEL, PANELS, COUNTER, PLATE, CLOCK, CHIPS, STATUS, HINT } from './layout.js';
import { UI, TYPE, tracked, trackedWidth, roundRect } from './theme.js';
import { CLOCK as RULES, fieldOf, foundCount, totalFound } from './session.js';

const TAU = Math.PI * 2;
const QUIET = '#aab4c4';
const RULE = '#353e4f';
const DARK_CARD = '#1b2433';
const DEEP_CORAL = '#b43525';

function card(ctx, { x, y, w, h }, fill, radius = 8) {
  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
}

function type(ctx, text, x, y, options = {}) {
  ctx.textBaseline = 'middle';
  tracked(ctx, text, x, y, { colour: UI.panel, ...options });
}

function numeral(ctx, value, x, y, size, colour) {
  ctx.fillStyle = colour;
  ctx.font = `bold ${size}px ${TYPE.mono}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(String(value), x, y);
  ctx.textAlign = 'left';
}

function printBorders(ctx) {
  ctx.fillStyle = UI.panel;
  for (const { x, y } of PANELS) {
    ctx.fillRect(x - 5, y - 5, PANEL.w + 10, 5);
    ctx.fillRect(x - 5, y + PANEL.h, PANEL.w + 10, 5);
    ctx.fillRect(x - 5, y, 5, PANEL.h);
    ctx.fillRect(x + PANEL.w, y, 5, PANEL.h);
  }
}

function counter(ctx, found, total) {
  const { x, y } = COUNTER;
  const left = total - found;
  const colour = left ? UI.coral : UI.ink;
  card(ctx, COUNTER, left ? UI.panel : UI.green);
  numeral(ctx, left, x + 36, y + 31, 42, colour);
  ctx.strokeStyle = left ? UI.soft : UI.dim;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 67.5, y + 10);
  ctx.lineTo(x + 67.5, y + 48);
  ctx.stroke();
  type(ctx, 'CHANGES LEFT', x + 82, y + 21, { size: 15, spacing: 1.4, colour: UI.ink });
  type(ctx, `${found} OF ${total} FOUND`, x + 82, y + 41, {
    size: 11, spacing: 1.5, font: TYPE.mono, colour,
  });
}

function titlePlate(ctx, field) {
  const { x, y, w } = PLATE;
  type(ctx, field.title, x + w / 2, y + 22, {
    size: 26, spacing: 0.9, align: 'center',
  });
  const options = { size: 10, spacing: 2.1, weight: 700, font: TYPE.mono, colour: UI.gold };
  const half = trackedWidth(ctx, field.kicker, options.size, options.spacing, options.weight, options.font) / 2;
  const center = x + w / 2;
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(center - half - 58, y + 45.5);
  ctx.lineTo(center - half - 12, y + 45.5);
  ctx.moveTo(center + half + 12, y + 45.5);
  ctx.lineTo(center + half + 58, y + 45.5);
  ctx.stroke();
  type(ctx, field.kicker, center, y + 45, { ...options, align: 'center' });
}

function clock(ctx, run, seconds) {
  const { x, y } = CLOCK;
  const cx = x + 30;
  const cy = y + 31;
  const urgent = run.timeLeft < 12;
  const colour = urgent ? UI.coral : UI.gold;
  const alpha = urgent ? 0.7 + 0.3 * (1 + Math.cos(seconds * 9)) / 2 : 1;
  card(ctx, CLOCK, DARK_CARD);
  ctx.lineWidth = 3;
  ctx.strokeStyle = RULE;
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, TAU);
  ctx.stroke();
  if (run.timeLeft > 0) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = colour;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, 22, -Math.PI / 2, -Math.PI / 2 + TAU * run.timeLeft / RULES.perField);
    ctx.stroke();
    ctx.restore();
  }
  numeral(ctx, Math.ceil(run.timeLeft), cx, cy + 1, 21, colour);
  type(ctx, 'TIME IN THE FIELD', x + 65, y + 21, {
    colour, size: 11, spacing: 1.35, font: TYPE.mono,
  });
  type(ctx, `+${RULES.findBonus}s a find`, x + 65, y + 42, { size: 11, spacing: 0.25, colour: UI.panel });
  type(ctx, `-${RULES.missCost}s a miss`, x + 153, y + 42, { size: 11, spacing: 0.25, colour: QUIET });
}

function progress(ctx, run) {
  const middle = BOARD.w / 2;
  for (let i = 0; i < run.fields.length; i++) {
    const x = middle + (i - (run.fields.length - 1) / 2) * 13;
    const allDone = run.won || i < run.index;
    ctx.fillStyle = allDone ? UI.green : i === run.index ? UI.gold : RULE;
    ctx.beginPath();
    ctx.arc(x, 78, i === run.index ? 4 : 3, 0, TAU);
    ctx.fill();
  }
}

function statusLine(ctx, run) {
  let label = 'TWO PRINTS OF ONE FIELD · CLICK A CHANGE ON EITHER PRINT';
  let colour = QUIET;
  if (run.lastMiss && (!run.lastFind || run.lastMissAt > run.lastFindAt || run.streak === 0)) {
    label = `MISS · -${RULES.missCost}s · ${run.lastMiss} ${run.lastMiss === 1 ? 'MISS' : 'MISSES'} THIS RUN`;
    colour = UI.coral;
  } else if (run.lastFind) {
    const { number, label: change } = run.lastFind;
    label = `${number}. ${change.toUpperCase()} · +${RULES.findBonus}s · STREAK ${run.streak}`;
    colour = UI.panel;
  }
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(STATUS.x, STATUS.y - 5.5);
  ctx.lineTo(STATUS.x + STATUS.w, STATUS.y - 5.5);
  ctx.stroke();
  type(ctx, label, STATUS.x, STATUS.y + STATUS.h / 2, { size: 12, spacing: 1.2, font: TYPE.mono, colour });
}

function chips(ctx, run, field) {
  for (const change of field.changes) {
    const rect = { x: CHIPS.x + (change.number - 1) * 48, y: CHIPS.y, w: 40, h: 30 };
    const found = run.found.has(`${run.index}:${change.id}`);
    card(ctx, rect, found ? UI.coral : DARK_CARD, 5);
    if (!found) {
      ctx.strokeStyle = RULE;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    numeral(ctx, change.number, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5, 15, found ? UI.ink : QUIET);
  }
  statusLine(ctx, run);
}

function ribbon(ctx, run) {
  let heading = 'BALLOON RALLY';
  let line = 'PRESS SPACE OR CLICK HERE TO START · FIND THE CHANGES ON EITHER PRINT';
  if (run.won) {
    heading = `ALL ${totalFound(run)} CHANGES FOUND`;
    line = `THREE FIELDS CLEARED · BEST STREAK ${run.bestStreak} · PRESS SPACE TO PLAY AGAIN`;
  } else if (run.lost) {
    heading = 'THE FIELD WENT DARK';
    line = `${totalFound(run)} CHANGES FOUND · PRESS SPACE OR CLICK HERE TO TRY AGAIN`;
  }
  const rect = { x: CHIPS.x, y: CHIPS.y, w: CHIPS.w, h: STATUS.y + STATUS.h - CHIPS.y };
  card(ctx, rect, run.lost ? UI.coral : UI.gold);
  type(ctx, heading, rect.x + 19, rect.y + 25, { size: 25, spacing: 1.3, colour: UI.ink });
  type(ctx, line, rect.x + 20, rect.y + 54, { size: 11, spacing: 0.95, font: TYPE.mono, colour: UI.ink });
}

function hintButton(ctx, run, view) {
  const { x, y, w, h } = HINT;
  const armed = run.startedAt !== 0 && !run.lost && !run.won && run.hintsLeft > 0 && run.fieldDoneAt === null;
  const ink = armed ? UI.ink : UI.panel;
  card(ctx, HINT, armed ? UI.gold : DARK_CARD);
  if (armed && view.hintHover) {
    roundRect(ctx, x + 2, y + 2, w - 4, h - 4, 6);
    ctx.strokeStyle = UI.dim;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  type(ctx, 'HINT', x + 14, y + 19, { size: 16, spacing: 1.8, colour: ink });
  type(ctx, `[H] ${run.hintsLeft}`, x + w - 14, y + 19, {
    size: 13, spacing: 1.1, font: TYPE.mono, align: 'right', colour: ink,
  });
  type(ctx, `costs ${RULES.hintCost}s · shows one change`, x + 14, y + 39, {
    size: 11, spacing: 0.35, colour: armed ? UI.ink : QUIET,
  });
  ctx.strokeStyle = armed ? UI.dim : RULE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 52.5);
  ctx.lineTo(x + w - 14, y + 52.5);
  ctx.stroke();
  type(ctx, 'M mutes · R restarts · arrows walk', x + 14, y + 68, {
    size: 9, spacing: 0.14, font: TYPE.mono,
    colour: view.muted ? (armed ? DEEP_CORAL : UI.coral) : (armed ? UI.ink : QUIET),
  });
}

export function hitHint(x, y) {
  return x >= HINT.x && x < HINT.x + HINT.w && y >= HINT.y && y < HINT.y + HINT.h;
}

export function drawHud(ctx, run, view, seconds) {
  const field = fieldOf(run);
  ctx.fillStyle = UI.board;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  printBorders(ctx);
  counter(ctx, foundCount(run), field.changes.length);
  titlePlate(ctx, field);
  clock(ctx, run, seconds);
  progress(ctx, run);
  if (run.won || run.lost || run.startedAt === 0) ribbon(ctx, run);
  else chips(ctx, run, field);
  hintButton(ctx, run, view);
}
