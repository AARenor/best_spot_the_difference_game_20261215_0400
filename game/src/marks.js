// The marks laid over a print: the numbered ring of a find, the pop it makes, the slow hint ring,
// the miss cross, the pointer and the keyboard probe, and the magnifier. Every mark is drawn in the
// print's own 604x596 space after translating and clipping to that print, so a change sitting near
// an edge cannot spill into its twin.

import { CHALK, INK, UI, wash } from './palette.js';
import { PANEL, PANELS, boardPoint } from './layout.js';
import { roundRect, tracked, trackedWidth } from './lettering.js';

const TAU = Math.PI * 2;

/** Run a paint function translated and clipped to one print, then put the context back. */
function inPrint(ctx, print, paint) {
  const panel = PANELS[print] || PANELS[0];
  ctx.save();
  ctx.beginPath();
  ctx.rect(panel.x, panel.y, PANEL.w, PANEL.h);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  try {
    paint();
  } finally {
    ctx.restore();
  }
}

/** The ring on a found change, on both prints: coral double with a cream hairline and its number. */
export function drawRing(ctx, change, print, options = {}) {
  const age = Number.isFinite(options.age) ? Math.max(0, options.age) : 9;
  const settle = Math.max(0, Math.min(1, age / 0.26));
  const eased = settle * settle * (3 - 2 * settle);
  const scale = 1.26 - 0.26 * eased;
  inPrint(ctx, print, () => {
    const rx = Math.max(8, change.rx * scale);
    const ry = Math.max(8, change.ry * scale);
    ctx.beginPath();
    ctx.ellipse(change.cx, change.cy, rx, ry, 0, 0, TAU);
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = UI.coral;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(change.cx, change.cy, Math.max(4, rx - 5), Math.max(4, ry - 5), 0, 0, TAU);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = wash(CHALK, 0.8);
    ctx.stroke();

    // The number rides the ring's upper-right shoulder, clear of the shape it rings.
    const tabX = change.cx + rx * Math.SQRT1_2;
    const tabY = change.cy - ry * Math.SQRT1_2;
    ctx.beginPath();
    ctx.arc(tabX, tabY, 13, 0, TAU);
    ctx.fillStyle = UI.coral;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = wash(CHALK, 0.9);
    ctx.stroke();
    tracked(ctx, String(change.number ?? ''), tabX, tabY + 0.5, {
      size: 11.5, weight: 800, spacing: 0.4, colour: '#fff8ea', align: 'center',
    });
  });
}

/** Two gold rings running outward from a fresh find and fading, over 0.55 s. */
export function drawPop(ctx, change, print, t) {
  const life = 0.55;
  if (!(t >= 0 && t <= life)) return;
  inPrint(ctx, print, () => {
    for (const delay of [0, 0.16]) {
      const progress = (t - delay) / life;
      if (progress <= 0 || progress >= 1) continue;
      const scale = 1 + 0.42 * progress;
      ctx.globalAlpha = 0.85 * (1 - progress);
      ctx.beginPath();
      ctx.ellipse(change.cx, change.cy, Math.max(6, change.rx * scale), Math.max(6, change.ry * scale), 0, 0, TAU);
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = UI.gold;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
}

/** The hint ring: gold over a dark under-stroke, dashed, turning slowly and breathing. */
export function drawHint(ctx, change, print, t) {
  const breathe = 1 + 0.035 * Math.sin(t * 4.6);
  inPrint(ctx, print, () => {
    ctx.save();
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -t * 26;
    ctx.lineWidth = 6.6;
    ctx.strokeStyle = wash(INK, 0.45);
    ctx.beginPath();
    ctx.ellipse(change.cx, change.cy, change.rx * breathe + 8, change.ry * breathe + 8, 0, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = UI.gold;
    ctx.stroke();
    ctx.restore();
  });
}

/** A coral and cream cross where a click found nothing, growing and fading over 0.42 s. */
export function drawMiss(ctx, point, t) {
  const life = 0.42;
  if (!(t >= 0 && t <= life)) return;
  const progress = Math.max(0, Math.min(1, t / life));
  const reach = 9 + 11 * progress;
  const print = Number.isInteger(point.print) ? point.print : 0;
  const x = point.x;
  const y = point.y;
  inPrint(ctx, print, () => {
    ctx.save();
    ctx.globalAlpha = 1 - progress * 0.85;
    ctx.lineCap = 'round';
    for (const [dx, dy] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * reach, y + dy * reach);
      ctx.lineTo(x + dx * 4, y + dy * 4);
      ctx.lineWidth = 4.6;
      ctx.strokeStyle = UI.coral;
      ctx.stroke();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = wash(CHALK, 0.9);
      ctx.stroke();
    }
    ctx.restore();
  });
}

/** The ink and cream crosshair under the pointer. */
export function drawCrosshair(ctx, point, print) {
  const at = print === 0 || print === 1 ? print : 0;
  inPrint(ctx, at, () => {
    const x = point.x;
    const y = point.y;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, TAU);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = wash(INK, 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, TAU);
    ctx.lineWidth = 1;
    ctx.strokeStyle = wash(CHALK, 0.55);
    ctx.stroke();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * 12, y + dy * 12);
      ctx.lineTo(x + dx * 20, y + dy * 20);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = wash(INK, 0.85);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, TAU);
    ctx.fillStyle = CHALK;
    ctx.fill();
    ctx.restore();
  });
}

