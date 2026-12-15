// marks.js — the marks laid over the prints.
//
// A mark that takes a `print` argument is given print-local coordinates and adds the panel origin
// itself. drawMiss takes board coordinates; drawProbe paints around the current transform origin so
// the caller can place it.
import { PANELS } from './layout.js';
import { TYPE, UI, tracked, trackedWidth, roundRect } from './theme.js';
import { CREAM, INK, ink } from './palette.js';

const TAU = Math.PI * 2;

function originOf(print) {
  return PANELS[print === 1 ? 1 : 0];
}

function changeRadius(change) {
  return Math.max(10, change.radius);
}

// The ring that stays on a found change: two coral circles and a numbered chip.
export function drawRing(ctx, change, print, { age = 9 } = {}) {
  const o = originOf(print);
  const cx = o.x + change.cx;
  const cy = o.y + change.cy;
  const r = changeRadius(change);

  ctx.save();
  if (age >= 0 && age < 0.85) {
    const k = age / 0.85;
    ctx.globalAlpha = 0.4 * (1 - k);
    ctx.strokeStyle = UI.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 9 + 30 * k, 0, TAU);
    ctx.stroke();
  }

  ctx.globalAlpha = 0.95;
  ctx.strokeStyle = UI.coral;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.stroke();

  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 5.4, 0, TAU);
  ctx.stroke();

  const nx = cx + r * 0.72;
  const ny = cy - r * 0.72;
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(nx, ny, 11.5, 0, TAU);
  ctx.fillStyle = UI.coral;
  ctx.fill();
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = CREAM;
  ctx.font = '700 13px ' + TYPE.display;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(change.number), nx, ny + 0.5);
  ctx.restore();
}

