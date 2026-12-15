// The marks laid over the two prints: the ring a find leaves, the pop it throws off, the slow gold
// ring a hint keeps time with, the cross a miss leaves, the crosshair the mouse carries, the caption
// pills, and the keyboard probe.
//
// Every mark that names a print is handed print-local coordinates (0,0 to PANEL.w,PANEL.h) plus the
// print it belongs to (0 or 1); the panel origin is added here, from layout.js, so one call lands on
// both prints with one set of numbers. A miss is given a board point, and the probe paints where the
// caller has translated to.

import { PANEL, PANELS, boardPoint } from './layout.js';
import { UI, TYPE, tracked, trackedWidth, roundRect } from './theme.js';
import { CREAM } from './palette.js';

const TURN = Math.PI * 2;

// The ring a find leaves on both prints: two coral circles at the radius the plates measured, and a
// coral number chip riding the ring's shoulder so the same change wears the same number twice.
export function drawRing(ctx, change, print, { age = 9 } = {}) {
  const p = boardPoint(print, change.cx, change.cy);
  const r = Math.max(10, change.radius);
  const fade = age >= 0.18 ? 1 : age <= 0 ? 0 : age / 0.18;

  ctx.save();
  if (age >= 0 && age < 0.85) {
    const k = age / 0.85;
    ctx.globalAlpha = 0.4 * (1 - k);
    ctx.strokeStyle = UI.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r + 9 + 30 * k, 0, TURN);
    ctx.stroke();
  }

  ctx.globalAlpha = 0.95 * fade;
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
  ctx.globalAlpha = fade;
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
  const r = Math.max(10, change.radius);
  const k = t / 0.55;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = UI.gold;
  ctx.globalAlpha = 0.85 * (1 - k);
  ctx.lineWidth = 3 + 4 * (1 - k);
  ctx.beginPath();
  ctx.arc(p.x, p.y, r + 4 + 34 * k, 0, TURN);
  ctx.stroke();
  ctx.globalAlpha = 0.35 * (1 - k);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r + 12 + 48 * k, 0, TURN);
  ctx.stroke();
  ctx.restore();
}

// A hint: a dashed gold ring that breathes around the change the hint has picked out. `t` is the
// game clock, so the ring breathes in step with the rest of the board.
export function drawHint(ctx, change, print, t) {
  const p = boardPoint(print, change.cx, change.cy);
  const r = Math.max(10, change.radius);
  const time = t >= 0 ? t : 0;
  const pulse = 0.5 + 0.5 * Math.sin(time * 5.4);
  const ring = r + 11 + 5 * pulse;

  ctx.save();
  ctx.globalAlpha = 0.55 + 0.4 * pulse;
  ctx.strokeStyle = UI.gold;
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.setLineDash([9, 7]);
  ctx.lineDashOffset = -time * 26;
  ctx.beginPath();
  ctx.arc(p.x, p.y, ring, 0, TURN);
  ctx.stroke();

  ctx.globalAlpha = 0.22 + 0.24 * pulse;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p.x, p.y, ring + 8, 0, TURN);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.globalAlpha = 0.85;
  ctx.fillStyle = UI.gold;
  ctx.beginPath();
  ctx.arc(p.x, p.y - ring, 4 + 1.6 * pulse, 0, TURN);
  ctx.fill();
  ctx.restore();
}

// A miss: a small ink cross where the click landed, faded out inside half a second. It carries no
// print index, so the point it is given is already a board point.
export function drawMiss(ctx, point, t) {
  if (!(t >= 0) || t > 0.42) return;
  const k = t / 0.42;
  const r = 7 + k * 9;

  ctx.save();
  ctx.globalAlpha = (1 - k) * 0.9;
  ctx.strokeStyle = UI.ink;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(point.x - r, point.y - r);
  ctx.lineTo(point.x + r, point.y + r);
  ctx.moveTo(point.x + r, point.y - r);
  ctx.lineTo(point.x - r, point.y + r);
  ctx.stroke();

  ctx.globalAlpha = (1 - k) * 0.4;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(point.x, point.y, 11 + 7 * k, 0, TURN);
  ctx.stroke();
  ctx.restore();
}

// The crosshair the mouse carries over a print: a cream ring, an ink ring inside it, four ticks.
export function drawCursor(ctx, point, print) {
  const p = boardPoint(print, point.x, point.y);
  const R = 13;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(p.x, p.y, R, 0, TURN);
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 4.6;
  ctx.stroke();
  ctx.strokeStyle = UI.ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = i * (TURN / 4);
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.moveTo(p.x + cos * (R + 3), p.y + sin * (R + 3));
    ctx.lineTo(p.x + cos * (R + 10), p.y + sin * (R + 10));
  }
  ctx.strokeStyle = UI.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(p.x, p.y, 2.6, 0, TURN);
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.strokeStyle = UI.ink;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

// A cream pill label centred at the board point (x, y).
export function drawCaption(ctx, x, y, text, options = {}) {
  const bg = options.bg || CREAM;
  const label = String(text);
  const size = options.size === undefined ? 11.5 : options.size;
  const spacing = options.spacing === undefined ? 1.8 : options.spacing;
  const height = options.height === undefined ? 16 : options.height;
  const pad = Math.max(10, size);
  const width = trackedWidth(ctx, label, size, spacing, 700, TYPE.display);
  const bx = Math.round(x - (width + pad * 2) / 2);
  const by = Math.round(y - height / 2);

  ctx.save();
  roundRect(ctx, bx, by, width + pad * 2, height, height / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(21, 27, 40, 0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
  tracked(ctx, label, x, y + 0.5, {
    size,
    spacing,
    weight: 700,
    colour: UI.ink,
    align: 'center',
  });
  ctx.restore();
}

// The keyboard probe: four gold corner brackets on the print the arrow keys are walking, with its
// tag tucked under the bracket, or over it when the bracket stands near the bottom of the print.
// `key` is {print, x, y} in print-local coordinates; a bare board point is painted where it stands.
export function drawProbe(ctx, key) {
  const tagged = key && typeof key === 'object' && typeof key.x === 'number' && typeof key.y === 'number';
  const print = tagged ? (key.print === 1 ? 1 : 0) : 0;
  const p = tagged ? boardPoint(print, key.x, key.y) : { x: 0, y: 0 };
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
  const width = trackedWidth(ctx, tag, size, 1.8) + 18;
  const panel = PANELS[print];
  let tagY = p.y + s + 6;
  if (tagged && tagY + 20 > panel.y + PANEL.h - 4) tagY = p.y - s - 26;
  const low = (tagged ? panel.x : 0) + 3 + width / 2;
  const high = (tagged ? panel.x + PANEL.w : 0) - 3 - width / 2;
  const tagX = tagged ? Math.max(low, Math.min(high, p.x)) : 0;

  roundRect(ctx, tagX - width / 2, tagY, width, 20, 10);
  ctx.fillStyle = 'rgba(8, 11, 18, 0.82)';
  ctx.fill();
  tracked(ctx, tag, tagX, tagY + 10.5, { size, spacing: 1.8, colour: UI.gold, align: 'center' });
  ctx.restore();
}
