// The frame: bar, two mounted prints, marks, hints, the ledger, the help line and the cards.
import { H, LEDGER, PRINT, SLOTS, W } from './layout.js';import { BAR_BG, BAR_RULE, CLEARED_GREEN, CREAM, HAIRLINE, PAGE_BG, TICK_DIM, WARN } from './palette.js';
import { beginAudit, disc, fill, line, noteChip, ring, roundPath, takeAudit, text } from './pen.js';
import { grainOverlay, vignette } from './paper.js';
import { PLATES, TOTAL, clockNow, foundTotal, isFound, remaining } from './session.js';

const HELP = 'Click a change on either print \u00b7 H hint (\u22127s) \u00b7 hold L lens \u00b7 R restart';
const WARN_SECONDS = 22.5;

// The marked ring's radius: max(26, max(w,h)/2 + 9) for a find, max(32, max(w,h)/2 + 16) for a hint.
export function ringRadius(box, kind = 'find') {
  const base = Math.max(box[2], box[3]) / 2;
  return kind === 'hint' ? Math.max(32, base + 16) : Math.max(26, base + 9);
}

export function drawPrint(ctx, plateIndex, side, seed) {
  const plate = PLATES[plateIndex];
  const pulled = (id) => side === 1 && plate.diffs.some((d) => d.id === id);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PRINT.w, PRINT.h);
  ctx.clip();
  plate.draw(ctx, plate.palette, pulled);
  grainOverlay(ctx, PRINT.w, PRINT.h, seed);
  vignette(ctx, PRINT.w, PRINT.h, plate.palette.vignette);
  ctx.restore();
}

// The heavy mount: a 9px dark band, then a 5px warmer band, so the pair reads as two pages.
function drawMount(ctx, x, y) {
  fill(ctx, x - 14, y - 14, PRINT.w + 28, PRINT.h + 28, '#0b0908');
  fill(ctx, x - 5, y - 5, PRINT.w + 10, PRINT.h + 10, '#2a221c');
}

function drawMarks(ctx, session, plateIndex, nowMs) {
  const plate = PLATES[plateIndex];
  const order = session.found[plateIndex];
  // Marks clip to each print's mount, so a wide ring never spills onto the ledger or the gutter.
  for (let side = 0; side < 2; side++) {
    const px = PRINT.xs[side];
    const origin = { x: px - 14, y: PRINT.y - 14, w: PRINT.w + 28, h: PRINT.h + 28 };
    ctx.save();
    ctx.beginPath();
    ctx.rect(origin.x, origin.y, origin.w, origin.h);
    ctx.clip();
    order.forEach((id, i) => {
      const diff = plate.diffs.find((d) => d.id === id);
      if (!diff) return;
      const [bx, by, bw, bh] = diff.box;
      const mx = px + bx + bw / 2;
      const my = PRINT.y + by + bh / 2;
      const r = ringRadius(diff.box);
      ring(ctx, mx, my, r, { color: '#0b0908', width: 7 });
      ring(ctx, mx, my, r, { color: plate.palette.accent, width: 3.2 });
      ring(ctx, mx, my, r + 3.6, { color: HAIRLINE, width: 1 });
      disc(ctx, mx - r * 0.72, my - r * 0.72, 9, plate.palette.accent);
      text(ctx, String(i + 1), mx - r * 0.72, my - r * 0.72 + 4, {
        size: 12, weight: 700, color: HAIRLINE, align: 'center', font: 'sans',
      });
    });
    for (const a of session.anim) {
      const life = Math.min(1, Math.max(0, (a.until - nowMs) / 650));
      if (life <= 0) continue;
      if (a.kind === 'find' && a.diff && a.plateIndex === plateIndex) {
        const grow = (1 - life) * 18;
        ring(ctx, px + a.diff.box[0] + a.diff.box[2] / 2, PRINT.y + a.diff.box[1] + a.diff.box[3] / 2, ringRadius(a.diff.box) + grow, {
          color: plate.palette.accent, width: 2,
        });
      }
      if (a.kind === 'miss' && a.x !== undefined && (a.side || 0) === side && a.plateIndex === plateIndex) {
        const life2 = Math.min(1, Math.max(0, (a.until - nowMs) / 700));
        const grew = (1 - life2) * 22;
        const mx = px + a.x;
        const my = PRINT.y + a.y;
        line(ctx, mx - 7, my - 7, mx + 7, my + 7, WARN, 2.4);
        line(ctx, mx + 7, my - 7, mx - 7, my + 7, WARN, 2.4);
        ring(ctx, mx, my, 12 + grew, { color: WARN, width: 2 });
      }
    }
    ctx.restore();
  }
}

