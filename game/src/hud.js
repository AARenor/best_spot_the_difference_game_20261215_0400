// hud.js — the chrome around the prints: the board, the two cream frames, the
// header cards (changes left, nameplate and its three-pass ladder, the draining
// clock), the chip row, the one feedback line, the hint card, the pass-clear
// seal and the hit test for the hint card. Nothing here draws inside a print.

import { BOARD, CHIPS, CLOCK, COUNTER, HINT, PANEL, PANELS, PLATE, STATUS } from './layout.js';
import { RULES, totalChanges } from './session.js';
import { CHALK, INK, UI, wash } from './palette.js';
import { TYPE, roundRect, tracked } from './lettering.js';

const GOLD = UI.gold;
const CORAL = UI.coral;
const GREEN = UI.green;
const CREAM = UI.panel;

/** Keep a number between low and high. */
function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

/** The key a change is stored under in the run's found set. */
function keyFor(run, change) {
  return `${run.index}:${change.id}`;
}

/** The changes of the run's current pass that are still unfound. */
function stillHidden(run) {
  const pass = run.passes[run.index];
  if (!pass) return [];
  return pass.changes.filter((change) => !run.found.has(keyFor(run, change)));
}

/** A card with a dark fill, a soft rule and a warm top edge. */
function card(ctx, rect, fill = UI.card) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = UI.rule;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(rect.x + 10, rect.y + 3.5);
  ctx.lineTo(rect.x + rect.w - 10, rect.y + 3.5);
  ctx.strokeStyle = wash(CHALK, 0.12);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

/** One print's cream mount, with a soft shadow and an ink edge. */
function frame(ctx, panel) {
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 7;
  roundRect(ctx, panel.x - 9, panel.y - 9, PANEL.w + 18, PANEL.h + 18, 5);
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, panel.x - 9, panel.y - 9, PANEL.w + 18, PANEL.h + 18, 5);
  ctx.strokeStyle = wash(INK, 0.7);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  roundRect(ctx, panel.x - 3.5, panel.y - 3.5, PANEL.w + 7, PANEL.h + 7, 2);
  ctx.fillStyle = wash(INK, 0.22);
  ctx.fill();
  ctx.restore();
}

