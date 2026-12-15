// The mark a find leaves: a numbered ring on both prints, drawn from the measured box so it lands on
// the change itself, with the same number on each print and a short pop when it lands.
import { PANEL, PANELS, boardPoint } from './layout.js';
import { UI, TYPE, roundRect } from './theme.js';
import { ink } from './palette.js';

/** A ring around one change on one print, at the radius the plates measured. */
export function drawRing(ctx, change, print, { age = 9, found = true } = {}) {
  const p = boardPoint(print, change.cx, change.cy);
  const grow = found ? Math.min(1, age / 0.34) : 0;
  const ease = 1 - Math.pow(1 - grow, 3);
  const r = change.radius * (0.62 + 0.38 * ease);
  const alpha = found ? 0.92 : 0.4;
  ctx.save();
  ctx.lineWidth = 4.2;
  ctx.strokeStyle = UI.coral;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.globalAlpha = alpha * 0.75;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r + 5.4, 0, Math.PI * 2);
  ctx.stroke();
  // The number chip sits on the ring's shoulder, clear of the change itself.
  const bx = p.x + r * 0.72;
  const by = p.y - r * 0.72;
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(bx, by, 11.5, 0, Math.PI * 2);
  ctx.fillStyle = UI.coral;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = UI.panel;
  ctx.stroke();
  ctx.fillStyle = '#fff6ec';
  ctx.font = `700 13px ${TYPE.display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(change.number), bx, by + 0.5);
  ctx.restore();
}

/** The pulse that runs out from a fresh find, on both prints. */
export function drawPop(ctx, change, print, t) {
  if (t > 0.55) return;
  const p = boardPoint(print, change.cx, change.cy);
  const k = t / 0.55;
  ctx.save();
  ctx.globalAlpha = (1 - k) * 0.75;
  ctx.strokeStyle = UI.gold;
  ctx.lineWidth = 3 + 4 * (1 - k);
  ctx.beginPath();
  ctx.arc(p.x, p.y, change.radius * (0.8 + 1.9 * k), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** A hint: a slow gold ring on both prints around the change a hint has picked out. */
export function drawHint(ctx, change, print, t) {
  const p = boardPoint(print, change.cx, change.cy);
  const pulse = 0.5 + 0.5 * Math.sin(t * 5.4);
  ctx.save();
  ctx.globalAlpha = 0.5 + 0.42 * pulse;
  ctx.strokeStyle = UI.gold;
  ctx.lineWidth = 3.6;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.arc(p.x, p.y, change.radius + 12 + pulse * 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** A miss: two short strokes, gone in a third of a second. */
export function drawMiss(ctx, point, t) {
  if (t > 0.42) return;
  const k = t / 0.42;
  ctx.save();
  ctx.globalAlpha = (1 - k) * 0.9;
  ctx.strokeStyle = UI.ink;
  ctx.lineWidth = 3.4;
  const r = 7 + k * 9;
  ctx.beginPath();
  ctx.moveTo(point.x - r, point.y - r);
  ctx.lineTo(point.x + r, point.y + r);
  ctx.moveTo(point.x + r, point.y - r);
  ctx.lineTo(point.x - r, point.y + r);
  ctx.stroke();
  ctx.restore();
}

/** The crosshair the mouse carries over a print. */
export function drawCursor(ctx, point, print) {
  const p = boardPoint(print, point.x, point.y);
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = UI.panel;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = UI.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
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

/** A label chip over a print, used for the caption above each panel. */
export function drawCaption(ctx, x, y, text, { colour = UI.ink, bg = UI.panel, size = 15 } = {}) {
  ctx.save();
  ctx.font = `700 ${size}px ${TYPE.display}`;
  const w = ctx.measureText(text).width + 24;
  roundRect(ctx, x - w / 2, y - 13, w, 26, 13);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = ink(0.22);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

/** Where each print's centre is, for captions and stage labels. */
export function printCentre(print) {
  return { x: PANELS[print].x + PANEL.w / 2, y: PANELS[print].y };
}

/** The keyboard probe: a bracket on the print the arrow keys are walking, with its coordinates. */
export function drawProbe(ctx, key) {
  const p = boardPoint(key.print, key.x, key.y);
  ctx.save();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = UI.gold;
  const s = 15;
  for (const [dx, dy] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(p.x + dx * s, p.y + dy * s * 0.45);
    ctx.lineTo(p.x + dx * s, p.y + dy * s);
    ctx.lineTo(p.x + dx * s * 0.45, p.y + dy * s);
    ctx.stroke();
  }
  ctx.fillStyle = UI.gold;
  ctx.font = `700 12px ${TYPE.display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tag = `SPACE TO SEARCH · ${Math.round(key.x)}, ${Math.round(key.y)}`;
  const w = ctx.measureText(tag).width + 14;
  roundRect(ctx, p.x - w / 2, p.y + s + 6, w, 20, 10);
  ctx.fillStyle = 'rgba(8, 11, 18, 0.78)';
  ctx.fill();
  ctx.fillStyle = UI.gold;
  ctx.fillText(tag, p.x, p.y + s + 16.5);
  ctx.restore();
}