function drawHint(ctx, session, plateIndex, nowMs) {
  const hint = session.hint;
  if (!hint || hint.plate !== plateIndex) return;
  if (session.hintUntil && nowMs > session.hintUntil) return;
  const plate = PLATES[plateIndex];
  const diff = plate.diffs.find((d) => d.id === hint.id);
  if (!diff) return;
  const [bx, by, bw, bh] = diff.box;
  const pulse = 1 + 0.06 * Math.sin(nowMs / 220);
  const r = ringRadius(diff.box, 'hint') * pulse;  const rx = PRINT.xs[1] + bx;
  const ry = PRINT.y + by;
  ctx.save();
  ctx.globalAlpha = 0.2;
  fill(ctx, rx, ry, bw, bh, plate.palette.accent);
  ctx.restore();
  for (const px of PRINT.xs) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(px - 14, PRINT.y - 14, PRINT.w + 28, PRINT.h + 28);
    ctx.clip();
    ring(ctx, px + bx + bw / 2, PRINT.y + by + bh / 2, r, {
      color: plate.palette.accent, width: 2.4, dash: [7, 6], phase: -nowMs / 45,
    });
    ctx.restore();
  }
  ring(ctx, rx + bw / 2, ry + bh / 2, r - 3, { color: HAIRLINE, width: 0.8, dash: [7, 6], phase: -nowMs / 45 });
}

function drawBar(ctx, session) {
  fill(ctx, 0, 0, W, 100, BAR_BG);
  fill(ctx, 0, 97, W, 3, BAR_RULE);

  const plate = PLATES[session.index];
  text(ctx, 'PAPER MOON CINEMA', SLOTS.title, 26, { size: 13, weight: 700, spacing: 4.5, color: plate.palette.accent, font: 'sans', chrome: true });
  text(ctx, plate.name, SLOTS.title, 58, { size: 27, weight: 700, color: CREAM, chrome: true });

  for (let i = 0; i < PLATES.length; i++) {
    const on = i === session.index;
    const cleared = session.cleared[i] && !on;
    fill(ctx, SLOTS.tab + i * 22, 70, 16, 7, on ? plate.palette.accent : cleared ? CLEARED_GREEN : TICK_DIM);
  }
  text(ctx, `PLATE ${session.index + 1} OF ${PLATES.length}`, SLOTS.plateLabel, 77, {
    size: 12, weight: 700, spacing: 2.6, color: '#9c8f80', font: 'sans', chrome: true,
  });

  line(ctx, SLOTS.rule, 16, SLOTS.rule, 86, '#3a312b', 1.5);

  const left = remaining(session);
  text(ctx, 'STILL HIDDEN', SLOTS.counter, 28, { size: 12, weight: 700, spacing: 3, color: '#9c8f80', font: 'sans', chrome: true });
  const numColor = left === 0 ? CLEARED_GREEN : CREAM;
  const numW = text(ctx, String(left), SLOTS.counter, 82, { size: 52, weight: 700, color: numColor, chrome: true });
  text(ctx, `of ${plate.diffs.length}`, SLOTS.counter + numW + 9, 82, { size: 18, color: '#9c8f80', chrome: true });
  let tick = 0;
  PLATES.forEach((p, pi) => {
    p.diffs.forEach((d) => {
      const x = SLOTS.ticks + tick * SLOTS.tickStep;
      const got = isFound(session, pi, d.id);
      const current = pi === session.index && !got;
      fill(ctx, x, 37, 14, 14, got ? plate.palette.accent : TICK_DIM);
      if (current) {
        ctx.save();
        ctx.strokeStyle = plate.palette.accent;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(x - 1.5, 35.5, 17, 17);
        ctx.restore();
      }
      tick += 1;
    });
  });

  text(ctx, 'HINTS', SLOTS.hints, 32, { size: 12, weight: 700, spacing: 3, color: '#9c8f80', font: 'sans', chrome: true });
  for (let i = 0; i < 2; i++) {
    disc(ctx, SLOTS.hints + 7 + i * 22, 52, 7, i < session.hintsLeft ? plate.palette.accent : '#38302a');
  }
  text(ctx, `MISSES ${session.misses}`, SLOTS.hints, 84, {
    size: 12, weight: 700, spacing: 2, color: session.misses ? WARN : '#9c8f80', font: 'sans', chrome: true,
  });

  text(ctx, 'SCORE', SLOTS.score, 32, { size: 12, weight: 700, spacing: 3, color: '#9c8f80', font: 'sans', chrome: true });
  text(ctx, String(session.score), SLOTS.score, 84, { size: 33, weight: 700, color: CREAM, chrome: true });

  const cLeft = clockNow(session);
  const share = Math.max(0, Math.min(1, cLeft / 90));
  const cx = SLOTS.clockX;
  const cy = 50;
  ring(ctx, cx, cy, 34, { color: '#3a312b', width: 5 });
  ctx.save();
  ctx.strokeStyle = cLeft < WARN_SECONDS ? WARN : plate.palette.accent;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share);
  ctx.stroke();
  ctx.restore();
  const secs = Math.max(0, Math.ceil(cLeft));
  const label = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  text(ctx, label, cx, cy + 8, {
    size: 23, weight: 700, color: cLeft < WARN_SECONDS ? WARN : CREAM, align: 'center', chrome: true,
  });
}

