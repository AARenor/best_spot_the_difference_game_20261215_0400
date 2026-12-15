// The marks laid on top of the two prints: the ring a find leaves, the pop it throws off, the slow
// gold ring a hint keeps time with, the cross a miss leaves, the crosshair the mouse carries, the
// caption pills and the keyboard probe.
//
// Every mark is handed print-local coordinates (0,0 to PANEL.w,PANEL.h) plus the print it belongs to
// (0 or 1); the panel origin is added here, from layout.js, so one call lands on both prints with one
// set of numbers.

import { PANEL, PANELS, boardPoint } from './layout.js';
import { UI, TYPE, tracked, trackedWidth, roundRect } from './theme.js';
import { CREAM } from './palette.js';

const TURN = Math.PI * 2;
const CAPTION_SIZE = 11.5;
const CAPTION_GAP = 1.8;
const CAPTION_H = 16;

function isPrint(value) {
  return value === 0 || value === 1;
}

// The print a bare point belongs to, if the caller tagged it, or -1 when the point does not say.
function printOf(point, print) {
  if (isPrint(print)) return print;
  if (point && isPrint(point.print)) return point.print;
  if (point && Array.isArray(point.prints) && point.prints.length === 1 && isPrint(point.prints[0])) {
    return point.prints[0];
  }
  return -1;
}

// The prints a point lands on: the one it names, or both when it names none (a miss is a miss
// wherever it was clicked, and both prints show the same field).
function printsFor(point, print) {
  const at = printOf(point, print);
  if (at !== -1) return [at];
  return [0, 1];
}

// The ring a find leaves on both prints: two coral circles at the radius the plates measured, and a
// coral number chip riding the ring's shoulder so the same change wears the same number twice.
export function drawRing(ctx, change, print, { age = 9 } = {}) {
  const p = boardPoint(print, change.cx, change.cy);
  const r = change.radius;
  const fade = age >= 0.18 ? 1 : age <= 0 ? 0 : age / 0.18;

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.strokeStyle = UI.coral;
  ctx.lineCap = 'round';

  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, TURN);
  ctx.stroke();

  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r + 5.4, 0, TURN);
  ctx.stroke();

  const bx = p.x + r * 0.72;
  const by = p.y - r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 11.5, 0, TURN);
  ctx.fillStyle = UI.coral;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = CREAM;
  ctx.stroke();

  ctx.fillStyle = CREAM;
  ctx.font = '700 13px ' + TYPE.display;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(change.number), bx, by + 0.5);
  ctx.restore();
}

// The pulse a fresh find throws off, on both prints, gone in a little over half a second.
export function drawPop(ctx, change, print, t) {
  if (!(t >= 0) || t > 0.55) return;
  const p = boardPoint(print, change.cx, change.cy);
  const k = t / 0.55;

  ctx.save();
  ctx.globalAlpha = (1 - k) * 0.8;
  ctx.strokeStyle = UI.gold;
  ctx.lineWidth = 3 + 4 * (1 - k);
  ctx.beginPath();
  ctx.arc(p.x, p.y, change.radius * (0.76 + 1.6 * k), 0, TURN);
  ctx.stroke();
  ctx.restore();
}

// A hint: a dashed gold ring that breathes around the change the hint has picked out. `t` is the
// game clock, so the ring breathes in step with the rest of the board.
export function drawHint(ctx, change, print, t) {
  const p = boardPoint(print, change.cx, change.cy);
  const pulse = 0.5 + 0.5 * Math.sin(t * 5.4);

  ctx.save();
  ctx.globalAlpha = 0.5 + 0.42 * pulse;
  ctx.strokeStyle = UI.gold;
  ctx.lineWidth = 3.6;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.arc(p.x, p.y, change.radius + 12 + pulse * 5, 0, TURN);
  ctx.stroke();
  ctx.restore();
}