/** The changes-left card: the figure, its caption and the two running totals. */
function leftCard(ctx, run, view) {
  const rect = COUNTER;
  card(ctx, rect);
  const hidden = stillHidden(run).length;
  const pass = run.passes[run.index];
  const total = pass ? pass.changes.length : 0;
  const found = total - hidden;
  const colour = hidden === 0 ? GREEN : CORAL;
  ctx.save();
  ctx.font = `700 56px ${TYPE.sans}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const figure = String(hidden);
  ctx.fillStyle = wash(colour, 0.22);
  ctx.fillText(figure, rect.x + 12, rect.y + rect.h / 2 + 2);
  ctx.fillStyle = colour;
  ctx.fillText(figure, rect.x + 11, rect.y + rect.h / 2 + 1);
  const numberWidth = ctx.measureText(figure).width;
  const textX = rect.x + 18 + numberWidth;
  tracked(ctx, 'CHANGES LEFT', textX, rect.y + 20, {
    size: 10,
    weight: 700,
    spacing: 1.8,
    colour: UI.soft,
    align: 'left',
  });
  ctx.font = `700 13px ${TYPE.sans}`;
  ctx.fillStyle = CHALK;
  ctx.fillText(`${found} OF ${total} FOUND`, textX, rect.y + 41);
  tracked(ctx, 'ON THIS PASS', textX, rect.y + 59, {
    size: 9,
    weight: 700,
    spacing: 1.6,
    colour: UI.dim,
    align: 'left',
  });
  ctx.restore();
}

/** The nameplate: the pass's title, its kicker and the three-pass ladder. */
function plate(ctx, run, view) {
  const rect = PLATE;
  card(ctx, rect, '#152437');
  const pass = run.passes[run.index];
  const title = (pass && pass.title) || 'Spice Row';
  ctx.save();
  ctx.font = `700 30px ${TYPE.sans}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let size = 30;
  while (ctx.measureText(title).width > rect.w - 34 && size > 18) {
    size -= 1;
    ctx.font = `700 ${size}px ${TYPE.sans}`;
  }
  ctx.fillStyle = CHALK;
  ctx.fillText(title, rect.x + 17, rect.y + 27);
  ctx.restore();
  tracked(ctx, (pass && pass.kicker) || '', rect.x + 18, rect.y + 49, {
    size: 10,
    weight: 700,
    spacing: 1.7,
    colour: GOLD,
    align: 'left',
  });
  // the ladder: a step per pass, green once cleared, gold on this pass
  const gap = 8;
  const stepW = (rect.w - 34 - gap * 2) / 3;
  const stepH = 20;
  const top = rect.y + rect.h - stepH - 9;
  run.passes.forEach((item, index) => {
    const x = rect.x + 17 + index * (stepW + gap);
    const cleared = run.won || index < run.index;
    const current = !run.won && index === run.index;
    const fill = cleared ? GREEN : current ? GOLD : '#26374a';
    const ink = cleared || current ? INK : UI.soft;
    roundRect(ctx, x, top, stepW, stepH, 5);
    ctx.fillStyle = fill;
    ctx.fill();
    if (!cleared && !current) {
      ctx.strokeStyle = UI.rule;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    tracked(ctx, `${index + 1} · ${item.changes.length}`, x + stepW / 2, top + stepH / 2 + 0.5, {
      size: 10.5,
      weight: 700,
      spacing: 1.2,
      colour: ink,
      align: 'center',
    });
  });
}

/** The clock: seconds left inside a draining ring, the find bonus, the miss cost and the hints left. */
function clockCard(ctx, run, seconds) {
  const rect = CLOCK;
  card(ctx, rect);
  const left = Math.max(0, seconds);
  const share = clamp(left / RULES.secondsPerPass, 0, 1);
  const urgent = left < 12 && !run.won;
  const pulse = urgent ? 0.84 + 0.16 * Math.abs(Math.sin(seconds * 3.1)) : 1;
  const colour = urgent ? CORAL : GOLD;
  const cx = rect.x + 42;
  const cy = rect.y + rect.h / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, Math.PI * 2);
  ctx.strokeStyle = '#25384c';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share);
  ctx.strokeStyle = wash(colour, pulse);
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
  ctx.save();
  const digits = String(Math.ceil(left));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 25px ${TYPE.mono}`;
  ctx.fillStyle = wash(colour, pulse);
  const w = ctx.measureText(digits).width;
  ctx.fillText(digits, cx - 3, cy + 1);
  ctx.font = `700 10px ${TYPE.sans}`;
  ctx.fillStyle = wash(colour, 0.8 * pulse);
  ctx.fillText('s', cx - 3 + w / 2 + 5, cy - 6);
  ctx.restore();
  const x = rect.x + 82;
  tracked(ctx, 'SECONDS LEFT', x, rect.y + 17, {
    size: 9,
    weight: 700,
    spacing: 1.6,
    colour: UI.soft,
    align: 'left',
  });
  ctx.save();
  ctx.font = `700 11px ${TYPE.sans}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = wash(GREEN, 0.95);
  ctx.fillText(`+${RULES.findBonus}s a find`, x, rect.y + 35);
  ctx.fillStyle = wash(CORAL, 0.95);
  ctx.fillText(`-${RULES.missCost}s a miss`, x + 88, rect.y + 35);
  ctx.fillStyle = GOLD;
  ctx.fillText(`${run.hintsLeft} HINT${run.hintsLeft === 1 ? '' : 'S'}`, x, rect.y + 53);
  ctx.font = `700 10px ${TYPE.sans}`;
  ctx.fillStyle = UI.dim;
  ctx.fillText('[H]', x + 62, rect.y + 53.5);
  ctx.restore();
}

/** The gold banner that stands in for the chip row before a run and after it ends; the words turn coral on a loss. */
function banner(ctx, text, tone) {
  const rect = CHIPS;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fillStyle = wash(GOLD, 0.18);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  tracked(ctx, text, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5, {
    size: 13,
    weight: 700,
    spacing: 2.4,
    colour: tone === 'bad' ? CORAL : GOLD,
    align: 'center',
  });
}

