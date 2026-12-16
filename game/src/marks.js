// marks.js — the marks that sit over a print: the coral ring and numbered tab a
// find draws, the gold pop it throws, the rotating hint ring, the miss cross, the
// pointer crosshair, the brass magnifier, the keyboard probe and the dark name
// tags over each awning. Every mark that belongs to a print is drawn in that
// print's own 604x596 space, translated to its panel and clipped to it.

import { PANEL, PANELS, boardPoint } from './layout.js';
import { CHALK, INK, UI, wash } from './palette.js';
import { TYPE, roundRect, tracked, trackedWidth } from './lettering.js';

const CORAL = UI.coral;
const GOLD = UI.gold;
const BRASS = '#cca03c';
const BRASS_DEEP = '#7c5a1f';

/** Keep a number between low and high. */
function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

/** Run `paint` with the context in one print's space: moved to its panel and clipped to the print. */
function insidePrint(ctx, print, paint) {
  const panel = PANELS[print] || PANELS[0];
  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(panel.x, panel.y, PANEL.w, PANEL.h);
    ctx.clip();
    ctx.translate(panel.x, panel.y);
    paint();
  } finally {
    ctx.restore();
  }
}

/** Trace the ellipse a measured change is ringed on. */
function ringPath(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(2, rx), Math.max(2, ry), 0, 0, Math.PI * 2);
}

/** Four gold corner brackets around a point, with an ink shadow under them. */
function bracketPath(ctx, x, y, reach, arm) {
  const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (const [sx, sy] of corners) {
    const cornerX = x + sx * reach;
    const cornerY = y + sy * reach;
    ctx.beginPath();
    ctx.moveTo(cornerX - sx * arm, cornerY);
    ctx.lineTo(cornerX, cornerY);
    ctx.lineTo(cornerX, cornerY - sy * arm);
    ctx.stroke();
  }
}

