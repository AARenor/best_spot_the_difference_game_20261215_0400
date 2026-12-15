// The frame around the two prints: one big remaining count with the found tally under it, the plate's
// name and hour in the middle, a clock ring that drains, a ladder of chips that fill as finds land,
// and the hint button that says what it costs.
import { BOARD, PANEL, PANELS, COUNTER, PLATE, CLOCK, CHIPS, STATUS, HINT } from './layout.js';
import { UI, TYPE, tracked, trackedWidth, roundRect } from './theme.js';
import { CLOCK as RULES, plateOf, foundCount, totalFound, totalChanges } from './session.js';

const TAU = Math.PI * 2;
const QUIET = '#aab4c4';
const RULE = '#39445a';
const DARK_CARD = '#1b2433';

function card(ctx, { x, y, w, h }, fill, radius = 10) {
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

function plateRims(ctx) {
  for (const { x, y } of PANELS) {
    ctx.fillStyle = UI.panel;
    ctx.fillRect(x - 6, y - 6, PANEL.w + 12, 6);
    ctx.fillRect(x - 6, y + PANEL.h, PANEL.w + 12, 6);
    ctx.fillRect(x - 6, y, 6, PANEL.h);
    ctx.fillRect(x + PANEL.w, y, 6, PANEL.h);
  }
}

/** The big number: changes still to find on this plate, the found tally under it. */
function counter(ctx, found, total) {
  const { x, y } = COUNTER;
  const left = total - found;
  card(ctx, COUNTER, left ? UI.panel : UI.green);
  numeral(ctx, left, x + 40, y + 34, 52, left ? UI.coral : UI.ink);
  ctx.strokeStyle = UI.soft;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 78.5, y + 14);
  ctx.lineTo(x + 78.5, y + 66);
  ctx.stroke();
  type(ctx, 'STILL HIDDEN', x + 94, y + 26, { size: 17, spacing: 1.5, colour: UI.ink });
  type(ctx, `${found} OF ${total} FOUND`, x + 94, y + 54, {
    size: 13, spacing: 1.4, font: TYPE.mono, colour: left ? UI.coral : UI.ink,
  });
}

/** The plate's name with its hour and change count, and the three-plate progress under it. */
function nameplate(ctx, plate, run) {
  const { x, y, w } = PLATE;
  type(ctx, plate.title.toUpperCase(), x + w / 2, y + 30, {
    size: 30, spacing: 1.6, align: 'center',
  });
  const options = { size: 11, spacing: 2.0, weight: 700, font: TYPE.mono, colour: UI.gold };
  const half = trackedWidth(ctx, plate.note, options.size, options.spacing, options.weight, options.font) / 2;
  const center = x + w / 2;
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(center - half - 54, y + 60.5);
  ctx.lineTo(center - half - 14, y + 60.5);
  ctx.moveTo(center + half + 14, y + 60.5);
  ctx.lineTo(center + half + 54, y + 60.5);
  ctx.stroke();
  type(ctx, `${plate.hour} · ${plate.note}`, center, y + 60, { ...options, align: 'center' });

  for (let index = 0; index < run.plates.length; index++) {
    const at = center + (index - (run.plates.length - 1) / 2) * 16;
    const cleared = run.won || index < run.index;
    ctx.fillStyle = cleared ? UI.green : index === run.index ? UI.gold : RULE;
    ctx.beginPath();
    ctx.arc(at, y + 78, index === run.index ? 4.5 : 3.5, 0, TAU);
    ctx.fill();
  }
}

/** A ring that drains with the clock, the seconds inside it, and what a find and a miss cost. */
function clock(ctx, run, seconds) {
  const { x, y } = CLOCK;
  const cx = x + 42;
  const cy = y + 40;
  const r = 28;
  const urgent = run.timeLeft < 14;
  const colour = urgent ? UI.coral : UI.gold;
  const pulse = urgent ? 0.65 + 0.35 * (1 + Math.cos(seconds * 9)) / 2 : 1;
  card(ctx, CLOCK, DARK_CARD);
  ctx.lineWidth = 5;
  ctx.strokeStyle = RULE;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.stroke();
  if (run.timeLeft > 0) {
    ctx.save();
    ctx.globalAlpha *= pulse;
    ctx.strokeStyle = colour;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * run.timeLeft / RULES.perPlate);
    ctx.stroke();
    ctx.restore();
  }
  numeral(ctx, Math.ceil(run.timeLeft), cx, cy + 1, 25, colour);
  type(ctx, 'SECONDS LEFT', x + 84, y + 26, { colour, size: 12, spacing: 1.3, font: TYPE.mono });
  type(ctx, `+${RULES.findBonus}s a find`, x + 84, y + 50, { size: 11, spacing: 0.3, colour: UI.panel });
  type(ctx, `-${RULES.missCost}s a miss`, x + 84, y + 66, { size: 11, spacing: 0.3, colour: QUIET });
}

