// Small canvas helpers. Nothing here knows what a room or a prop is.

import { INK } from './config.js';

const RGB = new Map();

export function rgbOf(hex) {
  let out = RGB.get(hex);
  if (!out) {
    const n = parseInt(hex.slice(1), 16);
    out = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    RGB.set(hex, out);
  }
  return out;
}

export function rgba(hex, alpha) {
  const [r, g, b] = rgbOf(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function tint(a, b, t) {
  const A = rgbOf(a);
  const B = rgbOf(b);
  return `#${A.map((value, i) => Math.round(value + (B[i] - value) * t).toString(16).padStart(2, '0')).join('')}`;
}

export function roundPath(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  if (!rr) {
    ctx.rect(x, y, w, h);
    return;
  }
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function inkRect(ctx, x, y, w, h, fill, opt = {}) {
  const { r = 0, lw = 3, stroke = INK } = opt;
  roundPath(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (lw) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function inkEllipse(ctx, cx, cy, rx, ry, fill, opt = {}) {
  const { lw = 3, stroke = INK } = opt;
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (lw) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function inkCircle(ctx, cx, cy, r, fill, opt = {}) {
  inkEllipse(ctx, cx, cy, r, r, fill, opt);
}

export function inkLine(ctx, x1, y1, x2, y2, opt = {}) {
  const { lw = 3, colour = INK, cap = 'round' } = opt;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = lw;
  ctx.strokeStyle = colour;
  ctx.lineCap = cap;
  ctx.stroke();
  ctx.lineCap = 'butt';
}

export function wash(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

// The one allowed radial: the lamp glow. Alpha is capped by the caller.
export function glow(ctx, cx, cy, r, colour, alpha) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, rgba(colour, alpha));
  g.addColorStop(0.55, rgba(colour, alpha * 0.55));
  g.addColorStop(1, rgba(colour, 0));
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
}

export function leafPath(ctx, cx, cy, angle, len, half) {
  const tipX = cx + Math.cos(angle) * len;
  const tipY = cy + Math.sin(angle) * len;
  const mx = cx + Math.cos(angle) * len * 0.45;
  const my = cy + Math.sin(angle) * len * 0.45;
  const nx = -Math.sin(angle) * half;
  const ny = Math.cos(angle) * half;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.quadraticCurveTo(mx + nx, my + ny, tipX, tipY);
  ctx.quadraticCurveTo(mx - nx, my - ny, cx, cy);
  ctx.closePath();
}

export function potPath(ctx, x, y, w, h, lipH) {
  const cx = x + w / 2;
  const tw = w / 2;
  const bw = w * 0.35;
  ctx.beginPath();
  ctx.moveTo(cx - tw, y + lipH);
  ctx.lineTo(cx + tw, y + lipH);
  ctx.quadraticCurveTo(cx + bw + 3, y + h * 0.72, cx + bw, y + h);
  ctx.lineTo(cx - bw, y + h);
  ctx.quadraticCurveTo(cx - bw - 3, y + h * 0.72, cx - tw, y + lipH);
  ctx.closePath();
}

export function tracked(ctx, text, x, y, spacing = 0) {
  let cursor = x;
  for (const character of text) {
    ctx.fillText(character, cursor, y);
    cursor += ctx.measureText(character).width + spacing;
  }
  return cursor - x - spacing;
}

export function trackedWidth(ctx, text, spacing = 0) {
  let width = 0;
  for (const character of text) width += ctx.measureText(character).width + spacing;
  return Math.max(0, width - spacing);
}

export function checkmark(ctx, cx, cy, size, colour = '#f6efdc', lw = 2) {
  ctx.beginPath();
  ctx.moveTo(cx - size, cy);
  ctx.lineTo(cx - size * 0.2, cy + size * 0.8);
  ctx.lineTo(cx + size, cy - size * 0.8);
  ctx.lineWidth = lw;
  ctx.strokeStyle = colour;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
}