/** A found change: the coral ring on its measured ellipse, a cream hairline inside it and the numbered tab. */
export function drawRing(ctx, change, print, { age = 9 } = {}) {
  if (!change) return;
  const swing = clamp(age / 0.36, 0, 1);
  const grow = 0.74 + 0.26 * (1 - Math.pow(1 - swing, 3));
  insidePrint(ctx, print, () => {
    const cx = change.cx;
    const cy = change.cy;
    const rx = change.rx * grow;
    const ry = change.ry * grow;
    ringPath(ctx, cx, cy, rx + 2.4, ry + 2.4);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = wash(INK, 0.42);
    ctx.stroke();
    ringPath(ctx, cx, cy, rx, ry);
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = CORAL;
    ctx.stroke();
    ringPath(ctx, cx, cy, Math.max(2, rx - 4.4), Math.max(2, ry - 4.4));
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = wash(CHALK, 0.9);
    ctx.stroke();
    ringPath(ctx, cx, cy, Math.max(2, rx - 6.6), Math.max(2, ry - 6.6));
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = wash(CORAL, 0.9);
    ctx.stroke();
    if (change.number != null) {
      const tabX = clamp(cx + rx * 0.76, 15, PANEL.w - 15);
      const tabY = clamp(cy - ry * 0.76, 15, PANEL.h - 15);
      ctx.beginPath();
      ctx.arc(tabX, tabY, 13, 0, Math.PI * 2);
      ctx.fillStyle = CORAL;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = wash(CHALK, 0.85);
      ctx.stroke();
      ctx.font = `700 12.5px ${TYPE.sans}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = CHALK;
      ctx.fillText(String(change.number), tabX, tabY + 0.5);
    }
  });
}

/** The gold pop of a fresh find: two rings running outward over 0.55 s and fading. */
export function drawPop(ctx, change, print, t) {
  if (!change || !(t >= 0)) return;
  const progress = Math.min(1, t / 0.55);
  if (progress >= 1) return;
  insidePrint(ctx, print, () => {
    for (const lag of [0, 0.22]) {
      const run = (progress - lag) / (1 - lag);
      if (run <= 0 || run >= 1) continue;
      const scale = 1 + 0.46 * run;
      ringPath(ctx, change.cx, change.cy, change.rx * scale, change.ry * scale);
      ctx.lineWidth = 3 - 1.6 * run;
      ctx.strokeStyle = wash(GOLD, 0.85 * (1 - run));
      ctx.stroke();
    }
  });
}

/** The hint ring: gold over a dark dashed under-stroke, turning slowly and breathing. */
export function drawHint(ctx, change, print, t) {
  if (!change) return;
  const breathe = 1 + 0.045 * Math.sin(t * 5.2);
  const rx = (change.rx + 8) * breathe;
  const ry = (change.ry + 8) * breathe;
  insidePrint(ctx, print, () => {
    ctx.save();
    ctx.setLineDash([8.5, 4.6]);
    ctx.lineDashOffset = -t * 26;
    ringPath(ctx, change.cx, change.cy, rx, ry);
    ctx.lineWidth = 5.4;
    ctx.strokeStyle = wash(INK, 0.62);
    ctx.stroke();
    ringPath(ctx, change.cx, change.cy, rx, ry);
    ctx.lineWidth = 3.6;
    ctx.strokeStyle = GOLD;
    ctx.stroke();
    ctx.restore();
  });
}

/** A miss: a coral cross over a cream one, shrinking and fading over 0.42 s. Point is in board pixels. */
export function drawMiss(ctx, point, t) {
  if (!point || !(t >= 0)) return;
  const progress = Math.min(1, t / 0.42);
  if (progress >= 1) return;
  const alpha = 1 - progress * progress;
  const arm = 13 - progress * 3;
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(Math.PI / 4);
  ctx.lineCap = 'round';
  ctx.strokeStyle = wash(CHALK, 0.85 * alpha);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-arm, -arm);
  ctx.lineTo(arm, arm);
  ctx.moveTo(arm, -arm);
  ctx.lineTo(-arm, arm);
  ctx.stroke();
  ctx.strokeStyle = wash(CORAL, alpha);
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-arm, -arm);
  ctx.lineTo(arm, arm);
  ctx.moveTo(arm, -arm);
  ctx.lineTo(-arm, arm);
  ctx.stroke();
  ctx.restore();
}

/** The pointer crosshair on a print: ink ticks with a cream core, so it reads on any art. */
export function drawCrosshair(ctx, point, print) {
  if (!point) return;
  insidePrint(ctx, print, () => {
    const x = point.x;
    const y = point.y;
    ctx.save();
    ctx.lineCap = 'round';
    for (const pass of [
      { colour: wash(CHALK, 0.9), width: 3.6, inner: 5, outer: 13 },
      { colour: INK, width: 1.8, inner: 5, outer: 12 },
    ]) {
      ctx.strokeStyle = pass.colour;
      ctx.lineWidth = pass.width;
      ctx.beginPath();
      ctx.moveTo(x - pass.outer, y);
      ctx.lineTo(x - pass.inner, y);
      ctx.moveTo(x + pass.inner, y);
      ctx.lineTo(x + pass.outer, y);
      ctx.moveTo(x, y - pass.outer);
      ctx.lineTo(x, y - pass.inner);
      ctx.moveTo(x, y + pass.inner);
      ctx.lineTo(x, y + pass.outer);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, y, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = CHALK;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = wash(INK, 0.75);
    ctx.stroke();
    ctx.restore();
  });
}

/** The magnifier: the print's own painted image at `zoom`, under a brass rim, a glass arc and a handle. */
export function drawLens(ctx, image, print, { x = 0, y = 0, zoom = 2.3, radius = 74 } = {}) {
  const panel = PANELS[print] || PANELS[0];
  const cx = panel.x + x;
  const cy = panel.y + y;
  const r = Math.max(40, radius);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = UI.panel;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  if (image) {
    const width = image.width || PANEL.w;
    const height = image.height || PANEL.h;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, width, height, cx - x * zoom, cy - y * zoom, width * zoom, height * zoom);
  }
  ctx.fillStyle = wash('#cfe3ff', 0.07);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  // dark under-edge, brass rim, and a cream inner bevel
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1.8, 0, Math.PI * 2);
  ctx.strokeStyle = wash(INK, 0.5);
  ctx.lineWidth = 6.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 4.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3.4, 0, Math.PI * 2);
  ctx.strokeStyle = wash(CHALK, 0.34);
  ctx.lineWidth = 1;
  ctx.stroke();
  // the glass highlight
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 9, Math.PI * 1.06, Math.PI * 1.4);
  ctx.strokeStyle = wash('#ffffff', 0.45);
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
  // the handle, down to the lower right
  ctx.save();
  ctx.translate(cx + (r - 4) * Math.SQRT1_2, cy + (r - 4) * Math.SQRT1_2);
  ctx.rotate(Math.PI / 4);
  roundRect(ctx, -2, -8, 44, 16, 8);
  ctx.fillStyle = BRASS_DEEP;
  ctx.fill();
  ctx.strokeStyle = wash(INK, 0.6);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
  // the point under the glass
  ctx.beginPath();
  ctx.arc(cx, cy, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = wash(INK, 0.7);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 1.4, 0, Math.PI * 2);
  ctx.fillStyle = CHALK;
  ctx.fill();
  ctx.restore();
}

/** The keyboard probe: four gold corner brackets at the point and a SPACE TO SEARCH pill under it. */
export function drawProbe(ctx, key) {
  const point = key && typeof key.x === 'number' ? key : { x: PANEL.w / 2, y: PANEL.h / 2, print: 0 };
  const print = point.print || 0;
  const at = boardPoint(print, point.x, point.y);
  insidePrint(ctx, print, () => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 4.8;
    ctx.strokeStyle = wash(INK, 0.5);
    bracketPath(ctx, point.x, point.y, 16, 7);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = GOLD;
    bracketPath(ctx, point.x, point.y, 16, 7);
    ctx.restore();
  });
  const label = 'SPACE TO SEARCH';
  ctx.save();
  ctx.font = `700 9px ${TYPE.sans}`;
  const width = trackedWidth(ctx, label, 1.5) + 20;
  const height = 17;
  const panel = PANELS[print] || PANELS[0];
  const x = clamp(at.x - width / 2, panel.x + 6, panel.x + PANEL.w - width - 6);
  let y = at.y + 24;
  if (y + height > at.y + PANEL.h - 6) y = at.y - 24 - height;
  y = clamp(y, panel.y + 6, panel.y + PANEL.h - height - 6);
  roundRect(ctx, x, y, width, height, 8.5);
  ctx.fillStyle = wash(INK, 0.86);
  ctx.fill();
  ctx.strokeStyle = wash(GOLD, 0.8);
  ctx.lineWidth = 1;
  ctx.stroke();
  tracked(ctx, label, x + width / 2, y + height / 2 + 0.5, {
    size: 9,
    weight: 700,
    spacing: 1.5,
    colour: GOLD,
    align: 'center',
  });
  ctx.restore();
}

/** A dark pill with cream letter-spaced text, naming a print over its awning. x, y are board pixels. */
export function drawTag(ctx, x, y, text) {
  ctx.save();
  ctx.font = `700 9.5px ${TYPE.sans}`;
  const width = trackedWidth(ctx, text, 1.3) + 20;
  const height = 19;
  roundRect(ctx, x, y - height / 2, width, height, 9.5);
  ctx.fillStyle = wash(INK, 0.84);
  ctx.fill();
  ctx.strokeStyle = wash(CHALK, 0.24);
  ctx.lineWidth = 1;
  ctx.stroke();
  tracked(ctx, text, x + 10, y + 0.5, {
    size: 9.5,
    weight: 700,
    spacing: 1.3,
    colour: wash(CHALK, 0.95),
    align: 'left',
  });
  ctx.restore();
}