/** One chip a change, filling coral as it is found, so the ladder reads at a glance. */
function chips(ctx, run, plate) {
  const size = plate.changes.length > 10 ? 60 : 68;
  for (const change of plate.changes) {
    const rect = { x: CHIPS.x + (change.number - 1) * (size + 4), y: CHIPS.y, w: size, h: CHIPS.h };
    const found = run.found.has(`${run.index}:${change.id}`);
    card(ctx, rect, found ? UI.coral : DARK_CARD, 6);
    if (!found) {
      ctx.strokeStyle = RULE;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    numeral(ctx, change.number, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5, 17, found ? UI.ink : QUIET);
  }
}

function callLine(ctx, run, plate) {
  let label = 'TWO PRINTS OF ONE ROOM · CLICK A CHANGE ON EITHER PRINT';
  let colour = QUIET;
  if (plate.changes.length > 0 && run.lastMiss && (!run.lastFind || run.lastMissAt > run.lastFindAt || run.streak === 0)) {
    label = `MISS · -${RULES.missCost}s · ${run.lastMiss} ${run.lastMiss === 1 ? 'MISS' : 'MISSES'} THIS PLATE`;
    colour = UI.coral;
  } else if (run.lastFind) {
    label = `${run.lastFind.number}. ${run.lastFind.label.toUpperCase()} · +${RULES.findBonus}s · STREAK ${run.streak}`;
    colour = UI.panel;
  }
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(STATUS.x, STATUS.y - 6);
  ctx.lineTo(STATUS.x + STATUS.w, STATUS.y - 6);
  ctx.stroke();
  type(ctx, label, STATUS.x, STATUS.y + STATUS.h / 2, { size: 13, spacing: 1.0, font: TYPE.mono, colour });
}

/** The card that stands in the footer when the run has not begun, has been lost, or is won. */
function ribbon(ctx, run) {
  const total = totalChanges(run);
  let heading = 'THE CLOCKMAKER’S ATTIC';
  let line = `PRESS SPACE OR CLICK HERE TO START · ${total} CHANGES ACROSS ${run.plates.length} PLATES`;
  if (run.won) {
    heading = `ALL ${totalFound(run)} CHANGES FOUND`;
    line = `${run.plates.length} PLATES CLEARED · BEST STREAK ${run.bestStreak} · PRESS SPACE TO PLAY AGAIN`;
  } else if (run.lost) {
    heading = 'THE LIGHT WENT OUT';
    line = `${totalFound(run)} OF ${total} FOUND · PRESS SPACE OR CLICK HERE TO TRY AGAIN`;
  }
  const rect = { x: CHIPS.x, y: CHIPS.y, w: CHIPS.w, h: STATUS.y + STATUS.h - CHIPS.y };
  card(ctx, rect, run.lost ? UI.coral : UI.gold);
  type(ctx, heading, rect.x + 22, rect.y + 30, { size: 29, spacing: 1.5, colour: UI.ink });
  type(ctx, line, rect.x + 23, rect.y + 58, { size: 12, spacing: 0.9, font: TYPE.mono, colour: UI.ink });
}

function hintButton(ctx, run, view) {
  const { x, y, w } = HINT;
  const armed = run.startedAt !== 0 && !run.lost && !run.won && run.hintsLeft > 0 && run.plateDoneAt === null;
  const ink = armed ? UI.ink : UI.panel;
  card(ctx, HINT, armed ? UI.gold : DARK_CARD);
  if (armed && view.hintHover) {
    roundRect(ctx, x + 3, y + 3, w - 6, HINT.h - 6, 8);
    ctx.strokeStyle = UI.dim;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  type(ctx, 'HINT', x + 16, y + 22, { size: 19, spacing: 2.2, colour: ink });
  type(ctx, `[H] ${run.hintsLeft}`, x + w - 16, y + 22, {
    size: 15, spacing: 1.2, font: TYPE.mono, align: 'right', colour: ink,
  });
  type(ctx, `costs ${RULES.hintCost}s · shows one change`, x + 16, y + 44, {
    size: 11, spacing: 0.4, colour: armed ? UI.ink : QUIET,
  });
  ctx.strokeStyle = armed ? UI.dim : RULE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 56.5);
  ctx.lineTo(x + w - 16, y + 56.5);
  ctx.stroke();
  type(ctx, 'M mutes · R restarts · arrows walk', x + 16, y + 72, {
    size: 9, spacing: 0.15, font: TYPE.mono,
    colour: view.muted ? (armed ? UI.coral : UI.rose) : (armed ? UI.ink : QUIET),
  });
}

export function hitHint(x, y) {
  return x >= HINT.x && x < HINT.x + HINT.w && y >= HINT.y && y < HINT.y + HINT.h;
}

export function drawHud(ctx, run, view, seconds) {
  const plate = plateOf(run);
  ctx.fillStyle = UI.board;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  plateRims(ctx);
  counter(ctx, foundCount(run), plate.changes.length);
  nameplate(ctx, plate, run);
  clock(ctx, run, seconds);
  if (run.won || run.lost || run.startedAt === 0) ribbon(ctx, run);
  else chips(ctx, run, plate);
  if (!run.won && !run.lost) callLine(ctx, run, plate);
  hintButton(ctx, run, view);
}