/** The magnifier: the print's own pixels about the point, under a brass rim with a glass gleam. */
export function drawLens(ctx, image, print, options = {}) {
  const { x = 302, y = 298, zoom = 2.2, radius = 64 } = options;
  if (!image) return;
  const at = print === 0 || print === 1 ? print : 0;
  const centre = boardPoint(at, x, y);
  ctx.save();
  ctx.beginPath();
  ctx.arc(centre.x, centre.y, radius + 5, 0, TAU);
  ctx.fillStyle = wash('#000000', 0.3);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(centre.x, centre.y, radius, 0, TAU);
  ctx.clip();
  ctx.fillStyle = '#f7e6c4';
  ctx.fillRect(centre.x - radius, centre.y - radius, radius * 2, radius * 2);
  ctx.translate(centre.x, centre.y);
  ctx.scale(zoom, zoom);
  ctx.drawImage(image, -x, -y);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(centre.x, centre.y, radius, 0, TAU);
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#cf9a2f';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(centre.x, centre.y, radius + 3.5, 0, TAU);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = wash(INK, 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(centre.x, centre.y, radius - 4.5, 0, TAU);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = wash(INK, 0.45);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(centre.x, centre.y, radius - 12, Math.PI * 1.06, Math.PI * 1.5);
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.strokeStyle = wash('#ffffff', 0.3);
  ctx.stroke();
  const handle = Math.PI / 4;
  ctx.save();
  ctx.translate(centre.x + Math.cos(handle) * (radius + 1), centre.y + Math.sin(handle) * (radius + 1));
  ctx.rotate(handle);
  roundRect(ctx, 0, -6, 30, 12, 6);
  ctx.fillStyle = '#b7842a';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

/** Four gold brackets round the keyboard probe and the key that searches from it. */
export function drawProbe(ctx, key) {
  const x = key && Number.isFinite(key.x) ? key.x : 320;
  const y = key && Number.isFinite(key.y) ? key.y : 400;
  const span = 30;
  ctx.save();
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.strokeStyle = UI.gold;
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cx = x + dx * span;
    const cy = y + dy * span;
    ctx.beginPath();
    ctx.moveTo(cx - dx * 13, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy - dy * 13);
    ctx.stroke();
  }
  const text = 'SPACE TO SEARCH';
  const size = 9;
  const spacing = 1.8;
  ctx.save();
  ctx.font = `800 ${size}px "Trebuchet MS", "DejaVu Sans", "Verdana", sans-serif`;
  const width = trackedWidth(ctx, text, spacing);
  ctx.restore();
  // The pill hangs under the brackets, or rides above them when the probe is near the print's foot,
  // and keeps itself inside the print's sides.
  const pillY = y + span + 26 > PANEL.h - 8 ? y - span - 26 : y + span + 6;
  const pillX = Math.max(width / 2 + 13, Math.min(PANEL.w - width / 2 - 13, x));
  roundRect(ctx, pillX - width / 2 - 11, pillY, width + 22, 20, 10);
  ctx.fillStyle = wash('#20120c', 0.86);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = wash(CHALK, 0.24);
  ctx.stroke();
  tracked(ctx, text, pillX, pillY + 10.5, {
    size, weight: 800, spacing, colour: CHALK, align: 'center',
  });
  ctx.restore();
}

/** A dark pill naming a print, letter-spaced in cream. */
export function drawTag(ctx, x, y, text) {
  const size = 9;
  const spacing = 2;
  ctx.save();
  ctx.font = `800 ${size}px "Trebuchet MS", "DejaVu Sans", "Verdana", sans-serif`;
  const width = trackedWidth(ctx, text, spacing);
  ctx.restore();
  roundRect(ctx, x - width / 2 - 12, y - 11, width + 24, 22, 11);
  ctx.fillStyle = wash('#20120c', 0.84);
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = wash(UI.gold, 0.45);
  ctx.stroke();
  tracked(ctx, text, x, y + 0.5, {
    size, weight: 800, spacing, colour: CHALK, align: 'center',
  });
}
