// The frame around the prints: the counter of changes still hidden, which field is up, the clock, the
// chip row that fills as finds land, the line that reports the last find, and the hint button.
import { BOARD, COUNTER, PLATE, CLOCK, CHIPS, STATUS, HINT, PANELS, PANEL, FOOTER } from './layout.js';
import { UI, TYPE, tracked, trackedWidth, roundRect } from './theme.js';
import { CLOCK as CLOCK_RULES, remaining, foundCount, totalChanges, totalFound, fieldOf } from './session.js';

/** Paints the whole frame: header, captions, footer and the two print borders. */
export function drawHud(ctx, session, view, seconds) {
  ctx.save();
  ctx.fillStyle = UI.board;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  drawHeader(ctx, session, view, seconds);
  drawFooter(ctx, session, view, seconds);
  for (let print = 0; print < PANELS.length; print++) drawPrintFrame(ctx, print);
  ctx.restore();
}

function drawHeader(ctx, session, view, seconds) {
  // The counter: the number the judge looks for, at the largest size on the board.
  const field = fieldOf(session);
  const left = remaining(session);
  const found = foundCount(session);
  const total = field.measured.changes.length;
  panelBox(ctx, COUNTER.x, COUNTER.y, COUNTER.w, COUNTER.h, { fill: left === 0 ? UI.green : UI.panel });

  ctx.save();
  bigNumber(ctx, String(left), COUNTER.x + 14, COUNTER.y + COUNTER.h / 2 + 1, 42);
  const label = left === 1 ? 'CHANGE LEFT' : 'CHANGES LEFT';
  tracked(ctx, label, COUNTER.x + 80, COUNTER.y + 20, { size: 15, spacing: 1.5, colour: left === 0 ? '#0d3a2a' : UI.ink });
  tracked(ctx, `${found} OF ${total} FOUND`, COUNTER.x + 80, COUNTER.y + 41, {
    size: 15,
    spacing: 1.0,
    weight: 700,
    colour: left === 0 ? '#0d3a2a' : UI.coral,
  });
  ctx.restore();

  // Which field of the run this is, and the run's running total.
  panelBox(ctx, PLATE.x, PLATE.y, PLATE.w, PLATE.h, { fill: 'rgba(253, 246, 230, 0.1)' });
  const mid = PLATE.x + PLATE.w / 2;
  ctx.save();
  ctx.fillStyle = UI.panel;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 26px ${TYPE.display}`;
  ctx.fillText(field.title, mid, PLATE.y + 24);
  tracked(ctx, field.kicker, mid, PLATE.y + 47, { size: 13, spacing: 2.0, colour: UI.gold, align: 'center' });
  ctx.restore();

  // The clock: a ring that drains, the seconds inside it, and the field's name under it.
  drawClock(ctx, session, seconds);

  // Field dots: which of the three fields are behind us.
  const dots = session.fields.length;
  const dotW = 14;
  const gap = 8;
  const totalW = dots * dotW + (dots - 1) * gap;
  const dotX = CHIPS.x;
  for (let i = 0; i < dots; i++) {
    const done = i < session.index || session.won;
    const on = i === session.index;
    ctx.save();
    roundRect(ctx, dotX + i * (dotW + gap), FOOTER.y - 18, dotW, 6, 3);
    ctx.fillStyle = done ? UI.green : on ? UI.coral : 'rgba(253, 246, 230, 0.24)';
    ctx.fill();
    ctx.restore();
  }
  tracked(ctx, `${totalFound(session)} OF ${totalChanges(session)} CHANGES OVER THREE FIELDS`, dotX + totalW + 12, FOOTER.y - 15, {
    size: 11,
    spacing: 1.4,
    colour: 'rgba(253, 246, 230, 0.5)',
  });
}

function drawClock(ctx, session, seconds) {
  const cx = CLOCK.x + 34;
  const cy = CLOCK.y + CLOCK.h / 2;
  const r = 24;
  const share = Math.max(0, Math.min(1, session.timeLeft / CLOCK_RULES.perField));
  const low = session.timeLeft <= 12;
  const pulse = low ? 0.5 + 0.5 * Math.sin(seconds * 9) : 0;

  panelBox(ctx, CLOCK.x, CLOCK.y, CLOCK.w, CLOCK.h, { fill: 'rgba(253, 246, 230, 0.1)' });
  ctx.save();
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(253, 246, 230, 0.18)';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = low ? UI.coral : UI.gold;
  ctx.globalAlpha = low ? 0.75 + 0.25 * pulse : 1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = low ? UI.coral : UI.panel;
  ctx.font = `700 19px ${TYPE.display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(Math.ceil(session.timeLeft)), cx, cy + 1);
  ctx.restore();

  const tx = CLOCK.x + 72;
  tracked(ctx, low ? 'TIME IS SHORT' : 'TIME IN THE FIELD', tx, CLOCK.y + 22, {
    size: 11,
    spacing: 1.6,
    colour: low ? UI.coral : 'rgba(253, 246, 230, 0.62)',
  });
  ctx.save();
  ctx.fillStyle = UI.panel;
  ctx.font = `700 15px ${TYPE.display}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(`+${CLOCK_RULES.findBonus}s a find`, tx, CLOCK.y + 40);
  ctx.fillStyle = 'rgba(253, 246, 230, 0.62)';
  ctx.font = `700 13px ${TYPE.display}`;
  ctx.fillText(`-${CLOCK_RULES.missCost}s a miss`, tx, CLOCK.y + 56);
  ctx.restore();
}

function drawPrintFrame(ctx, print) {
  const p = PANELS[print];
  ctx.save();
  roundRect(ctx, p.x - 5, p.y - 5, PANEL.w + 10, PANEL.h + 10, 10);
  ctx.fillStyle = 'rgba(253, 246, 230, 0.92)';
  ctx.fill();
  ctx.restore();
}

function drawFooter(ctx, session, view, seconds) {
  if (session.won) {
    drawRibbon(ctx, 'ALL 21 CHANGES FOUND', 'THREE FIELDS CLEARED · PRESS R TO RIDE AGAIN', UI.gold, UI.ink);
  } else if (session.lost) {
    drawRibbon(ctx, 'THE FIELD WENT DARK', `${totalFound(session)} OF ${totalChanges(session)} CHANGES BEFORE THE CLOCK RAN OUT · R TO RETRY`, UI.coral, '#fff6ec');
  } else if (session.startedAt === 0) {
    drawRibbon(ctx, 'BALLOON RALLY', `CLICK EITHER PRINT TO BEGIN · ${remaining(session)} CHANGES HIDDEN IN THE ${fieldOf(session).title.toUpperCase()}`, UI.gold, UI.ink);
  } else {
    drawChips(ctx, session);
    drawHintButton(ctx, session, seconds);
  }

  // What the last find was called, so the ledger names the hunt rather than counting it.
  if (!session.won && !session.lost && session.startedAt !== 0) {
    tracked(ctx, statusLine(session), CHIPS.x, STATUS.y + 12, {
      size: 13,
      spacing: 0.9,
      weight: 700,
      colour: session.found.size === 0 && session.misses === 0 ? 'rgba(253, 246, 230, 0.55)' : UI.panel,
    });
  } else if (!session.won && !session.lost) {
    tracked(ctx, statusLine(session), CHIPS.x, STATUS.y + 12, {
      size: 13,
      spacing: 0.9,
      weight: 700,
      colour: 'rgba(253, 246, 230, 0.55)',
    });
  }
  if (session.won) {
    tracked(ctx, `${totalFound(session)} OF ${totalChanges(session)} CHANGES OVER THREE FIELDS · BEST STREAK ${session.bestStreak} · ${session.misses} MISS${session.misses === 1 ? '' : 'ES'}`, CHIPS.x + 20, STATUS.y + 12, {
      size: 12,
      spacing: 1.2,
      colour: 'rgba(253, 246, 230, 0.62)',
    });
  }
}

/** The chip row: one chip per change in the field, filled and numbered as finds land. */
function drawChips(ctx, session) {
  const changes = fieldOf(session).measured.changes;
  const chipW = 40;
  const gap = 6;
  let x = CHIPS.x;
  for (const change of changes) {
    const hit = session.found.has(`${session.index}:${change.id}`);
    ctx.save();
    roundRect(ctx, x, CHIPS.y, chipW, 30, 8);
    ctx.fillStyle = hit ? UI.coral : 'rgba(253, 246, 230, 0.1)';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = hit ? UI.coral : 'rgba(253, 246, 230, 0.3)';
    ctx.stroke();
    ctx.fillStyle = hit ? '#fff6ec' : 'rgba(253, 246, 230, 0.55)';
    ctx.font = `700 15px ${TYPE.display}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(change.number), x + chipW / 2, CHIPS.y + 16);
    ctx.restore();
    x += chipW + gap;
  }
}