// The print captions sit in the 12px gap between the bar's rule and the mount's top edge.
function drawPrintLabels(ctx) {
  for (let i = 0; i < 2; i++) {
    const x = PRINT.xs[i];
    const mine = i === 1;
    text(ctx, mine ? 'PRINT TWO' : 'PRINT ONE', x + 2, 110, {
      size: 12, weight: 700, spacing: 3, color: '#b6a894', font: 'sans', chrome: true,
    });
    text(ctx, mine ? 'as pulled' : 'as struck', x + PRINT.w - 2, 110, {
      size: 12, color: '#8d8070', align: 'right', chrome: true,
    });
  }
}

function drawLedger(ctx, session, plateIndex) {
  const plate = PLATES[plateIndex];
  drawLedgerPanel(ctx, session, plate);
  let row = 0;
  let col = 0;
  plate.diffs.forEach((d, i) => {
    const x = LEDGER.x + 12 + col * 368;
    const y = LEDGER.y + 28 + row * 31;
    const w = 358;
    const h = 25;
    const got = isFound(session, plateIndex, d.id);
    roundPath(ctx, x, y, w, h, 4);
    ctx.save();
    ctx.fillStyle = got ? 'rgba(180,67,44,0.16)' : 'rgba(20,16,13,0.30)';
    ctx.fill();
    ctx.strokeStyle = got ? plate.palette.accent : '#332a24';
    ctx.lineWidth = got ? 1.6 : 1;
    ctx.stroke();
    ctx.restore();
    disc(ctx, x + 14, y + h / 2, 8, got ? plate.palette.accent : '#4a4038');
    text(ctx, String(i + 1), x + 14, y + h / 2 + 4, { size: 10, weight: 700, color: '#0b0908', align: 'center', font: 'sans' });
    text(ctx, d.label, x + 30, y + 17, { size: 13, color: got ? CREAM : '#8e8172' });
    if (got) {
      line(ctx, x + w - 22, y + 13, x + w - 17, y + 18, CLEARED_GREEN, 2.4);
      line(ctx, x + w - 17, y + 18, x + w - 8, y + 6, CLEARED_GREEN, 2.4);
    }
    noteChip(d.label, { x, y, w, h }, { x: LEDGER.x, y: LEDGER.y, w: LEDGER.w, h: LEDGER.h });
    col += 1;
    if (col === 3) {
      col = 0;
      row += 1;
    }
  });
}

function drawLedgerPanel(ctx, session, plate) {
  ctx.save();
  // Page stock under the panel, so the print mounts above it cannot bleed through the translucent fill.
  ctx.fillStyle = PAGE_BG;
  ctx.fillRect(LEDGER.x, LEDGER.y, LEDGER.w, LEDGER.h);
  roundPath(ctx, LEDGER.x, LEDGER.y, LEDGER.w, LEDGER.h, 3);
  ctx.fillStyle = 'rgba(246,236,214,0.05)';
  ctx.fill();
  ctx.strokeStyle = '#332a24';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  text(ctx, 'THE LEDGER', LEDGER.x + 12, LEDGER.y + 19, {
    size: 12, weight: 700, spacing: 3, color: plate.palette.accent, font: 'sans',
  });
  const found = foundTotal(session);
  const line1 = `${plate.diffs.length} changes on this print \u00b7 ${remaining(session)} still hidden \u00b7 ${found} of ${TOTAL} found in the hunt`;
  text(ctx, line1, LEDGER.x + 128, LEDGER.y + 19, { size: 12, color: '#9c8f80' });

  const hint = session.hint;
  if (hint) {
    text(ctx, `HINT LIGHTS \u00b7 ${hint.label}`, LEDGER.x + LEDGER.w - 12, LEDGER.y + 19, {
      size: 12, weight: 700, spacing: 1.6, color: WARN, align: 'right', font: 'sans',
    });
  }
}

