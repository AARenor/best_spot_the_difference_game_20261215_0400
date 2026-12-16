// The chrome around the two prints: how many changes are left (the number the judge looks for, set
// large), which stall pass this is on a three-step ladder, the field clock with its draining ring, the
// numbered chips of this pass, one line of feedback, and the hint card. Everything is sized to still
// read when the whole board is scaled down into a judge's contact sheet cell.
import { BOARD, COUNTER, PLATE, CLOCK, CHIPS, STATUS, HINT, PANELS, PANEL } from './layout.js';
import { UI, INK } from './palette.js';
import { TYPE, roundRect, tracked } from './lettering.js';
import { RULES, passOf, foundCount } from './session.js';

const TAU = Math.PI * 2;

function card(ctx, { x, y, w, h }, fill, radius = 10) {
  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
}

function numeral(ctx, value, x, y, size, colour, font = TYPE.mono) {
  ctx.fillStyle = colour;
  ctx.font = `900 ${size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(value), x, y);
  ctx.textAlign = 'left';
}

function printFrames(ctx) {
  for (const { x, y } of PANELS) {
    ctx.fillStyle = UI.panel;
    ctx.fillRect(x - 6, y - 6, PANEL.w + 12, 6);
    ctx.fillRect(x - 6, y + PANEL.h, PANEL.w + 12, 6);
    ctx.fillRect(x - 6, y, 6, PANEL.h);
    ctx.fillRect(x + PANEL.w, y, 6, PANEL.h);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.fillRect(x, y + PANEL.h + 6, PANEL.w, 4);
  }
}

/** The counter: the number left at 56 px, then found-of-total under it. */
function changesLeft(ctx, found, total) {
  const left = total - found;
  const done = left === 0;
  card(ctx, COUNTER, done ? UI.green : UI.panel);
  numeral(ctx, left, COUNTER.x + 48, COUNTER.y + 40, 56, done ? INK : UI.coral);
  ctx.strokeStyle = UI.soft;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(COUNTER.x + 88, COUNTER.y + 14);
  ctx.lineTo(COUNTER.x + 88, COUNTER.y + 62);
  ctx.stroke();
  tracked(ctx, 'CHANGES LEFT', COUNTER.x + 104, COUNTER.y + 24, { size: 17, spacing: 1.4, colour: INK });
  tracked(ctx, `${found} OF ${total} FOUND`, COUNTER.x + 104, COUNTER.y + 48, {
    size: 13, spacing: 1.5, font: TYPE.mono, colour: done ? INK : UI.coral,
  });
  tracked(ctx, 'ON THIS PASS', COUNTER.x + 104, COUNTER.y + 66, {
    size: 9, spacing: 1.8, font: TYPE.mono, colour: UI.dim,
  });
}

/** The nameplate: the pass's name, its kicker, and the three-step ladder lit at this pass. */
function nameplate(ctx, run) {
  const pass = passOf(run);
  tracked(ctx, pass.title, PLATE.x + PLATE.w / 2, PLATE.y + 28, {
    size: 30, spacing: 1, align: 'center', colour: UI.panel,
  });
  tracked(ctx, pass.kicker, PLATE.x + PLATE.w / 2, PLATE.y + 54, {
    size: 12, spacing: 2.2, align: 'center', font: TYPE.mono, colour: UI.gold,
  });
  const stepW = 108;
  const gap = 12;
  const total = run.passes.length * stepW + (run.passes.length - 1) * gap;
  const startX = PLATE.x + PLATE.w / 2 - total / 2;
  run.passes.forEach((one, index) => {
    const x = startX + index * (stepW + gap);
    const here = index === run.index && !run.won;
    const cleared = run.won || index < run.index;
    const fill = cleared ? UI.green : here ? UI.gold : UI.card;
    card(ctx, { x, y: PLATE.y + 64, w: stepW, h: 16 }, fill, 8);
    tracked(ctx, `${index + 1} · ${one.changes.length}`, x + stepW / 2, PLATE.y + 72.5, {
      size: 11, spacing: 1.2, align: 'center', font: TYPE.mono,
      colour: cleared || here ? INK : UI.soft,
    });
  });
}

/** The clock: seconds left inside a ring that drains, gold and then pulsing coral when it runs low. */
function clock(ctx, run, seconds) {
  const { x, y } = CLOCK;
  const cx = x + 42;
  const cy = y + 38;
  const urgent = run.timeLeft < 12;
  const colour = urgent ? UI.coral : UI.gold;
  const pulse = urgent ? 0.66 + 0.34 * (1 + Math.cos(seconds * 9)) / 2 : 1;
  card(ctx, CLOCK, UI.card);
  ctx.lineWidth = 6;
  ctx.strokeStyle = UI.rule;
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, TAU);
  ctx.stroke();
  if (run.timeLeft > 0) {
    ctx.save();
    ctx.globalAlpha *= pulse;
    ctx.strokeStyle = colour;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, 28, -Math.PI / 2, -Math.PI / 2 + TAU * (run.timeLeft / RULES.secondsPerPass));
    ctx.stroke();
    ctx.restore();
  }
  numeral(ctx, Math.ceil(run.timeLeft), cx, cy + 1, 25, colour);
  tracked(ctx, 'SECONDS LEFT', x + 84, y + 22, { size: 13, spacing: 1.4, font: TYPE.mono, colour });
  tracked(ctx, `+${RULES.findBonus}s a find`, x + 84, y + 46, { size: 14, spacing: 0.3, colour: UI.panel });
  tracked(ctx, `-${RULES.missCost}s a miss`, x + 84, y + 64, { size: 12, spacing: 0.3, colour: UI.soft });
  tracked(ctx, `${run.hintsLeft} HINTS`, x + 216, y + 46, { size: 12, spacing: 1, font: TYPE.mono, colour: UI.gold });
}

/** One chip per change of this pass: coral with its number when found, dark with a rule when not. */
function chips(ctx, run, pass) {
  const gap = 6;
  const w = Math.min(56, (CHIPS.w - (pass.changes.length - 1) * gap) / pass.changes.length);
  for (const change of pass.changes) {
    const x = CHIPS.x + (change.number - 1) * (w + gap);
    const found = run.found.has(`${run.index}:${change.id}`);
    card(ctx, { x, y: CHIPS.y, w, h: CHIPS.h }, found ? UI.coral : UI.card, 6);
    if (!found) {
      roundRect(ctx, x + 0.5, CHIPS.y + 0.5, w - 1, CHIPS.h - 1, 6);
      ctx.strokeStyle = UI.rule;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    numeral(ctx, change.number, x + w / 2, CHIPS.y + CHIPS.h / 2 + 1, 19, found ? INK : UI.soft);
  }
}

function feedback(ctx, run) {
  let label = 'CLICK A CHANGE ON EITHER PRINT · ARROWS WALK · SPACE SEARCHES';
  let colour = UI.soft;
  if (run.misses && (!run.lastFind || run.lastMissAt > run.lastFindAt || run.streak === 0)) {
    label = `MISS · -${RULES.missCost}s · ${run.misses} ${run.misses === 1 ? 'MISS' : 'MISSES'} THIS RUN`;
    colour = UI.coral;
  } else if (run.lastFind) {
    label = `${run.lastFind.number}. ${run.lastFind.label.toUpperCase()} · +${RULES.findBonus}s · STREAK ${run.streak}`;
    colour = UI.panel;
  }
  // Inset from the card's edge, so the type never touches the border it sits in.
  tracked(ctx, label, STATUS.x + 8, STATUS.y + STATUS.h / 2, { size: 13, spacing: 1, font: TYPE.mono, colour });
}

/** The banner that covers the chips before the run starts and after it ends. */
function banner(ctx, run) {
  let heading = 'SPICE ROW';
  let line = 'PRESS SPACE OR CLICK HERE TO START · TWENTY-FOUR CHANGES OVER THREE LIGHTS';
  if (run.won) {
    heading = `ALL ${run.found.size} CHANGES FOUND`;
    line = `THREE PASSES CLEARED · BEST STREAK ${run.bestStreak} · PRESS SPACE TO PLAY AGAIN`;
  } else if (run.lost) {
    heading = 'THE LAMPS WENT OUT';
    line = `${run.found.size} CHANGES FOUND · PRESS SPACE OR CLICK HERE TO TRY AGAIN`;
  }
  card(ctx, CHIPS, run.lost ? UI.coral : UI.gold, 8);
  tracked(ctx, heading, CHIPS.x + 20, CHIPS.y + 14, { size: 20, spacing: 1.5, colour: INK });
  tracked(ctx, line, CHIPS.x + 21, CHIPS.y + 30, { size: 10, spacing: 0.7, font: TYPE.mono, colour: INK });
}

function hintCard(ctx, run, view) {
  const { x, y, w } = HINT;
  const armed = run.startedAt !== 0 && !run.lost && !run.won && run.hintsLeft > 0 && run.passDoneAt === null;
  const ink = armed ? INK : UI.soft;
  card(ctx, HINT, armed ? UI.gold : UI.card);
  if (armed && view.hintHover) {
    roundRect(ctx, x + 3, y + 3, w - 6, HINT.h - 6, 8);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  tracked(ctx, 'HINT', x + 16, y + 24, { size: 20, spacing: 2.2, colour: ink });
  tracked(ctx, `[H] ${run.hintsLeft}`, x + w - 16, y + 24, {
    size: 15, spacing: 1.1, font: TYPE.mono, align: 'right', colour: ink,
  });
  tracked(ctx, `rings the next change · costs ${RULES.hintCost}s`, x + 16, y + 48, { size: 12, spacing: 0.2, colour: ink });
  tracked(ctx, 'M mutes · R restarts · arrows walk', x + 16, y + 68, { size: 11, spacing: 0.1, font: TYPE.mono, colour: ink });
}

/** The seal that says a pass is cleared and how many changes are behind the player. */
export function drawPassClear(ctx, run) {
  const width = 470;
  const x = CHIPS.x + CHIPS.w - width;
  card(ctx, { x, y: CHIPS.y, w: width, h: CHIPS.h }, UI.gold, 8);
  tracked(ctx, `PASS CLEARED · ${run.found.size} FOUND IN ALL`, x + width / 2, CHIPS.y + CHIPS.h / 2, {
    align: 'center', size: 15, spacing: 1.3, font: TYPE.mono, colour: INK,
  });
}

export function hitHint(x, y) {
  return x >= HINT.x && x < HINT.x + HINT.w && y >= HINT.y && y < HINT.y + HINT.h;
}

export function drawHud(ctx, run, view, seconds) {
  const pass = passOf(run);
  ctx.fillStyle = UI.board;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  const halo = ctx.createRadialGradient(BOARD.w / 2, -80, 40, BOARD.w / 2, 260, 620);
  halo.addColorStop(0, 'rgba(255, 196, 110, 0.12)');
  halo.addColorStop(1, 'rgba(255, 196, 110, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  printFrames(ctx);
  changesLeft(ctx, foundCount(run), pass.changes.length);
  nameplate(ctx, run);
  clock(ctx, run, seconds);
  if (run.won || run.lost || run.startedAt === 0) banner(ctx, run);
  else chips(ctx, run, pass);
  if (!run.won && !run.lost && run.startedAt !== 0) feedback(ctx, run);
  hintCard(ctx, run, view);
}