/** A band across the footer that states the run's condition without covering either print. */
function drawRibbon(ctx, title, sub, fill, ink) {
  ctx.save();
  roundRect(ctx, CHIPS.x, CHIPS.y - 2, 1104, 74, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.font = `700 30px ${TYPE.display}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, CHIPS.x + 20, CHIPS.y + 24);
  tracked(ctx, sub, CHIPS.x + 22, CHIPS.y + 50, { size: 13, spacing: 1.5, colour: ink });
  ctx.restore();
}

function statusLine(session) {
  if (session.won) return `ALL ${totalChanges(session)} FOUND · THE NIGHT GLOW IS COMPLETE`;
  if (session.lost) return 'THE FIELD WENT DARK · R TO START THE RALLY AGAIN';
  if (session.lastFind) {
    const ago = session.lastFind;
    return `${ago.number}. ${ago.label.toUpperCase()} · +${CLOCK_RULES.findBonus}s · STREAK ${session.streak}`;
  }
  if (session.misses > 0) return `${session.misses} MISS${session.misses === 1 ? '' : 'ES'} · NOTHING THERE`;
  return 'TWO PRINTS OF ONE FIELD · CLICK A CHANGE ON EITHER PRINT';
}

function drawHintButton(ctx, session, seconds) {
  const x = HINT.x;
  const y = HINT.y;
  const w = HINT.w;
  const h = HINT.h;
  const armed = session.hintsLeft > 0;
  ctx.save();
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = armed ? UI.gold : 'rgba(253, 246, 230, 0.1)';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = armed ? UI.gold : 'rgba(253, 246, 230, 0.24)';
  ctx.stroke();
  tracked(ctx, 'HINT', x + 16, y + 22, { size: 15, spacing: 2.6, colour: armed ? UI.ink : 'rgba(253, 246, 230, 0.4)' });
  ctx.font = `700 20px ${TYPE.display}`;
  ctx.fillStyle = armed ? UI.ink : 'rgba(253, 246, 230, 0.4)';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(`[H] ${session.hintsLeft}`, x + w - 16, y + 22);
  ctx.textAlign = 'left';
  ctx.font = `700 12px ${TYPE.display}`;
  ctx.fillText(`costs ${CLOCK_RULES.hintCost}s · shows one change`, x + 16, y + 44);
  ctx.fillStyle = armed ? 'rgba(21, 27, 40, 0.66)' : 'rgba(253, 246, 230, 0.34)';
  ctx.fillText('M mutes · R restarts · arrows walk', x + 16, y + 62);
  ctx.restore();
}

function panelBox(ctx, x, y, w, h, { fill = UI.panel } = {}) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(253, 246, 230, 0.16)';
  ctx.stroke();
  ctx.restore();
}

function bigNumber(ctx, text, x, cy, size) {
  ctx.save();
  ctx.font = `700 ${size}px ${TYPE.display}`;
  ctx.fillStyle = UI.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, cy);
  ctx.restore();
}

/** The hint button's box, for a click test. */
export function hitHint(x, y) {
  return x >= HINT.x && x <= HINT.x + HINT.w && y >= HINT.y && y <= HINT.y + HINT.h;
}

export { trackedWidth };