// A gold pulse that fades out over 0.55 s after a find.
export function drawPop(ctx, change, print, t) {
  if (!(t >= 0) || t > 0.55) return;
  const k = t / 0.55;
  const o = originOf(print);
  const cx = o.x + change.cx;
  const cy = o.y + change.cy;
  const r = changeRadius(change);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = UI.gold;
  ctx.globalAlpha = 0.9 * (1 - k);
  ctx.lineWidth = 5 * (1 - k) + 1;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4 + 34 * k, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 0.4 * (1 - k);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 12 + 48 * k, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

// The hint's dashed gold ring, pulsing while the hint holds.
export function drawHint(ctx, change, print, t) {
  const o = originOf(print);
  const cx = o.x + change.cx;
  const cy = o.y + change.cy;
  const r = changeRadius(change);
  const time = t >= 0 ? t : 0;
  const pulse = 0.5 + 0.5 * Math.sin(time * 5.4);
  const ring = r + 11 + 5 * pulse;

  ctx.save();
  ctx.strokeStyle = UI.gold;
  ctx.lineCap = 'round';
  ctx.setLineDash([7, 6]);
  ctx.lineDashOffset = -time * 26;
  ctx.globalAlpha = 0.95;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, ring, 0, TAU);
  ctx.stroke();

  ctx.globalAlpha = 0.3 + 0.3 * pulse;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, ring + 8, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.globalAlpha = 0.85;
  ctx.fillStyle = UI.gold;
  ctx.beginPath();
  ctx.arc(cx, cy - ring, 4 + 1.6 * pulse, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// A small ink cross for a wrong click, in board coordinates, fading over 0.42 s.
export function drawMiss(ctx, point, t) {
  if (!(t >= 0) || t > 0.42) return;
  const k = t / 0.42;
  const s = 5 + 7 * k;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.globalAlpha = 0.9 * (1 - k);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(point.x - s, point.y - s);
  ctx.lineTo(point.x + s, point.y + s);
  ctx.moveTo(point.x + s, point.y - s);
  ctx.lineTo(point.x - s, point.y + s);
  ctx.stroke();

  ctx.globalAlpha = 0.4 * (1 - k);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(point.x, point.y, 11 + 7 * k, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

// The crosshair that stands in for the pointer over a print.
export function drawCursor(ctx, point, print) {
  const o = originOf(print);
  const x = o.x + point.x;
  const y = o.y + point.y;
  const R = 13;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, R, 0, TAU);
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 4.6;
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = i * (TAU / 4);
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.moveTo(x + cos * (R + 3), y + sin * (R + 3));
    ctx.lineTo(x + cos * (R + 10), y + sin * (R + 10));
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x, y, 2.6, 0, TAU);
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

// A cream pill label centred at the board point (x, y).
export function drawCaption(ctx, x, y, text, options = {}) {
  const bg = options.bg || CREAM;
  const label = String(text);
  const size = options.size === undefined ? 12 : options.size;
  const spacing = options.spacing === undefined ? 2.2 : options.spacing;
  const height = options.height === undefined ? 21 : options.height;
  const pad = Math.max(10, size);
  const width = trackedWidth(ctx, label, size, spacing, 700, TYPE.display);
  const bx = Math.round(x - (width + pad * 2) / 2);
  const by = Math.round(y - height / 2);

  ctx.save();
  roundRect(ctx, bx, by, width + pad * 2, height, height / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = ink(0.3);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.textBaseline = 'middle';
  tracked(ctx, label, x, y + 0.5, {
    size,
    spacing,
    weight: 700,
    colour: INK,
    align: 'center',
  });
  ctx.restore();
}

// The keyboard probe: a gold bracket with a 'SPACE TO SEARCH' tag beneath it, plus a chevron
// showing the last arrow walk. A key that carries a board point paints there; a bare key (or none)
// paints around the current transform origin, so the caller can place it with a translate.
export function drawProbe(ctx, key) {
  const name = key && typeof key === 'object' ? String(key.key || '') : String(key || '');
  const R = 15;
  const arm = 7;

  ctx.save();
  if (key && typeof key === 'object' && typeof key.x === 'number' && typeof key.y === 'number') {
    const o = originOf(typeof key.print === 'number' ? key.print : 0);
    ctx.translate(o.x + key.x, o.y + key.y);
  }
  ctx.strokeStyle = UI.gold;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let sy = -1; sy <= 1; sy += 2) {
      ctx.moveTo(sx * R, sy * (R - arm));
      ctx.lineTo(sx * R, sy * R);
      ctx.lineTo(sx * (R - arm), sy * R);
    }
  }
  ctx.stroke();

  let dx = 0;
  let dy = 0;
  if (name === 'ArrowUp' || name === 'Up') dy = -1;
  else if (name === 'ArrowDown' || name === 'Down') dy = 1;
  else if (name === 'ArrowLeft' || name === 'Left') dx = -1;
  else if (name === 'ArrowRight' || name === 'Right') dx = 1;
  if (dx !== 0 || dy !== 0) {
    const tip = R + 8;
    ctx.beginPath();
    if (dy !== 0) {
      ctx.moveTo(-4.5, tip - dy * 4);
      ctx.lineTo(0, tip + dy * 4);
      ctx.lineTo(4.5, tip - dy * 4);
    } else {
      ctx.moveTo(tip - dx * 4, -4.5);
      ctx.lineTo(tip + dx * 4, 0);
      ctx.lineTo(tip - dx * 4, 4.5);
    }
    ctx.stroke();
  }

  const label = 'SPACE TO SEARCH';
  const size = 9.5;
  const spacing = 1.5;
  const width = trackedWidth(ctx, label, size, spacing, 700, TYPE.display);
  const tagY = 26;
  ctx.globalAlpha = 1;
  roundRect(ctx, -width / 2 - 9, tagY, width + 18, 19, 9);
  ctx.fillStyle = UI.gold;
  ctx.fill();
  ctx.textBaseline = 'middle';
  tracked(ctx, label, 0, tagY + 9.5, {
    size,
    spacing,
    weight: 700,
    colour: INK,
    align: 'center',
  });
  ctx.restore();
}