/** One chip per change of this pass: coral with its number when found, a dark rule when not. */
function chips(ctx, run, view) {
  const rect = CHIPS;
  const pass = run.passes[run.index];
  if (!pass) return;
  const list = pass.changes;
  const gap = list.length > 8 ? 5 : 7;
  const width = (rect.w - gap * (list.length - 1)) / list.length;
  const height = 32;
  const top = rect.y + (rect.h - height) / 2;
  list.forEach((change, index) => {
    const x = rect.x + index * (width + gap);
    const found = run.found.has(keyFor(run, change));
    roundRect(ctx, x, top, width, height, 6);
    ctx.fillStyle = found ? wash(CORAL, 0.94) : '#243a52';
    ctx.fill();
    ctx.strokeStyle = found ? wash(CHALK, 0.5) : '#43607e';
    ctx.lineWidth = found ? 1 : 1.2;
    ctx.stroke();
    if (found) {
      const badge = String(change.number != null ? change.number : index + 1);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x + 17, top + height / 2, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = wash(INK, 0.28);
      ctx.fill();
      ctx.font = `700 11.5px ${TYPE.sans}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = CHALK;
      ctx.fillText(badge, x + 17, top + height / 2 + 0.5);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + width - 24, top + height / 2);
      ctx.lineTo(x + width - 17, top + height / 2 + 6);
      ctx.lineTo(x + width - 8, top + height / 2 - 6);
      ctx.strokeStyle = CHALK;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + width / 2 - 18, top + height / 2);
      ctx.lineTo(x + width / 2 + 18, top + height / 2);
      ctx.strokeStyle = wash('#8fa6c2', 0.7);
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }
  });
}

/** The line under the chips: the last find and its streak, or how many misses this run has taken. */
function feedback(ctx, run, view) {
  const rect = STATUS;
  let line = '';
  const last = run.lastFind;
  if (last && typeof last === 'object' && last.label) {
    line = `FOUND · ${last.label}`;
  }
  if (line && run.streak > 1) line += `  ·  STREAK ${run.streak}`;
  if (!line && run.misses > 0) line = `${run.misses} MISS${run.misses === 1 ? '' : 'ES'} — a miss costs time`;
  if (!line) {
    const hidden = stillHidden(run).length;
    const ready = view && view.phase === 'ready';
    if (ready) line = `THREE PRINTS · ${totalChanges(run)} CHANGES · THE CLOCK STARTS ON YOUR FIRST SEARCH`;
    else if (hidden > 0) line = `${hidden} STILL HIDDEN IN THIS PRINT`;
    else line = 'THIS PRINT IS CLEAR';
  }
  ctx.save();
  ctx.font = `700 12px ${TYPE.sans}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = line ? wash(CHALK, 0.86) : UI.dim;
  ctx.fillText(line, rect.x + 2, rect.y + rect.h / 2);
  if (run.bestStreak > 1) {
    tracked(ctx, `BEST STREAK ${run.bestStreak}`, rect.x + rect.w - 2, rect.y + rect.h / 2, {
      size: 9.5,
      weight: 700,
      spacing: 1.5,
      colour: UI.dim,
      align: 'right',
    });
  }
  ctx.restore();
}

/** The hint card: how many hints are left, what one costs, and the key help. */
function hintCard(ctx, run, view) {
  const rect = HINT;
  const hover = view && view.hoverHint;
  const ready = run.hintsLeft > 0 && !run.won && !run.lost;
  const edge = ready ? (hover ? CHALK : GOLD) : UI.rule;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9);
  ctx.fillStyle = ready ? '#22344a' : '#182738';
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = hover && ready ? 2 : 1.2;
  ctx.stroke();
  ctx.save();
  tracked(ctx, 'HINT', rect.x + 16, rect.y + 27, {
    size: 13,
    weight: 700,
    spacing: 2.2,
    colour: ready ? GOLD : UI.soft,
    align: 'left',
  });
  ctx.font = `700 10.5px ${TYPE.sans}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  roundRect(ctx, rect.x + 64, rect.y + 17, 26, 20, 5);
  ctx.fillStyle = ready ? wash(GOLD, 0.18) : '#22323f';
  ctx.fill();
  ctx.strokeStyle = ready ? GOLD : UI.rule;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = ready ? GOLD : UI.dim;
  ctx.fillText('[H]', rect.x + 77, rect.y + 27.5);
  ctx.font = `700 19px ${TYPE.sans}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = ready ? CHALK : UI.dim;
  ctx.fillText(`${run.hintsLeft}`, rect.x + rect.w - 18, rect.y + 26.5);
  ctx.restore();
  tracked(ctx, `RINGS THE NEXT CHANGE · COSTS ${RULES.hintCost}s`, rect.x + 16, rect.y + 50, {
    size: 9,
    weight: 700,
    spacing: 1.2,
    colour: UI.soft,
    align: 'left',
  });
  tracked(ctx, 'ARROWS PROBE · SPACE SEARCH · R RESTART · M MUTE', rect.x + 16, rect.y + 70, {
    size: 7.6,
    weight: 700,
    spacing: 0.55,
    colour: UI.dim,
    align: 'left',
  });
}

/** Fill the board and draw the whole frame of chrome: header cards, both mounts, chips or banner, feedback. */
export function drawHud(ctx, run, view, seconds) {
  const clock = Number.isFinite(seconds) ? seconds : run.timeLeft;
  ctx.save();
  ctx.fillStyle = UI.board;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  const glow = ctx.createRadialGradient(BOARD.w / 2, 220, 120, BOARD.w / 2, 340, 780);
  glow.addColorStop(0, wash('#7c4a2c', 0.16));
  glow.addColorStop(1, wash('#0b1017', 0.34));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  PANELS.forEach((panel) => frame(ctx, panel));
  ctx.save();
  ctx.strokeStyle = wash(UI.rule, 0.9);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(24, 98.5);
  ctx.lineTo(1256, 98.5);
  ctx.stroke();
  ctx.restore();
  leftCard(ctx, run, view);
  plate(ctx, run, view);
  clockCard(ctx, run, clock);
  if (run.won) {
    banner(ctx, 'ALL THREE PRINTS CLEARED · R TO PLAY AGAIN', 'good');
  } else if (run.lost) {
    banner(ctx, 'THE LAMPS ARE OUT · R TO TRY AGAIN', 'bad');
  } else if (view && view.phase === 'ready') {
    banner(ctx, 'CLICK A DIFFERENCE ON EITHER PRINT TO BEGIN', 'good');
  } else {
    chips(ctx, run, view);
  }
  feedback(ctx, run, view);
  hintCard(ctx, run, view);
  ctx.restore();
}

/** The gold seal laid over both prints when a pass is cleared and the next is being dealt. */
export function drawPassClear(ctx, run) {
  const cx = BOARD.w / 2;
  const cy = 396;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(0.96, 0.96);
  ctx.rotate(-0.05);
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.fillStyle = wash('#22180f', 0.32);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 90, 0, Math.PI * 2);
  ctx.fillStyle = wash(GOLD, 0.96);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = wash(INK, 0.65);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 78, 0, Math.PI * 2);
  ctx.strokeStyle = wash(INK, 0.5);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.save();
  ctx.rotate(0.05);
  tracked(ctx, 'PASS', 0, -22, {
    size: 15,
    weight: 700,
    spacing: 4,
    colour: wash(INK, 0.8),
    align: 'center',
  });
  tracked(ctx, 'CLEARED', 0, 4, {
    size: 24,
    weight: 700,
    spacing: 2.4,
    colour: INK,
    align: 'center',
  });
  const next = run.passes[run.index + 1];
  tracked(ctx, next ? 'THE NEXT PRINT IS WAITING' : 'THAT WAS THE LAST PRINT', 0, 34, {
    size: 8.4,
    weight: 700,
    spacing: 1.4,
    colour: wash(INK, 0.72),
    align: 'center',
  });
  ctx.restore();
  ctx.restore();
}

/** Whether a board point falls on the hint card, so a click there spends a hint instead of searching. */
export function hitHint(x, y) {
  return x >= HINT.x && x <= HINT.x + HINT.w && y >= HINT.y && y <= HINT.y + HINT.h;
}