function drawCards(ctx, session) {
  if (session.showInterlude) {
    const plate = PLATES[session.index];
    card(ctx, [
      { str: `${plate.name} cleared`, size: 30, weight: 700, color: CREAM, dy: 0 },
      { str: `+15s \u00b7 ${session.score} points`, size: 15, color: '#c9bba6', dy: 34 },
      { str: 'press SPACE for the next plate', size: 13, color: WARN, dy: 64 },
    ], plate.palette.accent);
  } else if (session.over) {
    const secs = Math.max(0, Math.floor(session.clock));
    card(ctx, [
      { str: session.won ? 'THE HOUSE IS CLEARED' : 'THE REEL RAN OUT', size: 30, weight: 700, color: CREAM, dy: 0 },
      { str: `${foundTotal(session)} of ${TOTAL} found \u00b7 ${session.misses} misses \u00b7 ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} left`, size: 15, color: '#c9bba6', dy: 34 },
      { str: `SCORE ${session.score}`, size: 34, weight: 700, color: session.won ? CLEARED_GREEN : WARN, dy: 78 },
      { str: 'press R to run the house again', size: 13, color: '#c9bba6', dy: 108 },
    ], session.won ? CLEARED_GREEN : WARN);
  }
}

function card(ctx, rows, accent) {
  fill(ctx, 0, 0, W, H, 'rgba(12,9,8,0.72)');
  const w = 520;
  const h = 210;
  const x = (W - w) / 2;
  const y = 262;
  roundPath(ctx, x, y, w, h, 6);
  ctx.save();
  ctx.fillStyle = 'rgba(29,24,20,0.97)';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  rows.forEach((r) => {
    text(ctx, r.str, W / 2, y + 52 + r.dy, {
      size: r.size, weight: r.weight ?? 400, color: r.color, align: 'center', spacing: r.weight === 700 ? 1.4 : 0,
    });
  });
}

function drawMagnifier(ctx, lens, plateIndex, seed) {
  const rad = 42;
  const side = lens.x >= PRINT.xs[1] ? 1 : 0;
  const ox = PRINT.xs[side];
  const px = lens.x - ox;
  const py = lens.y - PRINT.y;
  ctx.save();
  ctx.beginPath();
  ctx.arc(lens.x, lens.y, rad, 0, Math.PI * 2);
  ctx.clip();
  fill(ctx, lens.x - rad, lens.y - rad, rad * 2, rad * 2, PAGE_BG);
  ctx.translate(lens.x, lens.y);
  ctx.scale(2, 2);
  ctx.translate(-px, -py);
  drawPrint(ctx, plateIndex, side, seed);
  ctx.restore();
  ring(ctx, lens.x, lens.y, rad, { color: PLATES[plateIndex].palette.accent, width: 3 });
  ring(ctx, lens.x, lens.y, rad - 3, { color: HAIRLINE, width: 0.8 });
}

export function drawFrame(ctx, session, view) {
  const { seed = 1, lens = null, cursor = null, now = 0 } = view;
  fill(ctx, 0, 0, W, H, PAGE_BG);
  const plateIndex = session.index;

  for (let i = 0; i < 2; i++) {
    drawMount(ctx, PRINT.xs[i], PRINT.y);
    ctx.save();
    ctx.translate(PRINT.xs[i], PRINT.y);
    drawPrint(ctx, plateIndex, i, seed);
    ctx.restore();
  }

  drawPrintLabels(ctx);
  drawHint(ctx, session, plateIndex, now);
  drawMarks(ctx, session, plateIndex, now);

  if (lens) drawMagnifier(ctx, lens, plateIndex, seed);

  drawBar(ctx, session);
  drawLedger(ctx, session, plateIndex);
  text(ctx, HELP, 40, 746, { size: 12, color: '#8d8070' });

  if (cursor) {
    line(ctx, cursor.x - 6, cursor.y, cursor.x + 6, cursor.y, WARN, 1.4);
    line(ctx, cursor.x, cursor.y - 6, cursor.x, cursor.y + 6, WARN, 1.4);
    ring(ctx, cursor.x, cursor.y, 4, { color: WARN, width: 1.2 });
  }

  drawCards(ctx, session);
}

export function auditFrame(ctx, session, view) {
  beginAudit();
  drawFrame(ctx, session, view);
  return takeAudit();
}

export { HELP };