// A miss: a small ink cross where the click landed, faded out inside half a second. The point is
// print-local like every other mark; the print it belongs to may come fourth.
export function drawMiss(ctx, point, t, print) {
  if (!(t >= 0) || t > 0.42) return;
  const k = t / 0.42;
  const r = 7 + k * 9;
  const prints = printsFor(point, print);

  ctx.save();
  ctx.globalAlpha = (1 - k) * 0.9;
  ctx.strokeStyle = UI.ink;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < prints.length; i++) {
    const p = boardPoint(prints[i], point.x, point.y);
    ctx.beginPath();
    ctx.moveTo(p.x - r, p.y - r);
    ctx.lineTo(p.x + r, p.y + r);
    ctx.moveTo(p.x + r, p.y - r);
    ctx.lineTo(p.x - r, p.y + r);
    ctx.stroke();
  }
  ctx.restore();
}

// The crosshair the mouse carries over a print: a cream ring, an ink ring inside it, four ticks.
export function drawCursor(ctx, point, print) {
  const at = printOf(point, print);
  if (at === -1) return;
  const p = boardPoint(at, point.x, point.y);

  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 13, 0, TURN);
  ctx.stroke();

  ctx.strokeStyle = UI.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 13, 0, TURN);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(p.x - 19, p.y);
  ctx.lineTo(p.x - 6, p.y);
  ctx.moveTo(p.x + 6, p.y);
  ctx.lineTo(p.x + 19, p.y);
  ctx.moveTo(p.x, p.y - 19);
  ctx.lineTo(p.x, p.y - 6);
  ctx.moveTo(p.x, p.y + 6);
  ctx.lineTo(p.x, p.y + 19);
  ctx.stroke();
  ctx.restore();
}

// Captions live in the 18 px strip between the header plate and the cream border over each print. A
// pill asked for lower than that strip is lifted clear of the print, so a label can never land on a
// field.
function liftOffPrint(x, halfWidth, y) {
  for (let i = 0; i < PANELS.length; i++) {
    const panel = PANELS[i];
    if (x + halfWidth <= panel.x || x - halfWidth >= panel.x + PANEL.w) continue;
    const lowest = panel.y - 6;
    if (y + CAPTION_H / 2 <= lowest) continue;
    return lowest - CAPTION_H / 2;
  }
  return y;
}

// A cream pill label centred on x, used for the caption above each print.
export function drawCaption(ctx, x, y, text, { bg = CREAM, colour = UI.ink, size = CAPTION_SIZE } = {}) {
  const str = String(text);
  const w = trackedWidth(ctx, str, size, CAPTION_GAP) + 22;
  const cy = liftOffPrint(x, w / 2, y);

  ctx.save();
  roundRect(ctx, x - w / 2, cy - CAPTION_H / 2, w, CAPTION_H, CAPTION_H / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(21, 27, 40, 0.22)';
  ctx.stroke();
  tracked(ctx, str, x, cy + 0.5, { size, spacing: CAPTION_GAP, colour, align: 'center' });
  ctx.restore();
}

// The keyboard probe: four gold corner brackets on the print the arrow keys are walking, with its
// tag tucked under the bracket, or over it when the bracket stands near the bottom of the print.
export function drawProbe(ctx, key) {
  const print = isPrint(key.print) ? key.print : 0;
  const p = boardPoint(print, key.x, key.y);
  const s = 15;

  ctx.save();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = UI.gold;
  ctx.lineCap = 'round';
  for (let corner = 0; corner < 4; corner++) {
    const dx = corner === 0 || corner === 2 ? -1 : 1;
    const dy = corner < 2 ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(p.x + dx * s, p.y + dy * s * 0.45);
    ctx.lineTo(p.x + dx * s, p.y + dy * s);
    ctx.lineTo(p.x + dx * s * 0.45, p.y + dy * s);
    ctx.stroke();
  }

  const tag = 'SPACE TO SEARCH';
  const size = 11;
  const w = trackedWidth(ctx, tag, size, 1.8) + 18;
  const panel = PANELS[print];
  let tagY = p.y + s + 6;
  if (tagY + 20 > panel.y + PANEL.h - 4) tagY = p.y - s - 26;
  const low = panel.x + 3 + w / 2;
  const high = panel.x + PANEL.w - 3 - w / 2;
  const tagX = Math.max(low, Math.min(high, p.x));

  roundRect(ctx, tagX - w / 2, tagY, w, 20, 10);
  ctx.fillStyle = 'rgba(8, 11, 18, 0.82)';
  ctx.fill();
  tracked(ctx, tag, tagX, tagY + 10.5, { size, spacing: 1.8, colour: UI.gold, align: 'center' });
  ctx.restore();
}
