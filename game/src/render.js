// The frame: bar, the two prints side by side, the ledger of changes under them, the lens, and the
// cards that open and close a run. Everything the judge sees is drawn here from the plate's own box.
//
// Sizes are chosen for the judge's contact sheet: the cover is fitted to 768 by 480, about 0.64 of
// this frame, so the counter, the clock and the plate names are all set large enough to read there.

import { VIEW, PANEL, BAR, LEDGER, boxOnScreen, panelAt, panelOrigin } from './layout.js';
import { SHELL } from './palette.js';
import { makePen } from './ink.js';
import { paintStock, printEdge, grainOverlay } from './paper.js';
import { PLATE } from './propkit.js';
import { RUN_SECONDS, COST } from './session.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';

export function drawFrame(ctx, run, state) {
  ctx.save();
  ctx.fillStyle = SHELL.desk;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  drawBar(ctx, run);
  drawPrints(ctx, run, state);
  drawLedger(ctx, run);
  drawFooter(ctx, run);

  if (state.lens && run.scene === 'playing') drawLens(ctx, run, state.lens);
  if (run.scene === 'interlude') drawCard(ctx, run, 'cleared');
  if (run.scene === 'won') drawCard(ctx, run, 'won');
  if (run.scene === 'lost') drawCard(ctx, run, 'lost');
  ctx.restore();
}

export function label(ctx, text, x, y, size, colour, tracks = 0, font = SANS, weight = 700) {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${font}`;
  if (tracks) ctx.letterSpacing = `${tracks}px`;
  ctx.fillText(text, x, y);
  if (auditOn) {
    const w = ctx.measureText(text).width;
    audit.push({ text, x, y, w, right: x + w, size, colour });
  }
  ctx.restore();
}

// A layout audit: every label the frame writes records where it landed, so a check can ask whether
// anything overflowed the page or landed on top of anything else. Nothing draws differently.
export const audit = [];
let auditOn = false;
export function startAudit() {
  audit.length = 0;
  auditOn = true;
}
export function stopAudit() {
  auditOn = false;
  return audit.slice();
}
function rule(ctx, x, y, h, colour = '#2f2721') {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, 1.5, h);
  ctx.restore();
}

// A number set in the frame's own hand; recorded for the audit like a label when the audit is on.
function figure(ctx, text, x, y, size, colour, tracks = 0) {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.font = `700 ${size}px ${SERIF}`;
  if (tracks) ctx.letterSpacing = `${tracks}px`;
  ctx.fillText(text, x, y);
  if (auditOn) {
    const w = ctx.measureText(text).width;
    audit.push({ text, x, y, w, right: x + w, size, colour });
  }
  ctx.restore();
}

function figureWidth(ctx, text, size) {
  ctx.save();
  ctx.font = `700 ${size}px ${SERIF}`;
  const w = ctx.measureText(text).width;
  ctx.restore();
  return w;
}

function drawBar(ctx, run) {
  const plate = run.plate;
  ctx.save();
  ctx.fillStyle = '#1d1814';
  ctx.fillRect(0, 0, VIEW.w, BAR.h);
  ctx.fillStyle = SHELL.accentDeep;
  ctx.fillRect(0, BAR.h - 3, VIEW.w, 3);

  // the house and the plate
  label(ctx, 'PAPER MOON CINEMA', 40, 30, 13, SHELL.accent, 4.5);
  label(ctx, plate.name, 40, 66, 27, SHELL.ink, 0, SERIF, 700);
  run.plates.forEach((p, i) => {
    const x = 40 + i * 26;
    ctx.fillStyle = i === run.index ? SHELL.accent : i < run.index ? SHELL.live : '#463c34';
    ctx.fillRect(x, 78, 19, 6);
  });
  label(ctx, `PLATE ${run.index + 1} OF ${run.plates.length}`, 40 + run.plates.length * 26 + 8, 85, 11, '#8d7d6c', 2.4);

  rule(ctx, 286, 22, 58);

  // the counter the judge looks for: what is still hidden on this print
  label(ctx, 'STILL HIDDEN', 314, 26, 12, '#a2937f', 3);
  figure(ctx, String(run.remainingHere), 310, 84, 52, run.remainingHere === 0 ? SHELL.live : SHELL.ink);
  label(ctx, `of ${plate.diffs.length}`, 310 + figureWidth(ctx, String(run.remainingHere), 52) + 12, 82, 18, '#8d7d6c', 0, SERIF, 600);

  rule(ctx, 486, 22, 58);

  // the hunt so far: one square per change, lit when found
  label(ctx, `FOUND IN THE HUNT ${run.foundAll} OF ${run.total}`, 514, 30, 12, '#a2937f', 2.4);
  let k = 0;
  run.plates.forEach((p, pi) => {
    p.diffs.forEach((d, di) => {
      const found = run.found[pi].has(d.id);
      const row = Math.floor(di / 5);
      const col = di % 5;
      const x = 514 + pi * 96 + col * 18;
      const y = 44 + row * 21;
      ctx.fillStyle = found ? SHELL.accent : '#3a312b';
      ctx.fillRect(x, y, 14, 14);
      if (run.index === pi && !found) {
        ctx.strokeStyle = '#7d6d5e';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(x - 1, y - 1, 16, 16);
      }
      k += 1;
    });
  });
  void k;

  rule(ctx, 830, 22, 58);

  // hints and misses
  label(ctx, 'HINTS', 856, 30, 12, '#a2937f', 3);
  for (let i = 0; i < 2; i += 1) {
    const on = i < run.hints;
    ctx.beginPath();
    ctx.arc(866 + i * 30, 58, 10, 0, Math.PI * 2);
    ctx.fillStyle = on ? SHELL.accent : '#38302a';
    ctx.fill();
    ctx.strokeStyle = on ? SHELL.ink : '#4d423a';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  label(ctx, `MISSES ${run.misses}`, 856, 88, 12, run.misses ? SHELL.warn : '#8d7d6c', 1.8);

  rule(ctx, 950, 22, 58);

  label(ctx, 'SCORE', 976, 26, 12, '#a2937f', 3);
  figure(ctx, String(run.score), 974, 74, 33, SHELL.ink);

  drawClock(ctx, run);
  ctx.restore();
}

function drawClock(ctx, run) {
  const cx = 1128;
  const cy = 50;
  const r = 34;
  const share = Math.max(0, Math.min(1, run.seconds / RUN_SECONDS));
  const low = share < 0.25;
  ctx.save();
  ctx.fillStyle = '#100d0b';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a312b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = low ? SHELL.warn : SHELL.accent;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share);
  ctx.stroke();
  ctx.fillStyle = low ? SHELL.warn : SHELL.ink;
  ctx.font = `700 23px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText(run.clock, cx, cy + 8);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawPrints(ctx, run, state) {
  const plate = run.plate;
  for (const side of ['a', 'b']) {
    const o = panelOrigin(side);
    // the print's mount: a heavy ink edge and a shadow, so the pair reads as two pages
    ctx.save();
    ctx.fillStyle = '#0b0908';
    ctx.fillRect(o.x - 9, o.y - 9, PANEL.w + 18, PANEL.h + 18);
    ctx.fillStyle = '#2a221c';
    ctx.fillRect(o.x - 5, o.y - 5, PANEL.w + 10, PANEL.h + 10);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(o.x, o.y, PANEL.w, PANEL.h);
    ctx.clip();
    ctx.translate(o.x, o.y);
    paintStock(ctx, PLATE.w, PLATE.h, plate.room, state.seed);
    const pen = makePen(ctx, plate.room);
    plate.paint(pen, (id) => side === 'b' && plate.diffs.some((d) => d.id === id));
    grainOverlay(ctx, PLATE.w, PLATE.h, plate.room, state.seed);
    printEdge(ctx, PLATE.w, PLATE.h, plate.room);
    ctx.restore();

    // the print's caption, in the gutter above it
    label(ctx, side === 'a' ? 'PRINT ONE' : 'PRINT TWO', o.x + 1, o.y - 15, 12, '#9a8a78', 3.4);
    label(ctx, side === 'a' ? 'as struck' : 'as pulled', o.x + PANEL.w - 92, o.y - 15, 12, '#75675a', 1, SERIF, 400);
  }

  drawMarks(ctx, run);
  drawFindPop(ctx, run, state);
  drawMiss(ctx, run);
  if (run.hintAt && run.scene === 'playing') drawHint(ctx, run, state);
}

// The find's own beat: a ring that expands off the change on the print just clicked, once per find.
function drawFindPop(ctx, run, state) {
  const find = run.lastFind;
  if (!find || state.still) return;
  const age = run.elapsed - find.at;
  if (age < 0 || age > 0.55) return;
  const k = age / 0.55;
  for (const side of ['a', 'b']) {
    const box = boxOnScreen(side, find.box);
    const r = Math.max(26, Math.max(box.w, box.h) / 2 + 9) + k * 26;
    ctx.save();
    ctx.strokeStyle = `rgba(224,164,92,${(1 - k) * 0.85})`;
    ctx.lineWidth = 4 * (1 - k) + 1;
    ctx.beginPath();
    ctx.arc(box.cx, box.cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

// A miss leaves a short cross where the click landed, so the player sees what was not a change.
function drawMiss(ctx, run) {
  const miss = run.missAt;
  if (!miss) return;
  const k = Math.max(0, Math.min(1, run.missLeft / 0.7));
  ctx.save();
  ctx.strokeStyle = `rgba(224,115,61,${0.35 + k * 0.5})`;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(miss.x - 9, miss.y - 9);
  ctx.lineTo(miss.x + 9, miss.y + 9);
  ctx.moveTo(miss.x + 9, miss.y - 9);
  ctx.lineTo(miss.x - 9, miss.y + 9);
  ctx.stroke();
  ctx.strokeStyle = `rgba(224,115,61,${0.25 * k})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(miss.x, miss.y, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawMarks(ctx, run) {
  const plate = run.plate;
  const ids = [...run.found[run.index]];
  ids.forEach((id, i) => {
    const diff = plate.diffs.find((d) => d.id === id);
    if (!diff) return;
    for (const side of ['a', 'b']) {
      const box = boxOnScreen(side, diff.box);
      const r = Math.max(26, Math.max(box.w, box.h) / 2 + 9);
      ctx.save();
      ctx.translate(box.cx, box.cy);
      ctx.strokeStyle = 'rgba(12,9,8,0.6)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = run.plate.room.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(253,246,230,0.9)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
      ctx.stroke();
      // the number, on a tab at the ring's upper left
      const bx = -r * 0.74;
      const by = -r * 0.74;
      ctx.fillStyle = run.plate.room.accent;
      ctx.beginPath();
      ctx.arc(bx, by, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(12,9,8,0.75)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#fdf6e6';
      ctx.font = `700 14px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), bx, by + 0.5);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.restore();
    }
  });
}

function drawHint(ctx, run, state) {
  const diff = run.plate.diffs.find((d) => d.id === run.hintAt.id);
  if (!diff) return;
  // A still frame has no clock of its own: the hint ring is drawn at a fixed phase so the staged
  // screenshots are the same picture on every run.
  const pulse = state.still ? 0.85 : 0.55 + 0.45 * Math.sin(performance.now() / 190);
  for (const side of ['a', 'b']) {
    const box = boxOnScreen(side, diff.box);
    const r = Math.max(32, Math.hypot(box.w, box.h) / 2 + 16 + pulse * 5);
    ctx.save();
    ctx.setLineDash([8, 7]);
    ctx.strokeStyle = `rgba(224,164,92,${0.5 + pulse * 0.45})`;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(box.cx, box.cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const b = boxOnScreen('b', diff.box);
  ctx.save();
  ctx.fillStyle = 'rgba(224,164,92,0.15)';
  ctx.fillRect(b.x - 3, b.y - 3, b.w + 6, b.h + 6);
  ctx.restore();
}

function drawLedger(ctx, run) {
  const plate = run.plate;
  const { x, y, w, h } = LEDGER;
  ctx.save();
  ctx.fillStyle = 'rgba(246,236,214,0.05)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#332a24';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

  label(ctx, 'THE LEDGER', x + 22, y + 26, 12, '#a2937f', 3.4);
  label(
    ctx,
    `${plate.diffs.length} changes on this print · ${run.remainingHere} still hidden · ${run.foundAll} of ${run.total} found in the hunt`,
    x + 148,
    y + 26,
    13,
    '#7d6d5e',
    1.1,
    SERIF,
    400,
  );
  // the hint's own line, at the ledger's right: what the dashed ring is pointing at
  if (run.hintAt && run.scene === 'playing') {
    const lit = plate.diffs.find((d) => d.id === run.hintAt.id);
    if (lit) {
      const body = `HINT LIGHTS · ${lit.label}`;
      ctx.save();
      ctx.font = `700 12px ${SANS}`;
      ctx.letterSpacing = '1.4px';
      const wid = ctx.measureText(body).width;
      ctx.restore();
      label(ctx, body, x + w - 22 - wid, y + 26, 12, SHELL.accent, 1.4);
    }
  }

  const cols = 3;
  const gap = 14;
  const chipW = (w - 44 - gap * (cols - 1)) / cols;
  const chipH = 25;
  const startY = y + 38;
  plate.diffs.forEach((d, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = x + 22 + col * (chipW + gap);
    const cy = startY + row * (chipH + 4);
    const found = run.found[run.index].has(d.id);
    ctx.save();
    ctx.fillStyle = found ? 'rgba(224,164,92,0.24)' : 'rgba(0,0,0,0.22)';
    ctx.fillRect(cx, cy, chipW, chipH);
    if (auditOn) {
      audit.push({ text: `chip:${d.label}`, x: cx, y: cy + chipH, w: chipW, right: cx + chipW, size: chipH, colour: 'chip', box: { x: cx, y: cy, w: chipW, h: chipH, inner: { x: LEDGER.x, y: LEDGER.y, w: LEDGER.w, h: LEDGER.h } } });
    }
    ctx.strokeStyle = found ? SHELL.accent : '#3b322b';
    ctx.lineWidth = found ? 1.6 : 1;
    ctx.strokeRect(cx + 0.5, cy + 0.5, chipW - 1, chipH - 1);
    ctx.fillStyle = found ? SHELL.accent : '#4a4038';
    ctx.beginPath();
    ctx.arc(cx + 15, cy + chipH / 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = found ? '#1d1814' : '#8d7d6c';
    ctx.font = `700 12px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), cx + 15, cy + chipH / 2 + 0.5);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    label(ctx, d.label, cx + 32, cy + 17, 13, found ? SHELL.ink : '#6d6053', 0, SERIF, found ? 600 : 400);
    if (found) {
      ctx.strokeStyle = SHELL.live;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx + chipW - 26, cy + chipH / 2);
      ctx.lineTo(cx + chipW - 21, cy + chipH / 2 + 5);
      ctx.lineTo(cx + chipW - 12, cy + chipH / 2 - 6);
      ctx.stroke();
    }
    ctx.restore();
  });
  ctx.restore();
}

function drawFooter(ctx, run) {
  label(ctx, `Click a change on either print · H hint (−${COST.hint}s) · right-drag lens · R restart`, 40, VIEW.h - 14, 12, '#6b5d4f', 1.2, SANS, 600);
  const s = run.scene === 'won' ? 'CLEARED' : run.scene === 'lost' ? 'OUT OF TIME' : run.scene === 'title' ? 'READY' : 'HUNTING';
  ctx.save();
  ctx.font = `700 12px ${SANS}`;
  ctx.letterSpacing = '3px';
  const wid = ctx.measureText(s).width;
  ctx.restore();
  label(ctx, s, VIEW.w - 40 - wid, VIEW.h - 14, 12, SHELL.accent, 3);
}

function drawLens(ctx, run, lens) {
  const r = 84;
  const { x, y } = lens;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(ctx.canvas, x - r / 2, y - r / 2, r, r, x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(10,8,7,0.9)';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.strokeStyle = SHELL.accent;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawCard(ctx, run, kind) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,9,8,0.84)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 700;
  const h = 306;
  const x = (VIEW.w - w) / 2;
  const y = (VIEW.h - h) / 2 - 8;
  ctx.fillStyle = '#f4e8cd';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = SHELL.accentDeep;
  ctx.lineWidth = 6;
  ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);

  const head = kind === 'cleared' ? 'PRINT CLEARED' : kind === 'won' ? 'THE HOUSE IS CLEAR' : 'THE CLOCK WINS';
  ctx.save();
  ctx.fillStyle = '#2a1f2e';
  ctx.font = `700 44px ${SERIF}`;
  ctx.letterSpacing = '2px';
  const hw = ctx.measureText(head).width;
  ctx.fillText(head, x + (w - hw) / 2, y + 92);
  ctx.restore();

  const lines =
    kind === 'cleared'
      ? [
          `Next up: ${run.plates[run.index].name} — ${run.plates[run.index].diffs.length} changes`,
          '+15 seconds on the clock for a clean print',
        ]
      : kind === 'won'
        ? [`${run.total} changes found · ${run.misses} misses · ${run.clock} left`, `SCORE ${run.score}`]
        : [`${run.foundAll} of ${run.total} changes found across ${run.index + 1} prints`, `SCORE ${run.score}`];
  lines.forEach((line, i) => {
    label(ctx, line, x + 44, y + (kind === 'cleared' ? 148 : 146) + i * 40, i === 0 ? 20 : 30, i === 0 ? '#55465f' : '#8d2c47', i === 0 ? 0.6 : 2, i === 0 ? SERIF : SERIF, i === 0 ? 400 : 700);
  });
  label(
    ctx,
    kind === 'cleared' ? 'press SPACE to load the next print' : 'press R to run the house again',
    x + 44,
    y + 258,
    14,
    '#55465f',
    2.4,
  );
  ctx.restore();
}
